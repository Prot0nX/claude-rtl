#!/usr/bin/env node
// Local zero-dependency GUI installer server for claude-rtl.
// Serves src/gui/* on 127.0.0.1 and launches Edge/Chrome in --app mode.
//
// usage: node tools/gui-installer.js [--port <n>] [--no-open]
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { execFileSync, spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const GUI_DIR = path.join(ROOT, 'src', 'gui');
const PATCH_SCRIPT = path.join(ROOT, 'Patch-ClaudeRTL.ps1');
const UTIL_SCRIPT = path.join(ROOT, 'tools', 'asar-util.js');
const cfgApi = require(path.join(ROOT, 'src', 'payload', 'config.js'));

const FREE_FONT_CATALOG = {
    Vazirmatn: { repo: 'rastikerdar/vazirmatn', license: 'SIL OFL' },
    Estedad: { repo: 'aminabedi68/Estedad', license: 'SIL OFL' },
    Shabnam: { repo: 'rastikerdar/shabnam-font', license: 'SIL OFL' },
    Sahel: { repo: 'rastikerdar/sahel-font', license: 'SIL OFL' },
    Mikhak: { repo: 'aminabedi68/Mikhak', license: 'SIL OFL' },
    Samim: { repo: 'rastikerdar/samim-font', license: 'SIL OFL' },
    Parastoo: { repo: 'rastikerdar/parastoo-font', license: 'SIL OFL' },
    Tanha: { repo: 'rastikerdar/tanha-font', license: 'SIL OFL' }
};

const CURATED_FONTS = [
    'Vazirmatn', 'Estedad', 'Shabnam', 'Sahel', 'Mikhak', 'Samim', 'Parastoo', 'Tanha',
    'Vazirmatn FD', 'Vazirmatn NL', 'Vazir', 'Dana', 'Yekan Bakh', 'YekanBakh',
    'B Yekan', 'IRANSansX', 'IRANYekan', 'Nahid', 'Gandom', 'Lalezar'
];

const CSP = "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' data:; font-src 'self' data:";

function getPkgVersion() {
    try {
        return JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version || '3.0.0';
    } catch (e) {
        return '3.0.0';
    }
}

function getRuntimeDir() {
    const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    return path.join(localAppData, 'claude-rtl');
}

function getPluginFilePath() {
    return path.join(getRuntimeDir(), 'plugin', 'claude-rtl.js');
}

function readGuardState() {
    const stateFile = path.join(getRuntimeDir(), 'guard-state.json');
    try {
        if (!fs.existsSync(stateFile)) return null;
        return JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    } catch (e) {
        return null;
    }
}

function getProfilePath() {
    const appData = process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');
    return path.join(appData, 'claude-rtl', 'config.json');
}

function readSavedProfile(profilePath) {
    try {
        if (!fs.existsSync(profilePath)) return null;
        return JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    } catch (e) {
        return null;
    }
}

function psSingleQuote(s) {
    return "'" + String(s).replace(/'/g, "''") + "'";
}

function inspectSystem(customClaudePath) {
    const psScript = [
        '$ErrorActionPreference = "SilentlyContinue"',
        '$id = [Security.Principal.WindowsIdentity]::GetCurrent()',
        '$isAdmin = (New-Object Security.Principal.WindowsPrincipal $id).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)',
        '$custom = $env:CRTL_CUSTOM_PATH',
        '$claude = $null',
        'function Test-ClaudeDir($d, $kind, $ver, $needsAdmin, $pkgFam, $appId) {',
        '  if (-not $d) { return $null }',
        '  $a = Join-Path $d "resources\\app.asar"; $e = Join-Path $d "claude.exe"',
        '  if ((Test-Path $a) -and (Test-Path $e)) {',
        '    $procs = @(Get-Process -Name "claude" -ErrorAction SilentlyContinue | Where-Object { $_.Path -and $_.Path.StartsWith($d, [StringComparison]::OrdinalIgnoreCase) })',
        '    return @{ found = $true; kind = $kind; version = $ver; appDir = $d; asar = $a; exe = $e; needsAdmin = $needsAdmin; hasBackup = ((Test-Path "$a.fa-orig") -and (Test-Path "$e.fa-orig")); isRunning = ($procs.Count -gt 0); runningCount = $procs.Count; packageFamily = $pkgFam; appId = $appId }',
        '  }',
        '  return $null',
        '}',
        'if ($custom) {',
        '  $na = ($custom -like "*\\WindowsApps\\*") -or ($custom -like "$env:ProgramFiles*")',
        '  $claude = Test-ClaudeDir $custom "Custom" "custom" $na "" ""',
        '  if (-not $claude) { $claude = Test-ClaudeDir (Join-Path $custom "app") "Custom" "custom" $na "" "" }',
        '}',
        'if (-not $claude) {',
        '  try {',
        '    $pkg = Get-AppxPackage -Name "Claude" | Sort-Object { [version]$_.Version } -Descending | Select-Object -First 1',
        '    if ($pkg) {',
        '      $appId = (Get-AppxPackageManifest $pkg).Package.Applications.Application | Select-Object -First 1 -ExpandProperty Id',
        '      $claude = Test-ClaudeDir (Join-Path $pkg.InstallLocation "app") "MSIX" ([string]$pkg.Version) $true ([string]$pkg.PackageFamilyName) ([string]$appId)',
        '    }',
        '  } catch {}',
        '}',
        'if (-not $claude) {',
        '  $sq = Join-Path $env:LOCALAPPDATA "AnthropicClaude"',
        '  if (Test-Path $sq) {',
        '    $dirs = Get-ChildItem -Path $sq -Directory -Filter "app-*" | Sort-Object { try { [version]($_.Name -replace "^app-", "") } catch { [version]"0.0.0" } } -Descending',
        '    foreach ($d in $dirs) {',
        '      $claude = Test-ClaudeDir $d.FullName "Standalone" ($d.Name -replace "^app-", "") $false "" ""',
        '      if ($claude) { break }',
        '    }',
        '  }',
        '}',
        'if (-not $claude) {',
        '  $pd = Join-Path $env:LOCALAPPDATA "Programs\\claude"',
        '  $claude = Test-ClaudeDir $pd "Standalone" "local" $false "" ""',
        '}',
        'if (-not $claude) { $claude = @{ found = $false; kind = "None"; version = ""; appDir = ""; asar = ""; exe = ""; needsAdmin = $false; hasBackup = $false; isRunning = $false; runningCount = 0 } }',
        '$entries = @()',
        'foreach ($k in @("HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Fonts", "HKCU:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Fonts")) {',
        '  $props = Get-ItemProperty -Path $k',
        '  if (-not $props) { continue }',
        '  foreach ($p in $props.PSObject.Properties) {',
        '    if ($p.Name -match "^PS(Path|ParentPath|ChildName|Drive|Provider)$") { continue }',
        '    $entries += @{ name = [string]$p.Name; file = [string]$p.Value }',
        '  }',
        '}',
        '$curated = @(' + CURATED_FONTS.map(psSingleQuote).join(',') + ')',
        '$fonts = @()',
        '$fontFiles = @{}',
        'function Resolve-FontPath($val) {',
        '  if (-not $val) { return "" }',
        '  $p = [string]$val',
        '  if (-not [IO.Path]::IsPathRooted($p)) { $p = Join-Path $env:WINDIR ("Fonts\\" + $p) }',
        '  if ($p -match "\\.(ttf|otf)$" -and (Test-Path $p)) { return $p }',
        '  return ""',
        '}',
        'foreach ($f in $curated) {',
        '  $esc = [regex]::Escape($f)',
        '  $hits = @($entries | Where-Object { $_.name -match "^$esc([\\s\\-(\\[]|$)" -or $_.name -eq $f })',
        '  if ($hits.Count -gt 0) {',
        '    $hv = $false; $hs = $false',
        '    foreach ($h in $hits) { if ($h.name -match "Variable" -or $h.file -match "(\\[wght\\]|Variable|VF\\.)") { $hv = $true } else { $hs = $true } }',
        '    $mode = if ($hv -and -not $hs) { "variable" } elseif ($hs -and -not $hv) { "static" } else { "auto" }',
        '    $fonts += @{ family = $f; variable = $mode }',
        '    $resolvedHits = @($hits | ForEach-Object {',
        '      $fp = Resolve-FontPath $_.File',
        '      if (-not $fp) { $fp = Resolve-FontPath $_.file }',
        '      @{ name = [string]$_.name; file = [string]$_.file; path = $fp }',
        '    } | Where-Object { $_.path })',
        '    $regHit = $resolvedHits | Where-Object { $_.name -match "Regular" -or $_.name -match "^$esc\\s*\\(" } | Select-Object -First 1',
        '    if (-not $regHit) { $regHit = $resolvedHits | Select-Object -First 1 }',
        '    $boldHit = $resolvedHits | Where-Object { $_.name -match "\\bBold\\b" -and $_.name -notmatch "(Semi|Extra|Ultra)" } | Select-Object -First 1',
        '    if (-not $boldHit) { $boldHit = $regHit }',
        '    $fontFiles[$f] = @{ "400" = [string]$regHit.path; "700" = [string]$boldHit.path }',
        '  }',
        '}',
        '$guardTask = @{ registered = $false; enabled = $false; taskState = "Missing" }',
        'try {',
        '  if (Get-Command Get-ScheduledTask -ErrorAction SilentlyContinue) {',
        '    $gt = Get-ScheduledTask -TaskName "ClaudeRTL-AutoGuard" -ErrorAction SilentlyContinue',
        '    if ($gt) { $st = [string]$gt.State; $guardTask = @{ registered = $true; enabled = ($st -ne "Disabled"); taskState = $st } }',
        '  } else {',
        '    & schtasks.exe /Query /TN "ClaudeRTL-AutoGuard" >$null 2>&1',
        '    if ($LASTEXITCODE -eq 0) { $guardTask = @{ registered = $true; enabled = $true; taskState = "Ready" } }',
        '  }',
        '} catch {}',
        '@{ isAdmin = [bool]$isAdmin; claude = $claude; fonts = $fonts; fontFiles = $fontFiles; guardTask = $guardTask } | ConvertTo-Json -Depth 5 -Compress'
    ].join('\n');

    try {
        const env = Object.assign({}, process.env, { CRTL_CUSTOM_PATH: customClaudePath || '' });
        const raw = execFileSync('powershell.exe', ['-NoProfile', '-Command', psScript], {
            encoding: 'utf8',
            env: env,
            timeout: 12000,
            windowsHide: true
        }).trim();
        return JSON.parse(raw);
    } catch (e) {
        return {
            isAdmin: false,
            claude: { found: false, kind: 'None', version: '', appDir: '', asar: '', exe: '', needsAdmin: false, hasBackup: false, isRunning: false, runningCount: 0 },
            fonts: [],
            inspectError: String(e && e.message ? e.message : e)
        };
    }
}

function isAllowedFontPath(filePath) {
    if (!filePath || typeof filePath !== 'string' || !/\.(ttf|otf)$/i.test(filePath)) return false;
    const resolved = path.resolve(filePath).toLowerCase();
    const winFonts = path.resolve(path.join(process.env.WINDIR || 'C:\\Windows', 'Fonts')).toLowerCase() + path.sep;
    const userFonts = path.resolve(path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'Windows', 'Fonts')).toLowerCase() + path.sep;
    return (resolved.startsWith(winFonts) || resolved.startsWith(userFonts)) && fs.existsSync(resolved);
}

let cachedFontFiles = {};

function resolveArbitraryFontFile(family, weight) {
    const ps = [
        '$ErrorActionPreference = "SilentlyContinue"',
        '$f = $env:CRTL_FONT_QUERY; $esc = [regex]::Escape($f); $w = $env:CRTL_FONT_WEIGHT',
        '$entries = @()',
        'foreach ($k in @("HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Fonts", "HKCU:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Fonts")) {',
        '  $props = Get-ItemProperty -Path $k',
        '  if (-not $props) { continue }',
        '  foreach ($p in $props.PSObject.Properties) {',
        '    if ($p.Name -match "^PS(Path|ParentPath|ChildName|Drive|Provider)$") { continue }',
        '    if ($p.Name -match "^$esc([\\s\\-(\\[]|$)" -or $p.Name -eq $f) { $entries += @{ name = [string]$p.Name; file = [string]$p.Value } }',
        '  }',
        '}',
        'function Resolve-FontPath($val) {',
        '  if (-not $val) { return "" }',
        '  $p = [string]$val',
        '  if (-not [IO.Path]::IsPathRooted($p)) {',
        '    $u = Join-Path $env:LOCALAPPDATA ("Microsoft\\Windows\\Fonts\\" + $p)',
        '    $w = Join-Path $env:WINDIR ("Fonts\\" + $p)',
        '    $p = if (Test-Path $u) { $u } else { $w }',
        '  }',
        '  if ($p -match "\\.(ttf|otf)$" -and (Test-Path $p)) { return $p }',
        '  return ""',
        '}',
        '$resolvedEntries = @($entries | ForEach-Object { @{ name = $_.name; path = (Resolve-FontPath $_.file) } } | Where-Object { $_.path })',
        'if (-not $resolvedEntries.Count) { exit 0 }',
        'if ($w -eq "700") { $hit = $resolvedEntries | Where-Object { $_.name -match "\\bBold\\b" -and $_.name -notmatch "(Semi|Extra|Ultra)" } | Select-Object -First 1 }',
        'if (-not $hit) { $hit = $resolvedEntries | Where-Object { $_.name -match "Regular" -or $_.name -match "^$esc\\s*\\(" } | Select-Object -First 1 }',
        'if (-not $hit) { $hit = $resolvedEntries | Select-Object -First 1 }',
        'Write-Output $hit.path'
    ].join('\n');
    try {
        const out = execFileSync('powershell.exe', ['-NoProfile', '-Command', ps], {
            encoding: 'utf8',
            env: Object.assign({}, process.env, { CRTL_FONT_QUERY: family, CRTL_FONT_WEIGHT: weight }),
            timeout: 8000,
            windowsHide: true
        }).trim();
        return isAllowedFontPath(out) ? path.resolve(out) : null;
    } catch (e) {
        return null;
    }
}

function getFontFile(family, weight) {
    if (cachedFontFiles[family] && cachedFontFiles[family][weight] && isAllowedFontPath(cachedFontFiles[family][weight])) {
        return path.resolve(cachedFontFiles[family][weight]);
    }
    const found = resolveArbitraryFontFile(family, weight);
    if (found) {
        cachedFontFiles[family] = cachedFontFiles[family] || {};
        cachedFontFiles[family][weight] = found;
    }
    return found;
}

function collectState(customClaudePath) {
    const sys = inspectSystem(customClaudePath);
    if (sys && sys.fontFiles && typeof sys.fontFiles === 'object') {
        cachedFontFiles = sys.fontFiles;
    }
    let patchStatus = 'not-found';
    if (sys.claude && sys.claude.found && sys.claude.asar) {
        try {
            patchStatus = execFileSync(process.execPath, [UTIL_SCRIPT, 'status', sys.claude.asar], {
                encoding: 'utf8',
                timeout: 5000,
                stdio: ['ignore', 'pipe', 'pipe']
            }).trim() || 'unknown';
        } catch (e) {
            patchStatus = 'unknown';
        }
    }
    sys.claude.patchStatus = patchStatus;

    const configPath = getProfilePath();
    const profile = readSavedProfile(configPath);
    const installedFonts = sys.fonts || [];
    const installedMap = {};
    installedFonts.forEach(function (f) { installedMap[f.family] = f; });
    const installedFontNames = installedFonts.map(function (f) { return f.family; });
    const freeFonts = Object.keys(FREE_FONT_CATALOG).map(function (family) {
        const hit = installedMap[family];
        return {
            family: family,
            repo: FREE_FONT_CATALOG[family].repo,
            license: FREE_FONT_CATALOG[family].license,
            installed: !!hit,
            variable: hit ? hit.variable : null
        };
    });
    const defaults = cfgApi.buildDefaults(profile ? Object.assign({}, profile, { installedFonts: installedFontNames }) : { installedFonts: installedFontNames });

    const pluginPath = getPluginFilePath();
    const pluginInstalled = fs.existsSync(pluginPath);
    const guardState = readGuardState();
    const guardTask = (sys && sys.guardTask) || { registered: false, enabled: false, taskState: 'Missing' };
    const guard = {
        registered: !!guardTask.registered,
        enabled: !!guardTask.enabled,
        taskState: guardTask.taskState || 'Missing',
        state: (guardState && guardState.state) || (guardTask.enabled ? 'ready' : 'disabled'),
        lastVersion: (guardState && guardState.lastVersion) || '',
        pendingVersion: (guardState && guardState.pendingVersion) || '',
        lastRun: (guardState && guardState.lastRun) || '',
        runtimeDir: getRuntimeDir(),
        pluginPath: pluginPath
    };

    return {
        version: getPkgVersion(),
        isAdmin: !!sys.isAdmin,
        claude: sys.claude,
        pluginInstalled: pluginInstalled,
        guard: guard,
        fonts: installedFonts,
        freeFonts: freeFonts,
        profile: profile,
        configPath: configPath,
        presets: cfgApi.PRESETS,
        defaults: defaults,
        inspectError: sys.inspectError || null
    };
}

function buildPatchArgs(action, body) {
    const args = ['-Silent'];
    if (body.claudePath) args.push('-ClaudePath', body.claudePath);
    if (body.noRestart) args.push('-NoRestart');

    if (action === 'restore') {
        args.push('-Restore');
        return args;
    }

    if (action === 'sync-plugin') {
        args.push('-SyncPluginOnly');
    } else if (action === 'dry-run') {
        args.push('-DryRun');
    }

    const rawCfg = body.config && typeof body.config === 'object' ? body.config : {};
    const preset = (typeof rawCfg.preset === 'string' && cfgApi.PRESETS[rawCfg.preset]) ? rawCfg.preset : 'standard';
    const d = cfgApi.cleanSettings(rawCfg.defaults || rawCfg, cfgApi.buildDefaults({ preset: preset }));
    const autoGuard = body.autoGuard === false || rawCfg.autoGuard === false ? false : true;

    args.push('-Preset', preset);
    args.push('-Mode', d.mirror ? 'full' : 'content');
    args.push('-Font', d.fontName);
    args.push('-InputDir', d.inputDir);
    if (d.monoFont) args.push('-MonoFont', d.monoFont);
    args.push('-LineHeight', String(d.lineHeight));
    args.push('-TextScale', String(d.textScale));
    args.push('-Accent', d.accentMode);
    args.push('-PanelLang', d.panelLang);
    args.push(d.localizeUi ? '-LocalizeUi' : '-NoLocalizeUi');
    args.push(d.persianDigits ? '-PersianDigits' : '-NoPersianDigits');
    if (!autoGuard) args.push('-NoAutoGuard');
    return args;
}

function runDirectPowershell(args) {
    return new Promise(function (resolve) {
        const psArgs = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', PATCH_SCRIPT].concat(args);
        const child = spawn('powershell.exe', psArgs, { windowsHide: true });
        let log = '';
        child.stdout.on('data', function (d) { log += d.toString('utf8'); });
        child.stderr.on('data', function (d) { log += d.toString('utf8'); });
        child.on('error', function (err) {
            resolve({ ok: false, exitCode: 1, log: String(err && err.message ? err.message : err) });
        });
        child.on('close', function (code) {
            resolve({ ok: code === 0, exitCode: code == null ? 1 : code, log: log });
        });
    });
}

function buildElevatedWrapperScript(args, logFile) {
    const allArgs = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', PATCH_SCRIPT].concat(args || []);
    const psArray = allArgs.map(psSingleQuote).join(', ');
    return [
        '$ErrorActionPreference = "Continue"',
        '$psArgs = @(' + psArray + ')',
        '& powershell.exe @psArgs *>&1 | Out-File -FilePath ' + psSingleQuote(logFile) + ' -Encoding utf8',
        '$code = if ($null -ne $LASTEXITCODE) { [int]$LASTEXITCODE } else { 1 }',
        'exit $code'
    ].join('\r\n');
}

function runElevatedPowershell(args) {
    return new Promise(function (resolve) {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'claude-rtl-uac-'));
        const wrapper = path.join(dir, 'run.ps1');
        const logFile = path.join(dir, 'run.log');
        const content = buildElevatedWrapperScript(args, logFile);
        fs.writeFileSync(wrapper, content, 'utf8');

        const cmd = [
            '$ErrorActionPreference = "Stop"',
            'try {',
            '  $p = Start-Process -FilePath "powershell.exe" -ArgumentList @("-NoProfile","-ExecutionPolicy","Bypass","-File",$env:CRTL_WRAPPER) -Verb RunAs -PassThru -Wait',
            '  exit $p.ExitCode',
            '} catch {',
            '  if ($_.Exception.NativeErrorCode -eq 1223) { exit 1223 }',
            '  Write-Error $_.Exception.Message',
            '  exit 1',
            '}'
        ].join('; ');

        const env = Object.assign({}, process.env, { CRTL_WRAPPER: wrapper });
        const child = spawn('powershell.exe', ['-NoProfile', '-Command', cmd], { env: env, windowsHide: true });
        let stderr = '';
        child.stderr.on('data', function (d) { stderr += d.toString('utf8'); });
        child.on('close', function (code) {
            let log = '';
            try {
                if (fs.existsSync(logFile)) log = fs.readFileSync(logFile, 'utf8').replace(/^\uFEFF/, '');
            } catch (e) {}
            try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
            if (code === 1223) {
                resolve({ ok: false, exitCode: 1223, log: 'Administrator elevation was cancelled by the user.' });
                return;
            }
            resolve({ ok: code === 0, exitCode: code == null ? 1 : code, log: log || stderr });
        });
    });
}

function normalizePsLogLines(rawLog) {
    if (!rawLog) return [];
    const lines = String(rawLog).replace(/\r\n/g, '\n').split('\n');
    const out = [];
    for (const raw of lines) {
        const line = raw.trim();
        if (!line || /^[=-]{6,}$/.test(line)) continue;
        let m = /^\[(ok|warn|err|info)\]\s*(.*)$/i.exec(line);
        if (m) {
            out.push('[' + m[1].toLowerCase() + '] ' + m[2]);
            continue;
        }
        m = /^\[\s*OK\s*\]\s*(.*)$/i.exec(line);
        if (m) {
            out.push('[ok] ' + m[1]);
            continue;
        }
        m = /^\[\s*!!\s*\]\s*(.*)$/i.exec(line);
        if (m) {
            out.push('[warn] ' + m[1]);
            continue;
        }
        m = /^\[\s*FAIL\s*\]\s*(.*)$/i.exec(line);
        if (m) {
            out.push('[err] ' + m[1]);
            continue;
        }
        m = /^Error:\s*(.*)$/i.exec(line);
        if (m) {
            out.push('[err] ' + m[1]);
            continue;
        }
        out.push('[info] ' + line);
    }
    return out;
}

function summarizeLogs(ok, logs, startedAt) {
    const items = Array.isArray(logs) ? logs : [];
    let okCount = 0;
    let warnCount = 0;
    let errCount = 0;
    for (const line of items) {
        const s = String(line || '').trim();
        if (s.indexOf('[ok]') === 0) okCount++;
        else if (s.indexOf('[warn]') === 0) warnCount++;
        else if (s.indexOf('[err]') === 0) errCount++;
    }
    const level = (!ok || errCount > 0) ? 'err' : (warnCount > 0 ? 'warn' : 'ok');
    return {
        level: level,
        okCount: okCount,
        warnCount: warnCount,
        errCount: errCount,
        total: items.length,
        durationMs: Math.max(0, Date.now() - (startedAt || Date.now()))
    };
}

async function closeClaudeSafely(customClaudePath) {
    const startedAt = Date.now();
    const pre = collectState(customClaudePath || '');
    if (!pre.claude || !pre.claude.found) {
        const errMsg = 'Claude desktop installation was not found.';
        const logs = ['[err] ' + errMsg];
        return {
            status: 400,
            payload: {
                ok: false,
                action: 'close-claude',
                error: errMsg,
                log: errMsg,
                logs: logs,
                summary: summarizeLogs(false, logs, startedAt),
                state: pre
            }
        };
    }
    if (!pre.claude.isRunning) {
        const msg = '[ OK ] Claude Desktop is not running.';
        const logs = normalizePsLogLines(msg);
        return {
            status: 200,
            payload: {
                ok: true,
                action: 'close-claude',
                closedCount: 0,
                log: msg,
                logs: logs,
                summary: summarizeLogs(true, logs, startedAt),
                state: pre
            }
        };
    }
    const ps = [
        '$ErrorActionPreference = "SilentlyContinue"',
        '$appRoot = $env:CRTL_APP_DIR',
        'function Get-Procs { @(Get-Process -Name "claude" | Where-Object { $_.Path -and $_.Path.StartsWith($appRoot, [StringComparison]::OrdinalIgnoreCase) }) }',
        '$p = Get-Procs',
        'if (-not $p.Count) { Write-Output "CRTL_CLOSED:0"; exit 0 }',
        'foreach ($proc in $p) { try { if ($proc.MainWindowHandle -ne [IntPtr]::Zero) { [void]$proc.CloseMainWindow() } } catch {} }',
        'for ($i = 0; $i -lt 4 -and (Get-Procs).Count; $i++) { Start-Sleep -Milliseconds 500 }',
        '$rem = Get-Procs',
        'if ($rem.Count) {',
        '  foreach ($proc in $rem) { & taskkill.exe /PID $($proc.Id) /T /F 2>$null | Out-Null }',
        '  $rem | Stop-Process -Force',
        '  for ($i = 0; $i -lt 12 -and (Get-Procs).Count; $i++) { Start-Sleep -Milliseconds 500 }',
        '}',
        'if ((Get-Procs).Count) { Write-Output "CRTL_STILL_RUNNING" } else { Write-Output ("CRTL_CLOSED:" + $p.Count) }'
    ].join('\n');
    try {
        const out = execFileSync('powershell.exe', ['-NoProfile', '-Command', ps], {
            encoding: 'utf8',
            env: Object.assign({}, process.env, { CRTL_APP_DIR: pre.claude.appDir }),
            timeout: 15000,
            windowsHide: true,
            stdio: ['ignore', 'pipe', 'pipe']
        }).trim();
        const lastLine = out.split(/\r?\n/).pop() || '';
        const nextState = collectState(customClaudePath || '');
        if (lastLine === 'CRTL_STILL_RUNNING') {
            if (pre.claude.needsAdmin && !pre.isAdmin) {
                const msg = '[ !! ] Claude needs Administrator rights to close; closing during the elevated step.';
                const logs = normalizePsLogLines(msg);
                return {
                    status: 200,
                    payload: {
                        ok: true,
                        action: 'close-claude',
                        deferredToElevated: true,
                        closedCount: 0,
                        log: msg,
                        logs: logs,
                        summary: summarizeLogs(true, logs, startedAt),
                        state: nextState
                    }
                };
            }
            const errMsg = 'Claude Desktop did not close. Close it from the system tray and try again.';
            const logs = ['[err] ' + errMsg];
            return {
                status: 500,
                payload: {
                    ok: false,
                    action: 'close-claude',
                    error: errMsg,
                    log: errMsg,
                    logs: logs,
                    summary: summarizeLogs(false, logs, startedAt),
                    state: nextState
                }
            };
        }
        const m = /^CRTL_CLOSED:(\d+)$/.exec(lastLine);
        const closedCount = m ? Number(m[1]) : (pre.claude.runningCount || 1);
        const msg = '[ OK ] Closed ' + closedCount + ' Claude Desktop process(es) safely.';
        const logs = normalizePsLogLines(msg);
        return {
            status: 200,
            payload: {
                ok: true,
                action: 'close-claude',
                closedCount: closedCount,
                log: msg,
                logs: logs,
                summary: summarizeLogs(true, logs, startedAt),
                state: nextState
            }
        };
    } catch (e) {
        const stderrMsg = e && e.stderr ? String(e.stderr).trim() : '';
        const errMsg = stderrMsg || String(e && e.message ? e.message : e);
        const nextState = collectState(customClaudePath || '');
        const logs = ['[err] ' + errMsg];
        return {
            status: 500,
            payload: {
                ok: false,
                action: 'close-claude',
                error: errMsg,
                log: errMsg,
                logs: logs,
                summary: summarizeLogs(false, logs, startedAt),
                state: nextState
            }
        };
    }
}

async function launchClaudeDesktop(customClaudePath) {
    const startedAt = Date.now();
    const pre = collectState(customClaudePath || '');
    if (!pre.claude || !pre.claude.found) {
        const errMsg = 'Claude desktop installation was not found.';
        const logs = ['[err] ' + errMsg];
        return {
            status: 400,
            payload: {
                ok: false,
                action: 'launch-claude',
                error: errMsg,
                log: errMsg,
                logs: logs,
                summary: summarizeLogs(false, logs, startedAt),
                state: pre
            }
        };
    }
    const env = Object.assign({}, process.env, {
        CRTL_KIND: pre.claude.kind || '',
        CRTL_PKG: pre.claude.packageFamily || '',
        CRTL_APPID: pre.claude.appId || '',
        CRTL_EXE: pre.claude.exe || ''
    });
    const ps = [
        '$ErrorActionPreference = "Stop"',
        'if ($env:CRTL_KIND -eq "MSIX" -and $env:CRTL_PKG -and $env:CRTL_APPID) {',
        '  Start-Process ("shell:AppsFolder\\" + $env:CRTL_PKG + "!" + $env:CRTL_APPID)',
        '} else {',
        '  Start-Process -FilePath $env:CRTL_EXE',
        '}'
    ].join('\n');
    try {
        execFileSync('powershell.exe', ['-NoProfile', '-Command', ps], {
            encoding: 'utf8',
            env: env,
            timeout: 10000,
            windowsHide: true
        });
        const nextState = collectState(customClaudePath || '');
        const msg = '[ OK ] Claude Desktop launched.';
        const logs = normalizePsLogLines(msg);
        return {
            status: 200,
            payload: {
                ok: true,
                action: 'launch-claude',
                log: msg,
                logs: logs,
                summary: summarizeLogs(true, logs, startedAt),
                state: nextState
            }
        };
    } catch (e) {
        const errMsg = String(e && e.message ? e.message : e);
        const logs = ['[err] ' + errMsg];
        return {
            status: 500,
            payload: {
                ok: false,
                action: 'launch-claude',
                error: errMsg,
                log: errMsg,
                logs: logs,
                summary: summarizeLogs(false, logs, startedAt)
            }
        };
    }
}

async function runAction(body) {
    const startedAt = Date.now();
    const action = body && body.action;
    if (action !== 'install' && action !== 'dry-run' && action !== 'restore' && action !== 'sync-plugin') {
        const errMsg = 'Invalid action. Expected install, sync-plugin, dry-run, or restore.';
        const logs = ['[err] ' + errMsg];
        return {
            status: 400,
            payload: {
                ok: false,
                action: action,
                error: errMsg,
                logs: logs,
                summary: summarizeLogs(false, logs, startedAt)
            }
        };
    }

    let claudePath = '';
    if (body.claudePath !== undefined && body.claudePath !== null && body.claudePath !== '') {
        if (typeof body.claudePath !== 'string' || body.claudePath.indexOf('\0') !== -1 || !fs.existsSync(body.claudePath)) {
            const errMsg = 'Provided ClaudePath does not exist.';
            const logs = ['[err] ' + errMsg];
            return {
                status: 400,
                payload: {
                    ok: false,
                    action: action,
                    error: errMsg,
                    logs: logs,
                    summary: summarizeLogs(false, logs, startedAt)
                }
            };
        }
        claudePath = body.claudePath;
    }

    const preState = collectState(claudePath);
    if (action !== 'sync-plugin' && !preState.claude.found) {
        const errMsg = 'Claude desktop installation was not found.';
        const logs = ['[err] ' + errMsg];
        return {
            status: 400,
            payload: {
                ok: false,
                action: action,
                error: errMsg,
                logs: logs,
                summary: summarizeLogs(false, logs, startedAt),
                state: preState
            }
        };
    }

    const desiredGuard = body.autoGuard === false || (body.config && body.config.autoGuard === false) ? false : true;
    const guardMatches = !!(preState.guard && preState.guard.enabled === desiredGuard);
    const canFastSync = action === 'install' && preState.claude && preState.claude.patchStatus === 'plugin' && preState.pluginInstalled && guardMatches;
    const effectiveAction = canFastSync ? 'sync-plugin' : action;

    const args = buildPatchArgs(effectiveAction, {
        claudePath: claudePath,
        noRestart: !!body.noRestart,
        config: body.config,
        autoGuard: desiredGuard
    });
    const needsElevation = effectiveAction !== 'dry-run' && effectiveAction !== 'sync-plugin' && preState.claude.needsAdmin && !preState.isAdmin;
    const res = needsElevation ? await runElevatedPowershell(args) : await runDirectPowershell(args);
    const nextState = collectState(claudePath);
    let ok = !!res.ok;
    let log = res.log || '';
    if (effectiveAction === 'install' && ok && (!nextState.claude || nextState.claude.patchStatus !== 'plugin' || !nextState.pluginInstalled)) {
        ok = false;
        log += '\n[FAIL] Verification failed: loader status is "' + (nextState.claude ? nextState.claude.patchStatus : 'unknown') + '" (expected "plugin").';
    } else if (effectiveAction === 'sync-plugin' && ok && !nextState.pluginInstalled) {
        ok = false;
        log += '\n[FAIL] Verification failed: independent plugin bundle was not written.';
    } else if (effectiveAction === 'restore' && ok && nextState.claude && (nextState.claude.patchStatus === 'plugin' || nextState.claude.patchStatus === 'patched')) {
        ok = false;
        log += '\n[FAIL] Verification failed: app.asar is still patched.';
    }
    const logs = normalizePsLogLines(log);
    if (!ok && logs.length === 0) {
        logs.push('[err] Action failed with exit code ' + (res.exitCode || 1));
    }
    return {
        status: 200,
        payload: {
            ok: ok,
            action: effectiveAction,
            fastSynced: effectiveAction === 'sync-plugin',
            exitCode: ok ? res.exitCode : (res.exitCode || 1),
            log: log,
            logs: logs,
            summary: summarizeLogs(ok, logs, startedAt),
            state: nextState
        }
    };
}

function getFontInstallPsScript() {
    return [
        '$ErrorActionPreference = "Stop"',
        '$extractDir = Join-Path (Split-Path -Parent $env:CRTL_ZIP) "unzipped"',
        'Expand-Archive -Path $env:CRTL_ZIP -DestinationPath $extractDir -Force',
        '$allTtf = @(Get-ChildItem -Path $extractDir -Recurse -File -Filter "*.ttf")',
        'if (-not $allTtf.Count) { throw "No .ttf files found in archive." }',
        '$staticTtf = @($allTtf | Where-Object {',
        '  $p = $_.FullName',
        '  $p -notmatch "(Farsi[-_ ]?Digits|Without[-_ ]?Latin|Non[-_ ]?Latin|[\\\\/_-]WOL([\\\\/_.-]|$)|[\\\\/_-]FD([\\\\/_.-]|$)|[\\\\/_-]UI[-_]|[\\\\/_-]Kufi|[\\\\/_-]RD[-_]|[\\\\/_-]NL[-_]|\\[wght\\]|Variable)"',
        '})',
        'if (-not $staticTtf.Count) { $staticTtf = @($allTtf | Where-Object { $_.FullName -notmatch "(Without[-_ ]?Latin|Farsi[-_ ]?Digits|[\\\\/_-]WOL)" }) }',
        'if (-not $staticTtf.Count) { $staticTtf = $allTtf }',
        '$preferDir = @($staticTtf | Where-Object { $_.FullName -match "[\\\\/](ttf|statics)[\\\\/]" })',
        'if ($preferDir.Count) { $staticTtf = $preferDir }',
        '$destDir = Join-Path $env:LOCALAPPDATA "Microsoft\\Windows\\Fonts"',
        'if (-not (Test-Path $destDir)) { New-Item -ItemType Directory -Path $destDir -Force | Out-Null }',
        '$regKey = "HKCU:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Fonts"',
        'if (-not (Test-Path $regKey)) { New-Item -Path $regKey -Force | Out-Null }',
        'try { Add-Type -AssemblyName PresentationCore } catch {}',
        "$cs = @'",
        'using System;',
        'using System.Runtime.InteropServices;',
        'public class CrtlFontNative {',
        '    [DllImport("gdi32.dll", CharSet = CharSet.Unicode)]',
        '    public static extern int AddFontResourceW(string lpszFilename);',
        '    [DllImport("user32.dll", CharSet = CharSet.Unicode)]',
        '    public static extern IntPtr SendMessageTimeoutW(IntPtr hWnd, uint Msg, UIntPtr wParam, string lParam, uint fuFlags, uint uTimeout, out UIntPtr lpdwResult);',
        '}',
        "'@",
        'Add-Type -TypeDefinition $cs',
        '$count = 0',
        'foreach ($f in $staticTtf) {',
        '  $dst = Join-Path $destDir $f.Name',
        '  Copy-Item -Path $f.FullName -Destination $dst -Force',
        '  $title = [IO.Path]::GetFileNameWithoutExtension($f.Name) -replace "[-_]", " "',
        '  try {',
        '    $gt = New-Object Windows.Media.GlyphTypeface([Uri]::new($dst))',
        '    $en = [Globalization.CultureInfo]::GetCultureInfo("en-US")',
        '    $fam = $gt.FamilyNames[$en]; $face = $gt.FaceNames[$en]',
        '    if ($fam) { $title = if ($face -and $face -ne "Regular") { "$fam $face" } else { $fam } }',
        '  } catch {}',
        '  Set-ItemProperty -Path $regKey -Name "$title (TrueType)" -Value $dst',
        '  [void][CrtlFontNative]::AddFontResourceW($dst)',
        '  $count++',
        '}',
        '$resPtr = [UIntPtr]::Zero',
        '[void][CrtlFontNative]::SendMessageTimeoutW([IntPtr]0xffff, 0x001D, [UIntPtr]::Zero, $null, 2, 1000, [ref]$resPtr)',
        'Write-Output $count'
    ].join('\r\n') + '\r\n';
}

async function installFreeFont(family) {
    const startedAt = Date.now();
    const entry = typeof family === 'string' && Object.prototype.hasOwnProperty.call(FREE_FONT_CATALOG, family)
        ? FREE_FONT_CATALOG[family]
        : null;
    if (!entry) {
        const errMsg = 'Unsupported font family.';
        const logs = ['[err] ' + errMsg];
        return {
            status: 400,
            payload: {
                ok: false,
                action: 'install-font',
                error: errMsg,
                logs: logs,
                summary: summarizeLogs(false, logs, startedAt)
            }
        };
    }

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'claude-rtl-font-'));
    try {
        const relRes = await fetch('https://api.github.com/repos/' + entry.repo + '/releases/latest', {
            headers: { 'User-Agent': 'claude-rtl', Accept: 'application/vnd.github+json' },
            signal: AbortSignal.timeout(20000)
        });
        if (!relRes.ok) {
            throw new Error('GitHub release lookup failed (HTTP ' + relRes.status + ')');
        }
        const rel = await relRes.json();
        const assets = Array.isArray(rel.assets) ? rel.assets : [];
        let dlUrl = '';
        for (const a of assets) {
            if (a && typeof a.browser_download_url === 'string' &&
                /\.zip$/i.test(a.name || '') &&
                a.browser_download_url.startsWith('https://github.com/')) {
                dlUrl = a.browser_download_url;
                break;
            }
        }
        if (!dlUrl && typeof rel.zipball_url === 'string' && rel.zipball_url.startsWith('https://api.github.com/')) {
            dlUrl = rel.zipball_url;
        }
        if (!dlUrl) {
            throw new Error('No downloadable ZIP archive found in official release.');
        }

        const zipRes = await fetch(dlUrl, {
            headers: { 'User-Agent': 'claude-rtl' },
            signal: AbortSignal.timeout(30000)
        });
        if (!zipRes.ok) {
            throw new Error('Font archive download failed (HTTP ' + zipRes.status + ')');
        }
        const zipBuf = Buffer.from(await zipRes.arrayBuffer());
        const zipPath = path.join(tmpDir, 'font.zip');
        fs.writeFileSync(zipPath, zipBuf);

        const psPath = path.join(tmpDir, 'install-font.ps1');
        fs.writeFileSync(psPath, getFontInstallPsScript(), 'utf8');

        const env = Object.assign({}, process.env, { CRTL_ZIP: zipPath, CRTL_FONT_FAMILY: family });
        const out = execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psPath], {
            encoding: 'utf8',
            env: env,
            timeout: 45000,
            windowsHide: true
        }).trim();
        const installedCount = Number(out.split(/\r?\n/).pop()) || 0;
        cachedFontFiles = {};
        const nextState = collectState('');
        const ok = installedCount > 0;
        const msg = 'Installed ' + installedCount + ' font file(s) for ' + family + ' from github.com/' + entry.repo;
        const logs = [(ok ? '[ok] ' : '[err] ') + msg];
        return {
            status: 200,
            payload: {
                ok: ok,
                action: 'install-font',
                family: family,
                installedCount: installedCount,
                log: msg,
                logs: logs,
                summary: summarizeLogs(ok, logs, startedAt),
                state: nextState
            }
        };
    } catch (e) {
        const stderrMsg = e && e.stderr ? String(e.stderr).trim() : '';
        const errMsg = stderrMsg || String(e && e.message ? e.message : e);
        const logs = ['[err] ' + errMsg];
        return {
            status: 500,
            payload: {
                ok: false,
                action: 'install-font',
                error: errMsg,
                logs: logs,
                summary: summarizeLogs(false, logs, startedAt)
            }
        };
    } finally {
        try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (e) {}
    }
}

function sendJson(res, statusCode, data) {
    const body = Buffer.from(JSON.stringify(data), 'utf8');
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': body.length,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff'
    });
    res.end(body);
}

function readJsonBody(req, maxBytes) {
    return new Promise(function (resolve, reject) {
        const chunks = [];
        let size = 0;
        req.on('data', function (chunk) {
            size += chunk.length;
            if (size > maxBytes) {
                reject(new Error('Payload too large'));
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });
        req.on('end', function () {
            try {
                const text = Buffer.concat(chunks).toString('utf8');
                resolve(text ? JSON.parse(text) : {});
            } catch (e) {
                reject(new Error('Invalid JSON'));
            }
        });
        req.on('error', reject);
    });
}

const STATIC_FILES = {
    '/app.css': { file: 'app.css', mime: 'text/css; charset=utf-8' },
    '/app.js': { file: 'app.js', mime: 'application/javascript; charset=utf-8' },
    '/favicon.svg': { file: 'favicon.svg', mime: 'image/svg+xml' },
    '/icon-128.png': { file: 'icon-128.png', mime: 'image/png' },
    '/favicon.ico': { file: 'favicon.ico', mime: 'image/x-icon' }
};

function createGuiServer(options) {
    const opts = options || {};
    const token = crypto.randomBytes(32).toString('hex');
    const autoShutdown = !!opts.autoShutdown;
    let actionBusy = false;

    const server = http.createServer(async function (req, res) {
        const u = new URL(req.url, 'http://127.0.0.1');
        const pathname = u.pathname;

        if (req.method === 'GET' && pathname === '/') {
            const html = fs.readFileSync(path.join(GUI_DIR, 'index.html'), 'utf8').replace('__CRTL_TOKEN__', token);
            const buf = Buffer.from(html, 'utf8');
            res.writeHead(200, {
                'Content-Type': 'text/html; charset=utf-8',
                'Content-Length': buf.length,
                'Cache-Control': 'no-store',
                'X-Content-Type-Options': 'nosniff',
                'Content-Security-Policy': CSP
            });
            res.end(buf);
            return;
        }

        if (req.method === 'GET' && Object.prototype.hasOwnProperty.call(STATIC_FILES, pathname)) {
            const entry = STATIC_FILES[pathname];
            const buf = fs.readFileSync(path.join(GUI_DIR, entry.file));
            res.writeHead(200, {
                'Content-Type': entry.mime,
                'Content-Length': buf.length,
                'Cache-Control': 'no-store',
                'X-Content-Type-Options': 'nosniff'
            });
            res.end(buf);
            return;
        }

        if (req.method === 'GET' && pathname === '/api/state') {
            const claudePath = u.searchParams.get('claudePath') || '';
            sendJson(res, 200, collectState(claudePath));
            return;
        }

        if (req.method === 'GET' && pathname === '/api/font') {
            const family = (u.searchParams.get('family') || '').trim();
            const weight = (u.searchParams.get('weight') || '400').trim();
            if (!cfgApi.FONT_NAME.test(family) || (weight !== '400' && weight !== '700')) {
                sendJson(res, 400, { error: 'Invalid font request.' });
                return;
            }
            const filePath = getFontFile(family, weight);
            if (!filePath) {
                sendJson(res, 404, { error: 'Font file not found.' });
                return;
            }
            const buf = fs.readFileSync(filePath);
            const mime = /\.otf$/i.test(filePath) ? 'font/otf' : 'font/ttf';
            res.writeHead(200, {
                'Content-Type': mime,
                'Content-Length': buf.length,
                'Cache-Control': 'no-store',
                'X-Content-Type-Options': 'nosniff'
            });
            res.end(buf);
            return;
        }

        if (req.method === 'POST' && pathname === '/api/shutdown') {
            const hdrToken = req.headers['x-crtl-token'];
            const qryToken = u.searchParams.get('token');
            if (hdrToken !== token && qryToken !== token) {
                sendJson(res, 403, { error: 'Forbidden' });
                return;
            }
            res.writeHead(204, { 'Cache-Control': 'no-store' });
            res.end();
            if (autoShutdown) {
                setTimeout(function () { server.close(); }, 150);
            }
            return;
        }

        if (req.method === 'POST' && pathname === '/api/install-font') {
            if (req.headers['x-crtl-token'] !== token) {
                sendJson(res, 403, { error: 'Forbidden' });
                return;
            }
            if (actionBusy) {
                sendJson(res, 409, { error: 'Another operation is currently running.' });
                return;
            }
            actionBusy = true;
            try {
                const body = await readJsonBody(req, 4096);
                const result = await installFreeFont(body && body.family);
                sendJson(res, result.status, result.payload);
            } catch (e) {
                const msg = String(e && e.message ? e.message : e);
                const logs = ['[err] ' + msg];
                sendJson(res, 400, { ok: false, error: msg, logs: logs, summary: summarizeLogs(false, logs, Date.now()) });
            } finally {
                actionBusy = false;
            }
            return;
        }

        if (req.method === 'POST' && pathname === '/api/close-claude') {
            if (req.headers['x-crtl-token'] !== token) {
                sendJson(res, 403, { error: 'Forbidden' });
                return;
            }
            if (actionBusy) {
                sendJson(res, 409, { error: 'Another operation is currently running.' });
                return;
            }
            actionBusy = true;
            try {
                const body = await readJsonBody(req, 4096);
                const cp = body && typeof body.claudePath === 'string' ? body.claudePath : '';
                if (cp && (cp.indexOf('\0') !== -1 || !fs.existsSync(cp))) {
                    const errMsg = 'Provided ClaudePath does not exist.';
                    const logs = ['[err] ' + errMsg];
                    sendJson(res, 400, { ok: false, error: errMsg, logs: logs, summary: summarizeLogs(false, logs, Date.now()) });
                    return;
                }
                const result = await closeClaudeSafely(cp);
                sendJson(res, result.status, result.payload);
            } catch (e) {
                const msg = String(e && e.message ? e.message : e);
                const logs = ['[err] ' + msg];
                sendJson(res, 400, { ok: false, error: msg, logs: logs, summary: summarizeLogs(false, logs, Date.now()) });
            } finally {
                actionBusy = false;
            }
            return;
        }

        if (req.method === 'POST' && pathname === '/api/launch-claude') {
            if (req.headers['x-crtl-token'] !== token) {
                sendJson(res, 403, { error: 'Forbidden' });
                return;
            }
            try {
                const body = await readJsonBody(req, 4096);
                const cp = body && typeof body.claudePath === 'string' ? body.claudePath : '';
                if (cp && (cp.indexOf('\0') !== -1 || !fs.existsSync(cp))) {
                    const errMsg = 'Provided ClaudePath does not exist.';
                    const logs = ['[err] ' + errMsg];
                    sendJson(res, 400, { ok: false, error: errMsg, logs: logs, summary: summarizeLogs(false, logs, Date.now()) });
                    return;
                }
                const result = await launchClaudeDesktop(cp);
                sendJson(res, result.status, result.payload);
            } catch (e) {
                const msg = String(e && e.message ? e.message : e);
                const logs = ['[err] ' + msg];
                sendJson(res, 400, { ok: false, error: msg, logs: logs, summary: summarizeLogs(false, logs, Date.now()) });
            }
            return;
        }

        if (req.method === 'POST' && pathname === '/api/action') {
            if (req.headers['x-crtl-token'] !== token) {
                sendJson(res, 403, { error: 'Forbidden' });
                return;
            }
            if (actionBusy) {
                sendJson(res, 409, { error: 'Another operation is currently running.' });
                return;
            }
            actionBusy = true;
            try {
                const body = await readJsonBody(req, 65536);
                const result = await runAction(body);
                sendJson(res, result.status, result.payload);
            } catch (e) {
                const msg = String(e && e.message ? e.message : e);
                const logs = ['[err] ' + msg];
                sendJson(res, 400, { ok: false, error: msg, logs: logs, summary: summarizeLogs(false, logs, Date.now()) });
            } finally {
                actionBusy = false;
            }
            return;
        }

        sendJson(res, 404, { error: 'Not found' });
    });

    return {
        server: server,
        token: token,
        start: function (port) {
            return new Promise(function (resolve, reject) {
                server.once('error', reject);
                server.listen(port == null ? 0 : port, '127.0.0.1', function () {
                    const addr = server.address();
                    resolve({ port: addr.port, url: 'http://127.0.0.1:' + addr.port + '/', token: token });
                });
            });
        },
        close: function () {
            return new Promise(function (resolve) { server.close(function () { resolve(); }); });
        }
    };
}

function findBrowserExe() {
    const candidates = [
        path.join(process.env['ProgramFiles(x86)'] || '', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
        path.join(process.env.ProgramFiles || '', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
        path.join(process.env.ProgramFiles || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
        path.join(process.env['ProgramFiles(x86)'] || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
        path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
        path.join(process.env.ProgramFiles || '', 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe')
    ];
    for (const p of candidates) {
        if (p && fs.existsSync(p)) return p;
    }
    return null;
}

function cleanupStaleGuiProfiles() {
    try {
        const tmp = os.tmpdir();
        for (const name of fs.readdirSync(tmp)) {
            if (!/^claude-rtl-gui-/.test(name)) continue;
            try { fs.rmSync(path.join(tmp, name), { recursive: true, force: true }); } catch (_) {}
        }
    } catch (_) {}
}

function buildBrowserLaunchArgs(url, profileDir) {
    return [
        '--app=' + url,
        '--user-data-dir=' + profileDir,
        '--window-size=1100,660',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-extensions',
        '--disable-sync',
        '--disable-features=Translate'
    ];
}

function openDesktopWindow(url) {
    const exe = findBrowserExe();
    if (exe) {
        cleanupStaleGuiProfiles();
        const profileDir = path.join(os.tmpdir(), 'claude-rtl-gui-' + process.pid + '-' + Date.now());
        try {
            const defDir = path.join(profileDir, 'Default');
            fs.mkdirSync(defDir, { recursive: true });
            fs.writeFileSync(path.join(defDir, 'Preferences'), JSON.stringify({ translate: { enabled: false } }), 'utf8');
        } catch (_) {}
        const child = spawn(exe, buildBrowserLaunchArgs(url, profileDir), {
            detached: true,
            stdio: 'ignore'
        });
        child.once('exit', function () {
            try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch (_) {}
        });
        child.unref();
        return exe;
    }
    const fallback = spawn('cmd.exe', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' });
    fallback.unref();
    return 'default-browser';
}

function parseCli(argv) {
    const out = { port: 0, open: true };
    for (let i = 0; i < argv.length; i++) {
        if (argv[i] === '--no-open') out.open = false;
        else if (argv[i] === '--port' && argv[i + 1]) out.port = Number(argv[++i]) || 0;
    }
    return out;
}

if (require.main === module) {
    const cli = parseCli(process.argv.slice(2));
    const gui = createGuiServer({ autoShutdown: cli.open });
    gui.start(cli.port).then(function (info) {
        console.log('CRTL_GUI_URL=' + info.url);
        if (cli.open) openDesktopWindow(info.url);
    }).catch(function (err) {
        console.error('Failed to start Claude RTL GUI:', err && err.message ? err.message : err);
        process.exit(1);
    });
}

module.exports = {
    FREE_FONT_CATALOG: FREE_FONT_CATALOG,
    getFontInstallPsScript: getFontInstallPsScript,
    createGuiServer: createGuiServer,
    collectState: collectState,
    buildPatchArgs: buildPatchArgs,
    buildBrowserLaunchArgs: buildBrowserLaunchArgs,
    buildElevatedWrapperScript: buildElevatedWrapperScript,
    normalizePsLogLines: normalizePsLogLines,
    summarizeLogs: summarizeLogs
};
