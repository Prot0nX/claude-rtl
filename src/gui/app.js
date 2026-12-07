'use strict';

(function () {
    var TOKEN = (document.querySelector('meta[name="crtl-token"]') || {}).content || '';
    var FONT_RE = /^[A-Za-z0-9 -]{1,64}$/;

    var I18N = {
        fa: {
            subtitle: 'نصب‌کننده و شخصی‌سازی راست‌به‌چپ برای دسکتاپ Claude',
            refresh: 'بازخوانی وضعیت',
            customPathBtn: 'مسیر دستی Claude',
            toggleTheme: 'تغییر تم روشن/تاریک',
            customPathLabel: 'مسیر نصب دلخواه Claude (اختیاری):',
            applyPath: 'بررسی مسیر',
            tabMain: 'سریع و فونت',
            tabAdv: 'تایپوگرافی و چیدمان',
            secPresets: 'پروفایل‌های آماده',
            secPresetsHint: 'انتخاب سریع یا سفارشی‌سازی کامل',
            secFontCore: 'فونت و قابلیت‌های اصلی',
            secTypoFine: 'تنظیمات دقیق تایپوگرافی',
            secLayoutDir: 'چیدمان و جهت‌دهی',
            secPanelOpts: 'ظاهر پنل و رفتار نصب',
            fontEnabled: 'اعمال فونت سفارشی در محیط برنامه',
            fontName: 'نام فونت اصلی',
            monoFont: 'فونت بلوک کد (اختیاری)',
            fontInvalid: 'فقط حروف انگلیسی، عدد، فاصله و خط تیره مجاز است.',
            lineHeight: 'فاصله خطوط فارسی',
            textScale: 'اندازه متن فارسی',
            codeFont: 'استفاده از این فونت برای حروف فارسی داخل کد',
            persianDigits: 'نمایش اعداد فارسی در متن (OpenType ss01، بدون تغییر کپی)',
            fixLetterSpacing: 'اصلاح فاصله حروف در تیترها (جلوگیری از شکستن اتصال حروف)',
            localizeUi: 'فارسی‌سازی رابط کاربری Claude',
            localizeUiSub: 'ترجمه دکمه‌ها، سایدبار و منوها (برگشت‌پذیر در لحظه)',
            autoGuard: 'نگهبان خودکار آپدیت Claude',
            autoGuardSub: 'پلاگین مستقل در پس‌زمینه؛ بدون نیاز به نصب مجدد پس از آپدیت',
            rtlEnabled: 'راست‌چین هوشمند متن و پاراگراف‌ها (RTL)',
            rtlShort: 'راست‌چین (RTL)',
            fontShort: 'فونت سفارشی',
            inputDir: 'جهت کادر نوشتن پیام',
            optAuto: 'خودکار',
            optRtl: 'راست',
            optLtr: 'چپ',
            listsRtl: 'فهرست‌ها و بولت‌های فارسی راست‌به‌چپ',
            tablesRtl: 'جدول‌های فارسی راست‌به‌چپ (تشخیص چندسلولی)',
            mirrorLayout: 'آینه کردن کل چیدمان برنامه (سایدبار در سمت راست - آزمایشی)',
            accentMode: 'رنگ تاکیدی پنل تنظیمات',
            accClaude: 'Claude',
            accBlueShort: 'آبی',
            accNeutralShort: 'خنثی',
            panelLang: 'زبان پنل داخل Claude',
            claudeRunningBadge: 'در حال اجرا',
            modalWarnTitle: 'هشدار: برنامه‌ی Claude در حال اجراست',
            modalWarnBody: 'برای جلوگیری از قفل شدن فایل‌های برنامه، Claude Desktop باید پیش از شروع عملیات به‌صورت ایمن بسته شود (فرآیندهای Claude Code CLI دست‌نخورده می‌مانند). پس از پایان موفق، اجرای دوباره از شما درخواست می‌شود.',
            modalCancel: 'لغو',
            modalConfirm: 'بستن ایمن Claude و ادامه',
            closingClaude: 'در حال بستن ایمن برنامه‌ی Claude...',
            postInstallTitle: 'پلاگین مستقل با موفقیت نصب شد',
            postInstallDesc: 'آیا می‌خواهید برنامه‌ی Claude Desktop را اکنون اجرا کنید؟ همچنین پیشنهاد می‌شود یک تست امن برای بررسی صحت بسته انجام دهید.',
            postSyncTitle: 'تنظیمات پلاگین ذخیره شد (آنی)',
            postSyncDesc: 'تغییرات بدون نیاز به بستن برنامه در پلاگین مستقل ذخیره شد. برای مشاهده در Claude، پنجره را با Ctrl+R بازخوانی یا مجدد باز کنید.',
            postRestoreTitle: 'نسخه اصلی و پلاگین با موفقیت بازگردانی شد',
            postRestoreDesc: 'آیا می‌خواهید برنامه‌ی Claude Desktop را اکنون اجرا کنید؟',
            postDryTitle: 'تست امن با موفقیت انجام شد',
            postDryDesc: 'بسته بدون خطا تایید شد. آیا مایل به اجرای برنامه‌ی Claude Desktop هستید؟',
            btnLaunchClaude: 'اجرای Claude Desktop',
            btnSuggestDryRun: 'پیشنهاد: تست امن',
            launchedOk: 'درخواست اجرای برنامه‌ی Claude ارسال شد.',
            previewTab: 'پیش‌نمایش زنده',
            logTab: 'گزارش اجرا',
            logIdle: 'آماده',
            logRunning: 'در حال اجرا...',
            logOk: 'موفق',
            logErr: 'خطا',
            logEmpty: 'پس از اجرای «تست امن»، «نصب» یا «نصب فونت»، گزارش مرحله‌به‌مرحله اینجا نمایش داده می‌شود.',
            clearLog: 'پاک کردن',
            backPreview: 'پیش‌نمایش',
            liveTag: 'زنده',
            readyMsg: 'آماده اعمال تغییرات',
            busyInstall: 'در حال ساخت و نصب روی Claude...',
            busyDry: 'در حال اجرای تست امن (Dry Run)...',
            busyRestore: 'در حال بازگردانی فایل‌های اصلی...',
            doneOk: 'عملیات با موفقیت انجام شد.',
            doneErr: 'عملیات با خطا متوقف شد (گزارش را ببینید).',
            showLog: 'مشاهده گزارش',
            hideLog: 'بازگشت به پیش‌نمایش',
            btnRestore: 'بازگردانی نسخه اصلی',
            btnDryRun: 'تست امن (Dry Run)',
            btnInstall: 'نصب و اعمال تغییرات',
            btnSavePlugin: 'ذخیره تغییرات پلاگین (آنی)',
            copyLog: 'کپی',
            copied: 'کپی شد',
            notFound: 'Claude یافت نشد',
            statusPlugin: 'پلاگین مستقل فعال',
            statusPatched: 'پچ قدیمی (نیاز به ارتقا)',
            statusClean: 'نصب‌نشده',
            statusThird: 'پچ متفرقه',
            statusMissing: 'نامشخص',
            guardActive: 'نگهبان آپدیت فعال',
            guardPending: 'در انتظار بسته شدن کلود',
            guardOff: 'نگهبان خاموش',
            fontsInstalled: 'فونت نصب‌شده',
            tagStatic: 'استاتیک',
            tagVariable: 'متغیر',
            tagAuto: 'خودکار',
            tagNotInstalled: 'نصب‌نشده',
            installFontBtn: 'دانلود و نصب برای ویندوز',
            installFontPrompt: 'فونت {font} (رایگان و آزاد) هنوز روی ویندوز نصب نشده است.',
            installingFont: 'در حال دانلود و نصب فونت {font} از GitHub...',
            installedFontOk: 'فونت {font} با موفقیت روی ویندوز نصب شد.',
            installedFontErr: 'خطا در نصب فونت: ',
            presets: {
                standard: { title: 'استاندارد فارسی', desc: 'فونت فارسی + RTL هوشمند، رابط اصلی' },
                'full-fa': { title: 'فارسی کامل', desc: 'رابط فارسی + اعداد فارسی + RTL' },
                reading: { title: 'مطالعه راحت', desc: 'اندازه ۱۰۵٪ و فاصله خط ۲.۱' },
                dev: { title: 'برنامه‌نویسی فشرده', desc: 'فاصله خط ۱.۷۵، مناسب کدنویسی' }
            }
        },
        en: {
            subtitle: 'RTL, custom typography, and UI localization installer for Claude Desktop',
            refresh: 'Refresh status',
            customPathBtn: 'Custom Claude path',
            toggleTheme: 'Toggle dark/light theme',
            customPathLabel: 'Custom Claude install folder (optional):',
            applyPath: 'Check path',
            tabMain: 'Quick & Font',
            tabAdv: 'Typography & Layout',
            secPresets: 'Quick Presets',
            secPresetsHint: 'One-click baseline or fine-tune below',
            secFontCore: 'Font & Core Features',
            secTypoFine: 'Typography Fine-Tuning',
            secLayoutDir: 'Direction & Layout',
            secPanelOpts: 'Panel & Install Behavior',
            fontEnabled: 'Apply custom font across Claude',
            fontName: 'Main Font Family',
            monoFont: 'Code Font (optional)',
            fontInvalid: 'Use English letters, digits, spaces, and hyphens only.',
            lineHeight: 'Persian Line Height',
            textScale: 'Persian Text Scale',
            codeFont: 'Use main font for Persian letters inside code blocks',
            persianDigits: 'Render Persian digits in prose (OpenType ss01, copy-safe)',
            fixLetterSpacing: 'Fix heading letter-spacing (keeps Persian ligatures connected)',
            localizeUi: 'Persian Claude UI Localization',
            localizeUiSub: 'Translates sidebar, buttons, and menus (live-reversible)',
            autoGuard: 'Auto-Guard Claude Updates',
            autoGuardSub: 'Independent plugin; survives every Claude update automatically',
            rtlEnabled: 'Smart Per-Paragraph RTL',
            rtlShort: 'Smart RTL',
            fontShort: 'Custom Font',
            inputDir: 'Composer Input Direction',
            optAuto: 'Auto',
            optRtl: 'RTL',
            optLtr: 'LTR',
            listsRtl: 'RTL bullet & numbered lists',
            tablesRtl: 'RTL tables (multi-cell majority voting)',
            mirrorLayout: 'Mirror whole app layout (sidebar on right - experimental)',
            accentMode: 'Settings Panel Accent',
            accClaude: 'Claude',
            accBlueShort: 'Blue',
            accNeutralShort: 'Neutral',
            panelLang: 'In-App Panel Language',
            claudeRunningBadge: 'Running',
            modalWarnTitle: 'Warning: Claude Desktop is currently running',
            modalWarnBody: 'To prevent file locks, Claude Desktop must be closed safely before patching (Claude Code CLI processes are spared). After it finishes, you will be asked whether to launch Claude.',
            modalCancel: 'Cancel',
            modalConfirm: 'Close Claude Safely & Continue',
            closingClaude: 'Closing Claude Desktop gracefully...',
            postInstallTitle: 'Independent plugin installed',
            postInstallDesc: 'Would you like to launch Claude Desktop now? Running a Safe Test (Dry Run) is also recommended to verify package integrity.',
            postSyncTitle: 'Plugin settings saved instantly',
            postSyncDesc: 'Changes were saved to the independent plugin without restarting Claude. Press Ctrl+R inside Claude or reopen it to apply immediately.',
            postRestoreTitle: 'Original Claude files restored',
            postRestoreDesc: 'Would you like to launch Claude Desktop now?',
            postDryTitle: 'Safe Test passed successfully',
            postDryDesc: 'Package verified cleanly. Would you like to launch Claude Desktop now?',
            btnLaunchClaude: 'Launch Claude Desktop',
            btnSuggestDryRun: 'Recommended: Safe Test',
            launchedOk: 'Claude Desktop launch requested.',
            previewTab: 'Live Preview',
            logTab: 'Execution Log',
            logIdle: 'Ready',
            logRunning: 'Running...',
            logOk: 'Success',
            logErr: 'Failed',
            logEmpty: 'Run Dry Run, Install, or Install Font to inspect step-by-step output here.',
            clearLog: 'Clear',
            backPreview: 'Preview',
            liveTag: 'Live',
            readyMsg: 'Ready to apply changes',
            busyInstall: 'Building and patching Claude...',
            busyDry: 'Running safe Dry Run in %TEMP%...',
            busyRestore: 'Restoring original Claude files...',
            doneOk: 'Completed successfully.',
            doneErr: 'Operation failed (inspect execution log).',
            showLog: 'View log',
            hideLog: 'Back to preview',
            btnRestore: 'Restore Original',
            btnDryRun: 'Dry Run',
            btnInstall: 'Install & Apply',
            btnSavePlugin: 'Save Plugin Settings',
            copyLog: 'Copy',
            copied: 'Copied',
            notFound: 'Claude not found',
            statusPlugin: 'Plugin Active',
            statusPatched: 'Legacy Patch',
            statusClean: 'Not Installed',
            statusThird: '3rd-party patch',
            statusMissing: 'Unknown',
            guardActive: 'Auto-Guard On',
            guardPending: 'Pending Restart',
            guardOff: 'Auto-Guard Off',
            fontsInstalled: 'installed',
            tagStatic: 'static',
            tagVariable: 'variable',
            tagAuto: 'auto',
            tagNotInstalled: 'not installed',
            installFontBtn: 'Download & Install',
            installFontPrompt: 'Free font {font} (SIL OFL) is not installed on Windows yet.',
            installingFont: 'Downloading & installing {font} from GitHub...',
            installedFontOk: 'Font {font} installed for Windows successfully.',
            installedFontErr: 'Font installation failed: ',
            presets: {
                standard: { title: 'Standard Persian', desc: 'Smart RTL + custom font, native English UI' },
                'full-fa': { title: 'Full Persian', desc: 'Persian Claude UI + OpenType digits + RTL' },
                reading: { title: 'Comfortable Reading', desc: '105% scale and 2.1 line height' },
                dev: { title: 'Compact Developer', desc: '1.75 line height tailored for code review' }
            }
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

    var guiLang = 'fa';
    var stateData = null;
    var activePreset = 'standard';
    var cfg = null;
    var autoGuardEnabled = true;
    var busy = false;
    var fontRevision = 1;
    var sideView = 'preview';
    var logState = 'idle';
    var lastLogText = '';
    var pendingLaunchAfterInstall = false;
    var postCardMode = '';

    function el(id) { return document.getElementById(id); }
    function dict() { return I18N[guiLang] || I18N.fa; }

    function setSideView(view) {
        sideView = view === 'log' ? 'log' : 'preview';
        var isLog = sideView === 'log';
        el('view-btn-preview').setAttribute('aria-selected', String(!isLog));
        el('view-btn-log').setAttribute('aria-selected', String(isLog));
        el('view-panel-preview').hidden = isLog;
        el('view-panel-log').hidden = !isLog;
        el('preview-accent-chip').hidden = isLog;
        el('btn-toggle-log').textContent = isLog ? dict().hideLog : dict().showLog;
    }

    function updateLogBadge() {
        var d = dict();
        var pill = el('log-run-pill');
        var dot = el('log-status-dot');
        if (logState === 'running') {
            pill.className = 'pill pill-warn';
            pill.textContent = d.logRunning;
            dot.hidden = false;
            dot.setAttribute('data-state', 'running');
        } else if (logState === 'ok') {
            pill.className = 'pill pill-ok';
            pill.textContent = d.logOk;
            dot.hidden = false;
            dot.setAttribute('data-state', 'ok');
        } else if (logState === 'err') {
            pill.className = 'pill pill-err';
            pill.textContent = d.logErr;
            dot.hidden = false;
            dot.setAttribute('data-state', 'err');
        } else {
            pill.className = 'pill pill-muted';
            pill.textContent = d.logIdle;
            dot.hidden = true;
            dot.removeAttribute('data-state');
        }
    }

    function classifyLogLine(line) {
        if (/\[ OK \]/.test(line) || /finished\.|installed\.|restored\./i.test(line)) return 'log-line log-line-ok';
        if (/\[ !! \]/.test(line)) return 'log-line log-line-warn';
        if (/\[FAIL\]|Stopped\.|Error/i.test(line)) return 'log-line log-line-fail';
        if (/^\s*\[\d+\/\d+\]/.test(line)) return 'log-line log-line-step';
        if (/^\s*[=-]{10,}\s*$/.test(line)) return 'log-line log-line-sep';
        return 'log-line';
    }

    function detectLogLineDir(line) {
        var cleaned = String(line || '').replace(/^\s*(?:\[\s*(?:OK|FAIL|!!|\d+\/\d+)\s*\]\s*)+/i, '').trim();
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

    function renderLog(text, state) {
        lastLogText = text || '';
        logState = state || 'idle';
        updateLogBadge();

        var out = el('log-output');
        out.textContent = '';
        var hasText = lastLogText.trim().length > 0;
        el('btn-copy-log').disabled = !hasText;
        el('btn-clear-log').disabled = !hasText;

        if (!hasText) {
            var empty = document.createElement('div');
            empty.id = 'log-empty';
            empty.className = 'log-empty';
            empty.setAttribute('dir', 'auto');
            empty.textContent = dict().logEmpty;
            out.appendChild(empty);
            return;
        }

        var lines = lastLogText.replace(/\r\n/g, '\n').split('\n');
        var frag = document.createDocumentFragment();
        lines.forEach(function (line) {
            var row = document.createElement('div');
            row.className = classifyLogLine(line);
            row.setAttribute('dir', detectLogLineDir(line));
            row.textContent = line || ' ';
            frag.appendChild(row);
        });
        out.appendChild(frag);
        out.scrollTop = out.scrollHeight;
    }

    function setActiveTab(tab) {
        var isMain = tab === 'main';
        el('tab-btn-main').setAttribute('aria-selected', String(isMain));
        el('tab-btn-adv').setAttribute('aria-selected', String(!isMain));
        el('panel-main').hidden = !isMain;
        el('panel-adv').hidden = isMain;
    }

    function showPostCard(mode) {
        postCardMode = mode || '';
        var card = el('post-action-card');
        if (!postCardMode) { card.hidden = true; return; }
        var d = dict();
        if (postCardMode === 'install') {
            el('post-action-title').textContent = d.postInstallTitle;
            el('post-action-desc').textContent = d.postInstallDesc;
            el('btn-suggest-dry-run').hidden = false;
        } else if (postCardMode === 'sync') {
            el('post-action-title').textContent = d.postSyncTitle;
            el('post-action-desc').textContent = d.postSyncDesc;
            el('btn-suggest-dry-run').hidden = true;
        } else if (postCardMode === 'restore') {
            el('post-action-title').textContent = d.postRestoreTitle;
            el('post-action-desc').textContent = d.postRestoreDesc;
            el('btn-suggest-dry-run').hidden = true;
        } else if (postCardMode === 'post-dry') {
            el('post-action-title').textContent = d.postDryTitle;
            el('post-action-desc').textContent = d.postDryDesc;
            el('btn-suggest-dry-run').hidden = true;
        }
        card.hidden = false;
    }

    function applyGuiLanguage() {
        var d = dict();
        document.documentElement.lang = guiLang;
        document.documentElement.dir = guiLang === 'fa' ? 'rtl' : 'ltr';
        el('btn-lang').textContent = guiLang === 'fa' ? 'EN' : 'FA';

        document.querySelectorAll('[data-i18n]').forEach(function (node) {
            var k = node.getAttribute('data-i18n');
            if (d[k]) node.textContent = d[k];
        });
        document.querySelectorAll('[data-i18n-title]').forEach(function (node) {
            var k = node.getAttribute('data-i18n-title');
            if (d[k]) {
                node.title = d[k];
                node.setAttribute('aria-label', d[k]);
            }
        });
        renderPresets();
        renderStatusHeader();
        updateLogBadge();
        showPostCard(postCardMode);
        el('btn-toggle-log').textContent = sideView === 'log' ? d.hideLog : d.showLog;
        var emptyNode = el('log-empty');
        if (emptyNode) emptyNode.textContent = d.logEmpty;
        if (cfg) {
            renderFontChips();
            updatePreview();
        }
    }

    function renderPresets() {
        var grid = el('preset-grid');
        var d = dict();
        grid.textContent = '';
        ['standard', 'full-fa', 'reading', 'dev'].forEach(function (key) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'preset-card';
            btn.setAttribute('aria-pressed', String(activePreset === key));

            var t = document.createElement('span');
            t.className = 'preset-title';
            t.textContent = d.presets[key].title;

            var desc = document.createElement('span');
            desc.className = 'preset-desc';
            desc.textContent = d.presets[key].desc;

            btn.appendChild(t);
            btn.appendChild(desc);
            btn.addEventListener('click', function () {
                if (!stateData || !stateData.presets[key]) return;
                activePreset = key;
                Object.assign(cfg, stateData.presets[key]);
                syncFormFromConfig();
                renderPresets();
                updatePreview();
            });
            grid.appendChild(btn);
        });
    }

    function updateFontInstallBar() {
        var bar = el('font-install-bar');
        var msg = el('font-install-msg');
        var btn = el('btn-install-font');
        if (!stateData || !cfg) { bar.hidden = true; return; }
        var freeList = stateData.freeFonts || [];
        var match = null;
        for (var i = 0; i < freeList.length; i++) {
            if (freeList[i].family === cfg.fontName) { match = freeList[i]; break; }
        }
        if (match && !match.installed) {
            msg.textContent = dict().installFontPrompt.replace('{font}', match.family);
            btn.disabled = busy;
            bar.hidden = false;
        } else {
            bar.hidden = true;
        }
    }

    function renderFontChips() {
        var wrap = el('font-chips-wrap');
        var dl = el('installed-fonts-list');
        wrap.textContent = '';
        dl.textContent = '';
        var d = dict();
        var installed = (stateData && stateData.fonts) || [];
        var freeFonts = (stateData && stateData.freeFonts) || [];
        el('font-count-badge').textContent = installed.length + ' ' + d.fontsInstalled;

        var seen = {};
        var items = [];
        freeFonts.forEach(function (f) {
            seen[f.family] = true;
            items.push(f);
        });
        installed.forEach(function (f) {
            if (!seen[f.family]) {
                seen[f.family] = true;
                items.push({ family: f.family, installed: true, variable: f.variable });
            }
        });

        items.forEach(function (f) {
            var opt = document.createElement('option');
            opt.value = f.family;
            dl.appendChild(opt);

            var chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'font-chip' + (f.installed ? '' : ' font-missing');
            chip.setAttribute('aria-pressed', String(cfg.fontName === f.family));

            var nameSpan = document.createElement('span');
            nameSpan.textContent = f.family;
            var tagSpan = document.createElement('span');
            tagSpan.className = 'font-tag';
            if (!f.installed) tagSpan.textContent = d.tagNotInstalled;
            else tagSpan.textContent = f.variable === 'variable' ? d.tagVariable : (f.variable === 'static' ? d.tagStatic : d.tagAuto);

            chip.appendChild(nameSpan);
            chip.appendChild(tagSpan);
            chip.addEventListener('click', function () {
                cfg.fontName = f.family;
                cfg.font = true;
                el('sw-font').checked = true;
                el('inp-font-name').value = f.family;
                validateFonts();
                renderFontChips();
                updatePreview();
            });
            wrap.appendChild(chip);
        });
        updateFontInstallBar();
    }

    function renderStatusHeader() {
        if (!stateData) return;
        var d = dict();
        el('version-badge').textContent = 'v' + stateData.version;

        var c = stateData.claude;
        var cPill = el('claude-pill');
        var cText = el('claude-pill-text');
        cPill.className = 'pill ' + (c.found ? 'pill-ok' : 'pill-err');
        cText.textContent = c.found ? ('Claude ' + c.version + ' (' + c.kind + ')') : d.notFound;

        var pPill = el('patch-pill');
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

        var gPill = el('guard-pill');
        var g = stateData.guard;
        if (g && (stateData.pluginInstalled || g.registered || ps === 'plugin')) {
            gPill.hidden = false;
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
            gPill.hidden = true;
        }

        var canFastSync = isFastSyncAvailable();
        el('btn-install-label').textContent = canFastSync ? d.btnSavePlugin : d.btnInstall;

        el('btn-restore').disabled = busy || !c.found || (!c.hasBackup && !stateData.pluginInstalled && !(g && g.registered));
        el('btn-dry-run').disabled = busy || !c.found || !validateFonts();
        el('btn-install').disabled = busy || !c.found || !validateFonts();
        el('running-pill').hidden = !(c.found && c.isRunning);
    }

    function isFastSyncAvailable() {
        if (!stateData || !stateData.claude) return false;
        var guardMatches = !!(stateData.guard && stateData.guard.enabled === autoGuardEnabled);
        return stateData.claude.patchStatus === 'plugin' && !!stateData.pluginInstalled && guardMatches;
    }

    function validateFonts() {
        var fOk = FONT_RE.test((el('inp-font-name').value || '').trim());
        var mVal = (el('inp-mono-font').value || '').trim();
        var mOk = mVal === '' || FONT_RE.test(mVal);

        el('inp-font-name').setAttribute('aria-invalid', String(!fOk));
        el('err-font-name').hidden = fOk;
        el('inp-mono-font').setAttribute('aria-invalid', String(!mOk));
        el('err-mono-font').hidden = mOk;

        var valid = fOk && mOk;
        if (stateData && stateData.claude) {
            el('btn-install').disabled = busy || !stateData.claude.found || !valid;
            el('btn-dry-run').disabled = busy || !stateData.claude.found || !valid;
        }
        return valid;
    }

    function setSeg(groupId, val) {
        document.querySelectorAll('#' + groupId + ' .seg-btn').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b.getAttribute('data-val') === val));
        });
    }

    function syncFormFromConfig() {
        if (!cfg) return;
        el('sw-font').checked = !!cfg.font;
        el('inp-font-name').value = cfg.fontName || 'Vazirmatn';
        el('inp-mono-font').value = cfg.monoFont || '';
        el('rng-line-height').value = cfg.lineHeight;
        el('val-line-height').textContent = Number(cfg.lineHeight).toFixed(1);
        el('rng-text-scale').value = cfg.textScale;
        el('val-text-scale').textContent = cfg.textScale + '%';
        el('sw-code-font').checked = !!cfg.codeFont;
        el('sw-persian-digits').checked = !!cfg.persianDigits;
        el('sw-letter-spacing').checked = !!cfg.fixLetterSpacing;

        el('sw-localize-ui').checked = !!cfg.localizeUi;
        el('sw-auto-guard').checked = !!autoGuardEnabled;
        el('sw-rtl').checked = !!cfg.rtl;
        el('sw-lists').checked = !!cfg.lists;
        el('sw-tables').checked = !!cfg.tables;
        el('sw-mirror').checked = !!cfg.mirror;

        setSeg('seg-input-dir', cfg.inputDir || 'auto');
        setSeg('seg-accent', cfg.accentMode || 'claude');
        setSeg('seg-panel-lang', cfg.panelLang || 'fa');

        renderFontChips();
        validateFonts();
    }

    function syncMockInputDir() {
        var input = el('mock-input');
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
        var d = val.trim() ? detectLogLineDir(val) : (cfg.localizeUi ? 'rtl' : 'auto');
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

    function updatePreview() {
        if (!cfg) return;
        var font = FONT_RE.test(cfg.fontName) ? cfg.fontName : 'Vazirmatn';
        var mono = cfg.monoFont && FONT_RE.test(cfg.monoFont) ? ('"' + cfg.monoFont + '",') : '';
        var rules = [];

        if (cfg.font) {
            var famId = 'crtl-prev-' + font.replace(/[^A-Za-z0-9]/g, '_') + '-' + fontRevision;
            var enc = encodeURIComponent(font);
            var url400 = '/api/font?family=' + enc + '&weight=400&v=' + fontRevision;
            var url700 = '/api/font?family=' + enc + '&weight=700&v=' + fontRevision;
            rules.push(
                '@font-face{font-family:"' + famId + '";font-weight:400;font-display:swap;src:url("' + url400 + '"),local("' + font + ' Regular"),local("' + font + '"),local("' + font + '-Regular")}' +
                '@font-face{font-family:"' + famId + '";font-weight:700;font-display:swap;src:url("' + url700 + '"),local("' + font + ' Bold"),local("' + font + '-Bold")}' +
                '.mock-claude,.mock-claude input,.mock-claude textarea,.mock-claude button{font-family:"' + famId + '",system-ui,sans-serif}'
            );
        } else {
            rules.push('.mock-claude,.mock-claude input,.mock-claude textarea,.mock-claude button{font-family:system-ui,sans-serif}');
        }

        rules.push('.mock-code,.mock-code code{font-family:' + mono + 'ui-monospace,"Cascadia Code",Consolas,' +
            (cfg.codeFont && cfg.font ? '"crtl-prev-' + font.replace(/[^A-Za-z0-9]/g, '_') + '-' + fontRevision + '",' : '') + 'monospace}');

        if (cfg.rtl) {
            rules.push(
                '.mock-stream :is(h3,p,li,td,th,blockquote){line-height:' + cfg.lineHeight + ';unicode-bidi:isolate;direction:rtl;text-align:start}' +
                '.mock-stream p,.mock-stream li,.mock-stream blockquote{font-size:' + (cfg.textScale / 100) + 'em}' +
                (cfg.fixLetterSpacing ? '.mock-stream [dir="rtl"]{letter-spacing:normal}' : '.mock-stream h3{letter-spacing:0.06em}') +
                (cfg.persianDigits ? '.mock-stream [dir="rtl"]{font-feature-settings:"ss01" 1}' : '') +
                (cfg.lists ? '.mock-ul{padding-right:1.6em;padding-left:0}' : '.mock-ul{direction:ltr;text-align:left;padding-left:1.4em;padding-right:0}') +
                (cfg.tables ? '.mock-table{direction:rtl}' : '.mock-table{direction:ltr}') +
                '.mock-quote{border-left:0;border-right:3px solid var(--border);padding-left:0;padding-right:10px}'
            );
        } else {
            rules.push('.mock-stream :is(h3,p,li,td,th,blockquote){direction:ltr;text-align:left;line-height:1.5;font-size:1em}');
            rules.push('.mock-table{direction:ltr}');
        }

        el('preview-dynamic-style').textContent = rules.join('\n');

        var mock = el('mock-claude');
        mock.setAttribute('data-mirror', String(!!(cfg.rtl && cfg.mirror)));

        var input = el('mock-input');
        syncMockInputDir();

        mock.querySelectorAll('[data-orig]').forEach(function (node) {
            var orig = node.getAttribute('data-orig');
            node.textContent = (cfg.localizeUi && UI_DICT[orig]) ? UI_DICT[orig] : orig;
        });
        input.placeholder = (cfg.localizeUi && UI_DICT['Reply to Claude...']) ? UI_DICT['Reply to Claude...'] : 'Reply to Claude...';

        var accentHex = cfg.accentMode === 'blue' ? '#2c84db' : (cfg.accentMode === 'neutral' ? '#71717a' : '#d97757');
        el('mock-accent-dot').style.background = accentHex;
        el('preview-swatch-dot').style.background = accentHex;
        var d = dict();
        el('preview-accent-label').textContent = cfg.accentMode === 'blue' ? d.accBlueShort : (cfg.accentMode === 'neutral' ? d.accNeutralShort : d.accClaude);
    }

    function bindEvents() {
        [el('tab-btn-main'), el('tab-btn-adv')].forEach(function (btn) {
            btn.addEventListener('click', function () { setActiveTab(btn.getAttribute('data-tab')); });
            btn.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    var next = btn.getAttribute('data-tab') === 'main' ? 'adv' : 'main';
                    setActiveTab(next);
                    el('tab-btn-' + next).focus();
                }
            });
        });

        el('btn-theme').addEventListener('click', function () {
            var cur = document.documentElement.getAttribute('data-theme');
            var next = cur === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            el('icon-sun').hidden = next === 'light';
            el('icon-moon').hidden = next === 'dark';
        });

        el('btn-lang').addEventListener('click', function () {
            guiLang = guiLang === 'fa' ? 'en' : 'fa';
            applyGuiLanguage();
        });

        el('btn-path-toggle').addEventListener('click', function () {
            el('path-bar').hidden = !el('path-bar').hidden;
        });

        el('btn-path-apply').addEventListener('click', function () {
            loadState(el('input-claude-path').value.trim());
        });

        el('btn-refresh').addEventListener('click', function () {
            loadState(el('input-claude-path').value.trim());
        });

        el('sw-font').addEventListener('change', function (e) { cfg.font = e.target.checked; updatePreview(); });
        el('inp-font-name').addEventListener('input', function (e) {
            var v = e.target.value.trim();
            if (validateFonts()) {
                cfg.fontName = v;
                renderFontChips();
                updatePreview();
            }
        });
        el('inp-mono-font').addEventListener('input', function (e) {
            var v = e.target.value.trim();
            if (validateFonts()) {
                cfg.monoFont = v;
                updatePreview();
            }
        });
        el('rng-line-height').addEventListener('input', function (e) {
            cfg.lineHeight = Number(e.target.value);
            el('val-line-height').textContent = cfg.lineHeight.toFixed(1);
            updatePreview();
        });
        el('rng-text-scale').addEventListener('input', function (e) {
            cfg.textScale = Number(e.target.value);
            el('val-text-scale').textContent = cfg.textScale + '%';
            updatePreview();
        });
        el('sw-code-font').addEventListener('change', function (e) { cfg.codeFont = e.target.checked; updatePreview(); });
        el('sw-persian-digits').addEventListener('change', function (e) { cfg.persianDigits = e.target.checked; updatePreview(); });
        el('sw-letter-spacing').addEventListener('change', function (e) { cfg.fixLetterSpacing = e.target.checked; updatePreview(); });

        el('sw-localize-ui').addEventListener('change', function (e) { cfg.localizeUi = e.target.checked; updatePreview(); });
        el('sw-auto-guard').addEventListener('change', function (e) {
            autoGuardEnabled = e.target.checked;
            renderStatusHeader();
        });
        el('sw-rtl').addEventListener('change', function (e) { cfg.rtl = e.target.checked; updatePreview(); });
        el('sw-lists').addEventListener('change', function (e) { cfg.lists = e.target.checked; updatePreview(); });
        el('sw-tables').addEventListener('change', function (e) { cfg.tables = e.target.checked; updatePreview(); });
        el('sw-mirror').addEventListener('change', function (e) { cfg.mirror = e.target.checked; updatePreview(); });

        function bindSeg(groupId, key, onAfter) {
            document.querySelectorAll('#' + groupId + ' .seg-btn').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    cfg[key] = btn.getAttribute('data-val');
                    setSeg(groupId, cfg[key]);
                    if (onAfter) onAfter();
                });
            });
        }
        bindSeg('seg-input-dir', 'inputDir', updatePreview);
        bindSeg('seg-accent', 'accentMode', updatePreview);
        bindSeg('seg-panel-lang', 'panelLang', null);

        [el('view-btn-preview'), el('view-btn-log')].forEach(function (btn) {
            btn.addEventListener('click', function () { setSideView(btn.getAttribute('data-view')); });
            btn.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    var next = btn.getAttribute('data-view') === 'preview' ? 'log' : 'preview';
                    setSideView(next);
                    el('view-btn-' + next).focus();
                }
            });
        });

        el('btn-toggle-log').addEventListener('click', function () {
            setSideView(sideView === 'log' ? 'preview' : 'log');
        });
        el('btn-back-preview').addEventListener('click', function () {
            setSideView('preview');
        });
        el('btn-clear-log').addEventListener('click', function () {
            pendingLaunchAfterInstall = false;
            showPostCard('');
            renderLog('', 'idle');
        });
        el('btn-copy-log').addEventListener('click', function () {
            if (lastLogText && navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(lastLogText).then(function () {
                    el('btn-copy-log').textContent = dict().copied;
                    setTimeout(function () { el('btn-copy-log').textContent = dict().copyLog; }, 1500);
                });
            }
        });

        el('btn-install').addEventListener('click', function () { startActionWithCheck('install'); });
        el('btn-dry-run').addEventListener('click', function () { executeAction('dry-run'); });
        el('btn-restore').addEventListener('click', function () { startActionWithCheck('restore'); });
        el('btn-install-font').addEventListener('click', function () { installSelectedFreeFont(); });
        el('btn-launch-claude').addEventListener('click', function () { launchClaudeNow(); });
        el('btn-suggest-dry-run').addEventListener('click', function () { executeAction('dry-run'); });
        el('mock-input').addEventListener('input', syncMockInputDir);
        el('btn-modal-cancel').addEventListener('click', function () { closeConfirmModal(false); });
        el('btn-modal-confirm').addEventListener('click', function () { closeConfirmModal(true); });
        el('confirm-modal').addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeConfirmModal(false);
        });
    }

    var pendingModalResolve = null;

    function askCloseClaudeConfirm() {
        return new Promise(function (resolve) {
            pendingModalResolve = resolve;
            el('confirm-modal').hidden = false;
            el('btn-modal-confirm').focus();
        });
    }

    function closeConfirmModal(confirmed) {
        el('confirm-modal').hidden = true;
        if (pendingModalResolve) {
            var fn = pendingModalResolve;
            pendingModalResolve = null;
            fn(!!confirmed);
        }
    }

    async function startActionWithCheck(action) {
        if (busy) return;
        if (action !== 'restore' && !validateFonts()) return;

        // Refresh state right before install/restore so running detection is current.
        await loadState(el('input-claude-path').value.trim());
        if (action === 'install' && isFastSyncAvailable()) {
            await executeAction('install', '');
            return;
        }
        if (stateData && stateData.claude && stateData.claude.isRunning) {
            var ok = await askCloseClaudeConfirm();
            if (!ok) return;

            busy = true;
            renderStatusHeader();
            var d = dict();
            el('action-status-text').textContent = d.closingClaude;
            el('post-action-card').hidden = true;
            renderLog(d.closingClaude, 'running');
            setSideView('log');

            try {
                var res = await fetch('/api/close-claude', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'X-CRTL-Token': TOKEN },
                    body: JSON.stringify({ claudePath: el('input-claude-path').value.trim() })
                });
                var data = await res.json();
                if (data.state) { stateData = data.state; fontRevision++; }
                if (!res.ok || !data.ok) {
                    el('action-status-text').textContent = d.doneErr;
                    renderLog('[FAIL] ' + (data.error || 'Could not close Claude Desktop.'), 'err');
                    busy = false;
                    renderStatusHeader();
                    return;
                }
                busy = false;
                await executeAction(action, data.log || '[ OK ] Claude closed safely.');
                return;
            } catch (e) {
                el('action-status-text').textContent = d.doneErr;
                renderLog('[FAIL] ' + String(e), 'err');
                busy = false;
                renderStatusHeader();
                return;
            }
        }
        await executeAction(action, '');
    }

    async function launchClaudeNow() {
        var btn = el('btn-launch-claude');
        btn.disabled = true;
        var d = dict();
        try {
            var res = await fetch('/api/launch-claude', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-CRTL-Token': TOKEN },
                body: JSON.stringify({ claudePath: el('input-claude-path').value.trim() })
            });
            var data = await res.json();
            if (data.state) stateData = data.state;
            if (res.ok && data.ok) {
                pendingLaunchAfterInstall = false;
                el('action-status-text').textContent = d.launchedOk;
                renderLog((lastLogText ? lastLogText + '\n' : '') + (data.log || '[ OK ] Claude Desktop launched.'), 'ok');
            } else {
                el('action-status-text').textContent = data.error || d.doneErr;
            }
        } catch (e) {
            el('action-status-text').textContent = String(e);
        } finally {
            btn.disabled = false;
            renderStatusHeader();
        }
    }

    async function installSelectedFreeFont() {
        if (busy || !cfg || !cfg.fontName) return;
        var family = cfg.fontName;
        busy = true;
        renderStatusHeader();
        updateFontInstallBar();
        var d = dict();
        var msg = d.installingFont.replace('{font}', family);
        el('action-status-text').textContent = msg;
        renderLog(msg, 'running');
        setSideView('log');

        try {
            var res = await fetch('/api/install-font', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CRTL-Token': TOKEN
                },
                body: JSON.stringify({ family: family })
            });
            var data = await res.json();
            if (data.state) { stateData = data.state; fontRevision++; }
            if (res.ok && data.ok) {
                el('action-status-text').textContent = d.installedFontOk.replace('{font}', family);
                renderLog('[ OK ] ' + (data.log || d.installedFontOk.replace('{font}', family)), 'ok');
            } else {
                var errTxt = d.installedFontErr + (data.error || ('HTTP ' + res.status));
                el('action-status-text').textContent = errTxt;
                renderLog('[FAIL] ' + errTxt, 'err');
            }
        } catch (e) {
            var netErr = d.installedFontErr + String(e);
            el('action-status-text').textContent = netErr;
            renderLog('[FAIL] ' + netErr, 'err');
        } finally {
            busy = false;
            renderFontChips();
            renderStatusHeader();
            updatePreview();
        }
    }

    var didAutoFitWindow = false;

    function fitAppWindow() {
        if (didAutoFitWindow) return;
        var chromeH = window.outerHeight - window.innerHeight;
        var chromeW = window.outerWidth - window.innerWidth;
        if (!(window.outerHeight > 0 && window.innerHeight > 0 && chromeH >= 20 && chromeH <= 72 && chromeW >= 0 && chromeW <= 36)) return;
        var shell = document.querySelector('.app-shell');
        if (!shell) return;
        var contentH = Math.ceil(shell.getBoundingClientRect().height);
        var cp = document.querySelector('.controls-pane');
        var extraOverflow = cp ? Math.max(0, cp.scrollHeight - cp.clientHeight) : 0;
        var maxOuterH = (window.screen && window.screen.availHeight) ? Math.min(window.screen.availHeight - 36, 760) : 720;
        var targetOuterH = Math.min(maxOuterH, contentH + extraOverflow + chromeH + 4);
        didAutoFitWindow = true;
        if (Math.abs(window.outerHeight - targetOuterH) > 8) {
            try { window.resizeTo(window.outerWidth, targetOuterH); } catch (_) {}
        }
    }

    function scheduleFitAppWindow() {
        if (didAutoFitWindow) return;
        requestAnimationFrame(function () {
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(
                    function () { setTimeout(fitAppWindow, 80); },
                    function () { setTimeout(fitAppWindow, 80); }
                );
                setTimeout(fitAppWindow, 450);
            } else {
                setTimeout(fitAppWindow, 80);
            }
        });
    }

    async function loadState(customPath) {
        var qs = customPath ? ('?claudePath=' + encodeURIComponent(customPath)) : '';
        try {
            var res = await fetch('/api/state' + qs, { cache: 'no-store' });
            stateData = await res.json();
            fontRevision++;
            if (!cfg) {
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
            syncFormFromConfig();
            renderPresets();
            renderStatusHeader();
            updatePreview();
            scheduleFitAppWindow();
        } catch (e) {
            el('action-status-text').textContent = String(e);
        }
    }

    async function executeAction(action, logPrefix) {
        if (busy) return;
        if (action !== 'restore' && !validateFonts()) return;

        busy = true;
        renderStatusHeader();
        var d = dict();
        var busyText = action === 'install' ? d.busyInstall : (action === 'dry-run' ? d.busyDry : d.busyRestore);
        el('action-status-text').textContent = busyText;
        showPostCard('');
        renderLog((logPrefix ? logPrefix + '\n' : '') + busyText, 'running');
        setSideView('log');

        try {
            var res = await fetch('/api/action', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CRTL-Token': TOKEN
                },
                body: JSON.stringify({
                    action: action,
                    claudePath: el('input-claude-path').value.trim(),
                    noRestart: true,
                    autoGuard: autoGuardEnabled,
                    config: {
                        preset: activePreset,
                        autoGuard: autoGuardEnabled,
                        defaults: cfg
                    }
                })
            });
            var data = await res.json();
            if (data.state) { stateData = data.state; fontRevision++; }

            var bodyTxt = data.log || data.error || '';
            var logBody = (logPrefix ? logPrefix + '\n' : '') + bodyTxt;
            if (!res.ok || !data.ok) {
                el('action-status-text').textContent = d.doneErr;
                renderLog(logBody, 'err');
            } else {
                el('action-status-text').textContent = d.doneOk;
                renderLog(logBody, 'ok');
                if (action === 'install') {
                    pendingLaunchAfterInstall = !data.fastSynced;
                    showPostCard(data.fastSynced ? 'sync' : 'install');
                } else if (action === 'restore') {
                    pendingLaunchAfterInstall = false;
                    showPostCard('restore');
                } else if (action === 'dry-run' && pendingLaunchAfterInstall) {
                    showPostCard('post-dry');
                }
            }
        } catch (e) {
            el('action-status-text').textContent = d.doneErr + ' ' + String(e);
            renderLog('[FAIL] ' + String(e), 'err');
        } finally {
            busy = false;
            renderStatusHeader();
        }
    }

    window.addEventListener('pagehide', function () {
        if (navigator.sendBeacon) {
            navigator.sendBeacon('/api/shutdown?token=' + encodeURIComponent(TOKEN), '');
        }
    });

    bindEvents();
    applyGuiLanguage();
    loadState('');
})();
