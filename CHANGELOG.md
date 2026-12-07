# Changelog

## 3.0.0 - 2026-12-07

- **Independent Plugin Architecture (`tools/loader-template.js`, `tools/build-payload.js`, `tools/asar-inject.js`, `tools/asar-util.js`):**
  - Decoupled the RTL/localization engine from Claude's `app.asar`: the full bundle now lives independently at `%LOCALAPPDATA%\claude-rtl\plugin\claude-rtl.js` alongside live `%APPDATA%\claude-rtl\config.json` overrides.
  - Added `--main-loader` injection mode targeting `package.json -> main` with URL-scoped `executeJavaScriptInIsolatedWorld` loading, automatic v2 legacy preload cleanup, and `plugin` status reporting.
  - Updating fonts, presets, or plugin settings now uses `-SyncPluginOnly` without closing Claude, rewriting `app.asar`, or requesting UAC.
- **Update-Resilient Auto-Guard (`tools/guard-task.js`, `Patch-ClaudeRTL.ps1`):**
  - Added `ClaudeRTL-AutoGuard`, an event-driven Windows Scheduled Task triggered by Claude MSIX deployment events (`EventID=400`) and logon/periodic checks, using ACL-hardened `%ProgramData%\claude-rtl\bin` for MSIX installs so future Claude updates re-hook automatically with zero UAC prompts and never force-close a running Claude window (`pending-restart` state).
  - Added `-SyncPluginOnly`, `-GuardRun`, `-NoAutoGuard`, `-InstallGuard`, `-UninstallGuard`, `-RuntimeDir`, and `-KeepData` flags.
- **GUI Installer & Font Endpoint Fix (`tools/gui-installer.js`, `src/gui/`):**
  - Fixed `/api/font` returning `404` when dead HKLM registry entries shadowed valid HKCU font files.
  - Added Auto-Guard toggle (`#sw-auto-guard`), live plugin/guard status pills (`#patch-pill`, `#guard-pill`), and instant zero-UAC plugin saving when the thin loader is already active.

<div dir="rtl">

### تغییرات نسخه ۳.۰.۰ (فارسی)

- **معماری پلاگین مستقل (`tools/loader-template.js`، `tools/asar-inject.js`، `tools/build-payload.js`):**
  - موتور فارسی‌ساز به‌طور کامل از فایل‌های داخلی کلود جدا شد و در `%LOCALAPPDATA%\claude-rtl\plugin\claude-rtl.js` به‌همراه تنظیمات زنده در `%APPDATA%\claude-rtl\config.json` قرار می‌گیرد.
  - تزریق جدید `--main-loader` فقط یک لودر سبک به فایل `main` برنامه اضافه می‌کند و بقایای نسخه ۲ را پاک‌سازی می‌کند؛ از این پس تغییر فونت و تنظیمات با `-SyncPluginOnly` بدون بستن کلود و بدون پنجره UAC انجام می‌شود.
- **نگهبان خودکار آپدیت (`tools/guard-task.js`، `Patch-ClaudeRTL.ps1`):**
  - تسک رویدادمحور `ClaudeRTL-AutoGuard` روی رویداد آپدیت MSIX کلود (`EventID=400`) و ورود به سیستم ثبت می‌شود (با پوشه محافظت‌شده `%ProgramData%\claude-rtl\bin` برای MSIX) تا پس از هر آپدیت کلود بدون نیاز به نصب مجدد و بدون بستن اجباری پنجره باز کلود، لودر به‌طور خودکار فعال بماند.
- **به‌روزرسانی نصب‌کننده گرافیکی و رفع خطای فونت (`tools/gui-installer.js`، `src/gui/`):**
  - باگ ۴۰۴ در endpoint `/api/font` هنگام وجود کلیدهای مرده رجیستری برطرف شد.
  - سوییچ «نگهبان خودکار آپدیت»، وضعیت «پلاگین مستقل فعال» و ذخیره آنی بدون نیاز به بستن کلود به رابط کاربری اضافه شدند.

</div>

## 2.0.1 - 2026-12-02

- **Elevated UAC Wrapper & Post-Install Verification (`tools/gui-installer.js`):**
  - Fixed `runElevatedPowershell` (`buildElevatedWrapperScript`) to launch `Patch-ClaudeRTL.ps1` via `powershell.exe -NoProfile -ExecutionPolicy Bypass -File ...` instead of script `@argList` array splatting, preventing PowerShell 5.1 positional parameter binding failures (`-Silent` bound as `-Mode`) and false `0` exit codes.
  - Added on-disk post-action verification in `runAction` so an `install` or `restore` never reports success unless `app.asar` status actually updates (`patched` / restored).
- **Safe Atomic File Replacement & WindowsApps ACLs (`Patch-ClaudeRTL.ps1`):**
  - Replaced direct `Copy-Item` overwrites with atomic staged replacement (`Copy-AtomicFile` via `.crtl-tmp`, `[IO.File]::Replace(..., [NullString]::Value)`, and container `(OI)(CI)F` ACL inheritance in `Grant-Write`) for both Install and Restore, preventing a 0-byte `app.asar` if a copy is interrupted or blocked mid-stream.
- **Resilient ASAR Status Checks & Claude Tree-Close (`tools/asar-util.js`, `tools/gui-installer.js`, `Patch-ClaudeRTL.ps1`):**
  - Validated archive file size and header bounds in `readHeader` so empty or truncated `app.asar` files return `unknown` cleanly (`status` exit `0`) without throwing `SyntaxError: Unexpected end of JSON input`, suppressed stderr noise in `collectState`, and routed `-Status` checks through `Invoke-Node`.
  - Upgraded `closeClaudeSafely` and `Stop-Claude` with `taskkill /T /F` process-tree closing, suppressed raw PowerShell stack traces, and deferred elevated MSIX process closing to the UAC step when needed.
- **Smart RTL/LTR Execution Log & Preview Input (`src/gui/`):**
  - Added smart per-line RTL/LTR detection (`detectLogLineDir`) to `#log-output` and live smart direction (`syncMockInputDir`) to the Live Preview composer `#mock-input` across `auto`, `rtl`, and `ltr` modes.
- **Disabled Browser Auto-Translate Popup (`src/gui/index.html`, `tools/gui-installer.js`):**
  - Suppressed Edge/Chrome "Translate page from Persian?" prompts in the GUI installer window via `translate="no"` / `notranslate`, `--disable-features=Translate`, and isolated profile `Preferences` (`{"translate":{"enabled":false}}`).

<div dir="rtl">

### تغییرات نسخه ۲.۰.۱ (فارسی)

- **اصلاح اجرای دارای دسترسی ادمین (UAC) و اعتبارسنجی پس از نصب (`tools/gui-installer.js`):**
  - باگ ارسال پارامترهای آرایه‌ای (`@argList`) در `runElevatedPowershell` برطرف شد و اجرای `Patch-ClaudeRTL.ps1` از طریق `powershell.exe -File` (`buildElevatedWrapperScript`) انجام می‌شود تا سوئیچ‌هایی مثل `-Silent` به‌درستی منتقل شوند و خطای پنهان با کد خروج جعلی `0` رخ ندهد.
  - پس از پایان نصب یا بازگردانی، وضعیت واقعی `app.asar` روی دیسک دوباره بررسی (`runAction`) می‌شود تا در صورت اعمال نشدن تغییر، خطا نمایش داده شود.
- **جایگزینی ایمن و اتمیک فایل‌ها و مجوزهای `WindowsApps` (`Patch-ClaudeRTL.ps1`):**
  - بازنویسی مستقیم فایل‌ها در هر دو عملیات **نصب** و **بازگردانی** با جایگزینی مرحله‌ای و اتمیک (`Copy-AtomicFile` با `.crtl-tmp`، مقدار صحیح `[NullString]::Value` در PowerShell 5.1 و ارث‌بری دسترسی `(OI)(CI)F` در `Grant-Write`) جایگزین شد تا قطع شدن کپی هرگز باعث صفر بایتی شدن `app.asar` نشود.
- **مقاوم‌سازی بررسی `app.asar` و بستن کامل فرآیند کلاد (`tools/asar-util.js`، `tools/gui-installer.js`، `Patch-ClaudeRTL.ps1`):**
  - اندازه فایل و طول هدر پیش از `JSON.parse` اعتبارسنجی می‌شوند تا در صورت خالی یا ناقص بودن `app.asar` خطای `SyntaxError: Unexpected end of JSON input` رخ ندهد و بررسی `-Status` بدون خطای کنسولی انجام شود.
  - بستن Claude Desktop پیش از نصب با پایان دادن درخت فرآیند (`taskkill /T /F`) بهبود یافت و در صورت نیاز به دسترسی ادمین در نصب‌های MSIX، بستن آن به مرحله UAC منتقل می‌شود.
- **جهت‌دهی هوشمند گزارش اجرا و کادر پیش‌نمایش زنده (`src/gui/`):**
  - تشخیص هوشمند خط‌به‌خط فارسی (`RTL`) و انگلیسی (`LTR`) به بخش **گزارش اجرا** و تغییر خودکار و زنده جهت تایپ به کادر ورودی **پیش‌نمایش زنده** (`#mock-input`) اضافه شد.
- **حذف پاپ‌آپ ترجمه خودکار مرورگر (`src/gui/index.html`، `tools/gui-installer.js`):**
  - دیالوگ ترجمه صفحه در Edge و Chrome هنگام باز شدن پنجره نصب‌کننده با `translate="no"`، متاتگ `notranslate`، فلگ `--disable-features=Translate` و تنظیم پروفایل موقت مرورگر غیرفعال شد.

</div>

## 2.0.0 - 2026-12-01

<img src="https://raw.githubusercontent.com/Prot0nX/claude-rtl/main/docs/gui-installer-en.png" width="760" alt="Claude RTL GUI Installer">

- **GUI Installer (`install-gui.cmd`, `tools/gui-installer.js`, `src/gui/`):**
  - Added an offline, zero-dependency desktop GUI installer launched via an isolated Edge/Chrome `--app` window (`npm run gui` or double-clicking `install-gui.cmd`), featuring custom terracotta brand app icons (`favicon.svg`, `icon-128.png`, `favicon.ico`) and one-time automatic window height fitting.
  - Features compact 2-tab controls, live miniature Claude Desktop preview, side-pane tabbed execution log viewer, Dark/Light themes, bilingual (`fa`/`en`) interface, UAC elevation handling, pre-install warning/graceful close for running Claude instances, and post-install Launch Claude + Safe Test (Dry Run) workflow.
  - Added 8 free open-source (`SIL OFL`) Persian fonts (`Vazirmatn`, `Estedad`, `Shabnam`, `Sahel`, `Mikhak`, `Samim`, `Parastoo`, `Tanha`) with one-click per-user Windows font installation directly from official GitHub releases (and automatic detection of `Vazir`, `YekanBakh`, `B Yekan`, etc.).
- **Installer & Customization Wizard (`Patch-ClaudeRTL.ps1`):**
  - Added interactive setup wizard on install with 4 presets (`standard`, `full-fa`, `reading`, `dev`), Windows font registry scanning (`HKLM` + `HKCU`) with static/variable detection, and persistent user profiles in `%APPDATA%\claude-rtl\config.json` across Claude updates.
  - Added support for Standalone / Squirrel installs (`%LOCALAPPDATA%\AnthropicClaude\app-*`, no UAC required) and `-ClaudePath <dir>`, alongside Microsoft Store / MSIX.
  - Added `-Status`, `-Silent`, `-Interactive`, `-ResetProfile`, `-ConfigFile`, `-Preset`, `-LocalizeUi`, `-InputDir`, `-MonoFont`, `-LineHeight`, `-TextScale`, `-PersianDigits`, `-Accent`, and `-PanelLang` CLI flags.
  - Added atomic installation with automatic rollback to `*.fa-orig` backups on copy errors, and fixed quoted argument forwarding in `install.cmd`.
- **Modular Payload & Engine Improvements (`src/payload/`, `tools/build-payload.js`):**
  - Split the monolithic payload into 9 zero-dependency, unit-tested CommonJS modules assembled into pure-ASCII `payload/claude-rtl.js`.
  - Fixed variable font weight loading (`font-weight: 100 900`), added `letter-spacing: normal` fix for RTL headings, RTL `blockquote` border flipping, configurable composer direction (`auto`/`rtl`/`ltr`), optional custom monospace font, and OpenType Persian digits (`ss01`).
  - Eliminated layout thrashing in `fixUi` with batched read-then-write passes + `WeakMap` text caching, improved table direction detection via multi-cell voting, prevented nested sub-lists from polluting parent `<li>` direction, and reduced `MutationObserver` overhead.
  - Added optional, non-invasive and live-reversible Persian UI localization (`localizeUi`) for Claude Desktop chrome.
  - Redesigned settings panel with collapsible groups, preset chips, Claude-native accent (`--accent-brand`), keyboard `:focus-visible` outlines, inline SVG error messages, draggable floating panel, bilingual (`fa`/`en`) toggle, `prefers-reduced-motion` support, and new quick-toggle shortcut `Ctrl+Alt+Shift+R`.
- **Tools & Tests:**
  - Added optional `?target` support in `tools/asar-inject.js`, `status` / `validate-config` commands in `tools/asar-util.js`, and full unit/integration tests in `test/gui.test.js`, `test/payload.test.js`, and `test/tools.test.js`.

<div dir="rtl">

### تغییرات نسخه ۲.۰.۰ (فارسی)

<img src="https://raw.githubusercontent.com/Prot0nX/claude-rtl/main/docs/gui-installer-fa.png" width="760" alt="نصب‌کننده گرافیکی Claude RTL">

- **نصب‌کننده گرافیکی دسکتاپ (`install-gui.cmd`، `tools/gui-installer.js`، `src/gui/`):**
  - افزوده شدن نصب‌کننده آفلاین و مستقل بدون وابستگی خارجی با اجرای اختصاصی در پنجره مرورگر Edge/Chrome (`--app` با پروفایل مجزا و تنظیم خودکار ارتفاع)، دارای آیکن اختصاصی برند (`favicon.svg`، `icon-128.png`، `favicon.ico`).
  - طراحی فشرده با ۲ تب تنظیمات، **پیش‌نمایش زنده کلاد**، **تب گزارش اجرا در پنل کناری**، تم روشن و تاریک، رابط دوزبانه (فارسی/انگلیسی)، مدیریت خودکار دسترسی Administrator (UAC)، هشدار و بستن ایمن برنامه در حال اجرای Claude پیش از نصب و پیشنهاد **اجرای Claude** یا **تست امن (Dry Run)** پس از نصب.
  - افزوده شدن کاتالوگ **۸ فونت رایگان فارسی** (`Vazirmatn`، `Estedad`، `Shabnam`، `Sahel`، `Mikhak`، `Samim`، `Parastoo`، `Tanha`) با دانلود و نصب تک‌کلیکه برای کاربر ویندوز از مخازن رسمی GitHub، همراه با شناسایی خودکار فونت‌های نصب‌شده (`Vazir`، `YekanBakh`، `B Yekan` و...).
- **نصب‌کننده و ویزارد خط فرمان (`Patch-ClaudeRTL.ps1`):**
  - افزوده شدن ویزارد تعاملی نصب همراه با ۴ پروفایل آماده (`standard`، `full-fa`، `reading`، `dev`)، اسکن رجیستری فونت‌های ویندوز (`HKLM` + `HKCU`) با تشخیص متغیر/استاتیک و ذخیره پروفایل در `%APPDATA%\claude-rtl\config.json` برای اعمال مجدد سریع پس از آپدیت‌های Claude.
  - پشتیبانی کامل از نصب‌های **Standalone / Squirrel** (`%LOCALAPPDATA%\AnthropicClaude\app-*` بدون نیاز به Admin) و مسیر سفارشی `-ClaudePath` در کنار نسخه Microsoft Store / MSIX.
  - افزوده شدن سوییچ‌های کامل CLI (`-Status`، `-Silent`، `-Interactive`، `-ResetProfile`، `-ConfigFile`، `-Preset`، `-LocalizeUi`، `-InputDir`، `-MonoFont`، `-LineHeight`، `-TextScale`، `-PersianDigits`، `-Accent`، `-PanelLang`)، نصب تراکنشی ایمن با Rollback خودکار به بکاپ‌های `*.fa-orig` و اصلاح انتقال آرگومان‌های دارای فاصله در `install.cmd`.
- **بازطراحی ماژولار و بهبود موتور RTL (`src/payload/`، `tools/build-payload.js`):**
  - تفکیک کد یکپارچه به ۹ ماژول ماژولار تست‌شده بدون وابستگی خارجی و مونتاژ در فایل Pure-ASCII `payload/claude-rtl.js`.
  - اصلاح بارگذاری وزن فونت‌های متغیر (`font-weight: 100 900`)، اصلاح فاصله حروف در تیترهای فارسی (`letter-spacing: normal`)، انتقال خط کنار نقل‌قول (`blockquote`) به سمت راست، تنظیم جهت کادر تایپ (`auto`/`rtl`/`ltr`)، فونت سفارشی کد و نمایش اعداد فارسی با OpenType (`ss01`) بدون تغییر متن کپی‌شده.
  - بهینه‌سازی عملکرد `fixUi` با جداسازی خواندن و نوشتن DOM + کش کردن متن با `WeakMap`، بهبود تشخیص جهت جدول با رأی‌گیری چند سلول، جلوگیری از تداخل لیست‌های تو در تو و کاهش بار `MutationObserver`.
  - افزوده شدن **فارسی‌سازی اختیاری رابط کاربری Claude** (`localizeUi`) به‌صورت کاملاً برگشت‌پذیر در لحظه.
  - بازطراحی پنل تنظیمات با بخش‌های باز و بسته شونده، پروفایل‌های سریع، رنگ تاکیدی هماهنگ با Claude (`--accent-brand`)، حلقه‌های فوکوس کیبورد، پیام خطای درون‌صفحه‌ای با آیکن SVG، حالت شناور قابل جابه‌جایی، دوزبانه شدن پنل، پشتیبانی از `prefers-reduced-motion` و کلید میانبر جدید `Ctrl+Alt+Shift+R`.
- **ابزارها و تست‌ها:**
  - افزوده شدن پشتیبانی از مسیرهای اختیاری `?target` در `tools/asar-inject.js`، دستورات `status` و `validate-config` در `tools/asar-util.js` و تست‌های جامع واحد و یکپارچگی در `test/gui.test.js`، `test/payload.test.js` و `test/tools.test.js`.

</div>

## 1.2.0 - 2026-10-21

- The *RTL & font* rail card is now built like the rail's own cards: same frame, header, caret and grip.
- Drag it by its grip (or focus the grip and press `↑` / `↓`) to move it among the other cards. Its place is saved and survives other cards being moved, hidden or shown.
- It has its own checkbox in the rail's right-click *Show* menu, and *Reset to defaults* there resets it too.
- The rail is found by the app's card markup instead of by scanning page text for English section titles: cheaper on every page update, and it works in every app language.
- The `Ctrl+Alt+Shift+D` report lists the rail's cards and whether ours is hidden.

## 1.1.0 - 2026-10-19

<img src="https://raw.githubusercontent.com/Prot0nX/claude-rtl/main/docs/settings-panel.png" width="285" alt="Settings card">

- Settings card in the Claude Code session rail: RTL on/off, line height, Persian text size, lists and tables, full-layout mirroring, font on/off and name, and Persian letters inside code. Changes apply live and are saved in `localStorage`, so they survive restarts and re-patching. `Ctrl+Alt+Shift+S` opens the same panel as a floating box anywhere else.
- Persian letters in code blocks now use the chosen font instead of a system fallback (can be turned off).
- The Persian line height now also covers `dt`, `dd`, table cells and blockquotes.
- The `Ctrl+Alt+Shift+D` report now says whether the session rail was found, and why not.
- Clearer console output: numbered steps, aligned `[ OK ]` / `[ !! ]` / `[FAIL]` markers, shortened hashes and a summary at the end. Behavior is unchanged.

## 1.0.0 - 2026-10-18

First public release.

- Vazirmatn (or any installed font via `-Font`) across the whole app; code, math and icon fonts keep their own fonts.
- Per-paragraph text direction. Persian lines that start with a file name, path or Latin word are still detected as RTL.
- Persian lists put their bullets on the right, and Persian tables put their first column on the right.
- Sidebar session titles are right-aligned, using claude.ai's own RTL support. Row icons and the menu button are left in place.
- Code blocks, inline code and math always stay left-to-right.
- `install.cmd` / `uninstall.cmd` launchers that request administrator rights themselves.
- Safe re-runs: clean backups (`*.fa-orig`), and the payload never stacks.
- Diagnostic shortcut `Ctrl+Alt+Shift+D` that copies a report of Persian UI text to the clipboard.
- Tests for the patch tools (`npm test`).
