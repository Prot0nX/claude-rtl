(function () {
  'use strict';

  var TOKEN = (document.querySelector('meta[name="crtl-token"]') || {}).content || '';
  var FONT_NAME_RE = /^[A-Za-z0-9 -]{1,64}$/;

  var I18N = {
    fa: {
      subtitle: 'راست‌چین هوشمند و تایپوگرافی فارسی برای دسکتاپ Claude',
      refresh: 'بازخوانی وضعیت',
      customPathBtn: 'مسیر دستی Claude',
      toggleTheme: 'تغییر تم روشن/تاریک',
      customPathLabel: 'مسیر نصب دلخواه Claude (اختیاری):',
      applyPath: 'بررسی مسیر',
      tabMain: 'سریع و فونت',
      tabAdv: 'تایپوگرافی و چیدمان',
      secPresets: 'پروفایل‌های آماده',
      secPresetsHint: 'انتخاب سریع یا سفارشی‌سازی کامل',
      secFontCore: 'نصب و قابلیت‌های اصلی',
      rtlShort: 'راست‌چین هوشمند (RTL)',
      fontShort: 'فونت سفارشی فارسی',
      localizeUi: 'فارسی‌سازی رابط کاربری Claude',
      localizeUiSub: 'ترجمه دکمه‌ها، سایدبار و منوها (برگشت‌پذیر در لحظه)',
      autoGuard: 'نگهبان خودکار آپدیت Claude',
      autoGuardSub: 'پلاگین مستقل در پس‌زمینه؛ بدون نیاز به نصب مجدد پس از آپدیت',
      installFontBtn: 'نصب برای ویندوز',
      fontName: 'نام فونت اصلی',
      monoFont: 'فونت بلوک کد (اختیاری)',
      fontInvalid: 'فقط حروف انگلیسی، عدد، فاصله و خط تیره مجاز است.',
      lineHeight: 'فاصله خطوط فارسی',
      textScale: 'اندازه متن فارسی',
      secTypoFine: 'جزئیات تایپوگرافی',
      codeFont: 'فونت فارسی برای متن فارسی داخل کد',
      persianDigits: 'اعداد فارسی در متن (OpenType ss01)',
      fixLetterSpacing: 'اصلاح فاصله حروف در تیترها',
      secLayoutDir: 'چیدمان و جهت‌دهی',
      inputDir: 'جهت کادر نوشتن پیام',
      optAuto: 'خودکار',
      optRtl: 'راست',
      optLtr: 'چپ',
      listsRtl: 'فهرست‌ها و بولت‌های RTL',
      tablesRtl: 'جدول‌های فارسی RTL (تشخیص چندسلولی)',
      mirrorLayout: 'آینه کردن کل چیدمان برنامه (سایدبار در راست)',
      secPanelOpts: 'پنل زنده داخل Claude',
      accentMode: 'رنگ تاکیدی پنل',
      accClaude: 'Claude',
      accBlueShort: 'آبی',
      accNeutralShort: 'خنثی',
      panelLang: 'زبان پنل داخل برنامه',
      previewTab: 'پیش‌نمایش زنده چت',
      logTab: 'گزارش اجرا',
      logTitle: 'رویدادهای سیستم',
      copyLog: 'کپی لاگ',
      copiedLog: 'کپی شد',
      clearLog: 'پاک کردن',
      viewLogs: 'نمایش لاگ',
      dismiss: 'بستن',
      btnInstall: 'نصب و فعال‌سازی فارسی‌ساز',
      btnSavePlugin: 'ذخیره و اعمال پلاگین',
      btnLaunch: 'اجرای Claude',
      btnDryRun: 'تست بدون تغییر',
      btnCloseApp: 'بستن Claude',
      btnRestore: 'حذف و بازگردانی',
      btnSuggestDryRun: 'تست امن',
      claudeRunningBadge: 'در حال اجرا',
      notFound: 'Claude یافت نشد',
      statusPlugin: 'پلاگین مستقل فعال',
      statusPatched: 'پچ قدیمی',
      statusClean: 'نصب‌نشده',
      statusThird: 'پچ متفرقه',
      statusMissing: 'نامشخص',
      guardActive: 'نگهبان فعال',
      guardPending: 'در انتظار بسته شدن کلود',
      guardOff: 'نگهبان خاموش',
      fontNotInstalled: 'فونت {font} روی ویندوز نصب نیست؛ می‌توانید یک‌کلیکی نصب کنید.',
      installingFont: 'در حال دانلود و نصب {font}...',
      fontInstalledOk: 'فونت {font} با موفقیت روی ویندوز نصب شد.',
      busyText: 'در حال اجرا...',
      lvlOk: 'موفق',
      lvlWarn: 'هشدار',
      lvlErr: 'خطا',
      lvlInfo: 'اطلاع',
      modalWarnTitle: 'هشدار: برنامه‌ی Claude در حال اجراست',
      modalWarnBody: 'برای جلوگیری از قفل شدن فایل‌های برنامه، Claude Desktop باید پیش از شروع عملیات به‌صورت ایمن بسته شود (فرآیندهای Claude Code CLI دست‌نخورده می‌مانند).',
      modalCancel: 'لغو',
      modalConfirm: 'بستن ایمن Claude و ادامه',
      postInstallTitle: 'پلاگین مستقل با موفقیت نصب شد',
      postInstallDesc: 'اکنون می‌توانید Claude Desktop را اجرا کنید یا یک تست امن انجام دهید.',
      postSyncTitle: 'تنظیمات پلاگین ذخیره شد (آنی)',
      postSyncDesc: 'برای مشاهده در Claude، پنجره را با Ctrl+R بازخوانی یا مجدد باز کنید.',
      postRestoreTitle: 'نسخه اصلی و پلاگین با موفقیت بازگردانی شد',
      postRestoreDesc: 'اکنون می‌توانید در صورت نیاز Claude Desktop را اجرا کنید.',
      postDryTitle: 'تست امن با موفقیت انجام شد',
      postDryDesc: 'ساخت و پچ بسته بدون خطا تایید شد.',
      presetMeta: {
        standard: ['استاندارد', 'RTL + وزیرمتن'],
        'full-fa': ['فارسی کامل', 'ترجمه + اعداد'],
        reading: ['مطالعه', 'متن خوانا و باز'],
        dev: ['توسعه‌دهنده', 'فشرده و کد']
      },
      actionLabels: {
        install: 'نصب و فعال‌سازی فارسی‌ساز',
        'sync-plugin': 'ذخیره و اعمال پلاگین',
        'dry-run': 'تست بدون تغییر',
        restore: 'حذف و بازگردانی',
        'launch-claude': 'اجرای Claude',
        'close-claude': 'بستن Claude',
        'install-font': 'نصب فونت'
      },
      statusRunning: 'در حال انجام: {action}',
      statusRunningDetail: 'لطفاً صبر کنید، مراحل اجرا در حال ثبت در گزارش است...',
      statusOk: '{action} با موفقیت انجام شد',
      statusWarn: '{action} با هشدار انجام شد',
      statusErr: '{action} با خطا متوقف شد',
      stepsDone: '{ok} مورد موفق',
      withWarns: '{warn} هشدار',
      withErrs: '{err} خطا',
      msUnit: '{ms}ms',
      logStarted: 'شروع عملیات: {action}',
      logDoneOk: 'عملیات {action} با موفقیت انجام شد.',
      logDoneWarn: 'عملیات {action} با هشدار انجام شد؛ جزئیات بالا را بررسی کنید.',
      logDoneErr: 'عملیات {action} با خطا متوقف شد.',
      fontValidationErr: 'نام فونت معتبر نیست؛ فقط حروف انگلیسی، عدد، فاصله و خط تیره مجاز است.',
      ariaControlsPane: 'تنظیمات فارسی‌ساز',
      ariaControlTabs: 'بخش‌های تنظیمات',
      ariaPresets: 'پروفایل‌ها',
      ariaFonts: 'فونت‌های فارسی',
      ariaSidePane: 'پیش‌نمایش و گزارش اجرا',
      ariaSideTabs: 'نمایش خروجی',
      ariaComposerInput: 'پیش‌نمایش کادر تایپ'
    },
    en: {
      subtitle: 'Smart Persian RTL & typography manager for Claude Desktop',
      refresh: 'Refresh status',
      customPathBtn: 'Custom Claude path',
      toggleTheme: 'Toggle dark/light theme',
      customPathLabel: 'Custom Claude install folder (optional):',
      applyPath: 'Inspect path',
      tabMain: 'Quick & Font',
      tabAdv: 'Typography & Layout',
      secPresets: 'Presets',
      secPresetsHint: 'Quick profile or customize everything',
      secFontCore: 'Install & Core Features',
      rtlShort: 'Smart RTL',
      fontShort: 'Custom Persian font',
      localizeUi: 'Localize Claude UI chrome',
      localizeUiSub: 'Reversible translation of sidebar, buttons, and menus',
      autoGuard: 'Auto-Guard Claude updates',
      autoGuardSub: 'Independent background plugin; survives every Claude update',
      installFontBtn: 'Install to Windows',
      fontName: 'Main font family',
      monoFont: 'Code font (optional)',
      fontInvalid: 'Use A-Z, 0-9, spaces, or hyphens only.',
      lineHeight: 'Persian line height',
      textScale: 'Persian text scale',
      secTypoFine: 'Typography Details',
      codeFont: 'Persian fallback inside code blocks',
      persianDigits: 'Persian digits in prose (OpenType ss01)',
      fixLetterSpacing: 'Fix heading letter-spacing',
      secLayoutDir: 'Layout & Direction',
      inputDir: 'Composer direction',
      optAuto: 'Auto',
      optRtl: 'Right',
      optLtr: 'Left',
      listsRtl: 'RTL lists and bullets',
      tablesRtl: 'RTL Markdown tables',
      mirrorLayout: 'Mirror whole app layout (sidebar on right)',
      secPanelOpts: 'In-App Floating Panel',
      accentMode: 'Panel accent',
      accClaude: 'Claude',
      accBlueShort: 'Blue',
      accNeutralShort: 'Neutral',
      panelLang: 'In-app panel language',
      previewTab: 'Live Chat Preview',
      logTab: 'Execution Log',
      logTitle: 'System events',
      copyLog: 'Copy',
      copiedLog: 'Copied',
      clearLog: 'Clear',
      viewLogs: 'View logs',
      dismiss: 'Dismiss',
      btnInstall: 'Install & Activate',
      btnSavePlugin: 'Save Plugin Settings',
      btnLaunch: 'Launch Claude',
      btnDryRun: 'Dry Run',
      btnCloseApp: 'Close Claude',
      btnRestore: 'Restore Original',
      btnSuggestDryRun: 'Safe Test',
      claudeRunningBadge: 'Running',
      notFound: 'Claude not found',
      statusPlugin: 'Plugin Active',
      statusPatched: 'Legacy Patch',
      statusClean: 'Not Installed',
      statusThird: '3rd-party patch',
      statusMissing: 'Unknown',
      guardActive: 'Auto-Guard On',
      guardPending: 'Pending Restart',
      guardOff: 'Auto-Guard Off',
      fontNotInstalled: 'Font {font} is not installed on Windows; click to install.',
      installingFont: 'Downloading and installing {font}...',
      fontInstalledOk: 'Installed {font} to Windows fonts.',
      busyText: 'Working...',
      lvlOk: 'OK',
      lvlWarn: 'WARN',
      lvlErr: 'ERR',
      lvlInfo: 'INFO',
      modalWarnTitle: 'Warning: Claude Desktop is currently running',
      modalWarnBody: 'To prevent file locks, Claude Desktop must be closed safely before patching (Claude Code CLI processes are spared).',
      modalCancel: 'Cancel',
      modalConfirm: 'Close Claude Safely & Continue',
      postInstallTitle: 'Independent plugin installed',
      postInstallDesc: 'You can now launch Claude Desktop or run a Safe Test to verify integrity.',
      postSyncTitle: 'Plugin settings saved instantly',
      postSyncDesc: 'Press Ctrl+R inside Claude or reopen it to apply immediately.',
      postRestoreTitle: 'Original Claude files restored',
      postRestoreDesc: 'You can launch Claude Desktop again whenever needed.',
      postDryTitle: 'Safe Test passed successfully',
      postDryDesc: 'Package build and patch verification succeeded cleanly.',
      presetMeta: {
        standard: ['Standard', 'RTL + Vazirmatn'],
        'full-fa': ['Full Persian', 'UI + digits'],
        reading: ['Reading', 'Relaxed prose'],
        dev: ['Dev', 'Compact code']
      },
      actionLabels: {
        install: 'Install & Activate',
        'sync-plugin': 'Save Plugin Settings',
        'dry-run': 'Dry Run',
        restore: 'Restore Original',
        'launch-claude': 'Launch Claude',
        'close-claude': 'Close Claude',
        'install-font': 'Install Font'
      },
      statusRunning: 'Running: {action}',
      statusRunningDetail: 'Please wait while execution steps are logged...',
      statusOk: '{action} completed successfully',
      statusWarn: '{action} completed with warnings',
      statusErr: '{action} failed',
      stepsDone: '{ok} succeeded',
      withWarns: '{warn} warnings',
      withErrs: '{err} errors',
      msUnit: '{ms}ms',
      logStarted: 'Started action: {action}',
      logDoneOk: '{action} completed successfully.',
      logDoneWarn: '{action} completed with warnings; review details above.',
      logDoneErr: '{action} stopped with errors.',
      fontValidationErr: 'Invalid font name; use A-Z, 0-9, spaces, or hyphens only.',
      ariaControlsPane: 'Customization controls',
      ariaControlTabs: 'Settings sections',
      ariaPresets: 'Presets',
      ariaFonts: 'Persian fonts',
      ariaSidePane: 'Live preview and execution log',
      ariaSideTabs: 'Output view switcher',
      ariaComposerInput: 'Composer preview input'
    }
  };

  var UI_DICT = {
    'New chat': '\u06af\u0641\u062a\u06af\u0648\u06cc \u062c\u062f\u06cc\u062f',
    'Chats': '\u06af\u0641\u062a\u06af\u0648\u0647\u0627',
    'Projects': '\u067e\u0631\u0648\u0698\u0647\u200c\u0647\u0627',
    'Artifacts': '\u0622\u0631\u062a\u06cc\u0641\u06a9\u062a\u200c\u0647\u0627',
    'Recents': '\u0627\u062e\u06cc\u0631',
    'Settings': '\u062a\u0646\u0638\u06cc\u0645\u0627\u062a',
    'Send': '\u0627\u0631\u0633\u0627\u0644',
    'Reply to Claude...': '\u067e\u0627\u0633\u062e \u0628\u0647 Claude...'
  };

  var stateData = null;
  var guiLang = 'fa';
  var activePreset = 'standard';
  var cfg = null;
  var autoGuardEnabled = true;
  var busy = false;
  var fontRevision = 1;
  var didAutoFitWindow = false;
  var plainLogLines = [];
  var lastBannerState = null;
  var activeSideTab = 'preview';
  var postCardMode = '';
  var pendingLaunchAfterInstall = false;

  function $(id) {
    return document.getElementById(id);
  }

  function dict() {
    return I18N[guiLang] || I18N.fa;
  }

  function measureOverflow() {
    var cp = document.querySelector('.controls-pane');
    var sp = document.querySelector('.side-pane');
    var cpOver = cp ? Math.max(0, cp.scrollHeight - cp.clientHeight) : 0;
    var spOver = sp ? Math.max(0, sp.scrollHeight - sp.clientHeight) : 0;
    return Math.max(cpOver, spOver);
  }

  function applyDensityForViewport() {
    if (window.innerWidth <= 880) {
      document.documentElement.removeAttribute('data-density');
      return 0;
    }
    document.documentElement.removeAttribute('data-density');
    var overflow = measureOverflow();
    if (overflow > 2 || window.innerHeight <= 650) {
      document.documentElement.setAttribute('data-density', 'compact');
      overflow = measureOverflow();
    }
    return overflow;
  }

  function fitAppWindow(force) {
    if (didAutoFitWindow && !force) return;
    if (window.innerWidth <= 880) return;

    var chromeH = window.outerHeight - window.innerHeight;
    var chromeW = window.outerWidth - window.innerWidth;
    var isAppWin = window.outerHeight > 0 && window.innerHeight > 0 && chromeH >= 20 && chromeH <= 84 && chromeW >= 0 && chromeW <= 40;

    var overflow = applyDensityForViewport();
    if (!isAppWin) return;

    var shell = document.querySelector('.app-shell');
    if (!shell) return;
    var availH = (window.screen && window.screen.availHeight) ? window.screen.availHeight : 768;
    var availW = (window.screen && window.screen.availWidth) ? window.screen.availWidth : 1366;
    var maxOuterH = Math.min(availH - 36, 820);
    var maxOuterW = Math.min(availW - 40, 1140);

    var neededInnerH = Math.ceil(shell.getBoundingClientRect().height) + overflow + 6;
    var targetOuterH = Math.min(maxOuterH, Math.max(540, neededInnerH + chromeH));
    var targetOuterW = Math.min(maxOuterW, Math.max(960, window.outerWidth));

    didAutoFitWindow = true;
    if (Math.abs(window.outerHeight - targetOuterH) > 6 || Math.abs(window.outerWidth - targetOuterW) > 6) {
      try {
        window.resizeTo(targetOuterW, targetOuterH);
      } catch (e) {}
    }

    requestAnimationFrame(function () {
      applyDensityForViewport();
      var availTop = (window.screen && typeof window.screen.availTop === 'number') ? window.screen.availTop : 0;
      if (window.screenY + window.outerHeight > availTop + availH - 8) {
        var nextY = Math.max(availTop + 12, availTop + Math.floor((availH - window.outerHeight) / 2));
        try {
          window.moveTo(window.screenX, nextY);
        } catch (e) {}
      }
    });
  }

  function scheduleFitAppWindow(force) {
    requestAnimationFrame(function () {
      var run = function () { setTimeout(function () { fitAppWindow(force); }, 60); };
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(run, run);
      } else {
        run();
      }
    });
  }

  function getActionLabel(action) {
    var map = dict().actionLabels || {};
    return map[action] || String(action || '');
  }

  function statusSvg(level) {
    if (level === 'running') {
      return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>';
    }
    if (level === 'ok') {
      return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
    }
    if (level === 'warn') {
      return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    }
    return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>';
  }

  function parseLogLine(line) {
    var raw = String(line || '');
    var m = raw.match(/^\[(ok|warn|err|info)\]\s*(.*)$/i);
    if (m) return { level: m[1].toLowerCase(), msg: m[2] };
    m = raw.match(/^\[\s*OK\s*\]\s*(.*)$/i);
    if (m) return { level: 'ok', msg: m[1] };
    m = raw.match(/^\[\s*!!\s*\]\s*(.*)$/i);
    if (m) return { level: 'warn', msg: m[1] };
    m = raw.match(/^\[\s*FAIL\s*\]\s*(.*)$/i);
    if (m) return { level: 'err', msg: m[1] };
    return { level: 'info', msg: raw };
  }

  function detectTextDir(line) {
    var cleaned = String(line || '').trim();
    if (!cleaned) return 'ltr';
    if (/^(?:[A-Za-z]:\\|\\\\|At\s+line:|at\s+|\+\s+)/.test(cleaned)) return 'ltr';
    var rtlChars = cleaned.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g);
    if (!rtlChars || !rtlChars.length) return 'ltr';
    for (var i = 0; i < cleaned.length; i++) {
      var ch = cleaned[i];
      if (/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(ch)) return 'rtl';
      if (/[A-Za-z]/.test(ch)) break;
    }
    var ltrChars = cleaned.match(/[A-Za-z]/g);
    return rtlChars.length >= (ltrChars ? ltrChars.length : 0) ? 'rtl' : 'ltr';
  }

  function updateLogActionsState() {
    var hasLines = plainLogLines.length > 0;
    $('btn-copy-log').disabled = !hasLines;
    $('btn-clear-log').disabled = !hasLines;
  }

  function appendRunDivider(label) {
    var box = $('exec-log');
    if (!box) return;
    var ts = new Date().toTimeString().slice(0, 8);
    plainLogLines.push('--- ' + label + ' [' + ts + '] ---');
    var div = document.createElement('div');
    div.className = 'log-divider';
    var left = document.createElement('span');
    left.textContent = label;
    var right = document.createElement('span');
    right.className = 'log-ts';
    right.textContent = ts;
    div.appendChild(left);
    div.appendChild(right);
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
    updateLogActionsState();
  }

  function appendLog(line) {
    var box = $('exec-log');
    if (!box) return;
    var ts = new Date().toTimeString().slice(0, 8);
    var parsed = parseLogLine(line);
    var t = dict();
    var lvlMap = { ok: t.lvlOk, warn: t.lvlWarn, err: t.lvlErr, info: t.lvlInfo };
    plainLogLines.push('[' + ts + '] [' + parsed.level + '] ' + parsed.msg);

    var row = document.createElement('div');
    row.className = 'log-row is-' + parsed.level;

    var tsEl = document.createElement('span');
    tsEl.className = 'log-ts';
    tsEl.textContent = ts;

    var lvlEl = document.createElement('span');
    lvlEl.className = 'log-lvl';
    lvlEl.textContent = lvlMap[parsed.level] || t.lvlInfo;

    var msgEl = document.createElement('span');
    var isRtlMsg = detectTextDir(parsed.msg) === 'rtl';
    msgEl.className = 'log-msg' + (isRtlMsg ? '' : ' is-ltr');
    msgEl.textContent = parsed.msg;

    row.appendChild(tsEl);
    row.appendChild(lvlEl);
    row.appendChild(msgEl);
    box.appendChild(row);
    box.scrollTop = box.scrollHeight;
    updateLogActionsState();
  }

  function buildSummaryDetail(summary, errorText) {
    var t = dict();
    if (!summary) return errorText || '';
    var parts = [];
    if (summary.okCount > 0) parts.push(t.stepsDone.replace('{ok}', String(summary.okCount)));
    if (summary.warnCount > 0) parts.push(t.withWarns.replace('{warn}', String(summary.warnCount)));
    if (summary.errCount > 0) parts.push(t.withErrs.replace('{err}', String(summary.errCount)));
    if (errorText && summary.errCount === 0) parts.push(errorText);
    if (typeof summary.durationMs === 'number' && summary.durationMs >= 0) {
      parts.push(t.msUnit.replace('{ms}', String(summary.durationMs)));
    }
    return parts.join(' \u00b7 ') || errorText || '';
  }

  function renderStatusBanner() {
    var bar = $('action-status-bar');
    var badge = $('log-tab-badge');
    if (!bar) return;
    if (!lastBannerState) {
      bar.setAttribute('hidden', '');
      return;
    }
    var t = dict();
    var st = lastBannerState;
    var level = st.level || 'info';
    var actionLabel = getActionLabel(st.action);
    var title = '';
    var detail = '';

    if (level === 'running') {
      title = t.statusRunning.replace('{action}', actionLabel);
      detail = t.statusRunningDetail;
    } else if (level === 'ok') {
      title = t.statusOk.replace('{action}', actionLabel);
      detail = st.customDetail || buildSummaryDetail(st.summary, st.errorText);
    } else if (level === 'warn') {
      title = t.statusWarn.replace('{action}', actionLabel);
      detail = st.customDetail || buildSummaryDetail(st.summary, st.errorText);
    } else {
      title = t.statusErr.replace('{action}', actionLabel);
      detail = st.customDetail || (st.customDetailKey ? t[st.customDetailKey] : '') || buildSummaryDetail(st.summary, st.errorText);
    }

    bar.setAttribute('data-state', level);
    $('status-banner-icon').innerHTML = statusSvg(level);
    $('status-banner-title').textContent = title;
    $('status-banner-detail').textContent = detail;
    bar.removeAttribute('hidden');

    var openLogBtn = $('btn-status-open-log');
    if (openLogBtn) {
      if (activeSideTab === 'preview') openLogBtn.removeAttribute('hidden');
      else openLogBtn.setAttribute('hidden', '');
    }

    if (badge) {
      var lvlBadgeText = level === 'running' ? '...' : (level === 'ok' ? t.lvlOk : (level === 'warn' ? t.lvlWarn : t.lvlErr));
      badge.className = 'tab-badge is-' + level;
      badge.textContent = st.summary && level !== 'running'
        ? lvlBadgeText + ' ' + String(st.summary.total || 0)
        : lvlBadgeText;
      badge.removeAttribute('hidden');
    }
  }

  function setStatusBanner(nextState) {
    lastBannerState = nextState;
    renderStatusBanner();
    applyDensityForViewport();
  }

  function clearStatusBanner() {
    lastBannerState = null;
    var bar = $('action-status-bar');
    if (bar) bar.setAttribute('hidden', '');
    applyDensityForViewport();
  }

  function showPostCard(mode) {
    postCardMode = mode || '';
    var card = $('post-action-card');
    if (!card) return;
    if (!postCardMode) {
      card.setAttribute('hidden', '');
      return;
    }
    var d = dict();
    if (postCardMode === 'install') {
      $('post-action-title').textContent = d.postInstallTitle;
      $('post-action-desc').textContent = d.postInstallDesc;
      $('btn-suggest-dry-run').removeAttribute('hidden');
    } else if (postCardMode === 'sync') {
      $('post-action-title').textContent = d.postSyncTitle;
      $('post-action-desc').textContent = d.postSyncDesc;
      $('btn-suggest-dry-run').setAttribute('hidden', '');
    } else if (postCardMode === 'restore') {
      $('post-action-title').textContent = d.postRestoreTitle;
      $('post-action-desc').textContent = d.postRestoreDesc;
      $('btn-suggest-dry-run').setAttribute('hidden', '');
    } else if (postCardMode === 'post-dry') {
      $('post-action-title').textContent = d.postDryTitle;
      $('post-action-desc').textContent = d.postDryDesc;
      $('btn-suggest-dry-run').setAttribute('hidden', '');
    }
    card.removeAttribute('hidden');
    applyDensityForViewport();
  }

  function applyGuiLanguage() {
    var t = dict();
    document.documentElement.lang = guiLang;
    document.documentElement.dir = guiLang === 'fa' ? 'rtl' : 'ltr';
    $('btn-lang').textContent = guiLang === 'fa' ? 'EN' : 'FA';

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (t[k]) el.textContent = t[k];
    });
    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-title');
      if (t[k]) {
        el.setAttribute('title', t[k]);
        el.setAttribute('aria-label', t[k]);
      }
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-aria');
      if (t[k]) el.setAttribute('aria-label', t[k]);
    });

    renderPresets();
    renderStatus();
    renderFontInstallHint();
    renderStatusBanner();
    showPostCard(postCardMode);
    if (cfg) updateLivePreview();
  }

  function renderPresets() {
    var grid = $('preset-grid');
    if (!grid) return;
    var meta = dict().presetMeta;
    grid.textContent = '';
    ['standard', 'full-fa', 'reading', 'dev'].forEach(function (key) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.setAttribute('aria-pressed', activePreset === key ? 'true' : 'false');
      var title = document.createElement('strong');
      title.textContent = meta[key][0];
      var sub = document.createElement('span');
      sub.textContent = meta[key][1];
      btn.appendChild(title);
      btn.appendChild(sub);
      btn.addEventListener('click', function () {
        if (!stateData || !stateData.presets || !stateData.presets[key] || !cfg) return;
        $('btn-install').dataset.dirty = '1';
        activePreset = key;
        Object.assign(cfg, stateData.presets[key]);
        syncControlsFromSettings();
        renderPresets();
        updateLivePreview();
      });
      grid.appendChild(btn);
    });
  }

  function setSegValue(groupId, val) {
    var grp = $(groupId);
    if (!grp) return;
    grp.querySelectorAll('.seg-btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-val') === val ? 'true' : 'false');
    });
  }

  function validateFontInput(inp, errEl, allowEmpty) {
    var v = (inp.value || '').trim();
    var ok = (allowEmpty && v === '') || FONT_NAME_RE.test(v);
    if (!ok) {
      inp.setAttribute('aria-invalid', 'true');
      errEl.removeAttribute('hidden');
      return false;
    }
    inp.removeAttribute('aria-invalid');
    errEl.setAttribute('hidden', '');
    return true;
  }

  function validateFonts() {
    var fOk = validateFontInput($('inp-font-name'), $('err-font-name'), false);
    var mOk = validateFontInput($('inp-mono-font'), $('err-mono-font'), true);
    var valid = fOk && mOk;
    if (stateData && stateData.claude) {
      $('btn-install').disabled = busy || !stateData.claude.found || !valid;
      $('btn-dry-run').disabled = busy || !stateData.claude.found || !valid;
    }
    return valid;
  }

  function syncControlsFromSettings() {
    if (!cfg) return;
    $('sw-rtl').checked = !!cfg.rtl;
    $('sw-font').checked = !!cfg.font;
    $('sw-localize-ui').checked = !!cfg.localizeUi;
    $('sw-auto-guard').checked = !!autoGuardEnabled;
    $('inp-font-name').value = cfg.fontName || 'Vazirmatn';
    $('inp-mono-font').value = cfg.monoFont || '';
    $('rng-line-height').value = String(cfg.lineHeight || 1.9);
    $('val-line-height').textContent = Number(cfg.lineHeight || 1.9).toFixed(2);
    $('rng-text-scale').value = String(cfg.textScale || 100);
    $('val-text-scale').textContent = Math.round(cfg.textScale || 100) + '%';
    $('sw-code-font').checked = !!cfg.codeFont;
    $('sw-persian-digits').checked = !!cfg.persianDigits;
    $('sw-letter-spacing').checked = !!cfg.fixLetterSpacing;
    $('sw-lists').checked = !!cfg.lists;
    $('sw-tables').checked = !!cfg.tables;
    $('sw-mirror').checked = !!cfg.mirror;
    setSegValue('seg-input-dir', cfg.inputDir || 'auto');
    setSegValue('seg-accent', cfg.accentMode || 'claude');
    setSegValue('seg-panel-lang', cfg.panelLang || 'fa');
    renderFontChips();
    renderFontInstallHint();
    validateFonts();
  }

  function renderFontChips() {
    var wrap = $('font-chips-wrap');
    var list = $('installed-fonts-list');
    if (!wrap || !stateData || !cfg) return;
    wrap.textContent = '';
    if (list) list.textContent = '';

    var installed = stateData.fonts || [];
    var freeFonts = stateData.freeFonts || [];
    var installedMap = {};
    installed.forEach(function (f) {
      installedMap[f.family] = true;
      if (list) {
        var opt = document.createElement('option');
        opt.value = f.family;
        list.appendChild(opt);
      }
    });

    $('font-count-badge').textContent = String(installed.length);

    var candidates = [];
    freeFonts.forEach(function (f) {
      if (candidates.indexOf(f.family) === -1) candidates.push(f.family);
    });
    installed.forEach(function (f) {
      if (candidates.indexOf(f.family) === -1) candidates.push(f.family);
    });

    candidates.slice(0, 12).forEach(function (fam) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip-btn';
      var isSelected = (cfg.fontName || '').toLowerCase() === fam.toLowerCase();
      chip.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      chip.textContent = installedMap[fam] ? fam : fam + ' (+)';
      chip.addEventListener('click', function () {
        $('btn-install').dataset.dirty = '1';
        cfg.fontName = fam;
        cfg.font = true;
        $('sw-font').checked = true;
        $('inp-font-name').value = fam;
        validateFonts();
        renderFontChips();
        renderFontInstallHint();
        updateLivePreview();
      });
      wrap.appendChild(chip);
    });
  }

  function renderFontInstallHint() {
    var bar = $('font-install-bar');
    var msg = $('font-install-msg');
    if (!bar || !stateData || !cfg) return;
    var fam = (cfg.fontName || '').trim();
    var freeList = stateData.freeFonts || [];
    var match = null;
    for (var i = 0; i < freeList.length; i++) {
      if (freeList[i].family.toLowerCase() === fam.toLowerCase()) {
        match = freeList[i];
        break;
      }
    }
    if (match && !match.installed) {
      msg.textContent = dict().fontNotInstalled.replace('{font}', match.family);
      $('btn-install-font').disabled = busy;
      bar.removeAttribute('hidden');
    } else {
      bar.setAttribute('hidden', '');
    }
  }

  function syncMockInputDir() {
    var input = $('mock-input');
    if (!input || !cfg) return;
    if (!cfg.rtl) {
      input.style.direction = 'ltr';
      input.style.textAlign = 'left';
      input.setAttribute('dir', 'ltr');
      return;
    }
    if (cfg.inputDir === 'rtl') {
      input.style.direction = 'rtl';
      input.style.textAlign = 'right';
      input.setAttribute('dir', 'rtl');
      return;
    }
    if (cfg.inputDir === 'ltr') {
      input.style.direction = 'ltr';
      input.style.textAlign = 'left';
      input.setAttribute('dir', 'ltr');
      return;
    }
    var val = input.value || '';
    var d = val.trim() ? detectTextDir(val) : (cfg.localizeUi ? 'rtl' : 'auto');
    if (d === 'rtl') {
      input.style.direction = 'rtl';
      input.style.textAlign = 'right';
      input.setAttribute('dir', 'rtl');
    } else if (d === 'ltr') {
      input.style.direction = 'ltr';
      input.style.textAlign = 'left';
      input.setAttribute('dir', 'ltr');
    } else {
      input.style.direction = '';
      input.style.textAlign = 'start';
      input.setAttribute('dir', 'auto');
    }
  }

  function updateLivePreview() {
    if (!cfg) return;
    var font = FONT_NAME_RE.test(cfg.fontName) ? cfg.fontName : 'Vazirmatn';
    var mono = cfg.monoFont && FONT_NAME_RE.test(cfg.monoFont) ? ('"' + cfg.monoFont + '",') : '';
    var rules = [];
    var famId = 'crtl-prev-' + font.replace(/[^A-Za-z0-9]/g, '_') + '-' + fontRevision;

    if (cfg.font) {
      var enc = encodeURIComponent(font);
      var url400 = '/api/font?family=' + enc + '&weight=400&v=' + fontRevision;
      var url700 = '/api/font?family=' + enc + '&weight=700&v=' + fontRevision;
      rules.push(
        '@font-face{font-family:"' + famId + '";font-weight:400;font-display:swap;src:url("' + url400 + '"),local("' + font + ' Regular"),local("' + font + '"),local("' + font + '-Regular")}' +
        '@font-face{font-family:"' + famId + '";font-weight:700;font-display:swap;src:url("' + url700 + '"),local("' + font + ' Bold"),local("' + font + '-Bold")}' +
        '.mock-claude,.mock-claude input,.mock-claude button{font-family:"' + famId + '","Tahoma",system-ui,sans-serif}'
      );
    } else {
      rules.push('.mock-claude,.mock-claude input,.mock-claude button{font-family:system-ui,sans-serif}');
    }

    rules.push('.mock-code,.mock-code code{font-family:' + mono + 'ui-monospace,"Cascadia Code",Consolas,' +
      (cfg.codeFont && cfg.font ? '"' + famId + '",' : '') + 'monospace}');

    if (cfg.rtl) {
      rules.push(
        '.mock-stream :is(h3,p,li,td,th,blockquote){line-height:' + cfg.lineHeight + ';unicode-bidi:isolate;direction:rtl;text-align:start}' +
        '.mock-stream p,.mock-stream li,.mock-stream blockquote{font-size:' + (cfg.textScale / 100) + 'em}' +
        (cfg.fixLetterSpacing ? '.mock-stream [dir="rtl"]{letter-spacing:normal}' : '.mock-stream h3{letter-spacing:0.06em}') +
        (cfg.persianDigits ? '.mock-stream [dir="rtl"]{font-feature-settings:"ss01" 1}' : '') +
        (cfg.lists ? '.mock-ul{padding-inline-start:1.5em;padding-inline-end:0}' : '.mock-ul{direction:ltr;text-align:left;padding-left:1.4em;padding-right:0}') +
        (cfg.tables ? '.mock-table{direction:rtl}' : '.mock-table{direction:ltr}')
      );
    } else {
      rules.push('.mock-stream :is(h3,p,li,td,th,blockquote){direction:ltr;text-align:left;line-height:1.5;font-size:1em}');
      rules.push('.mock-table{direction:ltr}');
    }

    $('preview-dynamic-style').textContent = rules.join('\n');

    var mock = $('mock-claude');
    mock.setAttribute('data-mirror', String(!!(cfg.rtl && cfg.mirror)));

    var input = $('mock-input');
    syncMockInputDir();

    mock.querySelectorAll('[data-orig]').forEach(function (node) {
      var orig = node.getAttribute('data-orig');
      node.textContent = (cfg.localizeUi && UI_DICT[orig]) ? UI_DICT[orig] : orig;
    });
    input.placeholder = (cfg.localizeUi && UI_DICT['Reply to Claude...']) ? UI_DICT['Reply to Claude...'] : 'Reply to Claude...';

    var accentHex = cfg.accentMode === 'blue' ? '#2c84db' : (cfg.accentMode === 'neutral' ? '#8e9894' : '#d97757');
    $('mock-accent-dot').style.background = accentHex;
    $('mock-accent-dot').style.color = cfg.accentMode === 'claude' ? '#190c07' : '#ffffff';
    $('preview-swatch-dot').style.background = accentHex;
    var d = dict();
    $('preview-accent-label').textContent = cfg.accentMode === 'blue' ? d.accBlueShort : (cfg.accentMode === 'neutral' ? d.accNeutralShort : d.accClaude);
  }

  function isFastSyncAvailable() {
    if (!stateData || !stateData.claude) return false;
    var guardMatches = !!(stateData.guard && stateData.guard.enabled === autoGuardEnabled);
    return stateData.claude.patchStatus === 'plugin' && !!stateData.pluginInstalled && guardMatches;
  }

  function renderStatus() {
    if (!stateData) return;
    var d = dict();
    $('version-badge').textContent = 'v' + (stateData.version || '3.0.0');

    var c = stateData.claude || {};
    var cPill = $('claude-pill');
    var cTxt = $('claude-pill-text');
    cPill.className = 'pill ' + (c.found ? 'pill-ok' : 'pill-err');
    cTxt.textContent = c.found ? ('Claude ' + c.version + ' (' + c.kind + ')') : d.notFound;

    var pPill = $('patch-pill');
    var ps = c.patchStatus;
    if (ps === 'plugin') {
      pPill.className = 'pill pill-ok';
      pPill.textContent = d.statusPlugin;
    } else if (ps === 'patched') {
      pPill.className = 'pill pill-warn';
      pPill.textContent = d.statusPatched;
    } else if (ps === 'clean') {
      pPill.className = 'pill pill-muted';
      pPill.textContent = d.statusClean;
    } else if (ps === 'third-party') {
      pPill.className = 'pill pill-warn';
      pPill.textContent = d.statusThird;
    } else {
      pPill.className = 'pill pill-muted';
      pPill.textContent = d.statusMissing;
    }

    var gPill = $('guard-pill');
    var g = stateData.guard;
    if (g && (stateData.pluginInstalled || g.registered || ps === 'plugin')) {
      gPill.removeAttribute('hidden');
      if (g.state === 'pending-restart') {
        gPill.className = 'pill pill-warn';
        gPill.textContent = d.guardPending;
      } else if (g.enabled) {
        gPill.className = 'pill pill-ok';
        gPill.textContent = d.guardActive;
      } else {
        gPill.className = 'pill pill-muted';
        gPill.textContent = d.guardOff;
      }
    } else {
      gPill.setAttribute('hidden', '');
    }

    var rPill = $('running-pill');
    var closeBtn = $('btn-close-claude');
    if (c.found && c.isRunning) {
      rPill.removeAttribute('hidden');
      closeBtn.removeAttribute('hidden');
    } else {
      rPill.setAttribute('hidden', '');
      closeBtn.setAttribute('hidden', '');
    }

    var canFastSync = isFastSyncAvailable();
    $('btn-install').textContent = canFastSync ? d.btnSavePlugin : d.btnInstall;
    $('btn-install').dataset.mode = canFastSync ? 'sync' : 'install';
    $('btn-launch-claude').textContent = d.btnLaunch;
    $('btn-dry-run').textContent = d.btnDryRun;
    $('btn-close-claude').textContent = d.btnCloseApp;
    $('btn-restore').textContent = d.btnRestore;

    var fontsValid = validateFonts();
    $('btn-restore').disabled = busy || !c.found || (!c.hasBackup && !stateData.pluginInstalled && !(g && g.registered));
    $('btn-dry-run').disabled = busy || !c.found || !fontsValid;
    $('btn-install').disabled = busy || !c.found || !fontsValid;
    $('btn-launch-claude').disabled = busy || !c.found;
    $('btn-close-claude').disabled = busy || !c.found || !c.isRunning;
  }

  function setBusy(nextBusy, activeBtnId) {
    busy = nextBusy;
    ['btn-install', 'btn-launch-claude', 'btn-dry-run', 'btn-close-claude', 'btn-restore', 'btn-install-font', 'btn-suggest-dry-run'].forEach(function (id) {
      var b = $(id);
      if (b) b.disabled = nextBusy;
    });
    if (nextBusy && activeBtnId && $(activeBtnId)) {
      var targetBtn = $(activeBtnId);
      var innerSpan = targetBtn.querySelector('span[data-i18n]');
      if (innerSpan) innerSpan.textContent = dict().busyText;
      else targetBtn.textContent = dict().busyText;
    } else if (!nextBusy) {
      renderStatus();
      renderFontInstallHint();
    }
  }

  async function refreshState() {
    var customPath = $('input-claude-path').value.trim();
    var qs = customPath ? ('?claudePath=' + encodeURIComponent(customPath)) : '';
    var res = await fetch('/api/state' + qs, { cache: 'no-store' });
    stateData = await res.json();
    fontRevision++;
    if (!cfg || !$('btn-install').dataset.dirty) {
      activePreset = (stateData.profile && stateData.profile.preset) || 'standard';
      cfg = Object.assign({}, stateData.defaults);
      if (stateData.profile && typeof stateData.profile.autoGuard === 'boolean') {
        autoGuardEnabled = stateData.profile.autoGuard;
      } else if (stateData.guard && stateData.guard.registered) {
        autoGuardEnabled = !!stateData.guard.enabled;
      } else {
        autoGuardEnabled = true;
      }
    }
    syncControlsFromSettings();
    renderPresets();
    renderStatus();
    updateLivePreview();
    return stateData;
  }

  async function postJson(url, payload) {
    var res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CRTL-Token': TOKEN
      },
      body: JSON.stringify(payload || {})
    });
    var data = {};
    try {
      data = await res.json();
    } catch (e) {}
    return Object.assign({ httpStatus: res.status }, data, { ok: res.ok && data.ok !== false });
  }

  function deriveSummary(res) {
    if (res && res.summary) return res.summary;
    var items = Array.isArray(res && res.logs) ? res.logs : [];
    var okCount = 0;
    var warnCount = 0;
    var errCount = 0;
    items.forEach(function (line) {
      var lvl = parseLogLine(line).level;
      if (lvl === 'ok') okCount++;
      else if (lvl === 'warn') warnCount++;
      else if (lvl === 'err') errCount++;
    });
    if (!res || !res.ok) errCount = Math.max(errCount, 1);
    var level = (!res || !res.ok || errCount > 0) ? 'err' : (warnCount > 0 ? 'warn' : 'ok');
    return { level: level, okCount: okCount, warnCount: warnCount, errCount: errCount, total: items.length };
  }

  function appendResponseLogs(res) {
    if (Array.isArray(res && res.logs) && res.logs.length > 0) {
      res.logs.forEach(appendLog);
    } else if (res && res.log) {
      String(res.log).replace(/\r\n/g, '\n').split('\n').forEach(function (line) {
        if (line.trim()) appendLog(line);
      });
    } else if (res && res.error) {
      appendLog('[err] ' + res.error);
    }
  }

  function askCloseClaudeConfirm() {
    return new Promise(function (resolve) {
      var dlg = $('confirm-modal');
      if (!dlg || typeof dlg.showModal !== 'function') {
        resolve(true);
        return;
      }
      dlg.returnValue = '';
      var onClose = function () {
        dlg.removeEventListener('close', onClose);
        var val = dlg.returnValue;
        dlg.returnValue = '';
        resolve(val === 'confirm');
      };
      dlg.addEventListener('close', onClose);
      dlg.showModal();
    });
  }

  async function startActionWithCheck(action, triggerBtnId) {
    if (busy) return;
    if (action !== 'restore' && !validateFonts()) {
      setStatusBanner({ level: 'err', action: action, customDetailKey: 'fontValidationErr' });
      return;
    }

    await refreshState();
    if (action === 'install' && isFastSyncAvailable()) {
      await executeAction('install', triggerBtnId);
      return;
    }

    if (stateData && stateData.claude && stateData.claude.isRunning) {
      var confirmed = await askCloseClaudeConfirm();
      if (!confirmed) return;

      var closeLabel = getActionLabel('close-claude');
      setBusy(true, triggerBtnId);
      switchSideTab('log');
      showPostCard('');
      appendRunDivider(closeLabel);
      appendLog('[info] ' + dict().logStarted.replace('{action}', closeLabel));
      setStatusBanner({ level: 'running', action: 'close-claude' });

      try {
        var closeRes = await postJson('/api/close-claude', {
          claudePath: $('input-claude-path').value.trim()
        });
        appendResponseLogs(closeRes);
        if (closeRes.state) {
          stateData = closeRes.state;
          fontRevision++;
        }
        if (!closeRes.ok) {
          var closeSummary = deriveSummary(closeRes);
          appendLog('[err] ' + dict().logDoneErr.replace('{action}', closeLabel));
          setStatusBanner({
            level: 'err',
            action: 'close-claude',
            summary: closeSummary,
            errorText: closeRes.error || ''
          });
          setBusy(false);
          return;
        }
        appendLog('[ok] ' + dict().logDoneOk.replace('{action}', closeLabel));
        setBusy(false);
        await executeAction(action, triggerBtnId);
        return;
      } catch (e) {
        var msg = (e && e.message) ? e.message : String(e);
        appendLog('[err] ' + msg);
        setStatusBanner({
          level: 'err',
          action: 'close-claude',
          summary: { level: 'err', okCount: 0, warnCount: 0, errCount: 1, total: 1 },
          errorText: msg
        });
        setBusy(false);
        return;
      }
    }

    await executeAction(action, triggerBtnId);
  }

  async function executeAction(action, triggerBtnId) {
    if (busy) return;
    if (action !== 'restore' && !validateFonts()) {
      setStatusBanner({ level: 'err', action: action, customDetailKey: 'fontValidationErr' });
      return;
    }

    var bannerAction = (action === 'install' && isFastSyncAvailable()) ? 'sync-plugin' : action;
    var actionLabel = getActionLabel(bannerAction);
    setBusy(true, triggerBtnId);
    switchSideTab('log');
    showPostCard('');
    appendRunDivider(actionLabel);
    appendLog('[info] ' + dict().logStarted.replace('{action}', actionLabel));
    setStatusBanner({ level: 'running', action: bannerAction });

    try {
      var res = await postJson('/api/action', {
        action: action,
        claudePath: $('input-claude-path').value.trim(),
        noRestart: true,
        autoGuard: autoGuardEnabled,
        config: {
          preset: activePreset,
          autoGuard: autoGuardEnabled,
          defaults: cfg
        }
      });

      appendResponseLogs(res);
      var effectiveAction = res.action || bannerAction;
      var effectiveLabel = getActionLabel(effectiveAction);
      var summary = deriveSummary(res);
      var level = summary.level || (res.ok ? 'ok' : 'err');
      if (level === 'ok') {
        appendLog('[ok] ' + dict().logDoneOk.replace('{action}', effectiveLabel));
      } else if (level === 'warn') {
        appendLog('[warn] ' + dict().logDoneWarn.replace('{action}', effectiveLabel));
      } else {
        appendLog('[err] ' + dict().logDoneErr.replace('{action}', effectiveLabel));
      }

      if (res.state) {
        stateData = res.state;
        fontRevision++;
      }
      if (res.ok && action === 'install') {
        delete $('btn-install').dataset.dirty;
        pendingLaunchAfterInstall = !res.fastSynced;
        showPostCard(res.fastSynced ? 'sync' : 'install');
      } else if (res.ok && action === 'restore') {
        pendingLaunchAfterInstall = false;
        showPostCard('restore');
      } else if (res.ok && action === 'dry-run' && pendingLaunchAfterInstall) {
        showPostCard('post-dry');
      }

      setStatusBanner({
        level: level,
        action: effectiveAction,
        summary: summary,
        errorText: res.error || ''
      });
    } catch (e) {
      var msg = (e && e.message) ? e.message : String(e);
      appendLog('[err] ' + msg);
      setStatusBanner({
        level: 'err',
        action: bannerAction,
        summary: { level: 'err', okCount: 0, warnCount: 0, errCount: 1, total: 1 },
        errorText: msg
      });
    } finally {
      setBusy(false);
    }
  }

  async function runSimpleEndpoint(endpoint, actionKey, triggerBtnId) {
    if (busy) return;
    var actionLabel = getActionLabel(actionKey);
    setBusy(true, triggerBtnId);
    switchSideTab('log');
    appendRunDivider(actionLabel);
    appendLog('[info] ' + dict().logStarted.replace('{action}', actionLabel));
    setStatusBanner({ level: 'running', action: actionKey });

    try {
      var res = await postJson(endpoint, {
        claudePath: $('input-claude-path').value.trim()
      });
      appendResponseLogs(res);
      var summary = deriveSummary(res);
      var level = summary.level || (res.ok ? 'ok' : 'err');
      if (level === 'ok') {
        appendLog('[ok] ' + dict().logDoneOk.replace('{action}', actionLabel));
      } else if (level === 'warn') {
        appendLog('[warn] ' + dict().logDoneWarn.replace('{action}', actionLabel));
      } else {
        appendLog('[err] ' + dict().logDoneErr.replace('{action}', actionLabel));
      }
      if (res.state) {
        stateData = res.state;
        fontRevision++;
      }
      if (actionKey === 'launch-claude' && res.ok) {
        pendingLaunchAfterInstall = false;
      }
      setStatusBanner({
        level: level,
        action: actionKey,
        summary: summary,
        errorText: res.error || ''
      });
    } catch (e) {
      var msg = (e && e.message) ? e.message : String(e);
      appendLog('[err] ' + msg);
      setStatusBanner({
        level: 'err',
        action: actionKey,
        summary: { level: 'err', okCount: 0, warnCount: 0, errCount: 1, total: 1 },
        errorText: msg
      });
    } finally {
      setBusy(false);
    }
  }

  function switchSideTab(tabName) {
    activeSideTab = tabName === 'log' ? 'log' : 'preview';
    var isPreview = activeSideTab === 'preview';
    $('side-tab-preview').setAttribute('aria-selected', isPreview ? 'true' : 'false');
    $('side-tab-log').setAttribute('aria-selected', isPreview ? 'false' : 'true');
    if (isPreview) {
      $('side-panel-preview').removeAttribute('hidden');
      $('side-panel-log').setAttribute('hidden', '');
    } else {
      $('side-panel-log').removeAttribute('hidden');
      $('side-panel-preview').setAttribute('hidden', '');
    }
    var openLogBtn = $('btn-status-open-log');
    if (openLogBtn && lastBannerState) {
      if (isPreview) openLogBtn.removeAttribute('hidden');
      else openLogBtn.setAttribute('hidden', '');
    }
  }

  function bindEvents() {
    document.querySelectorAll('[data-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tab = btn.getAttribute('data-tab');
        document.querySelectorAll('[data-tab]').forEach(function (b) {
          b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
        });
        if (tab === 'main') {
          $('panel-main').removeAttribute('hidden');
          $('panel-adv').setAttribute('hidden', '');
        } else {
          $('panel-adv').removeAttribute('hidden');
          $('panel-main').setAttribute('hidden', '');
        }
        applyDensityForViewport();
      });
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          var next = btn.getAttribute('data-tab') === 'main' ? 'adv' : 'main';
          $('tab-btn-' + next).click();
          $('tab-btn-' + next).focus();
        }
      });
    });

    document.querySelectorAll('[data-side-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchSideTab(btn.getAttribute('data-side-tab'));
        applyDensityForViewport();
      });
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          var next = btn.getAttribute('data-side-tab') === 'preview' ? 'log' : 'preview';
          switchSideTab(next);
          applyDensityForViewport();
          $('side-tab-' + next).focus();
        }
      });
    });

    $('btn-theme').addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', cur);
      if (cur === 'light') {
        $('icon-sun').setAttribute('hidden', '');
        $('icon-moon').removeAttribute('hidden');
      } else {
        $('icon-moon').setAttribute('hidden', '');
        $('icon-sun').removeAttribute('hidden');
      }
    });

    $('btn-lang').addEventListener('click', function () {
      guiLang = guiLang === 'fa' ? 'en' : 'fa';
      applyGuiLanguage();
    });

    $('btn-refresh').addEventListener('click', function () {
      refreshState().then(function () { appendLog('[info] Refreshed system status'); });
    });

    $('btn-path-toggle').addEventListener('click', function () {
      var bar = $('path-bar');
      if (bar.hasAttribute('hidden')) bar.removeAttribute('hidden');
      else bar.setAttribute('hidden', '');
      scheduleFitAppWindow(true);
    });

    window.addEventListener('resize', function () {
      applyDensityForViewport();
    });

    $('btn-path-apply').addEventListener('click', function () {
      refreshState().then(function () { appendLog('[info] Re-checked custom Claude path'); });
    });

    function bindSwitch(id, key) {
      $(id).addEventListener('change', function () {
        if (!cfg) return;
        $('btn-install').dataset.dirty = '1';
        cfg[key] = $(id).checked;
        updateLivePreview();
      });
    }
    bindSwitch('sw-rtl', 'rtl');
    bindSwitch('sw-font', 'font');
    bindSwitch('sw-localize-ui', 'localizeUi');
    bindSwitch('sw-code-font', 'codeFont');
    bindSwitch('sw-persian-digits', 'persianDigits');
    bindSwitch('sw-letter-spacing', 'fixLetterSpacing');
    bindSwitch('sw-lists', 'lists');
    bindSwitch('sw-tables', 'tables');
    bindSwitch('sw-mirror', 'mirror');

    $('sw-auto-guard').addEventListener('change', function () {
      $('btn-install').dataset.dirty = '1';
      autoGuardEnabled = $('sw-auto-guard').checked;
      renderStatus();
    });

    $('inp-font-name').addEventListener('input', function () {
      if (!cfg) return;
      $('btn-install').dataset.dirty = '1';
      if (validateFonts()) {
        cfg.fontName = $('inp-font-name').value.trim();
        renderFontChips();
        renderFontInstallHint();
        updateLivePreview();
      }
    });

    $('inp-mono-font').addEventListener('input', function () {
      if (!cfg) return;
      $('btn-install').dataset.dirty = '1';
      if (validateFonts()) {
        cfg.monoFont = $('inp-mono-font').value.trim();
        updateLivePreview();
      }
    });

    $('rng-line-height').addEventListener('input', function () {
      if (!cfg) return;
      $('btn-install').dataset.dirty = '1';
      cfg.lineHeight = Number($('rng-line-height').value);
      $('val-line-height').textContent = cfg.lineHeight.toFixed(2);
      updateLivePreview();
    });

    $('rng-text-scale').addEventListener('input', function () {
      if (!cfg) return;
      $('btn-install').dataset.dirty = '1';
      cfg.textScale = Number($('rng-text-scale').value);
      $('val-text-scale').textContent = Math.round(cfg.textScale) + '%';
      updateLivePreview();
    });

    function bindSeg(groupId, key, afterFn) {
      $(groupId).querySelectorAll('.seg-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (!cfg) return;
          $('btn-install').dataset.dirty = '1';
          cfg[key] = btn.getAttribute('data-val');
          setSegValue(groupId, cfg[key]);
          if (afterFn) afterFn();
        });
      });
    }
    bindSeg('seg-input-dir', 'inputDir', updateLivePreview);
    bindSeg('seg-accent', 'accentMode', updateLivePreview);
    bindSeg('seg-panel-lang', 'panelLang', null);

    $('btn-install-font').addEventListener('click', async function () {
      if (busy || !cfg || !cfg.fontName) return;
      var fam = cfg.fontName.trim();
      setBusy(true, 'btn-install-font');
      switchSideTab('log');
      appendRunDivider(getActionLabel('install-font') + ': ' + fam);
      appendLog('[info] ' + dict().installingFont.replace('{font}', fam));
      setStatusBanner({ level: 'running', action: 'install-font' });

      try {
        var res = await postJson('/api/install-font', { family: fam });
        if (res.ok) {
          appendLog('[ok] ' + dict().fontInstalledOk.replace('{font}', fam));
          setStatusBanner({
            level: 'ok',
            action: 'install-font',
            summary: res.summary || { level: 'ok', okCount: 1, warnCount: 0, errCount: 0, total: 1 }
          });
          await refreshState();
        } else {
          var errMsg = res.error || 'Font install failed';
          appendLog('[err] ' + errMsg);
          setStatusBanner({
            level: 'err',
            action: 'install-font',
            summary: res.summary || { level: 'err', okCount: 0, warnCount: 0, errCount: 1, total: 1 },
            errorText: errMsg
          });
        }
      } catch (e) {
        var msg = e && e.message ? e.message : String(e);
        appendLog('[err] ' + msg);
        setStatusBanner({
          level: 'err',
          action: 'install-font',
          summary: { level: 'err', okCount: 0, warnCount: 0, errCount: 1, total: 1 },
          errorText: msg
        });
      } finally {
        setBusy(false);
        var instBtn = $('btn-install-font');
        var lbl = instBtn ? instBtn.querySelector('[data-i18n="installFontBtn"]') : null;
        if (lbl) lbl.textContent = dict().installFontBtn;
      }
    });

    $('btn-install').addEventListener('click', function () {
      startActionWithCheck('install', 'btn-install');
    });
    $('btn-launch-claude').addEventListener('click', function () {
      runSimpleEndpoint('/api/launch-claude', 'launch-claude', 'btn-launch-claude');
    });
    $('btn-dry-run').addEventListener('click', function () {
      executeAction('dry-run', 'btn-dry-run');
    });
    $('btn-suggest-dry-run').addEventListener('click', function () {
      executeAction('dry-run', 'btn-suggest-dry-run');
    });
    $('btn-close-claude').addEventListener('click', function () {
      runSimpleEndpoint('/api/close-claude', 'close-claude', 'btn-close-claude');
    });
    $('btn-restore').addEventListener('click', function () {
      startActionWithCheck('restore', 'btn-restore');
    });

    $('btn-status-open-log').addEventListener('click', function () {
      switchSideTab('log');
      applyDensityForViewport();
    });
    $('btn-status-dismiss').addEventListener('click', clearStatusBanner);

    $('mock-input').addEventListener('input', syncMockInputDir);

    $('btn-copy-log').addEventListener('click', async function () {
      var text = plainLogLines.join('\n');
      if (!text) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        var btn = $('btn-copy-log');
        btn.textContent = dict().copiedLog;
        setTimeout(function () {
          if ($('btn-copy-log')) $('btn-copy-log').textContent = dict().copyLog;
        }, 1500);
      } catch (e) {}
    });

    $('btn-clear-log').addEventListener('click', function () {
      $('exec-log').innerHTML = '';
      plainLogLines = [];
      pendingLaunchAfterInstall = false;
      showPostCard('');
      updateLogActionsState();
      var badge = $('log-tab-badge');
      if (badge) badge.setAttribute('hidden', '');
    });

    window.addEventListener('pagehide', function () {
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/shutdown?token=' + encodeURIComponent(TOKEN), '');
      }
    });
  }

  bindEvents();
  applyGuiLanguage();
  refreshState().then(function () {
    appendLog('[info] Claude RTL GUI ready');
    scheduleFitAppWindow(true);
  }).catch(function (e) {
    appendLog('[err] Initial state load failed: ' + (e && e.message ? e.message : String(e)));
    scheduleFitAppWindow(true);
  });
})();
