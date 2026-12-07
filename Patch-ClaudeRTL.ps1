# Patch-ClaudeRTL.ps1 - Independent Persian/Arabic RTL plugin, custom fonts,
# optional Persian UI localization, and update-resilient Auto-Guard for Claude
# Desktop on Windows (Microsoft Store / MSIX & Standalone).
#
# Architecture (v3.0+):
#   - Independent plugin bundle lives in %LOCALAPPDATA%\claude-rtl\plugin\claude-rtl.js
#   - Saved preferences live in %APPDATA%\claude-rtl\config.json
#   - A thin main-process loader inside app.asar loads the plugin and config dynamically
#   - ClaudeRTL-AutoGuard (Scheduled Task) automatically re-hooks the thin loader
#     after Claude updates without reinstalling or interrupting an open Claude session.
#
# Requires: Node.js 18+ on PATH. Source is kept pure ASCII for PowerShell 5.1.

[CmdletBinding()]
param(
    [ValidateSet('content', 'full')] [string]$Mode = 'content',
    [ValidatePattern('^[A-Za-z0-9 -]{1,64}$')] [string]$Font = 'Vazirmatn',
    [ValidateSet('standard', 'full-fa', 'reading', 'dev')] [string]$Preset = 'standard',
    [switch]$LocalizeUi,
    [switch]$NoLocalizeUi,
    [ValidateSet('auto', 'rtl', 'ltr')] [string]$InputDir = 'auto',
    [ValidatePattern('^$|^[A-Za-z0-9 -]{1,64}$')] [string]$MonoFont = '',
    [ValidateRange(1.2, 2.6)] [double]$LineHeight = 1.9,
    [ValidateRange(80, 140)] [int]$TextScale = 100,
    [switch]$PersianDigits,
    [switch]$NoPersianDigits,
    [ValidateSet('claude', 'blue', 'neutral')] [string]$Accent = 'claude',
    [ValidateSet('fa', 'en')] [string]$PanelLang = 'fa',
    [string]$ClaudePath = '',
    [string]$ConfigFile = '',
    [string]$RuntimeDir = '',
    [switch]$NoAutoGuard,
    [switch]$SyncPluginOnly,
    [switch]$GuardRun,
    [switch]$InstallGuard,
    [switch]$UninstallGuard,
    [switch]$KeepData,
    [switch]$ResetProfile,
    [switch]$Interactive,
    [switch]$Silent,
    [switch]$Status,
    [switch]$Restore,
    [switch]$DryRun,
    [switch]$NoRestart
)

$ErrorActionPreference = 'Stop'
$ScriptBoundParams = @{}
foreach ($k in $PSBoundParameters.Keys) { $ScriptBoundParams[$k] = $PSBoundParameters[$k] }
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$BuildTool = Join-Path $Here 'tools\build-payload.js'
$AsarTool = Join-Path $Here 'tools\asar-inject.js'
$ExeTool = Join-Path $Here 'tools\exe-hash.js'
$UtilTool = Join-Path $Here 'tools\asar-util.js'
$LoaderTool = Join-Path $Here 'tools\loader-template.js'
$GuardTaskTool = Join-Path $Here 'tools\guard-task.js'
$OrigExt = '.fa-orig'
$ThirdPartyMarker = 'CLAUDE RTL PATCH START'
$GuardTaskName = 'ClaudeRTL-AutoGuard'

if (-not $RuntimeDir) {
    $RuntimeDir = Join-Path $env:LOCALAPPDATA 'claude-rtl'
}
if (-not $ConfigFile) {
    $ConfigFile = Join-Path $env:APPDATA 'claude-rtl\config.json'
}

$PluginDir = Join-Path $RuntimeDir 'plugin'
$PluginPath = Join-Path $PluginDir 'claude-rtl.js'
$GuardStateFile = Join-Path $RuntimeDir 'guard-state.json'
$GuardLogFile = Join-Path $RuntimeDir 'guard.log'
$SystemBinDir = Join-Path $env:ProgramData 'claude-rtl\bin'
$UserBinDir = Join-Path $RuntimeDir 'bin'

$Presets = @{
    'standard' = @{
        rtl = $true; lists = $true; tables = $true; inputDir = 'auto'; mirror = $false
        font = $true; lineHeight = 1.9; textScale = 100; codeFont = $true
        persianDigits = $false; fixLetterSpacing = $true; localizeUi = $false
    }
    'full-fa' = @{
        rtl = $true; lists = $true; tables = $true; inputDir = 'auto'; mirror = $false
        font = $true; lineHeight = 1.9; textScale = 100; codeFont = $true
        persianDigits = $true; fixLetterSpacing = $true; localizeUi = $true
    }
    'reading' = @{
        rtl = $true; lists = $true; tables = $true; inputDir = 'auto'; mirror = $false
        font = $true; lineHeight = 2.1; textScale = 105; codeFont = $true
        persianDigits = $false; fixLetterSpacing = $true; localizeUi = $false
    }
    'dev' = @{
        rtl = $true; lists = $true; tables = $true; inputDir = 'auto'; mirror = $false
        font = $true; lineHeight = 1.75; textScale = 100; codeFont = $true
        persianDigits = $false; fixLetterSpacing = $true; localizeUi = $false
    }
}

$CuratedPersianFonts = @(
    'Vazirmatn', 'Estedad', 'Shabnam', 'Sahel', 'Mikhak', 'Samim', 'Parastoo', 'Tanha',
    'Vazirmatn FD', 'Vazirmatn NL', 'Vazir', 'Dana', 'Yekan Bakh', 'YekanBakh',
    'B Yekan', 'IRANSansX', 'IRANYekan', 'Nahid', 'Gandom', 'Lalezar'
)

# --- console helpers ---------------------------------------------------------------
$Clock = [Diagnostics.Stopwatch]::StartNew()
$StepNo = 0
$StepCount = 5
$Pad = '         '

function Write-Banner($subtitle) {
    if ($GuardRun) { return }
    Write-Host ''
    Write-Host '  Claude RTL' -NoNewline -ForegroundColor Cyan
    Write-Host "  |  $subtitle" -ForegroundColor White
    Write-Host ('  ' + ('=' * 58)) -ForegroundColor DarkCyan
}
function Step($title) {
    if ($GuardRun) { return }
    $script:StepNo++
    Write-Host ''
    Write-Host ("  [{0}/{1}] " -f $script:StepNo, $script:StepCount) -NoNewline -ForegroundColor Cyan
    Write-Host $title -ForegroundColor White
}
function Mark($tag, $color, $msg, $detail) {
    if ($GuardRun) { return }
    Write-Host "$Pad$tag " -NoNewline -ForegroundColor $color
    if ($detail) {
        Write-Host $msg -NoNewline
        Write-Host "  $detail" -ForegroundColor DarkGray
    } else { Write-Host $msg }
}
function Ok($msg, $detail) { Mark '[ OK ]' Green $msg $detail }
function Warn($msg, $detail) { Mark '[ !! ]' Yellow $msg $detail }
function Note($msg) { if (-not $GuardRun) { Write-Host "$Pad       $msg" -ForegroundColor DarkGray } }
function Fail($msg, $details) {
    if ($GuardRun) {
        $detailText = (@($details) | Where-Object { $_ }) -join ' | '
        throw ($msg + $(if ($detailText) { " ($detailText)" } else { '' }))
    }
    Mark '[FAIL]' Red $msg
    foreach ($d in @($details)) { if ($d) { Note $d } }
    Write-Host ''
    Write-Host ('  ' + ('-' * 58)) -ForegroundColor DarkGray
    Write-Host '  Stopped. ' -NoNewline -ForegroundColor Red
    Write-Host 'See the message above.'
    exit 1
}
function Write-Summary($headline, $rows, $footer) {
    if ($GuardRun) { return }
    $secs = '{0:0.0}s' -f $Clock.Elapsed.TotalSeconds
    Write-Host ''
    Write-Host ('  ' + ('=' * 58)) -ForegroundColor DarkCyan
    Write-Host "  $headline" -NoNewline -ForegroundColor Green
    Write-Host "  ($secs)" -ForegroundColor DarkGray
    foreach ($r in $rows) {
        Write-Host ('    {0,-12}' -f $r[0]) -NoNewline -ForegroundColor DarkGray
        Write-Host $r[1]
    }
    if ($footer) { Write-Host ''; Write-Host "  $footer" -ForegroundColor Yellow }
}
function Short($hash) { if ($hash -and $hash.Length -gt 16) { $hash.Substring(0, 12) } else { $hash } }

function Invoke-Node {
    $prev = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
    try { $all = & node @args 2>&1 } finally { $ErrorActionPreference = $prev }
    $script:NodeErr = @($all | Where-Object { $_ -is [Management.Automation.ErrorRecord] } | ForEach-Object { "$_" })
    @($all | Where-Object { $_ -isnot [Management.Automation.ErrorRecord] } | ForEach-Object { "$_" })
}

function Test-Admin {
    $id = [Security.Principal.WindowsIdentity]::GetCurrent()
    (New-Object Security.Principal.WindowsPrincipal $id).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Test-IsSystem {
    try {
        return ([Security.Principal.WindowsIdentity]::GetCurrent().User.Value -eq 'S-1-5-18')
    } catch { return $false }
}

function Test-IsInteractiveConsole {
    if (-not [Environment]::UserInteractive) { return $false }
    try { return -not [Console]::IsInputRedirected } catch { return $false }
}

function Get-AsarHeaderHash($path) {
    $h = & node $UtilTool hash $path
    if ($LASTEXITCODE -ne 0 -or -not $h) { Fail "Cannot read asar header: $path" }
    return $h.Trim()
}

function Get-AsarPatchStatus($path) {
    $s = (Invoke-Node $UtilTool status $path | Select-Object -First 1)
    if ($LASTEXITCODE -ne 0 -or -not $s) { return 'unknown' }
    return "$s".Trim()
}

function Copy-AtomicFile($src, $dst, $needsAdmin = $false) {
    if (-not (Test-Path $src)) { throw "Source file not found: $src" }
    $srcLen = (Get-Item $src).Length
    if ($srcLen -le 0) { throw "Refusing to install empty file: $src" }
    $dstDir = Split-Path -Parent $dst
    if ($dstDir -and -not (Test-Path $dstDir)) { New-Item -ItemType Directory -Path $dstDir -Force | Out-Null }
    $tmp = "$dst.crtl-tmp"
    try {
        if ($needsAdmin -and (Test-Path $tmp)) { Grant-Write $tmp }
        Copy-Item $src $tmp -Force
        if ($needsAdmin) { Grant-Write $tmp }
        if ((Get-Item $tmp).Length -ne $srcLen) { throw "Staged file size mismatch for $dst" }
        if (Test-Path $dst) {
            [IO.File]::Replace($tmp, $dst, [NullString]::Value)
        } else {
            Move-Item $tmp $dst -Force
        }
    } catch {
        if ($needsAdmin -and (Test-Path $tmp)) { try { Grant-Write $tmp } catch {} }
        Remove-Item $tmp -Force -ErrorAction SilentlyContinue
        throw
    }
}

function Test-FileContains($path, $text) {
    & node $UtilTool contains $path $text
    return ($LASTEXITCODE -eq 0)
}

function Grant-Write($path) {
    & takeown.exe /f $path /a | Out-Null
    if (Test-Path $path -PathType Container) {
        & icacls.exe $path /grant '*S-1-5-32-544:(OI)(CI)F' | Out-Null
    } else {
        & icacls.exe $path /grant '*S-1-5-32-544:F' | Out-Null
    }
}

function Set-ProtectedBinAcl($dirPath) {
    & icacls.exe $dirPath /inheritance:r /grant '*S-1-5-18:(OI)(CI)F' /grant '*S-1-5-32-544:(OI)(CI)F' /grant '*S-1-5-32-545:(OI)(CI)RX' | Out-Null
}

# --- structured guard logging & state ----------------------------------------------
function Write-GuardLog($level, $message, $detail = '') {
    try {
        if (-not (Test-Path $RuntimeDir)) { New-Item -ItemType Directory -Path $RuntimeDir -Force | Out-Null }
        if ((Test-Path $GuardLogFile) -and (Get-Item $GuardLogFile).Length -gt 204800) {
            $tail = Get-Content -Path $GuardLogFile -Tail 200 -ErrorAction SilentlyContinue
            [IO.File]::WriteAllLines($GuardLogFile, @($tail), (New-Object Text.UTF8Encoding $false))
        }
        $ts = (Get-Date).ToUniversalTime().ToString('o')
        $line = "$ts [$level] $message" + $(if ($detail) { " | $detail" } else { '' })
        [IO.File]::AppendAllText($GuardLogFile, $line + [Environment]::NewLine, (New-Object Text.UTF8Encoding $false))
    } catch {}
}

function Save-GuardState($stateName, $claudeVer, $pendingVer, $message) {
    try {
        if (-not (Test-Path $RuntimeDir)) { New-Item -ItemType Directory -Path $RuntimeDir -Force | Out-Null }
        $obj = @{
            state = $stateName
            lastVersion = $claudeVer
            pendingVersion = $pendingVer
            lastRun = (Get-Date).ToUniversalTime().ToString('o')
            message = $message
            runtimeDir = $RuntimeDir
        }
        $json = $obj | ConvertTo-Json -Depth 4
        [IO.File]::WriteAllText($GuardStateFile, $json, (New-Object Text.UTF8Encoding $false))
    } catch {}
}

function Load-GuardState {
    if (-not (Test-Path $GuardStateFile)) { return $null }
    try { return (Get-Content -Path $GuardStateFile -Raw -Encoding UTF8 | ConvertFrom-Json) } catch { return $null }
}

# --- font scanning -----------------------------------------------------------------
function Get-FontRegistryEntries {
    $entries = @()
    $keys = 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts',
            'HKCU:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts'
    foreach ($k in $keys) {
        $props = Get-ItemProperty -Path $k -ErrorAction SilentlyContinue
        if (-not $props) { continue }
        foreach ($p in $props.PSObject.Properties) {
            if ($p.Name -match '^PS(Path|ParentPath|ChildName|Drive|Provider)$') { continue }
            $entries += [pscustomobject]@{ Name = [string]$p.Name; File = [string]$p.Value }
        }
    }
    return $entries
}

function Get-FontInstallInfo($familyName, $entries) {
    if (-not $entries) { return [pscustomobject]@{ Installed = $false; Variable = 'auto' } }
    $escaped = [regex]::Escape($familyName)
    $hits = @($entries | Where-Object {
        $_.Name -match ("^$escaped([\s\-(\[]|$)") -or $_.Name -eq $familyName
    })
    if (-not $hits.Count) { return [pscustomobject]@{ Installed = $false; Variable = 'auto' } }
    $hasVar = $false
    $hasStatic = $false
    foreach ($h in $hits) {
        if ($h.Name -match 'Variable' -or $h.File -match '(\[wght\]|Variable|VF\.)') { $hasVar = $true }
        else { $hasStatic = $true }
    }
    $mode = if ($hasVar -and -not $hasStatic) { 'variable' } elseif ($hasStatic -and -not $hasVar) { 'static' } else { 'auto' }
    return [pscustomobject]@{ Installed = $true; Variable = $mode }
}

function Get-DetectedPersianFonts($entries) {
    $found = @()
    foreach ($f in $CuratedPersianFonts) {
        $info = Get-FontInstallInfo $f $entries
        if ($info.Installed) {
            $found += [pscustomobject]@{ Family = $f; Variable = $info.Variable }
        }
    }
    return $found
}

# --- Claude installation discovery -------------------------------------------------
function Resolve-CustomClaudeDir($dir) {
    $directAsar = Join-Path $dir 'resources\app.asar'
    $directExe = Join-Path $dir 'claude.exe'
    if ((Test-Path $directAsar) -and (Test-Path $directExe)) { return $dir }
    $nested = Join-Path $dir 'app'
    if ((Test-Path (Join-Path $nested 'resources\app.asar')) -and (Test-Path (Join-Path $nested 'claude.exe'))) { return $nested }
    return $null
}

function Get-UserLocalBaseCandidates {
    $roots = @()
    if ($env:LOCALAPPDATA) { $roots += $env:LOCALAPPDATA }
    if ($RuntimeDir -match '^([A-Za-z]:\\Users\\[^\\]+)\\AppData\\Local') {
        $uLocal = Join-Path $Matches[1] 'AppData\Local'
        if ($roots -notcontains $uLocal) { $roots += $uLocal }
    }
    return $roots
}

function Find-ClaudeInstall {
    if ($ClaudePath) {
        $resolved = Resolve-CustomClaudeDir $ClaudePath
        if (-not $resolved) { Fail "Claude app.asar / claude.exe not found under '$ClaudePath'." }
        $needsAdmin = ($resolved -like '*\WindowsApps\*') -or ($resolved -like "$env:ProgramFiles*")
        return [pscustomobject]@{
            Kind = 'Custom'; Version = 'custom'; AppDir = $resolved
            Asar = (Join-Path $resolved 'resources\app.asar'); Exe = (Join-Path $resolved 'claude.exe')
            NeedsAdmin = $needsAdmin; Package = $null; AppId = $null
        }
    }

    $pkg = Get-AppxPackage -Name 'Claude' -ErrorAction SilentlyContinue |
        Sort-Object { [version]$_.Version } -Descending | Select-Object -First 1
    if (-not $pkg) {
        $pkg = Get-AppxPackage -AllUsers -Name 'Claude' -ErrorAction SilentlyContinue |
            Sort-Object { [version]$_.Version } -Descending | Select-Object -First 1
    }
    if ($pkg) {
        $appDir = Join-Path $pkg.InstallLocation 'app'
        $asar = Join-Path $appDir 'resources\app.asar'
        $exe = Join-Path $appDir 'claude.exe'
        if ((Test-Path $asar) -and (Test-Path $exe)) {
            $appId = (Get-AppxPackageManifest $pkg).Package.Applications.Application |
                Select-Object -First 1 -ExpandProperty Id
            return [pscustomobject]@{
                Kind = 'MSIX'; Version = [string]$pkg.Version; AppDir = $appDir
                Asar = $asar; Exe = $exe; NeedsAdmin = $true; Package = $pkg; AppId = $appId
            }
        }
    }

    foreach ($localBase in (Get-UserLocalBaseCandidates)) {
        $squirrelRoot = Join-Path $localBase 'AnthropicClaude'
        if (Test-Path $squirrelRoot) {
            $appDirs = Get-ChildItem -Path $squirrelRoot -Directory -Filter 'app-*' -ErrorAction SilentlyContinue |
                Sort-Object {
                    $v = $_.Name -replace '^app-', ''
                    try { [version]$v } catch { [version]'0.0.0' }
                } -Descending
            foreach ($d in $appDirs) {
                $asar = Join-Path $d.FullName 'resources\app.asar'
                $exe = Join-Path $d.FullName 'claude.exe'
                if ((Test-Path $asar) -and (Test-Path $exe)) {
                    return [pscustomobject]@{
                        Kind = 'Standalone'; Version = ($d.Name -replace '^app-', ''); AppDir = $d.FullName
                        Asar = $asar; Exe = $exe; NeedsAdmin = $false; Package = $null; AppId = $null
                    }
                }
            }
        }

        $progDir = Join-Path $localBase 'Programs\claude'
        if ((Test-Path (Join-Path $progDir 'resources\app.asar')) -and (Test-Path (Join-Path $progDir 'claude.exe'))) {
            return [pscustomobject]@{
                Kind = 'Standalone'; Version = 'local'; AppDir = $progDir
                Asar = (Join-Path $progDir 'resources\app.asar'); Exe = (Join-Path $progDir 'claude.exe')
                NeedsAdmin = $false; Package = $null; AppId = $null
            }
        }
    }

    Fail 'Claude desktop was not found (checked Microsoft Store/MSIX and Standalone %LOCALAPPDATA%\AnthropicClaude). Use -ClaudePath <dir> if installed elsewhere.'
}

function Get-ClaudeDesktopProcesses($install) {
    $appRoot = $install.AppDir
    @(Get-Process -Name 'claude' -ErrorAction SilentlyContinue |
        Where-Object { $_.Path -and $_.Path.StartsWith($appRoot, [StringComparison]::OrdinalIgnoreCase) })
}

function Stop-Claude($install) {
    $p = Get-ClaudeDesktopProcesses $install
    if (-not $p.Count) { Ok 'Claude is not running'; return }
    foreach ($proc in $p) {
        try { if ($proc.MainWindowHandle -ne [IntPtr]::Zero) { [void]$proc.CloseMainWindow() } } catch {}
    }
    for ($i = 0; $i -lt 4 -and (Get-ClaudeDesktopProcesses $install).Count; $i++) { Start-Sleep -Milliseconds 500 }
    $rem = Get-ClaudeDesktopProcesses $install
    if ($rem.Count) {
        $prevErrPref = $ErrorActionPreference; $ErrorActionPreference = 'SilentlyContinue'
        try {
            foreach ($proc in $rem) { & taskkill.exe /PID $($proc.Id) /T /F 2>$null | Out-Null }
            $rem | Stop-Process -Force
        } finally { $ErrorActionPreference = $prevErrPref }
        for ($i = 0; $i -lt 16 -and (Get-ClaudeDesktopProcesses $install).Count; $i++) { Start-Sleep -Milliseconds 500 }
    }
    if ((Get-ClaudeDesktopProcesses $install).Count) { Fail 'Claude did not close; close it from the tray and rerun.' }
    Ok 'Claude closed safely'
}

function Start-Claude($install) {
    if ($NoRestart -or $GuardRun) { return }
    if ($script:CanPromptLaunch) {
        Write-Host ''
        if (-not (Prompt-YesNo 'Operation succeeded. Launch Claude Desktop now?' $true)) {
            Note 'Skipped launching Claude. You can start it manually whenever ready.'
            return
        }
    }
    Step 'Starting Claude'
    if ($install.Kind -eq 'MSIX' -and $install.Package -and $install.AppId) {
        Start-Process "shell:AppsFolder\$($install.Package.PackageFamilyName)!$($install.AppId)"
    } else {
        Start-Process -FilePath $install.Exe
    }
    Ok 'Claude launched'
}

# --- profile management ------------------------------------------------------------
function Load-SavedProfile {
    if ($ResetProfile -or -not (Test-Path $ConfigFile)) { return $null }
    try {
        return (Get-Content -Path $ConfigFile -Raw -Encoding UTF8 | ConvertFrom-Json)
    } catch {
        Warn "Saved profile at '$ConfigFile' could not be read; using defaults."
        return $null
    }
}

function Save-Profile($cfg) {
    try {
        $dir = Split-Path -Parent $ConfigFile
        if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
        $json = $cfg | ConvertTo-Json -Depth 5
        [IO.File]::WriteAllText($ConfigFile, $json, (New-Object Text.UTF8Encoding $false))
        Ok 'Profile saved' $ConfigFile
    } catch {
        Warn 'Could not save profile' $_.Exception.Message
    }
}

function New-EffectiveConfig($saved, $fontEntries, $detectedFonts) {
    $presetName = $Preset
    if ($saved -and $saved.preset -and -not $ScriptBoundParams.ContainsKey('Preset')) {
        if ($Presets.ContainsKey([string]$saved.preset)) { $presetName = [string]$saved.preset }
    }
    $p = $Presets[$presetName]
    $d = @{
        rtl = [bool]$p.rtl; lists = [bool]$p.lists; tables = [bool]$p.tables
        inputDir = [string]$p.inputDir; mirror = [bool]$p.mirror
        font = [bool]$p.font; fontName = 'Vazirmatn'; fontVariable = 'auto'
        codeFont = [bool]$p.codeFont; monoFont = ''
        lineHeight = [double]$p.lineHeight; textScale = [int]$p.textScale
        persianDigits = [bool]$p.persianDigits; fixLetterSpacing = [bool]$p.fixLetterSpacing
        localizeUi = [bool]$p.localizeUi; panelLang = 'fa'; accentMode = 'claude'
    }

    if ($saved -and $saved.defaults -and -not $ScriptBoundParams.ContainsKey('Preset')) {
        foreach ($k in @($d.Keys)) {
            if ($null -ne $saved.defaults.$k) { $d[$k] = $saved.defaults.$k }
        }
    }

    $autoGuard = $true
    if ($saved -and $null -ne $saved.autoGuard) { $autoGuard = [bool]$saved.autoGuard }
    if ($NoAutoGuard) { $autoGuard = $false }

    if ($ScriptBoundParams.ContainsKey('Mode')) { $d.mirror = ($Mode -eq 'full') }
    if ($ScriptBoundParams.ContainsKey('Font')) { $d.fontName = $Font }
    if ($ScriptBoundParams.ContainsKey('LocalizeUi')) { $d.localizeUi = $true }
    if ($ScriptBoundParams.ContainsKey('NoLocalizeUi')) { $d.localizeUi = $false }
    if ($ScriptBoundParams.ContainsKey('InputDir')) { $d.inputDir = $InputDir }
    if ($ScriptBoundParams.ContainsKey('MonoFont')) { $d.monoFont = $MonoFont }
    if ($ScriptBoundParams.ContainsKey('LineHeight')) { $d.lineHeight = $LineHeight }
    if ($ScriptBoundParams.ContainsKey('TextScale')) { $d.textScale = $TextScale }
    if ($ScriptBoundParams.ContainsKey('PersianDigits')) { $d.persianDigits = $true }
    if ($ScriptBoundParams.ContainsKey('NoPersianDigits')) { $d.persianDigits = $false }
    if ($ScriptBoundParams.ContainsKey('Accent')) { $d.accentMode = $Accent }
    if ($ScriptBoundParams.ContainsKey('PanelLang')) { $d.panelLang = $PanelLang }

    $fInfo = Get-FontInstallInfo $d.fontName $fontEntries
    if ($fInfo.Installed) { $d.fontVariable = $fInfo.Variable }

    $instList = @($detectedFonts | ForEach-Object { $_.Family })
    return @{ preset = $presetName; autoGuard = $autoGuard; defaults = $d; installedFonts = $instList }
}

function Prompt-YesNo($question, [bool]$defaultVal) {
    $tag = if ($defaultVal) { '[Y/n]' } else { '[y/N]' }
    while ($true) {
        $ans = (Read-Host "$Pad       $question $tag").Trim()
        if (-not $ans) { return $defaultVal }
        if ($ans -match '^(y|yes)$') { return $true }
        if ($ans -match '^(n|no)$') { return $false }
        Warn 'Please enter Y or N.'
    }
}

function Invoke-Wizard($cfg, $fontEntries, $detectedFonts) {
    Write-Host ''
    Write-Host "$Pad  --- Customization Wizard (Enter keeps default) ---" -ForegroundColor Cyan

    Write-Host "$Pad       Presets:" -ForegroundColor White
    Note '[1] standard  - Persian RTL + Vazirmatn (English Claude UI)'
    Note '[2] full-fa   - Persian RTL + Persian Claude UI + Persian digits'
    Note '[3] reading   - Comfortable reading (scale 105%, line height 2.1)'
    Note '[4] dev       - Compact coding layout (line height 1.75)'
    $pMap = @{ '1' = 'standard'; '2' = 'full-fa'; '3' = 'reading'; '4' = 'dev' }
    $pAns = (Read-Host "$Pad       Choose preset [1-4] (default: $($cfg.preset))").Trim()
    if ($pMap.ContainsKey($pAns)) {
        $chosenPreset = $pMap[$pAns]
        $cfg.preset = $chosenPreset
        $p = $Presets[$chosenPreset]
        foreach ($k in @($p.Keys)) { $cfg.defaults[$k] = $p[$k] }
    }

    Write-Host ''
    if ($detectedFonts.Count) {
        Write-Host "$Pad       Detected Persian fonts on Windows:" -ForegroundColor White
        for ($i = 0; $i -lt $detectedFonts.Count; $i++) {
            $df = $detectedFonts[$i]
            Note ("[{0}] {1} ({2})" -f ($i + 1), $df.Family, $df.Variable)
        }
        $fAns = (Read-Host "$Pad       Pick number or type font name (Enter for '$($cfg.defaults.fontName)')").Trim()
        if ($fAns -match '^\d+$') {
            $idx = [int]$fAns - 1
            if ($idx -ge 0 -and $idx -lt $detectedFonts.Count) {
                $cfg.defaults.fontName = $detectedFonts[$idx].Family
            }
        } elseif ($fAns) {
            if ($fAns -match '^[A-Za-z0-9 -]{1,64}$') { $cfg.defaults.fontName = $fAns }
            else { Warn 'Invalid font name format; keeping previous value.' }
        }
    } else {
        Warn 'No curated Persian font detected in Windows registry.'
        Note 'Vazirmatn download: https://github.com/rastikerdar/vazirmatn/releases'
        $fAns = (Read-Host "$Pad       Type installed font name (Enter for '$($cfg.defaults.fontName)')").Trim()
        if ($fAns -and $fAns -match '^[A-Za-z0-9 -]{1,64}$') { $cfg.defaults.fontName = $fAns }
    }
    $fInfo = Get-FontInstallInfo $cfg.defaults.fontName $fontEntries
    $cfg.defaults.fontVariable = if ($fInfo.Installed) { $fInfo.Variable } else { 'auto' }

    $cfg.defaults.localizeUi = Prompt-YesNo 'Enable Persian Claude UI localization?' ([bool]$cfg.defaults.localizeUi)
    $cfg.defaults.persianDigits = Prompt-YesNo 'Use Persian digits in prose (OpenType ss01)?' ([bool]$cfg.defaults.persianDigits)

    $dirAns = (Read-Host "$Pad       Composer input direction [auto/rtl/ltr] (Enter for '$($cfg.defaults.inputDir)')").Trim().ToLower()
    if ($dirAns -in @('auto', 'rtl', 'ltr')) { $cfg.defaults.inputDir = $dirAns }

    $monoAns = (Read-Host "$Pad       Custom code font e.g. JetBrains Mono (Enter to keep default)").Trim()
    if ($monoAns -and $monoAns -match '^[A-Za-z0-9 -]{1,64}$') { $cfg.defaults.monoFont = $monoAns }

    $lhAns = (Read-Host "$Pad       Line height 1.2-2.6 (Enter for '$($cfg.defaults.lineHeight)')").Trim()
    if ($lhAns) {
        $lhVal = 0.0
        if ([double]::TryParse($lhAns, [ref]$lhVal) -and $lhVal -ge 1.2 -and $lhVal -le 2.6) {
            $cfg.defaults.lineHeight = [Math]::Round($lhVal, 2)
        }
    }

    $scAns = (Read-Host "$Pad       Persian text scale % 80-140 (Enter for '$($cfg.defaults.textScale)')").Trim()
    if ($scAns) {
        $scVal = 0
        if ([int]::TryParse($scAns, [ref]$scVal) -and $scVal -ge 80 -and $scVal -le 140) {
            $cfg.defaults.textScale = $scVal
        }
    }

    $cfg.defaults.mirror = Prompt-YesNo 'Mirror whole app layout (experimental)?' ([bool]$cfg.defaults.mirror)
    $cfg.autoGuard = Prompt-YesNo 'Enable Auto-Guard to survive future Claude updates?' ([bool]$cfg.autoGuard)

    $accAns = (Read-Host "$Pad       Settings panel accent [claude/blue/neutral] (Enter for '$($cfg.defaults.accentMode)')").Trim().ToLower()
    if ($accAns -in @('claude', 'blue', 'neutral')) { $cfg.defaults.accentMode = $accAns }

    return $cfg
}

# --- independent plugin & auto-guard helpers ---------------------------------------
function Build-PluginBundle($cfg, $outPath) {
    $tmpDir = Join-Path $env:TEMP ('crtl-plug-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
    New-Item -ItemType Directory -Path $tmpDir -Force | Out-Null
    try {
        $cfgTmp = Join-Path $tmpDir 'config.json'
        $builtTmp = Join-Path $tmpDir 'claude-rtl.js'
        [IO.File]::WriteAllText($cfgTmp, ($cfg | ConvertTo-Json -Depth 5), (New-Object Text.UTF8Encoding $false))
        $null = Invoke-Node $BuildTool '--config' $cfgTmp '--out' $builtTmp
        if ($LASTEXITCODE -ne 0) { Fail 'Building independent plugin bundle failed.' $NodeErr }
        Copy-AtomicFile $builtTmp $outPath $false
    } finally {
        Remove-Item -Recurse -Force $tmpDir -ErrorAction SilentlyContinue
    }
}

function Install-GuardBinFiles($binDir, $isProtectedAdmin) {
    if (-not (Test-Path $binDir)) { New-Item -ItemType Directory -Path $binDir -Force | Out-Null }
    $srcResolved = (Resolve-Path $Here).Path.TrimEnd('\')
    $dstResolved = (Resolve-Path $binDir).Path.TrimEnd('\')
    if (-not $srcResolved.Equals($dstResolved, [StringComparison]::OrdinalIgnoreCase)) {
        Copy-AtomicFile (Join-Path $Here 'Patch-ClaudeRTL.ps1') (Join-Path $binDir 'Patch-ClaudeRTL.ps1') $false
        $toolsDst = Join-Path $binDir 'tools'
        if (-not (Test-Path $toolsDst)) { New-Item -ItemType Directory -Path $toolsDst -Force | Out-Null }
        foreach ($tf in @('asar-inject.js', 'asar-util.js', 'exe-hash.js', 'loader-template.js', 'guard-task.js')) {
            $srcTool = Join-Path $Here (Join-Path 'tools' $tf)
            if (Test-Path $srcTool) {
                Copy-AtomicFile $srcTool (Join-Path $toolsDst $tf) $false
            }
        }
    }
    if ($isProtectedAdmin) {
        Set-ProtectedBinAcl $binDir
    }
    return (Join-Path $binDir 'Patch-ClaudeRTL.ps1')
}

function Register-AutoGuardTask($install) {
    $isAdminTask = [bool]$install.NeedsAdmin
    $binDir = if ($isAdminTask) { $SystemBinDir } else { $UserBinDir }
    $guardScript = Install-GuardBinFiles $binDir $isAdminTask

    $tmpXml = Join-Path $env:TEMP ('crtl-task-' + [guid]::NewGuid().ToString('N').Substring(0, 8) + '.xml')
    try {
        $args = @($GuardTaskTool, '--script', $guardScript, '--runtime-dir', $RuntimeDir, '--config', $ConfigFile, '--out', $tmpXml)
        if ($isAdminTask) {
            $args += '--admin'
        } else {
            $curUser = [Security.Principal.WindowsIdentity]::GetCurrent().Name
            if ($curUser) { $args += @('--user', $curUser) }
        }
        $null = Invoke-Node @args
        if ($LASTEXITCODE -ne 0 -or -not (Test-Path $tmpXml)) {
            Fail 'Generating Auto-Guard task definition failed.' $NodeErr
        }

        if (Get-Command Register-ScheduledTask -ErrorAction SilentlyContinue) {
            $xmlText = Get-Content -Path $tmpXml -Raw -Encoding Unicode
            Register-ScheduledTask -TaskName $GuardTaskName -Xml $xmlText -Force | Out-Null
        } else {
            $out = & schtasks.exe /Create /TN $GuardTaskName /XML $tmpXml /F 2>&1
            if ($LASTEXITCODE -ne 0) { Fail 'Failed to register Auto-Guard Scheduled Task.' "$out" }
        }
        $modeLabel = if ($isAdminTask) { 'SYSTEM' } else { 'User' }
        Ok 'Auto-Guard registered' "$GuardTaskName ($modeLabel)"
    } finally {
        Remove-Item $tmpXml -Force -ErrorAction SilentlyContinue
    }
}

function Unregister-AutoGuardTask {
    try {
        if (Get-Command Get-ScheduledTask -ErrorAction SilentlyContinue) {
            $existing = Get-ScheduledTask -TaskName $GuardTaskName -ErrorAction SilentlyContinue
            if ($existing) {
                Unregister-ScheduledTask -TaskName $GuardTaskName -Confirm:$false -ErrorAction SilentlyContinue
                return $true
            }
        } else {
            & schtasks.exe /Query /TN $GuardTaskName >$null 2>&1
            if ($LASTEXITCODE -eq 0) {
                & schtasks.exe /Delete /TN $GuardTaskName /F >$null 2>&1
                return ($LASTEXITCODE -eq 0)
            }
        }
    } catch {}
    return $false
}

function Get-AutoGuardStatus {
    $enabled = $false
    $taskState = 'Missing'
    try {
        if (Get-Command Get-ScheduledTask -ErrorAction SilentlyContinue) {
            $t = Get-ScheduledTask -TaskName $GuardTaskName -ErrorAction SilentlyContinue
            if ($t) {
                $taskState = [string]$t.State
                $enabled = ($taskState -ne 'Disabled')
            }
        } else {
            & schtasks.exe /Query /TN $GuardTaskName >$null 2>&1
            if ($LASTEXITCODE -eq 0) { $enabled = $true; $taskState = 'Ready' }
        }
    } catch {}
    $st = Load-GuardState
    return [pscustomobject]@{
        Enabled = $enabled
        TaskState = $taskState
        LastState = if ($st) { $st.state } else { '' }
        LastVersion = if ($st) { $st.lastVersion } else { '' }
        PendingVersion = if ($st) { $st.pendingVersion } else { '' }
        LastRun = if ($st) { $st.lastRun } else { '' }
    }
}

function Invoke-LoaderPatch($install, [bool]$isDryRun) {
    $cleanAsar = if (Test-Path "$($install.Asar)$OrigExt") { "$($install.Asar)$OrigExt" } else { $install.Asar }
    $cleanExe = if (Test-Path "$($install.Exe)$OrigExt") { "$($install.Exe)$OrigExt" } else { $install.Exe }
    $thirdParty = (-not (Test-Path "$($install.Asar)$OrigExt")) -and (Test-FileContains $install.Asar $ThirdPartyMarker)
    if ($thirdParty) {
        if ((Test-Path "$($install.Asar).bak") -and (Test-Path "$($install.Exe).bak")) {
            $cleanAsar = "$($install.Asar).bak"
            $cleanExe = "$($install.Exe).bak"
            Warn 'An older third-party RTL patch was found; its .bak originals are used as the clean base.'
        } else {
            Fail 'Another RTL patch is applied and no .bak original exists. Reinstall Claude, then rerun.'
        }
    }
    if (Test-FileContains $cleanAsar $ThirdPartyMarker) {
        Fail 'The source app.asar is not clean (contains another patch).' $cleanAsar
    }
    Ok 'Clean source ready' (Split-Path -Leaf $cleanAsar)

    $work = Join-Path $env:TEMP ('claude-rtl-ldr-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
    New-Item -ItemType Directory -Path $work -Force | Out-Null
    try {
        $loaderJs = Join-Path $work 'loader.js'
        $newAsar = Join-Path $work 'app.asar'
        $newExe = Join-Path $work 'claude.exe'

        $ldrArgs = @($LoaderTool, '--out', $loaderJs)
        if ($RuntimeDir -ne (Join-Path $env:LOCALAPPDATA 'claude-rtl')) {
            $ldrArgs += @('--plugin-path', $PluginPath)
        }
        if ($ConfigFile -ne (Join-Path $env:APPDATA 'claude-rtl\config.json')) {
            $ldrArgs += @('--config-path', $ConfigFile)
        }
        $null = Invoke-Node @ldrArgs
        if ($LASTEXITCODE -ne 0) { Fail 'Generating thin loader failed.' $NodeErr }

        $oldHash = Get-AsarHeaderHash $cleanAsar
        $out = Invoke-Node $AsarTool '--main-loader' $cleanAsar $newAsar $loaderJs
        if ($LASTEXITCODE -ne 0) { Fail 'Injecting thin loader into app.asar failed.' $NodeErr }
        $newHash = ($out | Select-Object -Last 1).Trim()
        foreach ($line in $NodeErr) {
            if ($line -match '^injected: (.+)$') { Ok 'Thin loader hooked' $Matches[1] }
            elseif ($line -match '^cleaned legacy payload: (.+)$') { Ok 'Cleaned v2 preload' $Matches[1] }
        }
        Ok 'Header hash updated' "$(Short $oldHash) -> $(Short $newHash)"

        if ($isDryRun) {
            return [pscustomobject]@{ DryRun = $true; OutputAsar = $newAsar; WorkDir = $work }
        }

        Step 'Updating claude.exe integrity'
        $out = Invoke-Node $ExeTool $cleanExe $newExe $oldHash $newHash
        if ($LASTEXITCODE -eq 3) {
            Fail 'claude.exe does not contain the expected asar hash. Nothing was changed.' 'This Claude build stores integrity differently.'
        } elseif ($LASTEXITCODE -ne 0) {
            Fail 'Updating claude.exe failed.' $NodeErr
        }
        $count = if ("$out" -match '(\d+)') { $Matches[1] } else { '?' }
        Ok 'Embedded hash replaced' "$count occurrence(s)"

        Step 'Installing thin loader'
        Stop-Claude $install
        if ($install.NeedsAdmin) {
            Grant-Write $install.AppDir
            Grant-Write (Split-Path -Parent $install.Asar)
            Grant-Write $install.Asar
            Grant-Write $install.Exe
        }

        foreach ($f in @($install.Asar, $install.Exe)) {
            if (-not (Test-Path "$f$OrigExt")) {
                $src = if ($f -eq $install.Asar) { $cleanAsar } else { $cleanExe }
                if ($src -ne "$f$OrigExt") {
                    Copy-Item $src "$f$OrigExt" -Force
                    Ok 'Backup saved' "$(Split-Path -Leaf $f)$OrigExt"
                }
            }
        }

        try {
            Copy-AtomicFile $newAsar $install.Asar $install.NeedsAdmin
            Copy-AtomicFile $newExe $install.Exe $install.NeedsAdmin
        } catch {
            Warn 'Copy failed; rolling back to original backups...' $_.Exception.Message
            if (Test-Path "$($install.Asar)$OrigExt") { try { Copy-AtomicFile "$($install.Asar)$OrigExt" $install.Asar $install.NeedsAdmin } catch {} }
            if (Test-Path "$($install.Exe)$OrigExt") { try { Copy-AtomicFile "$($install.Exe)$OrigExt" $install.Exe $install.NeedsAdmin } catch {} }
            Fail 'Installation failed and was rolled back.' $_.Exception.Message
        }

        Ok 'Loader installed cleanly' 'app.asar, claude.exe'
        return [pscustomobject]@{ DryRun = $false }
    } finally {
        if (-not $isDryRun -and (Test-Path $work)) {
            Remove-Item -Recurse -Force $work -ErrorAction SilentlyContinue
        }
    }
}

# --- GuardRun mode (non-intrusive background handler) ------------------------------
if ($GuardRun) {
    $mutex = $null
    $hasHandle = $false
    try {
        try {
            $mutex = New-Object System.Threading.Mutex($false, 'Global\ClaudeRTL-AutoGuard')
            $hasHandle = $mutex.WaitOne(2000)
        } catch { $hasHandle = $true }
        if (-not $hasHandle) { exit 0 }

        if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
            Write-GuardLog 'ERROR' 'Node.js not found on PATH during GuardRun'
            exit 1
        }
        if (-not (Test-Path $PluginPath)) {
            Write-GuardLog 'INFO' 'Independent plugin bundle missing; skipping GuardRun' $PluginPath
            exit 0
        }

        $install = Find-ClaudeInstall
        $statusNow = Get-AsarPatchStatus $install.Asar
        if ($statusNow -eq 'plugin') {
            Save-GuardState 'already-active' $install.Version '' 'Thin loader already active'
            exit 0
        }

        if ($install.NeedsAdmin -and -not (Test-Admin) -and -not (Test-IsSystem)) {
            Write-GuardLog 'WARN' 'GuardRun needs Administrator/SYSTEM privileges for MSIX' $install.Version
            Save-GuardState 'needs-admin' $install.Version $install.Version 'Requires elevated Auto-Guard registration'
            exit 1
        }

        # Never force-kill an active Claude session during background GuardRun.
        $waitLoops = 0
        while ((Get-ClaudeDesktopProcesses $install).Count -and $waitLoops -lt 5) {
            Start-Sleep -Seconds 2
            $waitLoops++
        }
        if ((Get-ClaudeDesktopProcesses $install).Count) {
            Write-GuardLog 'INFO' 'Claude is running; deferring loader hook until Claude closes' $install.Version
            Save-GuardState 'pending-restart' '' $install.Version 'Waiting for Claude Desktop to close'
            exit 0
        }

        $null = Invoke-LoaderPatch $install $false
        Write-GuardLog 'INFO' 'Auto-Guard hooked thin loader after Claude update' "$($install.Version) ($($install.Kind))"
        Save-GuardState 'synced' $install.Version '' 'Loader re-hooked automatically'
        exit 0
    } catch {
        $errMsg = $_.Exception.Message
        Write-GuardLog 'ERROR' 'GuardRun failed' $errMsg
        Save-GuardState 'failed' '' '' $errMsg
        exit 1
    } finally {
        if ($hasHandle -and $mutex) { try { $mutex.ReleaseMutex() } catch {} }
        if ($mutex) { try { $mutex.Dispose() } catch {} }
    }
}

# --- main interactive / CLI workflow -----------------------------------------------
$BannerTitle = if ($Status) { 'Status' }
    elseif ($Restore) { 'Restore & Uninstall Plugin' }
    elseif ($SyncPluginOnly) { 'Sync Independent Plugin' }
    elseif ($InstallGuard) { 'Install Auto-Guard' }
    elseif ($UninstallGuard) { 'Uninstall Auto-Guard' }
    elseif ($DryRun) { 'Dry run (nothing is installed)' }
    else { 'Install Independent Plugin' }
Write-Banner $BannerTitle

if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Fail 'Node.js 18+ is required.' 'https://nodejs.org' }

if ($UninstallGuard) {
    $StepCount = 1
    Step 'Removing Auto-Guard task'
    $removed = Unregister-AutoGuardTask
    if ($removed) { Ok 'Auto-Guard removed' $GuardTaskName } else { Note 'Auto-Guard was not registered' }
    exit 0
}

$fontEntries = Get-FontRegistryEntries
$detectedFonts = Get-DetectedPersianFonts $fontEntries

if ($SyncPluginOnly) {
    $StepCount = 2
    Step 'Resolving plugin profile'
    $savedProfile = Load-SavedProfile
    $cfg = New-EffectiveConfig $savedProfile $fontEntries $detectedFonts
    Save-Profile $cfg
    Step 'Building independent plugin bundle'
    Build-PluginBundle $cfg $PluginPath
    Ok 'Independent plugin updated' $PluginPath
    Write-Summary 'Plugin updated (no Claude restart required to write).' @(
        @('Plugin', $PluginPath),
        @('Config', $ConfigFile),
        @('Preset', $cfg.preset),
        @('Font', "$($cfg.defaults.fontName) ($($cfg.defaults.fontVariable))"),
        @('UI i18n', $(if ($cfg.defaults.localizeUi) { 'Persian' } else { 'Native' }))
    ) 'Reload Claude (Ctrl+R) or reopen Claude to apply changes immediately.'
    exit 0
}

$install = Find-ClaudeInstall

if ($InstallGuard) {
    $StepCount = 1
    Step 'Registering Auto-Guard'
    if ($install.NeedsAdmin -and -not (Test-Admin)) {
        Fail 'Administrator rights are required to register SYSTEM Auto-Guard for MSIX.' 'Run install.cmd or an elevated PowerShell.'
    }
    Register-AutoGuardTask $install
    exit 0
}

# Handle -Status right away (no admin required)
if ($Status) {
    $StepCount = 3
    Step 'Inspecting Claude installation'
    Ok "Claude $($install.Version) ($($install.Kind))" $install.AppDir
    $asarStatus = Get-AsarPatchStatus $install.Asar
    Ok "Loader status: $asarStatus"
    $hasBak = (Test-Path "$($install.Asar)$OrigExt") -and (Test-Path "$($install.Exe)$OrigExt")
    if ($hasBak) { Ok 'Original backups present (*.fa-orig)' } else { Warn 'No *.fa-orig backup found for this version' }

    Step 'Inspecting independent plugin & Auto-Guard'
    if (Test-Path $PluginPath) { Ok 'Independent plugin installed' $PluginPath } else { Warn 'Independent plugin not installed yet' $PluginPath }
    $g = Get-AutoGuardStatus
    if ($g.Enabled) { Ok "Auto-Guard: $($g.TaskState)" $GuardTaskName } else { Warn 'Auto-Guard: Disabled / Not registered' }
    if ($g.LastState) { Note "Last Guard state: $($g.LastState) | Last version: $($g.LastVersion) | Pending: $($g.PendingVersion)" }

    Step 'Inspecting profile and fonts'
    if (Test-Path $ConfigFile) {
        Ok 'Saved profile found' $ConfigFile
        $savedPreview = Load-SavedProfile
        if ($savedPreview) {
            Note ("Preset: $($savedPreview.preset) | Font: $($savedPreview.defaults.fontName) | UI Persian: $($savedPreview.defaults.localizeUi)")
        }
    } else {
        Note "No saved profile yet ($ConfigFile)"
    }
    if ($detectedFonts.Count) {
        Ok ("Persian fonts installed: " + (($detectedFonts | ForEach-Object { $_.Family }) -join ', '))
    } else {
        Warn 'No curated Persian font detected in Windows registry'
    }
    exit 0
}

$savedProfile = Load-SavedProfile
$explicitConfigFlags = @('Mode', 'Font', 'Preset', 'LocalizeUi', 'NoLocalizeUi', 'InputDir',
    'MonoFont', 'LineHeight', 'TextScale', 'PersianDigits', 'NoPersianDigits', 'Accent', 'PanelLang', 'NoAutoGuard')
$hasExplicitFlags = $false
foreach ($f in $explicitConfigFlags) { if ($ScriptBoundParams.ContainsKey($f)) { $hasExplicitFlags = $true; break } }

$canPrompt = (-not $Silent) -and (-not $Restore) -and (-not $DryRun) -and (Test-IsInteractiveConsole)
$script:CanPromptLaunch = (-not $Silent) -and (-not $DryRun) -and (Test-IsInteractiveConsole)
$runWizard = $false
if ($canPrompt -and ($Interactive -or -not $hasExplicitFlags)) {
    if ($savedProfile -and -not $Interactive) {
        Write-Host ''
        Write-Host "$Pad  Saved profile found ($($savedProfile.defaults.fontName), preset: $($savedProfile.preset), UI Persian: $($savedProfile.defaults.localizeUi))" -ForegroundColor Cyan
        Note '[1] Re-apply saved profile (Enter)'
        Note '[2] Customize settings (Interactive Wizard)'
        Note '[3] Restore original Claude files & remove plugin'
        Note '[4] Exit'
        $choice = (Read-Host "$Pad  Select [1-4]").Trim()
        if ($choice -eq '2') { $runWizard = $true }
        elseif ($choice -eq '3') { $Restore = $true }
        elseif ($choice -eq '4') { exit 0 }
    } elseif ($Interactive -or -not $savedProfile) {
        $runWizard = $true
    }
}

$asarStatusNow = Get-AsarPatchStatus $install.Asar
$cfg = if (-not $Restore) { New-EffectiveConfig $savedProfile $fontEntries $detectedFonts } else { $null }
$needsAsarWork = (-not $Restore) -and (-not $DryRun) -and ($asarStatusNow -ne 'plugin')
$wantsGuardChange = (-not $Restore) -and (-not $DryRun)
$needsElevated = ($Restore -or $needsAsarWork -or ($wantsGuardChange -and $cfg.autoGuard)) -and $install.NeedsAdmin

$StepCount = if ($Restore) { 3 } elseif ($DryRun) { 2 } else { 5 }
if ($NoRestart -and -not $DryRun -and -not $Status) { $StepCount-- }

Step 'Checking requirements'
Ok "Claude $($install.Version) ($($install.Kind))" $install.AppDir
Ok 'Node.js' (& node --version)
if (-not $DryRun) {
    if ($needsElevated -and -not (Test-Admin)) {
        Fail 'Administrator rights are required for MSIX / Program Files installs.' 'Run install.cmd or an elevated PowerShell.'
    }
    Ok $(if ($install.NeedsAdmin) { 'Administrator rights verified' } else { 'User-writable install (no UAC needed)' })
    if ($Restore -or $needsAsarWork) {
        $runningNow = Get-ClaudeDesktopProcesses $install
        if ($runningNow.Count) {
            Warn "Claude Desktop is currently running ($($runningNow.Count) process(es))."
            if ($script:CanPromptLaunch) {
                if (-not (Prompt-YesNo 'Close Claude Desktop safely before continuing?' $true)) {
                    Note 'Cancelled by user. Nothing was changed.'
                    exit 0
                }
            }
            Stop-Claude $install
        }
    }
}

# --- restore & uninstall plugin ----------------------------------------------------
if ($Restore) {
    Step 'Removing Auto-Guard & independent plugin'
    if (Unregister-AutoGuardTask) { Ok 'Auto-Guard removed' $GuardTaskName } else { Note 'Auto-Guard task was not present' }
    foreach ($rmDir in @($PluginDir, $UserBinDir, $SystemBinDir)) {
        if (Test-Path $rmDir) {
            try { Remove-Item -Recurse -Force $rmDir -ErrorAction Stop; Ok 'Removed' $rmDir }
            catch { Warn "Could not remove $rmDir" $_.Exception.Message }
        }
    }
    foreach ($rmFile in @($GuardStateFile, $GuardLogFile, (Join-Path $RuntimeDir 'guard.lock'))) {
        if (Test-Path $rmFile) { Remove-Item -Force $rmFile -ErrorAction SilentlyContinue }
    }
    if (-not $KeepData -and (Test-Path $ConfigFile)) {
        Note "Kept saved profile at $ConfigFile (use -KeepData:$false or delete manually if unwanted)"
    }

    $pairs = @(@($install.Asar, "$($install.Asar)$OrigExt"), @($install.Exe, "$($install.Exe)$OrigExt"))
    Step 'Restoring original Claude files'
    if (-not (Test-Path "$($install.Asar)$OrigExt")) {
        Warn 'No *.fa-orig backup found for this Claude version; plugin and Auto-Guard were removed.'
        Write-Summary 'Plugin and Auto-Guard removed.' @(, @('Claude', "$($install.Version) ($($install.Kind))"))
        exit 0
    }
    Stop-Claude $install
    foreach ($p in $pairs) {
        if (Test-Path $p[1]) {
            if ($install.NeedsAdmin) {
                Grant-Write (Split-Path -Parent $p[0])
                Grant-Write $p[0]
            }
            Copy-AtomicFile $p[1] $p[0] $install.NeedsAdmin
            Ok "Restored $(Split-Path -Leaf $p[0])"
        }
    }
    Start-Claude $install
    Write-Summary 'Original files restored & plugin removed.' @(, @('Claude', "$($install.Version) ($($install.Kind))"))
    exit 0
}

# --- resolve configuration & build independent plugin ------------------------------
if ($runWizard) {
    $cfg = Invoke-Wizard $cfg $fontEntries $detectedFonts
}

$chosenFont = $cfg.defaults.fontName
$chosenFontInfo = Get-FontInstallInfo $chosenFont $fontEntries
if ($chosenFontInfo.Installed) {
    Ok "Font '$chosenFont' is installed ($($chosenFontInfo.Variable))"
} else {
    Warn "Font '$chosenFont' was not found in Windows registry; Claude will fall back if missing."
    Note 'Vazirmatn: https://github.com/rastikerdar/vazirmatn/releases'
    if ($canPrompt -and -not $runWizard) {
        while ($true) {
            try { $answer = (Read-Host "$Pad       Name of an installed font (Enter to keep '$chosenFont')").Trim() } catch { break }
            if (-not $answer) { break }
            if ($answer -notmatch '^[A-Za-z0-9 -]{1,64}$') { Warn 'Use letters, digits, spaces and hyphens only.'; continue }
            $ansInfo = Get-FontInstallInfo $answer $fontEntries
            if ($ansInfo.Installed) {
                $cfg.defaults.fontName = $answer
                $cfg.defaults.fontVariable = $ansInfo.Variable
                Ok "Font '$answer' is installed ($($ansInfo.Variable))"
                break
            }
            Warn "'$answer' is not installed either."
        }
    }
}

Step 'Building independent plugin'
if ($DryRun) {
    $dryRes = Invoke-LoaderPatch $install $true
    $dryPlugin = Join-Path $dryRes.WorkDir 'claude-rtl.js'
    Build-PluginBundle $cfg $dryPlugin
    Ok 'Plugin & thin loader built in temp' $dryRes.WorkDir
    Write-Summary 'Dry run finished. Claude was not changed.' @(
        @('Preset', $cfg.preset),
        @('Font', "$($cfg.defaults.fontName) ($($cfg.defaults.fontVariable))"),
        @('UI i18n', $(if ($cfg.defaults.localizeUi) { 'Persian' } else { 'Native' })),
        @('Auto-Guard', $(if ($cfg.autoGuard) { 'Enabled' } else { 'Disabled' })),
        @('Output', $dryRes.OutputAsar)
    )
    exit 0
}

Save-Profile $cfg
Build-PluginBundle $cfg $PluginPath
Ok 'Independent plugin installed' $PluginPath

if ($needsAsarWork) {
    $null = Invoke-LoaderPatch $install $false
} else {
    Step 'Verifying thin loader hook'
    Ok 'Thin loader is already active' "$($install.Version) (no app.asar rewrite needed)"
}

if ($cfg.autoGuard) {
    Register-AutoGuardTask $install
    Save-GuardState 'synced' $install.Version '' 'Plugin and Auto-Guard active'
} else {
    if (Unregister-AutoGuardTask) { Ok 'Auto-Guard disabled (removed task)' $GuardTaskName }
    else { Note 'Auto-Guard disabled by user option' }
    Save-GuardState 'disabled' $install.Version '' 'Auto-Guard disabled'
}

if ($needsAsarWork) {
    Start-Claude $install
}

Write-Summary 'Independent Claude RTL plugin is ready.' @(
    @('Claude', "$($install.Version) ($($install.Kind))"),
    @('Plugin', $PluginPath),
    @('Auto-Guard', $(if ($cfg.autoGuard) { "Enabled ($GuardTaskName)" } else { 'Disabled' })),
    @('Preset', $cfg.preset),
    @('Font', "$($cfg.defaults.fontName) ($($cfg.defaults.fontVariable))"),
    @('UI i18n', $(if ($cfg.defaults.localizeUi) { 'Persian' } else { 'Native' }))
) 'Tip: Future Claude updates are handled automatically by Auto-Guard. Press Ctrl+Alt+Shift+S inside Claude for live settings.'
