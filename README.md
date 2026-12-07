# Claude RTL

**English** | [فارسی](README.fa.md)

Right-to-left support for Persian (and Arabic) text, customizable static/variable fonts (default **Vazirmatn**), and optional Persian UI localization for the **Claude desktop app on Windows** (Microsoft Store / MSIX and Standalone installs).

Out of the box, Claude's desktop app shows Persian mixed with English poorly: lines that start with a file name or URL read backwards, bullets sit on the wrong side, headings with non-zero tracking disconnect Persian letters, and sidebar titles are left-aligned. Claude RTL fixes this at the preload layer and gives you rich customization both at install time and live inside the app.

> **Unofficial.** This project is not affiliated with or endorsed by Anthropic. It modifies the installed app's files (see [How it works](#how-it-works)). Use it at your own risk; you can undo it at any time.

## Features

- **Independent Plugin + Update Auto-Guard (v3.0+):** The RTL engine is installed independently in `%LOCALAPPDATA%\claude-rtl\plugin\claude-rtl.js`, while `app.asar` only receives a tiny main-process loader. An event-driven **Auto-Guard** (`ClaudeRTL-AutoGuard`) automatically re-hooks the loader whenever Claude Desktop updates (MSIX or Standalone) without requiring re-installation or interrupting an active Claude window. Changing fonts or settings updates the plugin instantly without UAC or touching Claude files.
- **Static & Variable fonts everywhere:** Vazirmatn or any installed Persian font (Estedad, Sahel, Shabnam, Dana, Yekan Bakh, etc.), with `letter-spacing: normal` on RTL headings so cursive letters stay connected. Code, math and icon fonts keep their own fonts.
- **Smart per-paragraph, list, table & quote direction:** Handles leading file names, paths, URLs, list numbers, checkboxes, short JSON keys and emojis; votes across multiple table cells so a leading `#` or `ID` column never forces LTR; moves `blockquote` borders to the right.
- **Optional Persian Claude UI localization:** Non-invasive, exact-match translation of common Claude UI chrome (sidebar, message actions, menus, composer placeholders) that preserves original strings and toggles back to English instantly.
- **Interactive setup wizard & persistent profiles:** Scans installed Windows Persian fonts (`HKLM` + `HKCU`) during setup, lets you choose presets or customize defaults, and saves your profile to `%APPDATA%\claude-rtl\config.json` so re-applying after Claude updates takes one `Enter`.
- **Multi-install support:** Automatically detects Microsoft Store / MSIX, Standalone Squirrel (`%LOCALAPPDATA%\AnthropicClaude\app-*`, no UAC required), or a custom `-ClaudePath`.
- **Accessible, grouped settings panel:** 4 quick presets (*Standard*, *Full Persian*, *Reading*, *Compact Dev*), collapsible sections, Claude-native accent (`--accent-brand`), keyboard `:focus-visible` rings, inline validation messages with SVG icons, draggable floating mode, bilingual UI (`Persian / English`), and `prefers-reduced-motion` support.
- **Shortcuts:**
  - **`Ctrl+Alt+Shift+S`**: Open or focus settings panel
  - **`Ctrl+Alt+Shift+R`**: Quick-toggle RTL on/off with toast feedback
  - **`Ctrl+Alt+Shift+D`**: Copy JSON diagnostics report to clipboard
- **Safe & reversible:** Keeps `*.fa-orig` backups and rolls back automatically if copying fails mid-install.

## Requirements

| | |
|---|---|
| OS | Windows 10/11 |
| Claude | Claude desktop (Microsoft Store / MSIX or Standalone installer) |
| [Node.js](https://nodejs.org) | 18 or newer, on `PATH` |
| Font | [Vazirmatn](https://github.com/rastikerdar/vazirmatn/releases) or another installed Persian font (static or variable `.ttf`) |
| Rights | Administrator only for MSIX / `WindowsApps` installs (Standalone installs need no UAC) |

## Install & Customize

1. Install [Node.js](https://nodejs.org) and a Persian font such as [Vazirmatn](https://github.com/rastikerdar/vazirmatn/releases).
2. Download this repository (**Code → Download ZIP**) and extract it.

### Option 1 (Recommended): Graphical Installer (`install-gui.cmd`)

Double-click **`install-gui.cmd`** (or run `npm run gui`) to open the offline desktop GUI installer in an isolated, custom-icon compact window with automatic height fitting:

![Claude RTL GUI Installer (English)](docs/gui-installer-en.png)

- **Environment detection:** Detects Microsoft Store / MSIX, Standalone Squirrel, or custom `-ClaudePath` installs, current patch status, and whether Claude Desktop is currently running
- **Free Persian font catalog & 1-click installer:** Includes 8 open-source (`SIL OFL`) Persian fonts (`Vazirmatn`, `Estedad`, `Shabnam`, `Sahel`, `Mikhak`, `Samim`, `Parastoo`, `Tanha`) with one-click per-user Windows installation, plus automatic detection of installed fonts (`Vazir`, `YekanBakh`, `B Yekan`, etc.)
- **Live miniature Claude preview & side-pane execution log:** Updates font, line height, text scale, Persian UI localization, composer direction, and OpenType digits in real time, with a dedicated tabbed execution log viewer in the side pane
- **Safe pre-install & post-install workflow:** Warns and gracefully closes running Claude processes before patching, requests UAC only when needed, supports **Dry Run** / **Restore Original**, and guides you through launching Claude or running a Safe Test verification afterwards

### Option 2: CLI Wizard (`install.cmd`)

3. Double-click **`install.cmd`**:
   - **First run:** launches an interactive customization wizard (pick a preset, select from detected Windows Persian fonts, toggle UI localization, composer direction, Persian OpenType digits, custom code font, line height, text scale, and accent). Press `Enter` on any step to accept the default.
   - **After Claude updates:** detects your saved profile in `%APPDATA%\claude-rtl\config.json` and lets you re-apply it with one `Enter`.

### From PowerShell

```powershell
powershell -ExecutionPolicy Bypass -File .\Patch-ClaudeRTL.ps1
```

| Option | Effect |
|---|---|
| `-Status` | Inspect Claude install type/version, patch status, backups, saved profile, and detected Persian fonts (no admin needed) |
| `-Preset <name>` | Base preset: `standard`, `full-fa`, `reading`, or `dev` |
| `-Font "Sahel"` | Main UI/prose font (supports static & variable fonts) |
| `-MonoFont "JetBrains Mono"` | Custom monospace font for code blocks |
| `-LocalizeUi` / `-NoLocalizeUi` | Enable or disable Persian translation of Claude UI chrome |
| `-InputDir auto\|rtl\|ltr` | Default composer input direction |
| `-LineHeight 1.9` | Persian prose line height (`1.2`–`2.6`) |
| `-TextScale 100` | Persian prose scale (`80`–`140`%) |
| `-PersianDigits` / `-NoPersianDigits` | Enable OpenType Persian digits (`ss01`) in prose without altering copied text |
| `-Mode content\|full` | `full` also mirrors the entire app layout (experimental) |
| `-Accent claude\|blue\|neutral` | Settings panel accent color |
| `-PanelLang fa\|en` | Settings panel language |
| `-ClaudePath "<dir>"` | Explicit Claude installation directory |
| `-ConfigFile "<path>"` | Custom profile JSON path (default: `%APPDATA%\claude-rtl\config.json`) |
| `-ResetProfile` | Ignore previously saved profile |
| `-Interactive` | Force interactive setup wizard |
| `-Silent` | Non-interactive run using CLI options + saved profile |
| `-DryRun` | Build test loader & plugin in `%TEMP%` only (no changes, no admin) |
| `-SyncPluginOnly` | Instantly update independent plugin & config without closing Claude or needing admin |
| `-NoAutoGuard` | Install without registering the `ClaudeRTL-AutoGuard` update task |
| `-InstallGuard` / `-UninstallGuard` | Register or remove `ClaudeRTL-AutoGuard` |
| `-RuntimeDir "<dir>"` | Custom directory for independent plugin runtime (default: `%LOCALAPPDATA%\claude-rtl`) |
| `-Restore` | Remove plugin + Auto-Guard and restore original `app.asar` and `claude.exe` |
| `-NoRestart` | Do not launch Claude afterwards |

`install.cmd` forwards all arguments safely (including quoted font names with spaces like `install.cmd -Font "Yekan Bakh" -Preset full-fa -Silent`).

## Uninstall

Double-click **`uninstall.cmd`**, or run:

```powershell
powershell -ExecutionPolicy Bypass -File .\Patch-ClaudeRTL.ps1 -Restore
```

## Settings

<img src="docs/settings-panel.png" width="285" alt="Claude RTL settings card">

The *RTL & Font* card sits in the Claude Code session rail (movable and toggleable from the rail's right-click *Show* menu), and **`Ctrl+Alt+Shift+S`** opens a draggable floating panel anywhere else (`Esc` closes it).

- **Quick & Presets:** One-click preset chips (`Standard`, `Full Persian`, `Reading`, `Compact Dev`) plus master toggles for RTL, Custom Font, and Persian Claude UI.
- **Typography & Font:** Font family (populated with Windows-detected Persian fonts), font type (`Auto`/`Variable`/`Static`), optional code font, line height, Persian scale, Persian in code blocks, Persian OpenType digits, and heading letter-spacing fix.
- **Direction, Layout & Panel:** RTL lists, RTL tables, composer direction (`Auto`/`RTL`/`LTR`), experimental full-page mirror, panel accent, and panel language (`Persian`/`English`).

## How it works

1. **Independent Plugin & Live Config.** [`tools/build-payload.js`](tools/build-payload.js) bundles `src/payload/*.js` into `%LOCALAPPDATA%\claude-rtl\plugin\claude-rtl.js`, reading live overrides from `%APPDATA%\claude-rtl\config.json` at runtime.
2. **Thin Main-Process Loader.** [`tools/loader-template.js`](tools/loader-template.js) and [`tools/asar-inject.js`](tools/asar-inject.js) (`--main-loader`) hook a minimal loader into `package.json -> main` that injects the independent plugin into Claude windows in an isolated world (and strips any v2 legacy preloads).
3. **Update Auto-Guard (`ClaudeRTL-AutoGuard`).** [`tools/guard-task.js`](tools/guard-task.js) registers an event-driven Scheduled Task triggered by Claude MSIX deployment events (`EventID=400`) and logon/periodic checks (using protected `%ProgramData%\claude-rtl\bin` for MSIX) to keep the loader active across Claude updates without user intervention.
4. **Executable integrity & atomic install.** [`tools/exe-hash.js`](tools/exe-hash.js) updates the embedded asar header hash in `claude.exe`, and [`Patch-ClaudeRTL.ps1`](Patch-ClaudeRTL.ps1) maintains `*.fa-orig` backups with automatic rollback.

## Development & Tests

```powershell
npm run build                                  # assemble payload/claude-rtl.js from src/payload/
npm test                                       # run tools + payload unit tests (Node built-in runner, zero deps)
.\Patch-ClaudeRTL.ps1 -Status                  # inspect local Claude & profile status
.\Patch-ClaudeRTL.ps1 -DryRun -Silent          # build patched asar in %TEMP% without modifying Claude
```

Project layout:

```
Patch-ClaudeRTL.ps1     install / wizard / status / restore script
install-gui.cmd         double-click desktop GUI installer launcher
install.cmd             double-click CLI wizard launcher (forwards quoted args)
uninstall.cmd           double-click restore
src/payload/            modular RTL, typography, UI localization, panel & rail sources
src/gui/                offline GUI installer frontend (HTML/CSS/JS + custom app icons)
payload/claude-rtl.js   assembled single-file pure-ASCII payload
tools/build-payload.js  zero-dependency payload assembler
tools/gui-installer.js  local HTTP server, font installer & isolated app launcher
tools/asar-inject.js    rewrites app.asar with the payload (supports ?optional targets)
tools/exe-hash.js       updates the asar hash inside claude.exe
tools/asar-util.js      asar hash, status & config validation helpers
test/                   npm test (gui.test.js + payload.test.js + tools.test.js)
docs/                   README images
.github/workflows/      release automation
```

Keep `.ps1`, `.cmd`, `tools/*.js`, `src/payload/*.js` and `payload/claude-rtl.js` **pure ASCII** (non-ASCII characters written as `\uXXXX`) so Windows PowerShell 5.1 reads them reliably.

## Credits

- [Vazirmatn](https://github.com/rastikerdar/vazirmatn) by Saber Rastikerdar (SIL Open Font License). Not bundled; install separately.
- Claude is a product of Anthropic. This project only modifies text rendering and UI presentation on your own machine.

## License

[MIT](LICENSE)
