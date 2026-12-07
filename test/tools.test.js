// Tests for the patch and build tools. Run: npm test  (Node 18+, no dependencies)
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFileSync, spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const TOOLS = path.join(ROOT, 'tools');
const PAYLOAD = path.join(ROOT, 'payload', 'claude-rtl.js');

function tmp(name) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'claude-rtl-test-'));
    return path.join(dir, name);
}

// Minimal asar writer (same layout Electron reads): size pickle, header pickle, data.
function writeAsar(file, entries) {
    const header = { files: {} };
    const blobs = [];
    let offset = 0;
    for (const [p, content] of Object.entries(entries)) {
        const parts = p.split('/');
        let node = header;
        for (const dir of parts.slice(0, -1)) node = (node.files[dir] = node.files[dir] || { files: {} });
        const data = Buffer.from(content);
        node.files[parts[parts.length - 1]] = { size: data.length, offset: String(offset) };
        blobs.push(data);
        offset += data.length;
    }
    header.files['native.node'] = { size: 3, unpacked: true };
    const json = Buffer.from(JSON.stringify(header));
    const padded = Math.ceil((4 + json.length) / 4) * 4;
    const hp = Buffer.alloc(4 + padded);
    hp.writeUInt32LE(padded, 0);
    hp.writeUInt32LE(json.length, 4);
    json.copy(hp, 8);
    const sp = Buffer.alloc(8);
    sp.writeUInt32LE(4, 0);
    sp.writeUInt32LE(hp.length, 4);
    fs.writeFileSync(file, Buffer.concat([sp, hp, ...blobs]));
}

function readAsar(file) {
    const b = fs.readFileSync(file);
    const len = b.readUInt32LE(12);
    const json = b.subarray(16, 16 + len).toString();
    const header = JSON.parse(json);
    const dataStart = 8 + b.readUInt32LE(4);
    return {
        header,
        headerHash: crypto.createHash('sha256').update(json).digest('hex'),
        get(p) {
            let n = header;
            for (const k of p.split('/')) n = n.files[k];
            return b.subarray(dataStart + Number(n.offset), dataStart + Number(n.offset) + n.size).toString();
        }
    };
}

const FILES = {
    '.vite/build/mainView.js': '"use strict";console.log("main view");',
    '.vite/build/other.js': '"use strict";console.log("untouched");',
    'package.json': '{"name":"fake"}'
};

function inject(input, output, targets = ['.vite/build/mainView.js']) {
    return execFileSync(process.execPath, [path.join(TOOLS, 'asar-inject.js'), input, output, PAYLOAD, ...targets],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

test('asar-inject prepends the payload and keeps every other file intact', () => {
    const src = tmp('app.asar'), out = tmp('out.asar');
    writeAsar(src, FILES);
    const printedHash = inject(src, out);
    const a = readAsar(out);

    const view = a.get('.vite/build/mainView.js');
    assert.match(view, /CLAUDE PERSIAN RTL \(VAZIRMATN\) START/);
    assert.ok(view.endsWith(FILES['.vite/build/mainView.js']), 'original code kept at the end');
    assert.strictEqual(a.get('.vite/build/other.js'), FILES['.vite/build/other.js']);
    assert.strictEqual(a.get('package.json'), FILES['package.json']);
    assert.ok(a.header.files['native.node'].unpacked, 'unpacked entry preserved');
    assert.strictEqual(printedHash, a.headerHash, 'printed hash is the header hash');

    const integ = a.header.files['.vite'].files.build.files['mainView.js'].integrity;
    assert.strictEqual(integ.hash, crypto.createHash('sha256').update(view).digest('hex'));
});

test('asar-inject is idempotent (re-patching never stacks the payload)', () => {
    const src = tmp('app.asar'), once = tmp('once.asar'), twice = tmp('twice.asar');
    writeAsar(src, FILES);
    const h1 = inject(src, once);
    const h2 = inject(once, twice);
    assert.strictEqual(h1, h2);
    const view = readAsar(twice).get('.vite/build/mainView.js');
    assert.strictEqual(view.split('CLAUDE PERSIAN RTL (VAZIRMATN) START').length, 2);
});

test('asar-inject fails when a required target is missing, skips missing optional ?target', () => {
    const src = tmp('app.asar'), out = tmp('out.asar');
    writeAsar(src, FILES);
    const failRes = spawnSync(process.execPath, [path.join(TOOLS, 'asar-inject.js'), src, out, PAYLOAD, 'nope.js']);
    assert.notStrictEqual(failRes.status, 0);

    const okRes = spawnSync(process.execPath,
        [path.join(TOOLS, 'asar-inject.js'), src, out, PAYLOAD, '.vite/build/mainView.js', '?.vite/build/quickWindow.js'],
        { encoding: 'utf8' });
    assert.strictEqual(okRes.status, 0);
    assert.match(okRes.stderr, /skipped optional: \.vite\/build\/quickWindow\.js/);
});

test('asar-util hash, contains, status and validate-config work', () => {
    const src = tmp('app.asar'), patched = tmp('patched.asar'), third = tmp('third.asar');
    writeAsar(src, FILES);
    writeAsar(third, { '.vite/build/mainView.js': '// CLAUDE RTL PATCH START\nconsole.log(1);' });
    inject(src, patched);

    const h = execFileSync(process.execPath, [path.join(TOOLS, 'asar-util.js'), 'hash', src], { encoding: 'utf8' }).trim();
    assert.strictEqual(h, readAsar(src).headerHash);
    assert.strictEqual(spawnSync(process.execPath, [path.join(TOOLS, 'asar-util.js'), 'contains', src, 'untouched']).status, 0);
    assert.strictEqual(spawnSync(process.execPath, [path.join(TOOLS, 'asar-util.js'), 'contains', src, 'absent-text']).status, 1);

    assert.strictEqual(execFileSync(process.execPath, [path.join(TOOLS, 'asar-util.js'), 'status', src], { encoding: 'utf8' }).trim(), 'clean');
    assert.strictEqual(execFileSync(process.execPath, [path.join(TOOLS, 'asar-util.js'), 'status', patched], { encoding: 'utf8' }).trim(), 'patched');
    assert.strictEqual(execFileSync(process.execPath, [path.join(TOOLS, 'asar-util.js'), 'status', third], { encoding: 'utf8' }).trim(), 'third-party');

    const cfgPath = tmp('cfg.json');
    fs.writeFileSync(cfgPath, JSON.stringify({ preset: 'full-fa', defaults: { fontName: 'Sahel', lineHeight: 9.9 } }));
    const norm = JSON.parse(execFileSync(process.execPath, [path.join(TOOLS, 'asar-util.js'), 'validate-config', cfgPath], { encoding: 'utf8' }));
    assert.strictEqual(norm.preset, 'full-fa');
    assert.strictEqual(norm.defaults.fontName, 'Sahel');
    assert.strictEqual(norm.defaults.lineHeight, 2.6);

    const emptyAsar = tmp('empty.asar');
    const badAsar = tmp('bad.asar');
    fs.writeFileSync(emptyAsar, Buffer.alloc(0));
    fs.writeFileSync(badAsar, Buffer.from('not-a-valid-asar-header'));
    for (const broken of [emptyAsar, badAsar]) {
        const st = spawnSync(process.execPath, [path.join(TOOLS, 'asar-util.js'), 'status', broken], { encoding: 'utf8' });
        assert.strictEqual(st.status, 0);
        assert.strictEqual(st.stdout.trim(), 'unknown');
        assert.strictEqual(st.stderr.trim(), '');

        const hr = spawnSync(process.execPath, [path.join(TOOLS, 'asar-util.js'), 'hash', broken], { encoding: 'utf8' });
        assert.strictEqual(hr.status, 1);
        assert.doesNotMatch(hr.stderr, /SyntaxError:/);
    }
});

test('build-payload assembles pure-ASCII valid JS with embedded custom config', () => {
    const cfgPath = tmp('build-cfg.json');
    const outPath = tmp('built.js');
    fs.writeFileSync(cfgPath, JSON.stringify({
        preset: 'full-fa',
        defaults: { fontName: 'Estedad', localizeUi: true, persianDigits: true },
        installedFonts: ['Estedad', 'Bad;Font!']
    }));
    execFileSync(process.execPath, [path.join(TOOLS, 'build-payload.js'), '--config', cfgPath, '--out', outPath]);
    const text = fs.readFileSync(outPath, 'utf8');
    assert.ok(!/[^\x00-\x7f]/.test(text), 'built payload must be pure ASCII');
    assert.match(text, /"fontName":"Estedad"/);
    assert.match(text, /"localizeUi":true/);
    assert.doesNotMatch(text, /Bad;Font!/);
    const chk = spawnSync(process.execPath, ['--check', outPath]);
    assert.strictEqual(chk.status, 0, String(chk.stderr));
});

test('exe-hash swaps the embedded hash in place and refuses unknown hashes', () => {
    const oldH = 'a'.repeat(64), newH = 'b'.repeat(64);
    const exe = tmp('fake.exe'), out = tmp('out.exe');
    const body = 'MZ....[{"file":"resources\\\\app.asar","alg":"SHA256","value":"' + oldH + '"}]....';
    fs.writeFileSync(exe, body);
    execFileSync(process.execPath, [path.join(TOOLS, 'exe-hash.js'), exe, out, oldH, newH], { stdio: 'pipe' });
    const res = fs.readFileSync(out, 'latin1');
    assert.strictEqual(res.length, body.length, 'size unchanged');
    assert.ok(res.includes(newH) && !res.includes(oldH));

    const r = spawnSync(process.execPath, [path.join(TOOLS, 'exe-hash.js'), exe, tmp('x.exe'), 'c'.repeat(64), newH]);
    assert.strictEqual(r.status, 3, 'exit 3 when the old hash is absent');
});

test('all sources are pure ASCII and payload parses', () => {
    const srcFiles = fs.readdirSync(path.join(ROOT, 'src', 'payload')).map(f => path.join('src', 'payload', f));
    const files = [
        'payload/claude-rtl.js', 'Patch-ClaudeRTL.ps1', 'install.cmd', 'install-gui.cmd', 'uninstall.cmd',
        'tools/asar-inject.js', 'tools/asar-util.js', 'tools/exe-hash.js', 'tools/build-payload.js', 'tools/gui-installer.js',
        'tools/loader-template.js', 'tools/guard-task.js',
        ...srcFiles
    ];
    for (const f of files) {
        const text = fs.readFileSync(path.join(ROOT, f), 'utf8');
        assert.ok(!/[^\x00-\x7f]/.test(text), f + ' must be pure ASCII (PowerShell 5.1 / cmd)');
    }
    const r = spawnSync(process.execPath, ['--check', PAYLOAD]);
    assert.strictEqual(r.status, 0, String(r.stderr));
});

test('Copy-AtomicFile replaces existing and new targets cleanly in PowerShell 5.1', () => {
    if (process.platform !== 'win32') return;
    const psText = fs.readFileSync(path.join(ROOT, 'Patch-ClaudeRTL.ps1'), 'utf8');
    const fnMatch = psText.match(/function Copy-AtomicFile\([\s\S]*?\r?\n\}/);
    assert.ok(fnMatch, 'Copy-AtomicFile function found in Patch-ClaudeRTL.ps1');

    const src = tmp('atomic-src.bin');
    const existingDst = tmp('atomic-existing.bin');
    const freshDst = tmp('atomic-fresh.bin');
    fs.writeFileSync(src, 'NEW_PAYLOAD_BYTES');
    fs.writeFileSync(existingDst, 'OLD_STALE_BYTES');

    const script = [
        '$ErrorActionPreference = "Stop"',
        fnMatch[0],
        'Copy-AtomicFile $env:CRTL_SRC $env:CRTL_DST1',
        'Copy-AtomicFile $env:CRTL_SRC $env:CRTL_DST2'
    ].join('\n');
    const psFile = tmp('atomic-test.ps1');
    fs.writeFileSync(psFile, script, 'utf8');

    const res = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psFile], {
        env: Object.assign({}, process.env, {
            CRTL_SRC: src,
            CRTL_DST1: existingDst,
            CRTL_DST2: freshDst
        }),
        encoding: 'utf8'
    });
    assert.strictEqual(res.status, 0, 'Copy-AtomicFile failed: ' + res.stdout + res.stderr);
    assert.strictEqual(fs.readFileSync(existingDst, 'utf8'), 'NEW_PAYLOAD_BYTES');
    assert.strictEqual(fs.readFileSync(freshDst, 'utf8'), 'NEW_PAYLOAD_BYTES');
    assert.strictEqual(fs.existsSync(existingDst + '.crtl-tmp'), false);
    assert.strictEqual(fs.existsSync(freshDst + '.crtl-tmp'), false);
});

test('loader-template produces valid pure-ASCII loader that filters URLs and loads external plugin/config', async () => {
    const loaderApi = require(path.join(TOOLS, 'loader-template.js'));
    const pluginFile = tmp('plugin-claude-rtl.js');
    const cfgFile = tmp('runtime-cfg.json');
    fs.writeFileSync(pluginFile, 'window.__ranWith = window.__claudeRtlRuntimeCfg ? window.__claudeRtlRuntimeCfg.defaults.fontName : "none";', 'utf8');
    fs.writeFileSync(cfgFile, JSON.stringify({ preset: 'full-fa', defaults: { fontName: 'Sahel' } }), 'utf8');

    const loaderCode = loaderApi.buildLoaderCode({ pluginPath: pluginFile, configPath: cfgFile });
    assert.ok(!/[^\x00-\x7f]/.test(loaderCode), 'loader must be pure ASCII');
    assert.ok(loaderCode.includes(loaderApi.LOADER_START));
    assert.ok(loaderCode.includes(loaderApi.LOADER_END));

    const loaderFile = tmp('loader-check.js');
    fs.writeFileSync(loaderFile, loaderCode, 'utf8');
    const chk = spawnSync(process.execPath, ['--check', loaderFile]);
    assert.strictEqual(chk.status, 0, String(chk.stderr));

    const Module = require('module');
    const handlers = {};
    const appMock = {
        on(ev, fn) { handlers[ev] = fn; }
    };
    const origLoad = Module._load;
    const savedEnv = {
        LOCALAPPDATA: process.env.LOCALAPPDATA,
        APPDATA: process.env.APPDATA,
        USERPROFILE: process.env.USERPROFILE,
        HOME: process.env.HOME,
        ProgramData: process.env.ProgramData,
        ALLUSERSPROFILE: process.env.ALLUSERSPROFILE
    };
    const emptyHome = tmp('empty-home');
    fs.mkdirSync(emptyHome, { recursive: true });
    process.env.LOCALAPPDATA = emptyHome;
    process.env.APPDATA = emptyHome;
    process.env.USERPROFILE = emptyHome;
    process.env.HOME = emptyHome;
    process.env.ProgramData = emptyHome;
    process.env.ALLUSERSPROFILE = emptyHome;
    delete global.__claudeRtlLoader;
    Module._load = function (req, parent, isMain) {
        if (req === 'electron') return { app: appMock };
        return origLoad.call(this, req, parent, isMain);
    };
    try {
        const mod = new Module('mock-launcher.js', module);
        mod.filename = path.join(os.tmpdir(), 'mock-launcher.js');
        mod.paths = Module._nodeModulePaths(os.tmpdir());
        mod._compile(loaderCode, mod.filename);
        assert.strictEqual(typeof handlers['web-contents-created'], 'function');

        const executed = [];
        function makeWc(url) {
            const wcHandlers = {};
            return {
                getURL: () => url,
                isDestroyed: () => false,
                on: (ev, fn) => { wcHandlers[ev] = fn; },
                executeJavaScriptInIsolatedWorld: async (_worldId, scripts) => {
                    executed.push({ url, code: scripts[0].code });
                },
                triggerDomReady: () => wcHandlers['dom-ready'] && wcHandlers['dom-ready']()
            };
        }

        const claudeWc = makeWc('https://claude.ai/chat/123');
        const badWc = makeWc('https://evil.example.com/');
        handlers['web-contents-created']({}, claudeWc);
        handlers['web-contents-created']({}, badWc);
        claudeWc.triggerDomReady();
        badWc.triggerDomReady();

        assert.strictEqual(executed.length, 1);
        assert.match(executed[0].code, /__claudeRtlRuntimeCfg.*"fontName":"Sahel"/);

        // Missing plugin file should fail gracefully without throwing.
        fs.unlinkSync(pluginFile);
        claudeWc.triggerDomReady();
        assert.strictEqual(executed.length, 1);
    } finally {
        Module._load = origLoad;
        delete global.__claudeRtlLoader;
        for (const [k, v] of Object.entries(savedEnv)) {
            if (v === undefined) delete process.env[k];
            else process.env[k] = v;
        }
    }
});

test('asar-inject --main-loader hooks package.json main, strips v2 legacy preloads, and reports plugin status', () => {
    const loaderApi = require(path.join(TOOLS, 'loader-template.js'));
    const loaderFile = tmp('thin-loader.js');
    fs.writeFileSync(loaderFile, loaderApi.buildLoaderCode(), 'utf8');

    const src = tmp('v2-app.asar');
    const out1 = tmp('plugin1.asar');
    const out2 = tmp('plugin2.asar');
    writeAsar(src, {
        'package.json': JSON.stringify({ name: '@ant/desktop', main: '.vite/build/launcher.js' }),
        '.vite/build/launcher.js': '"use strict";console.log("launcher");',
        '.vite/build/mainView.js': '"use strict";\n// --- CLAUDE PERSIAN RTL (VAZIRMATN) START ---\nconsole.log("old");\n// --- CLAUDE PERSIAN RTL (VAZIRMATN) END ---\nconsole.log("orig");'
    });

    const h1 = execFileSync(process.execPath, [path.join(TOOLS, 'asar-inject.js'), '--main-loader', src, out1, loaderFile], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe']
    }).trim();
    const h2 = execFileSync(process.execPath, [path.join(TOOLS, 'asar-inject.js'), '--main-loader', out1, out2, loaderFile], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe']
    }).trim();
    assert.strictEqual(h1, h2, '--main-loader must be idempotent');

    const a = readAsar(out2);
    const launcher = a.get('.vite/build/launcher.js');
    assert.ok(launcher.includes(loaderApi.LOADER_START));
    assert.ok(launcher.endsWith('console.log("launcher");'));
    assert.strictEqual(launcher.split(loaderApi.LOADER_START).length, 2);
    assert.ok(!a.get('.vite/build/mainView.js').includes('CLAUDE PERSIAN RTL (VAZIRMATN) START'), 'v2 payload stripped');
    assert.ok(a.get('.vite/build/mainView.js').includes('console.log("orig");'));

    assert.strictEqual(execFileSync(process.execPath, [path.join(TOOLS, 'asar-util.js'), 'status', out2], { encoding: 'utf8' }).trim(), 'plugin');
    assert.strictEqual(execFileSync(process.execPath, [path.join(TOOLS, 'asar-util.js'), 'main-entry', out2], { encoding: 'utf8' }).trim(), '.vite/build/launcher.js');
});

test('guard-task builds valid Task Scheduler XML for Admin SYSTEM and Standalone User modes', () => {
    const guardTask = require(path.join(TOOLS, 'guard-task.js'));
    const adminXml = guardTask.buildTaskXml({
        scriptPath: 'C:\\ProgramData\\claude-rtl\\bin\\Patch-ClaudeRTL.ps1',
        runtimeDir: 'C:\\Users\\Test & User\\AppData\\Local\\claude-rtl',
        configPath: 'C:\\Users\\Test & User\\AppData\\Roaming\\claude-rtl\\config.json',
        isAdmin: true
    });
    assert.ok(adminXml.includes('<UserId>S-1-5-18</UserId>'));
    assert.ok(adminXml.includes('<RunLevel>HighestAvailable</RunLevel>'));
    assert.ok(adminXml.includes('EventID=400'));
    assert.ok(adminXml.includes('PackageDisplayName'));
    assert.ok(adminXml.includes('Test &amp; User'), 'XML special characters must be escaped');
    assert.ok(adminXml.includes('-GuardRun'));

    const userXml = guardTask.buildTaskXml({
        scriptPath: 'C:\\Local\\bin\\Patch-ClaudeRTL.ps1',
        runtimeDir: 'C:\\Local\\claude-rtl',
        configPath: 'C:\\Roaming\\claude-rtl\\config.json',
        isAdmin: false,
        userSidOrName: 'PC\\Tester'
    });
    assert.ok(userXml.includes('<LogonType>InteractiveToken</LogonType>'));
    assert.ok(userXml.includes('<RunLevel>LeastPrivilege</RunLevel>'));
    assert.ok(userXml.includes('<UserId>PC\\Tester</UserId>'));
});

test('Patch-ClaudeRTL.ps1 -SyncPluginOnly and -GuardRun work in an isolated fake Claude directory', () => {
    if (process.platform !== 'win32') return;
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'crtl-e2e-'));
    try {
        const fakeApp = path.join(base, 'FakeClaude');
        const resDir = path.join(fakeApp, 'resources');
        fs.mkdirSync(resDir, { recursive: true });
        const asarPath = path.join(resDir, 'app.asar');
        const exePath = path.join(fakeApp, 'claude.exe');
        writeAsar(asarPath, {
            'package.json': JSON.stringify({ name: '@ant/desktop', main: '.vite/build/launcher.js' }),
            '.vite/build/launcher.js': '"use strict";console.log("fake");'
        });
        const origHash = readAsar(asarPath).headerHash;
        fs.writeFileSync(exePath, 'MZ....' + origHash + '....', 'latin1');

        const rtDir = path.join(base, 'runtime');
        const cfgFile = path.join(base, 'config.json');
        const psScript = path.join(ROOT, 'Patch-ClaudeRTL.ps1');

        const syncRes = spawnSync('powershell.exe', [
            '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psScript,
            '-SyncPluginOnly', '-Silent', '-Preset', 'full-fa', '-Font', 'Estedad',
            '-RuntimeDir', rtDir, '-ConfigFile', cfgFile
        ], { encoding: 'utf8' });
        assert.strictEqual(syncRes.status, 0, syncRes.stdout + syncRes.stderr);
        const pluginFile = path.join(rtDir, 'plugin', 'claude-rtl.js');
        assert.ok(fs.existsSync(pluginFile), 'independent plugin created');
        assert.match(fs.readFileSync(pluginFile, 'utf8'), /"fontName":"Estedad"/);

        const guardRes = spawnSync('powershell.exe', [
            '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psScript,
            '-GuardRun', '-Silent', '-NoRestart',
            '-ClaudePath', fakeApp, '-RuntimeDir', rtDir, '-ConfigFile', cfgFile
        ], { encoding: 'utf8' });
        assert.strictEqual(guardRes.status, 0, guardRes.stdout + guardRes.stderr);
        assert.strictEqual(execFileSync(process.execPath, [path.join(TOOLS, 'asar-util.js'), 'status', asarPath], { encoding: 'utf8' }).trim(), 'plugin');
        assert.ok(fs.existsSync(asarPath + '.fa-orig'), 'backup saved during GuardRun');
        const stateObj = JSON.parse(fs.readFileSync(path.join(rtDir, 'guard-state.json'), 'utf8'));
        assert.strictEqual(stateObj.state, 'synced');

        // Second GuardRun should short-circuit as already-active
        const guardRes2 = spawnSync('powershell.exe', [
            '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psScript,
            '-GuardRun', '-Silent', '-NoRestart',
            '-ClaudePath', fakeApp, '-RuntimeDir', rtDir, '-ConfigFile', cfgFile
        ], { encoding: 'utf8' });
        assert.strictEqual(guardRes2.status, 0);
        const stateObj2 = JSON.parse(fs.readFileSync(path.join(rtDir, 'guard-state.json'), 'utf8'));
        assert.strictEqual(stateObj2.state, 'already-active');
    } finally {
        fs.rmSync(base, { recursive: true, force: true });
    }
});
