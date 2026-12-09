// Unit & HTTP integration tests for the zero-dependency GUI installer.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const { FREE_FONT_CATALOG, getFontInstallPsScript, createGuiServer, buildPatchArgs, buildBrowserLaunchArgs, buildElevatedWrapperScript, normalizePsLogLines, summarizeLogs } = require(path.join(ROOT, 'tools', 'gui-installer.js'));
const fs = require('fs');
const os = require('os');

test('font install PowerShell script parses cleanly in PowerShell 5.1 and compiles CrtlFontNative', () => {
    const script = getFontInstallPsScript();
    const csMatch = script.match(/\$cs = @'\r?\n([\s\S]+?)\r?\n'@/);
    assert.ok(csMatch && script.includes('CrtlFontNative'), 'C# here-string and CrtlFontNative present');
    if (process.platform !== 'win32') return;

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'crtl-ps-test-'));
    const psFile = path.join(tmpDir, 'install-font.ps1');
    try {
        fs.writeFileSync(psFile, script, 'utf8');
        const parseCheck = spawnSync('powershell.exe', [
            '-NoProfile', '-Command',
            '$err = $null; [System.Management.Automation.Language.Parser]::ParseFile($env:CRTL_PS, [ref]$null, [ref]$err) | Out-Null; if ($err.Count) { $err | Format-List; exit 1 }'
        ], { env: Object.assign({}, process.env, { CRTL_PS: psFile }), encoding: 'utf8' });
        assert.strictEqual(parseCheck.status, 0, 'PS 5.1 parse failed: ' + parseCheck.stdout + parseCheck.stderr);

        // Extract and compile only the C# Add-Type snippet in PowerShell 5.1.
        const compileCheck = spawnSync('powershell.exe', [
            '-NoProfile', '-Command',
            'Add-Type -TypeDefinition $env:CRTL_CS; [void][CrtlFontNative]'
        ], { env: Object.assign({}, process.env, { CRTL_CS: csMatch[1] }), encoding: 'utf8' });
        assert.strictEqual(compileCheck.status, 0, 'Add-Type compile failed: ' + compileCheck.stderr);
    } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
    }
});

test('FREE_FONT_CATALOG contains 8 free Persian fonts and excludes Tahoma/Segoe UI', () => {
    const expected = ['Vazirmatn', 'Estedad', 'Shabnam', 'Sahel', 'Mikhak', 'Samim', 'Parastoo', 'Tanha'];
    for (const f of expected) assert.ok(FREE_FONT_CATALOG[f], 'missing free font ' + f);
    assert.strictEqual(FREE_FONT_CATALOG.Tahoma, undefined);
    assert.strictEqual(FREE_FONT_CATALOG['Segoe UI'], undefined);
});

test('gui-installer and gui app.js pass syntax checks', () => {
    for (const rel of ['tools/gui-installer.js', 'src/gui/app.js']) {
        const r = spawnSync(process.execPath, ['--check', path.join(ROOT, rel)]);
        assert.strictEqual(r.status, 0, rel + ' failed syntax check: ' + String(r.stderr));
    }
});

test('buildPatchArgs maps preset and customization options safely', () => {
    const args = buildPatchArgs('install', {
        noRestart: true,
        config: {
            preset: 'full-fa',
            defaults: {
                fontName: 'Estedad',
                monoFont: 'JetBrains Mono',
                lineHeight: 2.1,
                textScale: 110,
                inputDir: 'rtl',
                mirror: true,
                localizeUi: true,
                persianDigits: true,
                accentMode: 'blue',
                panelLang: 'en'
            }
        }
    });
    assert.ok(args.includes('-Silent'));
    assert.ok(args.includes('-NoRestart'));
    assert.ok(args.includes('-Preset') && args.includes('full-fa'));
    assert.ok(args.includes('-Mode') && args.includes('full'));
    assert.ok(args.includes('-Font') && args.includes('Estedad'));
    assert.ok(args.includes('-MonoFont') && args.includes('JetBrains Mono'));
    assert.ok(args.includes('-LocalizeUi'));
    assert.ok(args.includes('-PersianDigits'));

    const noGuardArgs = buildPatchArgs('install', { autoGuard: false, config: { preset: 'standard' } });
    assert.ok(noGuardArgs.includes('-NoAutoGuard'));

    const syncArgs = buildPatchArgs('sync-plugin', { config: { preset: 'standard' } });
    assert.ok(syncArgs.includes('-SyncPluginOnly'));
});

test('GUI HTTP server enforces tokens, serves offline UI, and returns system state', async () => {
    const gui = createGuiServer({ autoShutdown: false });
    const info = await gui.start(0);
    try {
        const htmlRes = await fetch(info.url);
        assert.strictEqual(htmlRes.status, 200);
        const csp = htmlRes.headers.get('content-security-policy') || '';
        assert.match(csp, /default-src 'self'/);
        assert.match(csp, /script-src 'self'(?!\s*'unsafe-inline')/);
        const html = await htmlRes.text();
        assert.ok(html.includes(info.token), 'session token injected');
        assert.ok(html.includes('<dialog id="confirm-modal"'), 'native pre-install running modal present');
        assert.ok(html.includes('id="action-status-bar"'), 'live action status banner present');
        assert.ok(html.includes('id="log-tab-badge"'), 'log tab badge present');
        assert.ok(html.includes('id="exec-log"'), 'structured execution log container present');
        assert.ok(html.includes('id="post-action-card"'), 'post-install launch/safe-test card present');
        assert.ok(html.includes('id="btn-launch-claude"'));
        assert.ok(html.includes('id="btn-close-claude"'));
        assert.ok(html.includes('id="btn-suggest-dry-run"'));
        assert.ok(html.includes('id="guard-pill"'));
        assert.ok(html.includes('id="sw-auto-guard"'));
        assert.ok(html.includes('href="/favicon.svg"'));
        assert.ok(html.includes('href="/icon-128.png"'));
        assert.ok(html.includes('translate="no"'));
        assert.ok(html.includes('content="notranslate"'));
        assert.doesNotMatch(html, /https?:\/\//i, 'GUI HTML must be 100% offline with zero external URLs');
        assert.doesNotMatch(html, /[\uD83C-\uDBFF][\uDC00-\uDFFF]/, 'GUI HTML must use SVG icons, not emojis');

        const cssRes = await fetch(info.url + 'app.css');
        assert.strictEqual(cssRes.status, 200);
        assert.match(cssRes.headers.get('content-type') || '', /text\/css/);

        const jsRes = await fetch(info.url + 'app.js');
        assert.strictEqual(jsRes.status, 200);
        assert.match(jsRes.headers.get('content-type') || '', /javascript/);

        const svgRes = await fetch(info.url + 'favicon.svg');
        assert.strictEqual(svgRes.status, 200);
        assert.match(svgRes.headers.get('content-type') || '', /image\/svg\+xml/);

        const pngRes = await fetch(info.url + 'icon-128.png');
        assert.strictEqual(pngRes.status, 200);
        assert.match(pngRes.headers.get('content-type') || '', /image\/png/);
        assert.ok((await pngRes.arrayBuffer()).byteLength > 200);

        const icoRes = await fetch(info.url + 'favicon.ico');
        assert.strictEqual(icoRes.status, 200);
        assert.match(icoRes.headers.get('content-type') || '', /image\/x-icon/);
        assert.ok((await icoRes.arrayBuffer()).byteLength > 200);

        const stateRes = await fetch(info.url + 'api/state');
        assert.strictEqual(stateRes.status, 200);
        const state = await stateRes.json();
        assert.ok(state.version);
        assert.ok(state.claude && typeof state.claude.found === 'boolean');
        assert.strictEqual(typeof state.claude.isRunning, 'boolean');
        assert.ok(Array.isArray(state.fonts));
        assert.ok(Array.isArray(state.freeFonts) && state.freeFonts.length === 8);
        assert.ok(!state.fonts.some(f => f.family === 'Tahoma' || f.family === 'Segoe UI'));
        assert.ok(state.presets && state.presets['full-fa']);
        assert.ok(state.defaults && state.defaults.fontName);
        assert.strictEqual(typeof state.pluginInstalled, 'boolean');
        assert.ok(state.guard && typeof state.guard.enabled === 'boolean');

        // Missing CSRF/session token -> 403
        const noTok = await fetch(info.url + 'api/action', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'dry-run' })
        });
        assert.strictEqual(noTok.status, 403);

        const noFontTok = await fetch(info.url + 'api/install-font', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ family: 'Estedad' })
        });
        assert.strictEqual(noFontTok.status, 403);

        const noCloseTok = await fetch(info.url + 'api/close-claude', { method: 'POST' });
        assert.strictEqual(noCloseTok.status, 403);

        const noLaunchTok = await fetch(info.url + 'api/launch-claude', { method: 'POST' });
        assert.strictEqual(noLaunchTok.status, 403);

        // Disallowed font family -> 400
        const badFont = await fetch(info.url + 'api/install-font', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CRTL-Token': info.token },
            body: JSON.stringify({ family: 'Tahoma' })
        });
        assert.strictEqual(badFont.status, 400);

        // Font file endpoint validation & serving
        const badFontFile = await fetch(info.url + 'api/font?family=../evil&weight=400');
        assert.strictEqual(badFontFile.status, 400);
        const missingFontFile = await fetch(info.url + 'api/font?family=NoSuchFont999&weight=400');
        assert.strictEqual(missingFontFile.status, 404);
        if (state.fonts.length) {
            const firstFam = state.fonts[0].family;
            const fontRes = await fetch(info.url + 'api/font?family=' + encodeURIComponent(firstFam) + '&weight=400');
            assert.strictEqual(fontRes.status, 200);
            assert.match(fontRes.headers.get('content-type') || '', /^font\/(ttf|otf)/);
            const buf = await fontRes.arrayBuffer();
            assert.ok(buf.byteLength > 1000, 'served font bytes must be non-empty');
        }

        // Invalid action with valid token -> 400 with structured logs & summary
        const badAct = await fetch(info.url + 'api/action', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CRTL-Token': info.token },
            body: JSON.stringify({ action: 'rm-rf' })
        });
        assert.strictEqual(badAct.status, 400);
        const badJson = await badAct.json();
        assert.strictEqual(badJson.ok, false);
        assert.ok(Array.isArray(badJson.logs) && /^\[err\]/.test(badJson.logs[0]));
        assert.ok(badJson.summary && badJson.summary.level === 'err');
    } finally {
        await gui.close();
    }
});

test('normalizePsLogLines and summarizeLogs classify PowerShell prefixes accurately', () => {
    const raw = [
        '================',
        '[ OK ] Step one succeeded',
        '[ !! ] Minor warning occurred',
        '[FAIL] Critical step failed',
        'Plain informational message',
        ''
    ].join('\n');
    const lines = normalizePsLogLines(raw);
    assert.deepStrictEqual(lines, [
        '[ok] Step one succeeded',
        '[warn] Minor warning occurred',
        '[err] Critical step failed',
        '[info] Plain informational message'
    ]);
    const errSum = summarizeLogs(true, lines, Date.now() - 12);
    assert.strictEqual(errSum.level, 'err');
    assert.strictEqual(errSum.okCount, 1);
    assert.strictEqual(errSum.warnCount, 1);
    assert.strictEqual(errSum.errCount, 1);
    assert.strictEqual(errSum.total, 4);
    assert.ok(typeof errSum.durationMs === 'number' && errSum.durationMs >= 0);

    const warnSum = summarizeLogs(true, ['[ok] Done', '[warn] Watch out'], Date.now());
    assert.strictEqual(warnSum.level, 'warn');

    const okSum = summarizeLogs(true, ['[ok] Done', '[info] Note'], Date.now());
    assert.strictEqual(okSum.level, 'ok');
});

test('buildBrowserLaunchArgs isolates browser profile and enforces compact window size', () => {
    const args = buildBrowserLaunchArgs('http://127.0.0.1:1234/', 'C:\\temp\\prof');
    assert.ok(args.includes('--app=http://127.0.0.1:1234/'));
    assert.ok(args.includes('--user-data-dir=C:\\temp\\prof'));
    assert.ok(args.includes('--window-size=1100,660'));
    assert.ok(args.includes('--no-first-run'));
    assert.ok(args.includes('--no-default-browser-check'));
    assert.ok(args.includes('--disable-features=Translate'));
});

test('buildElevatedWrapperScript executes Patch-ClaudeRTL.ps1 with named args and propagates exit codes', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'crtl-wrap-test-'));
    try {
        const logOk = path.join(tmpDir, 'ok.log');
        const scriptOk = buildElevatedWrapperScript(['-Silent', '-NoRestart', '-Status'], logOk);
        assert.ok(scriptOk.includes('powershell.exe'));
        assert.ok(scriptOk.includes("'-File'"));
        assert.ok(scriptOk.includes("'-Status'"));
        if (process.platform !== 'win32') return;

        const psOk = path.join(tmpDir, 'run-ok.ps1');
        fs.writeFileSync(psOk, scriptOk, 'utf8');
        const rOk = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psOk], { encoding: 'utf8' });
        const outOk = fs.existsSync(logOk) ? fs.readFileSync(logOk, 'utf8') : '';
        assert.strictEqual(rOk.status, 0, 'valid wrapper should exit 0; log=' + outOk);
        assert.doesNotMatch(outOk, /ParameterBindingValidationException/);

        const logBad = path.join(tmpDir, 'bad.log');
        const psBad = path.join(tmpDir, 'run-bad.ps1');
        fs.writeFileSync(psBad, buildElevatedWrapperScript(['-DefinitelyInvalidSwitch'], logBad), 'utf8');
        const rBad = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psBad], { encoding: 'utf8' });
        assert.notStrictEqual(rBad.status, 0, 'invalid switch must return non-zero exit code');
    } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
    }
});
