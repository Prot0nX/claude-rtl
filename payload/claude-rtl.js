// --- CLAUDE PERSIAN RTL (VAZIRMATN) START ---
// Claude RTL - assembled from src/payload/*.js (pure ASCII, zero dependencies).
;(function () {
    "use strict";
    var __modules = {
        "./config": function (module, exports, require) {
            var KEY = 'claude-rtl-settings';
            var FONT_NAME = /^[A-Za-z0-9 -]{1,64}$/;

            var DEFAULT_FONT_CHOICES = [
                'Vazirmatn', 'Estedad', 'Shabnam', 'Sahel', 'Mikhak', 'Samim', 'Parastoo', 'Tanha',
                'Vazirmatn FD', 'Vazir', 'Dana', 'Yekan Bakh', 'YekanBakh', 'B Yekan', 'IRANSansX'
            ];

            var LIMITS = {
                lineHeight: [1.2, 2.6],
                textScale: [80, 140]
            };

            var ENUMS = {
                inputDir: ['auto', 'rtl', 'ltr'],
                fontVariable: ['auto', 'variable', 'static'],
                panelLang: ['fa', 'en'],
                accentMode: ['claude', 'blue', 'neutral']
            };

            var BASE_DEFAULTS = {
                rtl: true,
                lists: true,
                tables: true,
                inputDir: 'auto',
                mirror: false,
                font: true,
                fontName: 'Vazirmatn',
                fontVariable: 'auto',
                codeFont: true,
                monoFont: '',
                lineHeight: 1.9,
                textScale: 100,
                persianDigits: false,
                fixLetterSpacing: true,
                localizeUi: false,
                panelLang: 'fa',
                accentMode: 'claude',
                collapsed: false,
                railHidden: false,
                railAt: ''
            };

            var PRESETS = {
                standard: {
                    rtl: true, lists: true, tables: true, inputDir: 'auto', mirror: false,
                    font: true, lineHeight: 1.9, textScale: 100, codeFont: true,
                    persianDigits: false, fixLetterSpacing: true, localizeUi: false
                },
                'full-fa': {
                    rtl: true, lists: true, tables: true, inputDir: 'auto', mirror: false,
                    font: true, lineHeight: 1.9, textScale: 100, codeFont: true,
                    persianDigits: true, fixLetterSpacing: true, localizeUi: true
                },
                reading: {
                    rtl: true, lists: true, tables: true, inputDir: 'auto', mirror: false,
                    font: true, lineHeight: 2.1, textScale: 105, codeFont: true,
                    persianDigits: false, fixLetterSpacing: true, localizeUi: false
                },
                dev: {
                    rtl: true, lists: true, tables: true, inputDir: 'auto', mirror: false,
                    font: true, lineHeight: 1.75, textScale: 100, codeFont: true,
                    persianDigits: false, fixLetterSpacing: true, localizeUi: false
                }
            };

            function cleanSettings(raw, defaults) {
                var base = defaults || BASE_DEFAULTS;
                var s = {};
                Object.keys(BASE_DEFAULTS).forEach(function (k) {
                    var d = base[k] !== undefined ? base[k] : BASE_DEFAULTS[k];
                    var v = raw && raw[k];
                    if (typeof v !== typeof d) {
                        v = d;
                    } else if (LIMITS[k]) {
                        v = isFinite(v) ? Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], v)) : d;
                    } else if (ENUMS[k]) {
                        if (ENUMS[k].indexOf(v) === -1) v = d;
                    } else if (k === 'fontName') {
                        if (!FONT_NAME.test(v)) v = d;
                    } else if (k === 'monoFont') {
                        if (v !== '' && !FONT_NAME.test(v)) v = d;
                    }
                    s[k] = v;
                });
                return s;
            }

            function buildDefaults(installCfg) {
                var cfg = installCfg && typeof installCfg === 'object' ? installCfg : {};
                var merged = {};
                Object.keys(BASE_DEFAULTS).forEach(function (k) { merged[k] = BASE_DEFAULTS[k]; });

                if (cfg.preset && PRESETS[cfg.preset]) {
                    Object.keys(PRESETS[cfg.preset]).forEach(function (k) {
                        merged[k] = PRESETS[cfg.preset][k];
                    });
                }
                // Legacy patch shape compatibility ({ mode: 'full', font: 'Sahel' }).
                if (cfg.mode === 'full') merged.mirror = true;
                if (typeof cfg.font === 'string' && FONT_NAME.test(cfg.font)) merged.fontName = cfg.font;

                if (cfg.defaults && typeof cfg.defaults === 'object') {
                    return cleanSettings(cfg.defaults, merged);
                }
                return cleanSettings(merged, BASE_DEFAULTS);
            }

            function getFontChoices(installCfg) {
                var list = [], seen = {};
                var extra = installCfg && Array.isArray(installCfg.installedFonts) ? installCfg.installedFonts : [];
                extra.concat(DEFAULT_FONT_CHOICES).forEach(function (name) {
                    if (typeof name !== 'string') return;
                    var clean = name.trim();
                    if (!FONT_NAME.test(clean) || seen[clean]) return;
                    seen[clean] = true;
                    list.push(clean);
                });
                return list;
            }

            function createStore(installCfg, storage) {
                var st = storage;
                if (!st && typeof localStorage !== 'undefined') st = localStorage;
                var defaults = buildDefaults(installCfg);
                var fontChoices = getFontChoices(installCfg);
                var version = (installCfg && typeof installCfg.version === 'string') ? installCfg.version : '3.0.0';

                function load() {
                    try {
                        var raw = st ? st.getItem(KEY) : null;
                        return cleanSettings(JSON.parse(raw || '{}'), defaults);
                    } catch (e) {
                        return cleanSettings({}, defaults);
                    }
                }

                var state = load();

                function save() {
                    var diff = {};
                    Object.keys(BASE_DEFAULTS).forEach(function (k) {
                        if (state[k] !== defaults[k]) diff[k] = state[k];
                    });
                    try {
                        if (!st) return;
                        if (Object.keys(diff).length) st.setItem(KEY, JSON.stringify(diff));
                        else st.removeItem(KEY);
                    } catch (e) {}
                }

                function update(patch) {
                    var prev = state, next = {};
                    Object.keys(state).forEach(function (k) {
                        next[k] = (patch && k in patch) ? patch[k] : state[k];
                    });
                    state = cleanSettings(next, defaults);
                    save();
                    return { prev: prev, next: state };
                }

                function applyPreset(name) {
                    var p = PRESETS[name];
                    if (!p) return null;
                    return update(p);
                }

                function reset() {
                    var patch = cleanSettings({}, defaults);
                    delete patch.collapsed;
                    delete patch.railHidden;
                    delete patch.railAt;
                    return update(patch);
                }

                function reload() {
                    var prev = state;
                    state = load();
                    return { prev: prev, next: state };
                }

                return {
                    KEY: KEY,
                    defaults: defaults,
                    fontChoices: fontChoices,
                    version: version,
                    get: function () { return state; },
                    update: update,
                    applyPreset: applyPreset,
                    reset: reset,
                    reload: reload
                };
            }

            module.exports = {
                KEY: KEY,
                FONT_NAME: FONT_NAME,
                DEFAULT_FONT_CHOICES: DEFAULT_FONT_CHOICES,
                LIMITS: LIMITS,
                ENUMS: ENUMS,
                BASE_DEFAULTS: BASE_DEFAULTS,
                PRESETS: PRESETS,
                cleanSettings: cleanSettings,
                buildDefaults: buildDefaults,
                getFontChoices: getFontChoices,
                createStore: createStore
            };
        },
        "./bidi": function (module, exports, require) {
            function isRtlChar(c) {
                return (c >= 0x0590 && c <= 0x08FF) || (c >= 0xFB1D && c <= 0xFDFF) || (c >= 0xFE70 && c <= 0xFEFF);
            }

            function isLatin(c) {
                return (c >= 0x41 && c <= 0x5A) || (c >= 0x61 && c <= 0x7A);
            }

            function hasRtl(text) {
                for (var i = 0; i < text.length; i++) {
                    if (isRtlChar(text.charCodeAt(i))) return true;
                }
                return false;
            }

            function firstStrong(text) {
                for (var i = 0; i < text.length; i++) {
                    var c = text.charCodeAt(i);
                    if (isRtlChar(c)) return 'rtl';
                    if (isLatin(c)) return 'ltr';
                }
                return null;
            }

            // Leading file names, paths, URLs, list bullets, checkboxes, short JSON/YAML keys,
            // emojis and punctuation say nothing about the sentence's language.
            var LEADING_NOISE = /^(?:[\s\u200c\u200e\u200f]+|[\uD83C-\uDBFF][\uDC00-\uDFFF][\uFE0E\uFE0F]?|[\u2600-\u27BF][\uFE0E\uFE0F]?|\[[ xX]?\]|\d+[.)]|https?:\/\/\S+|[\w.~-]*[\/\\][\w.\/\\~-]*|"[A-Za-z0-9_.-]{1,32}"\s*:|[A-Za-z0-9_.-]{1,24}\s*:\s|[\w-]+(?:\.[\w-]+)*\.[A-Za-z][\w]{0,5}|[`'"()\[\]{}:;,.\-\u2013\u2014\u2022*#>|+]+)/;

            function stripLeadingNoise(text) {
                for (var i = 0; i < 10; i++) {
                    var next = text.replace(LEADING_NOISE, '');
                    if (next === text) break;
                    text = next;
                }
                return text;
            }

            // 'rtl' when the text reads as Persian/Arabic: first meaningful strong char is RTL,
            // or RTL letters outnumber or equal Latin ones ("RTL <Persian words> Claude").
            // Text without any RTL char is 'ltr' (or null when it has no letters at all).
            function smartDir(text) {
                if (!text) return null;
                if (!hasRtl(text)) return firstStrong(text) ? 'ltr' : null;
                if (firstStrong(text) === 'rtl' || firstStrong(stripLeadingNoise(text)) === 'rtl') return 'rtl';
                var r = 0, l = 0;
                for (var i = 0; i < text.length; i++) {
                    var c = text.charCodeAt(i);
                    if (isRtlChar(c)) r++;
                    else if (isLatin(c)) l++;
                }
                return r >= l ? 'rtl' : 'ltr';
            }

            // Text of an element without code, script/style, or nested sublists inside LI.
            function proseText(el) {
                if (!el) return '';
                var out = '';
                var isLi = el.tagName === 'LI';
                for (var n = el.firstChild; n && out.length < 400; n = n.nextSibling) {
                    if (n.nodeType === 3) {
                        out += n.nodeValue || '';
                    } else if (n.nodeType === 1) {
                        var tag = n.tagName;
                        if (tag === 'CODE' || tag === 'PRE' || tag === 'SCRIPT' || tag === 'STYLE') continue;
                        if (isLi && (tag === 'UL' || tag === 'OL')) continue;
                        out += proseText(n);
                    }
                }
                return out;
            }

            // Vote on up to 12 cells so a leading "#" or "ID" column does not force LTR.
            function tableDir(table) {
                if (!table || !table.querySelectorAll) return null;
                var cells = table.querySelectorAll('thead th, tr th, tr td');
                var r = 0, l = 0;
                for (var i = 0; i < cells.length && i < 12; i++) {
                    var d = smartDir(proseText(cells[i]));
                    if (d === 'rtl') r++;
                    else if (d === 'ltr') l++;
                }
                if (r > l) return 'rtl';
                if (l > r) return 'ltr';
                return null;
            }

            module.exports = {
                isRtlChar: isRtlChar,
                isLatin: isLatin,
                hasRtl: hasRtl,
                firstStrong: firstStrong,
                stripLeadingNoise: stripLeadingNoise,
                smartDir: smartDir,
                proseText: proseText,
                tableDir: tableDir
            };
        },
        "./styles": function (module, exports, require) {
            var FAM = 'claude-rtl-font';
            var EDITOR = '[contenteditable="true"], [contenteditable=""], .ProseMirror, textarea, input';
            var FONT_EXCLUDE = ':not(' + [
                'pre', 'pre *', 'code', 'code *', 'kbd', 'samp', '.font-mono', '.font-mono *',
                '[class*="katex"]', '[class*="katex"] *', 'mjx-container', 'mjx-container *',
                '.cm-editor *', '.monaco-editor *', 'svg', 'svg *', 'i',
                '[data-cds="Icon"]', '[data-cds="Icon"] *', '[class*="icon" i]', '[class*="symbol" i]'
            ].join(',') + ')';
            var ICON_FALLBACK = 'var(--font-anthropicons,"Anthropicons-Variable"),"Anthropicons-Variable","Anthropicons"';
            var PROSE = 'p,li,dt,dd,td,th,blockquote';

            var STATIC_WEIGHTS = [
                ['Thin', 100], ['ExtraLight', 200], ['Light', 300], ['Regular', 400],
                ['Medium', 500], ['SemiBold', 600], ['Bold', 700], ['ExtraBold', 800], ['Black', 900]
            ];
            var UNICODE_RANGE = 'U+0000-DFFF,U+F900-FFFF,U+10000-EFFFF';

            function fontCss(S) {
                var font = S.fontName;
                var mode = S.fontVariable || 'auto';
                var faces = [];

                if (mode === 'variable' || mode === 'auto') {
                    faces.push(
                        '@font-face{font-family:"' + FAM + '";font-weight:100 900;font-display:swap;' +
                        'src:local("' + font + ' Variable"),local("' + font + '-Variable"),local("' + font + '");' +
                        'unicode-range:' + UNICODE_RANGE + '}'
                    );
                }
                if (mode === 'static' || mode === 'auto') {
                    STATIC_WEIGHTS.forEach(function (w) {
                        var full = w[0] === 'Regular' ? font : font + ' ' + w[0];
                        var srcs = w[0] === 'Regular'
                            ? 'local("' + font + ' Regular"),local("' + font + '"),local("' + font + '-Regular")'
                            : 'local("' + full + '"),local("' + font + '-' + w[0] + '")';
                        faces.push(
                            '@font-face{font-family:"' + FAM + '";font-weight:' + w[1] + ';font-display:swap;' +
                            'src:' + srcs + ';unicode-range:' + UNICODE_RANGE + '}'
                        );
                    });
                }

                var monoPrefix = S.monoFont ? '"' + S.monoFont + '",' : '';
                return faces.concat([
                    'html body, html body *' + FONT_EXCLUDE + '{font-family:"' + FAM + '",' + ICON_FALLBACK + ',ui-sans-serif,system-ui,sans-serif!important}',
                    'pre,pre *,code,code *,kbd,samp,.font-mono,.font-mono *{font-family:' + monoPrefix + 'ui-monospace,"Cascadia Code",Consolas,' +
                        (S.codeFont ? '"' + FAM + '",' : '') + 'monospace!important}'
                ]);
            }

            function rtlCss(S) {
                var inputRule;
                if (S.inputDir === 'rtl') {
                    inputRule = '.ProseMirror p,.ProseMirror li,[contenteditable="true"] p,textarea,input[type="text"],input[type="search"],input:not([type]){direction:rtl;text-align:right;unicode-bidi:plaintext}';
                } else if (S.inputDir === 'ltr') {
                    inputRule = '.ProseMirror p,.ProseMirror li,[contenteditable="true"] p,textarea,input[type="text"],input[type="search"],input:not([type]){direction:ltr;text-align:left;unicode-bidi:plaintext}';
                } else {
                    inputRule = '.ProseMirror p,.ProseMirror li,[contenteditable="true"] p,textarea,input[type="text"],input[type="search"],input:not([type]){unicode-bidi:plaintext;text-align:start}';
                }

                var rules = [
                    'p,li,h1,h2,h3,h4,h5,h6,blockquote,td,th,dt,dd,summary,figcaption,label,caption{unicode-bidi:plaintext;text-align:start}',
                    inputRule,
                    'pre,.code-block__code,pre *{direction:ltr!important;text-align:left!important;unicode-bidi:isolate!important}',
                    'code,code:not(pre code){direction:ltr;unicode-bidi:isolate}',
                    '.katex,.katex-display,mjx-container{direction:ltr!important;unicode-bidi:isolate!important}',
                    '[data-fa-dir]{unicode-bidi:isolate!important;text-align:start!important}',
                    'ul[data-fa-dir][dir="rtl"],ol[data-fa-dir][dir="rtl"]{padding-right:1.6em!important;padding-left:0!important}',
                    'ul:not([dir="rtl"])>li[dir="rtl"],ol:not([dir="rtl"])>li[dir="rtl"]{list-style-position:inside}',
                    'blockquote[dir="rtl"]{border-left-width:0!important;border-right:3px solid rgba(127,127,127,.45)!important;padding-left:0!important;padding-right:1em!important}',
                    '.dframe-fade-label[dir="rtl"],[dir="rtl"][class*="match-parent"]{text-align:right!important}',
                    ':is(' + PROSE + ')[dir="rtl"]{line-height:' + S.lineHeight + '}'
                ];

                if (S.textScale !== 100) {
                    rules.push(
                        ':is(' + PROSE + ')[dir="rtl"]:not(:is(' + PROSE + ')[dir="rtl"] *){font-size:' +
                        (S.textScale / 100) + 'em!important}'
                    );
                }
                if (S.fixLetterSpacing) {
                    rules.push('[dir="rtl"],[data-fa-dir="1"]{letter-spacing:normal!important}');
                }
                if (S.persianDigits) {
                    rules.push(':is(p,li,h1,h2,h3,h4,h5,h6,blockquote,td,th,dt,dd)[dir="rtl"]{font-feature-settings:"ss01" 1}');
                }
                return rules;
            }

            function panelCss(S) {
                var accent = 'var(--accent-brand,var(--accent-main-100,#d97757))';
                if (S.accentMode === 'blue') accent = '#2c84db';
                else if (S.accentMode === 'neutral') accent = 'currentColor';

                var align = S.panelLang === 'en' ? 'left' : 'right';
                return [
                    '[data-crtl]{--crtl-accent:' + accent + ';--crtl-border:rgba(127,127,127,.32);--crtl-muted:rgba(127,127,127,.14)}',
                    '[data-crtl] .crtl-body,[data-crtl="float"]{font-size:13px;line-height:1.5;text-align:' + align + ';box-sizing:border-box}',
                    '[data-crtl] .crtl-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:600;padding-bottom:8px;border-bottom:1px solid var(--crtl-border)}',
                    '[data-crtl="float"] .crtl-head{cursor:grab;user-select:none}',
                    '[data-crtl="float"] .crtl-head[data-dragging="1"]{cursor:grabbing}',
                    '[data-crtl] .crtl-title-wrap{display:flex;align-items:center;gap:6px}',
                    '[data-crtl] .crtl-presets{display:flex;flex-wrap:wrap;gap:5px;margin:10px 0 6px}',
                    '[data-crtl] .crtl-chip{background:transparent;color:inherit;font:inherit;font-size:11.5px;padding:3px 8px;border-radius:999px;border:1px solid var(--crtl-border);cursor:pointer;transition:background .15s,border-color .15s}',
                    '[data-crtl] .crtl-chip:hover{background:var(--crtl-muted)}',
                    '[data-crtl] .crtl-chip[aria-pressed="true"]{background:var(--crtl-accent);color:#fff;border-color:transparent}',
                    '[data-crtl] .crtl-sec{margin-top:8px;border-top:1px solid var(--crtl-border);padding-top:6px}',
                    '[data-crtl] .crtl-sec-btn{display:flex;width:100%;align-items:center;justify-content:space-between;background:none;border:0;color:inherit;font:inherit;font-size:12px;font-weight:600;padding:4px 0;cursor:pointer;opacity:.88}',
                    '[data-crtl] .crtl-sec-btn:hover{opacity:1}',
                    '[data-crtl] .crtl-chev{transition:transform .15s;flex:none}',
                    '[data-crtl] .crtl-sec-btn[aria-expanded="true"] .crtl-chev{transform:rotate(180deg)}',
                    '[data-crtl] .crtl-sec-body[hidden]{display:none}',
                    '[data-crtl] .crtl-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px;cursor:pointer}',
                    '[data-crtl] .crtl-row[data-off]{opacity:.45;pointer-events:none}',
                    '[data-crtl] .crtl-ctl{display:flex;align-items:center;gap:6px;direction:ltr}',
                    '[data-crtl] .crtl-sw{-webkit-appearance:none;appearance:none;flex:none;margin:0;width:30px;height:17px;border-radius:9px;background:rgba(127,127,127,.45);position:relative;cursor:pointer;transition:background .15s}',
                    '[data-crtl] .crtl-sw::after{content:"";position:absolute;top:2px;left:2px;width:13px;height:13px;border-radius:50%;background:#fff;transition:left .15s}',
                    '[data-crtl] .crtl-sw:checked{background:var(--crtl-accent)}',
                    '[data-crtl] .crtl-sw:checked::after{left:15px}',
                    '[data-crtl] .crtl-range{width:80px;margin:0;accent-color:var(--crtl-accent);cursor:pointer}',
                    '[data-crtl] .crtl-val{min-width:2.8em;opacity:.78;text-align:right;font-variant-numeric:tabular-nums}',
                    '[data-crtl] .crtl-text,[data-crtl] .crtl-select,[data-crtl] .crtl-btn{background:transparent;color:inherit;font:inherit;border:1px solid var(--crtl-border);border-radius:6px}',
                    '[data-crtl] .crtl-text{width:124px;padding:3px 6px;direction:ltr;text-align:left;unicode-bidi:normal}',
                    '[data-crtl] .crtl-select{padding:2px 6px;font-size:12px;cursor:pointer}',
                    '[data-crtl] .crtl-select option{background:#262624;color:#f5f5f5}',
                    '[data-crtl] .crtl-text[aria-invalid="true"]{border-color:#e5484d}',
                    '[data-crtl] .crtl-err{display:flex;align-items:center;gap:4px;font-size:11px;color:#e5484d;margin-top:4px}',
                    '[data-crtl] .crtl-err[hidden]{display:none}',
                    '[data-crtl] .crtl-btn{padding:3px 10px;cursor:pointer;transition:background .15s}',
                    '[data-crtl] .crtl-btn:hover{background:var(--crtl-muted)}',
                    '[data-crtl] .crtl-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;padding-top:8px;border-top:1px solid var(--crtl-border)}',
                    '[data-crtl] .crtl-hint{opacity:.75;font-size:11px;direction:ltr}',
                    '[data-crtl] .crtl-x{display:inline-flex;align-items:center;justify-content:center;background:none;border:0;color:inherit;cursor:pointer;opacity:.75;padding:3px;border-radius:6px}',
                    '[data-crtl] .crtl-x:hover{opacity:1;background:var(--crtl-muted)}',
                    '[data-crtl] :is(.crtl-sw,.crtl-range,.crtl-text,.crtl-select,.crtl-btn,.crtl-chip,.crtl-sec-btn,.crtl-x):focus-visible{outline:2px solid var(--crtl-accent);outline-offset:2px}',
                    '[data-crtl="float"]{position:fixed;top:56px;right:16px;width:320px;max-width:calc(100vw - 32px);max-height:calc(100vh - 80px);overflow-y:auto;z-index:2147483646;padding:14px;border-radius:12px;border:1px solid var(--crtl-border);box-shadow:0 12px 36px rgba(0,0,0,.38)}',
                    '@media (prefers-reduced-motion:reduce){[data-crtl] *{transition:none!important}}'
                ];
            }

            function buildCss(S) {
                var rules = [];
                if (S.font) rules = rules.concat(fontCss(S));
                if (S.rtl) rules = rules.concat(rtlCss(S));
                return rules.concat(panelCss(S)).join('\n');
            }

            function injectStyle(doc, cssText) {
                if (!doc || !doc.documentElement) return;
                var el = doc.getElementById('claude-fa-rtl-style');
                if (!el) {
                    el = doc.createElement('style');
                    el.id = 'claude-fa-rtl-style';
                }
                if (el.textContent !== cssText) el.textContent = cssText;
                var root = doc.documentElement;
                if (el.parentNode !== root || el.nextSibling) root.appendChild(el);
            }

            module.exports = {
                FAM: FAM,
                EDITOR: EDITOR,
                FONT_EXCLUDE: FONT_EXCLUDE,
                ICON_FALLBACK: ICON_FALLBACK,
                PROSE: PROSE,
                fontCss: fontCss,
                rtlCss: rtlCss,
                panelCss: panelCss,
                buildCss: buildCss,
                injectStyle: injectStyle
            };
        },
        "./localize": function (module, exports, require) {
            // Optional, non-invasive UI localization for Claude Desktop chrome.
            // Exact-match only on safe UI controls; original text is preserved in WeakMap
            // so toggling localizeUi off immediately restores native English labels.

            var DICT = {
                'New chat': '\u06af\u0641\u062a\u06af\u0648\u06cc \u062c\u062f\u06cc\u062f',
                'New Chat': '\u06af\u0641\u062a\u06af\u0648\u06cc \u062c\u062f\u06cc\u062f',
                'Chats': '\u06af\u0641\u062a\u06af\u0648\u0647\u0627',
                'Projects': '\u067e\u0631\u0648\u0698\u0647\u200c\u0647\u0627',
                'Artifacts': '\u0622\u0631\u062a\u06cc\u0641\u06a9\u062a\u200c\u0647\u0627',
                'Code': '\u06a9\u062f',
                'Search': '\u062c\u0633\u062a\u062c\u0648',
                'Search chats': '\u062c\u0633\u062a\u062c\u0648\u06cc \u06af\u0641\u062a\u06af\u0648\u0647\u0627',
                'Recents': '\u0627\u062e\u06cc\u0631',
                'Recent': '\u0627\u062e\u06cc\u0631',
                'Starred': '\u0633\u062a\u0627\u0631\u0647\u200c\u062f\u0627\u0631',
                'Today': '\u0627\u0645\u0631\u0648\u0632',
                'Yesterday': '\u062f\u06cc\u0631\u0648\u0632',
                'Previous 7 days': '\u06f7 \u0631\u0648\u0632 \u06af\u0630\u0634\u062a\u0647',
                'Previous 30 days': '\u06f3\u06f0 \u0631\u0648\u0632 \u06af\u0630\u0634\u062a\u0647',
                'Settings': '\u062a\u0646\u0638\u06cc\u0645\u0627\u062a',
                'General': '\u0639\u0645\u0648\u0645\u06cc',
                'Account': '\u062d\u0633\u0627\u0628 \u06a9\u0627\u0631\u0628\u0631\u06cc',
                'Appearance': '\u0638\u0627\u0647\u0631',
                'Privacy': '\u062d\u0631\u06cc\u0645 \u062e\u0635\u0648\u0635\u06cc',
                'Billing': '\u0635\u0648\u0631\u062a\u200c\u062d\u0633\u0627\u0628',
                'Profile': '\u067e\u0631\u0648\u0641\u0627\u06cc\u0644',
                'Capabilities': '\u0642\u0627\u0628\u0644\u06cc\u062a\u200c\u0647\u0627',
                'Connectors': '\u0627\u062a\u0635\u0627\u0644\u200c\u062f\u0647\u0646\u062f\u0647\u200c\u0647\u0627',
                'Help': '\u0631\u0627\u0647\u0646\u0645\u0627',
                'Log out': '\u062e\u0631\u0648\u062c',
                'Sign out': '\u062e\u0631\u0648\u062c',
                'Copy': '\u06a9\u067e\u06cc',
                'Copied': '\u06a9\u067e\u06cc \u0634\u062f',
                'Retry': '\u062a\u0644\u0627\u0634 \u0645\u062c\u062f\u062f',
                'Regenerate': '\u062a\u0648\u0644\u06cc\u062f \u0645\u062c\u062f\u062f',
                'Edit': '\u0648\u06cc\u0631\u0627\u06cc\u0634',
                'Share': '\u0627\u0634\u062a\u0631\u0627\u06a9\u200c\u06af\u0630\u0627\u0631\u06cc',
                'Rename': '\u062a\u063a\u06cc\u06cc\u0631 \u0646\u0627\u0645',
                'Delete': '\u062d\u0630\u0641',
                'Remove': '\u062d\u0630\u0641',
                'Cancel': '\u0644\u063a\u0648',
                'Save': '\u0630\u062e\u06cc\u0631\u0647',
                'Done': '\u0627\u0646\u062c\u0627\u0645 \u0634\u062f',
                'Close': '\u0628\u0633\u062a\u0646',
                'Confirm': '\u062a\u0627\u06cc\u06cc\u062f',
                'Continue': '\u0627\u062f\u0627\u0645\u0647',
                'Back': '\u0628\u0627\u0632\u06af\u0634\u062a',
                'Next': '\u0628\u0639\u062f\u06cc',
                'Send': '\u0627\u0631\u0633\u0627\u0644',
                'Stop': '\u062a\u0648\u0642\u0641',
                'Star': '\u0633\u062a\u0627\u0631\u0647\u200c\u062f\u0627\u0631 \u06a9\u0631\u062f\u0646',
                'Unstar': '\u062d\u0630\u0641 \u0633\u062a\u0627\u0631\u0647',
                'Pin': '\u0633\u0646\u062c\u0627\u0642',
                'Unpin': '\u0628\u0631\u062f\u0627\u0634\u062a\u0646 \u0633\u0646\u062c\u0627\u0642',
                'Archive': '\u0628\u0627\u06cc\u06af\u0627\u0646\u06cc',
                'Download': '\u062f\u0627\u0646\u0644\u0648\u062f',
                'Export': '\u062e\u0631\u0648\u062c\u06cc',
                'Upload': '\u0628\u0627\u0631\u06af\u0630\u0627\u0631\u06cc',
                'Attach': '\u067e\u06cc\u0648\u0633\u062a',
                'Add': '\u0627\u0641\u0632\u0648\u062f\u0646',
                'Create': '\u0627\u06cc\u062c\u0627\u062f',
                'Delete chat': '\u062d\u0630\u0641 \u06af\u0641\u062a\u06af\u0648',
                'Rename chat': '\u062a\u063a\u06cc\u06cc\u0631 \u0646\u0627\u0645 \u06af\u0641\u062a\u06af\u0648',
                'View all': '\u0645\u0634\u0627\u0647\u062f\u0647 \u0647\u0645\u0647',
                'Show more': '\u0646\u0645\u0627\u06cc\u0634 \u0628\u06cc\u0634\u062a\u0631',
                'Show less': '\u0646\u0645\u0627\u06cc\u0634 \u06a9\u0645\u062a\u0631',
                'Reset to defaults': '\u0628\u0627\u0632\u06af\u0634\u062a \u0628\u0647 \u067e\u06cc\u0634\u200c\u0641\u0631\u0636',
                'Show': '\u0646\u0645\u0627\u06cc\u0634',
                'Hide': '\u067e\u0646\u0647\u0627\u0646 \u06a9\u0631\u062f\u0646',
                'Open': '\u0628\u0627\u0632 \u06a9\u0631\u062f\u0646',
                'Learn more': '\u0628\u06cc\u0634\u062a\u0631 \u0628\u062f\u0627\u0646\u06cc\u062f',
                'Extended thinking': '\u062a\u0641\u06a9\u0631 \u0639\u0645\u06cc\u0642',
                'Thinking': '\u062f\u0631 \u062d\u0627\u0644 \u062a\u0641\u06a9\u0631',
                'Web search': '\u062c\u0633\u062a\u062c\u0648\u06cc \u0648\u0628',
                'Reply to Claude...': '\u067e\u0627\u0633\u062e \u0628\u0647 Claude...',
                'How can I help you today?': '\u0627\u0645\u0631\u0648\u0632 \u0686\u0637\u0648\u0631 \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u0645 \u06a9\u0645\u06a9 \u06a9\u0646\u0645\u061f',
                'Message Claude...': '\u067e\u06cc\u0627\u0645 \u0628\u0647 Claude...',
                'Ask anything...': '\u0647\u0631 \u0633\u0648\u0627\u0644\u06cc \u062f\u0627\u0631\u06cc\u062f \u0628\u067e\u0631\u0633\u06cc\u062f...',
                'Style': '\u0633\u0628\u06a9 \u067e\u0627\u0633\u062e',
                'Model': '\u0645\u062f\u0644',
                'Files': '\u0641\u0627\u06cc\u0644\u200c\u0647\u0627',
                'Changes': '\u062a\u063a\u06cc\u06cc\u0631\u0627\u062a',
                'Tasks': '\u0648\u0638\u0627\u06cc\u0641',
                'Terminal': '\u062a\u0631\u0645\u06cc\u0646\u0627\u0644',
                'Preview': '\u067e\u06cc\u0634\u200c\u0646\u0645\u0627\u06cc\u0634',
                'Usage': '\u0645\u0635\u0631\u0641',
                'Clear': '\u067e\u0627\u06a9 \u06a9\u0631\u062f\u0646',
                'Select': '\u0627\u0646\u062a\u062e\u0627\u0628',
                'Loading...': '\u062f\u0631 \u062d\u0627\u0644 \u0628\u0627\u0631\u06af\u0630\u0627\u0631\u06cc...',
                'Upgrade': '\u0627\u0631\u062a\u0642\u0627',
                'Feedback': '\u0628\u0627\u0632\u062e\u0648\u0631\u062f'
            };

            var SAFE_CHROME_SEL = [
                'nav', 'aside', 'header', 'button',
                '[role="menu"]', '[role="menuitem"]', '[role="menuitemcheckbox"]',
                '[role="tab"]', '[role="tablist"]',
                '[role="dialog"] button', '[role="dialog"] label', '[role="dialog"] h2', '[role="dialog"] h3',
                'textarea[placeholder]', 'input[placeholder]'
            ].join(',');

            var UNSAFE_SEL = '[data-crtl],pre,code,.ProseMirror,[contenteditable="true"],article,[data-testid*="message"],.font-claude-response,.font-user-message';

            function translateString(str) {
                if (typeof str !== 'string' || !str) return null;
                var trimmed = str.trim();
                if (!trimmed || !Object.prototype.hasOwnProperty.call(DICT, trimmed)) return null;
                var fa = DICT[trimmed];
                var lead = str.slice(0, str.indexOf(trimmed));
                var trail = str.slice(str.indexOf(trimmed) + trimmed.length);
                return lead + fa + trail;
            }

            function createLocalizer() {
                var origText = new WeakMap();
                var origPlaceholder = new WeakMap();
                var trackedNodes = new Set();
                var trackedPlaceholders = new Set();

                function applyToElement(el) {
                    if (!el || el.nodeType !== 1) return;
                    if (el.closest && el.closest(UNSAFE_SEL)) return;

                    if (el.hasAttribute && el.hasAttribute('placeholder')) {
                        var ph = el.getAttribute('placeholder');
                        var trPh = translateString(ph);
                        if (trPh) {
                            if (!origPlaceholder.has(el)) origPlaceholder.set(el, ph);
                            el.setAttribute('placeholder', trPh);
                            el.setAttribute('data-crtl-i18n', '1');
                            trackedPlaceholders.add(el);
                        }
                    }

                    // Only translate direct/shallow UI label text nodes, skipping nested unsafe blocks.
                    var children = el.childNodes;
                    for (var i = 0; i < children.length; i++) {
                        var n = children[i];
                        if (n.nodeType === 3) {
                            var val = n.nodeValue;
                            var tr = translateString(val);
                            if (tr) {
                                if (!origText.has(n)) origText.set(n, val);
                                n.nodeValue = tr;
                                if (el.setAttribute) el.setAttribute('data-crtl-i18n', '1');
                                trackedNodes.add(n);
                            }
                        } else if (n.nodeType === 1 && n.tagName !== 'SVG' && n.tagName !== 'CODE' && n.tagName !== 'PRE') {
                            applyToElement(n);
                        }
                    }
                }

                function restoreAll() {
                    trackedNodes.forEach(function (n) {
                        if (origText.has(n)) {
                            var orig = origText.get(n);
                            if (n.nodeValue !== orig) n.nodeValue = orig;
                            if (n.parentElement && n.parentElement.removeAttribute) {
                                n.parentElement.removeAttribute('data-crtl-i18n');
                            }
                        }
                    });
                    trackedNodes.clear();

                    trackedPlaceholders.forEach(function (el) {
                        if (origPlaceholder.has(el)) {
                            el.setAttribute('placeholder', origPlaceholder.get(el));
                            el.removeAttribute('data-crtl-i18n');
                        }
                    });
                    trackedPlaceholders.clear();
                }

                function apply(root, enabled) {
                    if (!enabled) {
                        restoreAll();
                        return;
                    }
                    if (!root || !root.querySelectorAll) return;
                    var list = Array.prototype.slice.call(root.querySelectorAll(SAFE_CHROME_SEL));
                    if (root.matches && root.matches(SAFE_CHROME_SEL)) list.unshift(root);
                    for (var i = 0; i < list.length; i++) {
                        applyToElement(list[i]);
                    }
                }

                function count() {
                    var c = 0;
                    trackedNodes.forEach(function (n) { if (n.isConnected !== false) c++; });
                    trackedPlaceholders.forEach(function (el) { if (el.isConnected !== false) c++; });
                    return c;
                }

                return {
                    apply: apply,
                    restoreAll: restoreAll,
                    count: count
                };
            }

            module.exports = {
                DICT: DICT,
                translateString: translateString,
                createLocalizer: createLocalizer
            };
        },
        "./dom": function (module, exports, require) {
            var bidi = require('./bidi');
            var styles = require('./styles');

            var BLOCKS = 'p,li,h1,h2,h3,h4,h5,h6,blockquote,td,th,dt,dd,summary,figcaption,caption';
            var UI_LEAVES = 'div,span,a,button,label';
            var ROWS = 'a,button,li,[role="button"],[role="link"],[role="menuitem"],[role="option"],[role="treeitem"],[role="listitem"]';
            var SKIP = styles.EDITOR + ',pre,code,svg,[data-cds="Icon"],[data-crtl]';
            var NATIVE_DIR = '[dir]:not([data-fa-dir])';
            var INLINE_CHILD = /^(SPAN|A|B|I|STRONG|EM|SMALL|MARK|BDI|BR|SUB|SUP)$/;

            var uiCache = new WeakMap();

            function setDir(el, d) {
                if (el.getAttribute('dir') === d) return;
                el.setAttribute('dir', d);
                el.setAttribute('data-fa-dir', '1');
            }

            function clearDir(el) {
                if (!el.hasAttribute('data-fa-dir')) return;
                el.removeAttribute('dir');
                el.removeAttribute('data-fa-dir');
            }

            function applyDir(el, d) {
                if (d) setDir(el, d);
                else clearDir(el);
            }

            function qsa(root, sel) {
                var out = Array.prototype.slice.call(root.querySelectorAll(sel));
                if (root.matches && root.matches(sel)) out.unshift(root);
                return out;
            }

            function nativeDirNear(el) {
                var a = el.closest(NATIVE_DIR);
                if (a && a !== document.documentElement && a !== document.body) return true;
                return !!el.querySelector(NATIVE_DIR);
            }

            function isTextLeaf(el) {
                for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
                    if (c.firstElementChild || !INLINE_CHILD.test(c.tagName)) return false;
                }
                return true;
            }

            function fixBlocks(root) {
                qsa(root, BLOCKS).forEach(function (el) {
                    if (el.closest(SKIP)) return;
                    var text = bidi.proseText(el);
                    applyDir(el, bidi.hasRtl(text) ? bidi.smartDir(text) : null);
                });
            }

            function fixLists(root, S) {
                if (S.lists) {
                    qsa(root, 'ul,ol').forEach(function (list) {
                        if (list.closest(SKIP)) return;
                        var r = 0, l = 0;
                        for (var i = 0; i < list.children.length && i < 20; i++) {
                            var d = bidi.smartDir(bidi.proseText(list.children[i]));
                            if (d === 'rtl') r++;
                            else if (d === 'ltr') l++;
                        }
                        applyDir(list, r > l ? 'rtl' : (l > r && list.hasAttribute('data-fa-dir') ? 'ltr' : null));
                    });
                } else {
                    qsa(root, 'ul[data-fa-dir],ol[data-fa-dir]').forEach(clearDir);
                }

                if (S.tables) {
                    qsa(root, 'table').forEach(function (t) {
                        if (t.closest(SKIP)) return;
                        var d = bidi.tableDir(t);
                        applyDir(t, d === 'rtl' ? 'rtl' : (d === 'ltr' && t.hasAttribute('data-fa-dir') ? 'ltr' : null));
                    });
                } else {
                    qsa(root, 'table[data-fa-dir]').forEach(clearDir);
                }
            }

            // Batched read-then-write to avoid layout thrashing during streaming responses.
            function fixUi(root) {
                var writes = [];
                qsa(root, UI_LEAVES).forEach(function (el) {
                    if (el.closest(SKIP) || el.closest(BLOCKS)) return;
                    var text = (el.textContent || '').trim();
                    var cached = uiCache.get(el);
                    if (cached === text) return;

                    if (text.length < 2 || !bidi.hasRtl(text) || !isTextLeaf(el) || nativeDirNear(el)) {
                        writes.push({ el: el, dir: null, text: text });
                        return;
                    }
                    var disp = getComputedStyle(el).display;
                    if (/flex|grid/.test(disp)) {
                        writes.push({ el: el, dir: null, text: text });
                        return;
                    }
                    writes.push({ el: el, dir: bidi.smartDir(text), text: text });
                });

                for (var i = 0; i < writes.length; i++) {
                    var w = writes[i];
                    applyDir(w.el, w.dir);
                    uiCache.set(w.el, w.text);
                }
            }

            function fix(root, S) {
                if (!S.rtl || !root || !root.querySelectorAll) return;
                fixBlocks(root);
                fixLists(root, S);
                fixUi(root);
            }

            function clearAll(root) {
                if (!root || !root.querySelectorAll) return;
                qsa(root, '[data-fa-dir]').forEach(clearDir);
                uiCache = new WeakMap();
            }

            function observe(rootNode, onBatch, onMenuCheck) {
                var roots = new Set();
                var timer = null;
                var rafId = null;

                function flush() {
                    timer = null;
                    rafId = null;
                    var snapshot = Array.prototype.slice.call(roots);
                    roots.clear();
                    onBatch(snapshot);
                }

                function schedule() {
                    if (timer) return;
                    timer = setTimeout(function () {
                        if (typeof requestAnimationFrame === 'function') {
                            rafId = requestAnimationFrame(flush);
                        } else {
                            flush();
                        }
                    }, 80);
                }

                function add(el) {
                    if (!el || el.nodeType !== 1 || (el.closest && el.closest(styles.EDITOR + ',[data-crtl]'))) return;
                    roots.add(el);
                    if (el.closest) {
                        var c = el.closest(BLOCKS + ',ul,ol,table,' + ROWS);
                        if (c) roots.add(c);
                        var list = el.closest('ul,ol');
                        if (list) roots.add(list);
                    }
                }

                var obs = new MutationObserver(function (muts) {
                    if (onMenuCheck) onMenuCheck();
                    for (var i = 0; i < muts.length; i++) {
                        var m = muts[i];
                        if (m.type === 'characterData') {
                            add(m.target.parentElement);
                        } else {
                            var target = m.target;
                            var hasElementAdded = false;
                            for (var j = 0; j < m.addedNodes.length; j++) {
                                var node = m.addedNodes[j];
                                if (node.nodeType === 1) {
                                    add(node);
                                    hasElementAdded = true;
                                } else if (node.nodeType === 3) {
                                    add(target);
                                }
                            }
                            if (!hasElementAdded && target && target.closest && target.closest(BLOCKS + ',' + ROWS)) {
                                add(target);
                            }
                        }
                    }
                    if (roots.size) schedule();
                });

                obs.observe(rootNode, { childList: true, subtree: true, characterData: true });
                return obs;
            }

            module.exports = {
                BLOCKS: BLOCKS,
                UI_LEAVES: UI_LEAVES,
                ROWS: ROWS,
                SKIP: SKIP,
                setDir: setDir,
                clearDir: clearDir,
                applyDir: applyDir,
                qsa: qsa,
                fixBlocks: fixBlocks,
                fixLists: fixLists,
                fixUi: fixUi,
                fix: fix,
                clearAll: clearAll,
                observe: observe
            };
        },
        "./diagnostics": function (module, exports, require) {
            var dom = require('./dom');

            function sig(el) {
                return el ? el.tagName + '.' + (typeof el.className === 'string' ? el.className : '') : '';
            }

            function toast(msg) {
                if (!document.body) return;
                var existing = document.getElementById('claude-rtl-toast');
                if (existing) existing.remove();

                var t = document.createElement('div');
                t.id = 'claude-rtl-toast';
                t.setAttribute('role', 'status');
                t.setAttribute('aria-live', 'polite');
                t.textContent = msg;
                t.style.cssText = 'position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:2147483647;' +
                    'background:#1f1f1d;color:#f5f5f5;border:1px solid rgba(255,255,255,.16);padding:8px 14px;' +
                    'border-radius:8px;font:13px/1.4 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);direction:auto';
                document.body.appendChild(t);
                setTimeout(function () { if (t.isConnected) t.remove(); }, 2600);
            }

            function describe(el) {
                var cs = getComputedStyle(el), r = el.getBoundingClientRect();
                return {
                    sig: sig(el),
                    parent: sig(el.parentElement),
                    grand: sig(el.parentElement && el.parentElement.parentElement),
                    text: (el.textContent || '').trim().slice(0, 60),
                    rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
                    css: [
                        cs.display, cs.position, cs.overflow, cs.whiteSpace, cs.direction, cs.textAlign,
                        'pad ' + cs.paddingLeft + '/' + cs.paddingRight,
                        'flex ' + cs.flex,
                        'mask ' + (cs.webkitMaskImage || cs.maskImage || '').slice(0, 80)
                    ].join(' | '),
                    ours: (el.hasAttribute('dir') ? 'dir=' + el.getAttribute('dir') +
                        (el.hasAttribute('data-fa-dir') ? ' (ours)' : ' (native)') : 'no dir') +
                        ' ' + (el.style.cssText || ''),
                    row: (function () {
                        var row = el.closest(dom.ROWS) || (el.parentElement && el.parentElement.parentElement) || el;
                        return row.outerHTML.replace(/\s+/g, ' ').slice(0, 1500);
                    })()
                };
            }

            function railReport(railPanel, settings) {
                return {
                    mounted: !!(railPanel && railPanel.isConnected),
                    hidden: settings.railHidden,
                    cards: Array.prototype.map.call(document.querySelectorAll('[data-rail-card]'), function (c) {
                        return c.getAttribute('data-rail-card') + (c.querySelector('[data-rail-section]') ? '' : ' (empty)');
                    })
                };
            }

            function fallbackCopy(text) {
                var ta = document.createElement('textarea');
                ta.value = text;
                ta.style.cssText = 'position:fixed;opacity:0';
                document.body.appendChild(ta);
                ta.select();
                try { document.execCommand('copy'); } catch (e) {}
                ta.remove();
            }

            function dump(ctx) {
                var els = Array.prototype.slice.call(document.querySelectorAll('[data-fa-dir], [dir="rtl"]'))
                    .filter(function (e) { return !e.closest(dom.BLOCKS) && e.matches(dom.UI_LEAVES); }).slice(0, 12);
                var S = ctx.store.get();
                var rail = railReport(ctx.getRailPanel(), S);
                var report = JSON.stringify({
                    version: ctx.store.version,
                    ua: navigator.userAgent,
                    url: location.href,
                    settings: S,
                    i18nCount: ctx.localizer ? ctx.localizer.count() : 0,
                    rail: rail,
                    items: els.map(describe)
                }, null, 1);

                function done() {
                    toast('claude-rtl v' + ctx.store.version + ': report copied (' + els.length + ' items, i18n ' +
                        (ctx.localizer ? ctx.localizer.count() : 0) + ', rail ' +
                        (rail.mounted ? 'card shown' : rail.hidden ? 'card hidden' : rail.cards.length ? 'found' : 'not found') + ')');
                }

                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(report).then(done, function () { fallbackCopy(report); done(); });
                } else {
                    fallbackCopy(report);
                    done();
                }
            }

            module.exports = {
                toast: toast,
                dump: dump
            };
        },
        "./panel": function (module, exports, require) {
            var config = require('./config');

            var STRINGS = {
                fa: {
                    title: '\u0631\u0627\u0633\u062a\u200c\u0686\u06cc\u0646 \u0648 \u0641\u0648\u0646\u062a',
                    secTypography: '\u062a\u0627\u06cc\u067e\u0648\u06af\u0631\u0627\u0641\u06cc \u0648 \u0641\u0648\u0646\u062a',
                    secLayout: '\u062c\u0647\u062a\u060c \u0686\u06cc\u062f\u0645\u0627\u0646 \u0648 \u067e\u0646\u0644',
                    presetStandard: '\u0627\u0633\u062a\u0627\u0646\u062f\u0627\u0631\u062f',
                    presetFullFa: '\u0641\u0627\u0631\u0633\u06cc \u06a9\u0627\u0645\u0644',
                    presetReading: '\u0645\u0637\u0627\u0644\u0639\u0647',
                    presetDev: '\u06a9\u062f\u0646\u0648\u06cc\u0633\u06cc',
                    rtl: '\u0631\u0627\u0633\u062a\u200c\u0686\u06cc\u0646 (RTL)',
                    font: '\u0641\u0648\u0646\u062a \u0633\u0641\u0627\u0631\u0634\u06cc',
                    localizeUi: '\u0641\u0627\u0631\u0633\u06cc\u200c\u0633\u0627\u0632\u06cc \u0631\u0627\u0628\u0637 Claude',
                    fontName: '\u0646\u0627\u0645 \u0641\u0648\u0646\u062a',
                    monoFont: '\u0641\u0648\u0646\u062a \u06a9\u062f (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)',
                    fontVariable: '\u0646\u0648\u0639 \u0641\u0648\u0646\u062a',
                    lineHeight: '\u0641\u0627\u0635\u0644\u0647\u200c\u06cc \u062e\u0637\u0648\u0637',
                    textScale: '\u0627\u0646\u062f\u0627\u0632\u0647\u200c\u06cc \u0645\u062a\u0646 \u0641\u0627\u0631\u0633\u06cc',
                    codeFont: '\u0641\u0627\u0631\u0633\u06cc \u062f\u0627\u062e\u0644 \u06a9\u062f \u0628\u0627 \u0627\u06cc\u0646 \u0641\u0648\u0646\u062a',
                    persianDigits: '\u0627\u0639\u062f\u0627\u062f \u0641\u0627\u0631\u0633\u06cc (OpenType)',
                    fixLetterSpacing: '\u0627\u0635\u0644\u0627\u062d \u0627\u062a\u0635\u0627\u0644 \u062d\u0631\u0648\u0641 \u062a\u06cc\u062a\u0631\u0647\u0627',
                    lists: '\u0641\u0647\u0631\u0633\u062a \u0631\u0627\u0633\u062a\u200c\u0628\u0647\u200c\u0686\u067e',
                    tables: '\u062c\u062f\u0648\u0644 \u0631\u0627\u0633\u062a\u200c\u0628\u0647\u200c\u0686\u067e',
                    inputDir: '\u062c\u0647\u062a \u06a9\u0627\u062f\u0631 \u062a\u0627\u06cc\u067e',
                    mirror: '\u0622\u06cc\u0646\u0647\u200c\u06cc \u06a9\u0644 \u0635\u0641\u062d\u0647 (\u0622\u0632\u0645\u0627\u06cc\u0634\u06cc)',
                    accentMode: '\u0631\u0646\u06af \u062a\u0627\u06a9\u06cc\u062f\u06cc \u067e\u0646\u0644',
                    panelLang: '\u0632\u0628\u0627\u0646 \u067e\u0646\u0644',
                    reset: '\u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06cc',
                    close: '\u0628\u0633\u062a\u0646',
                    move: '\u062c\u0627\u0628\u0647\u200c\u062c\u0627\u06cc\u06cc',
                    fontErr: '\u0641\u0642\u0637 \u062d\u0631\u0648\u0641 \u0627\u0646\u06af\u0644\u06cc\u0633\u06cc\u060c \u0639\u062f\u062f\u060c \u0641\u0627\u0635\u0644\u0647 \u0648 - \u0645\u062c\u0627\u0632 \u0627\u0633\u062a.',
                    resetToast: '\u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u0628\u0647 \u067e\u06cc\u0634\u200c\u0641\u0631\u0636 \u0628\u0631\u06af\u0634\u062a.',
                    optAuto: '\u062e\u0648\u062f\u06a9\u0627\u0631',
                    optRtl: '\u0631\u0627\u0633\u062a\u200c\u0628\u0647\u200c\u0686\u067e',
                    optLtr: '\u0686\u067e\u200c\u0628\u0647\u200c\u0631\u0627\u0633\u062a',
                    optVar: '\u0645\u062a\u063a\u06cc\u0631',
                    optStatic: '\u0627\u0633\u062a\u0627\u062a\u06cc\u06a9',
                    optClaude: 'Claude',
                    optBlue: '\u0622\u0628\u06cc',
                    optNeutral: '\u062e\u0646\u062b\u06cc',
                    optFa: '\u0641\u0627\u0631\u0633\u06cc',
                    optEn: 'English'
                },
                en: {
                    title: 'RTL & Font',
                    secTypography: 'Typography & Font',
                    secLayout: 'Direction, Layout & Panel',
                    presetStandard: 'Standard',
                    presetFullFa: 'Full Persian',
                    presetReading: 'Reading',
                    presetDev: 'Compact Dev',
                    rtl: 'Right-to-Left (RTL)',
                    font: 'Custom Font',
                    localizeUi: 'Persian Claude UI',
                    fontName: 'Font Family',
                    monoFont: 'Code Font (optional)',
                    fontVariable: 'Font Type',
                    lineHeight: 'Line Height',
                    textScale: 'Persian Scale',
                    codeFont: 'Persian in Code Blocks',
                    persianDigits: 'Persian Digits (OpenType)',
                    fixLetterSpacing: 'Fix Heading Letter-Spacing',
                    lists: 'RTL Lists',
                    tables: 'RTL Tables',
                    inputDir: 'Composer Direction',
                    mirror: 'Mirror Whole App (Exp.)',
                    accentMode: 'Panel Accent',
                    panelLang: 'Panel Language',
                    reset: 'Reset',
                    close: 'Close',
                    move: 'Move',
                    fontErr: 'Use A-Z, 0-9, spaces and hyphens only (1-64 chars).',
                    resetToast: 'Settings restored to install defaults.',
                    optAuto: 'Auto',
                    optRtl: 'RTL',
                    optLtr: 'LTR',
                    optVar: 'Variable',
                    optStatic: 'Static',
                    optClaude: 'Claude',
                    optBlue: 'Blue',
                    optNeutral: 'Neutral',
                    optFa: 'Persian',
                    optEn: 'English'
                }
            };

            function t(S, key) {
                var dict = STRINGS[S.panelLang] || STRINGS.fa;
                return dict[key] || STRINGS.fa[key] || key;
            }

            function node(tag, cls, text) {
                var e = document.createElement(tag);
                if (cls) e.className = cls;
                if (text) e.textContent = text;
                return e;
            }

            function svgIcon(pathD, size) {
                var s = size || 14;
                var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                svg.setAttribute('width', String(s));
                svg.setAttribute('height', String(s));
                svg.setAttribute('viewBox', '0 0 16 16');
                svg.setAttribute('fill', 'none');
                svg.setAttribute('stroke', 'currentColor');
                svg.setAttribute('stroke-width', '1.6');
                svg.setAttribute('stroke-linecap', 'round');
                svg.setAttribute('stroke-linejoin', 'round');
                svg.setAttribute('aria-hidden', 'true');
                var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                p.setAttribute('d', pathD);
                svg.appendChild(p);
                return svg;
            }

            function resolveSurfaceColors() {
                var bg = '';
                var color = '';
                if (document.body) {
                    var bcs = getComputedStyle(document.body);
                    bg = bcs.backgroundColor;
                    color = bcs.color;
                }
                if (!bg || /^(transparent|rgba\(0,\s*0,\s*0,\s*0\))$/.test(bg)) {
                    var rcs = getComputedStyle(document.documentElement);
                    bg = rcs.backgroundColor;
                    if (!color) color = rcs.color;
                }
                var isLight = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: light)').matches;
                if (!bg || /^(transparent|rgba\(0,\s*0,\s*0,\s*0\))$/.test(bg)) {
                    bg = isLight ? '#ffffff' : '#262624';
                    color = isLight ? '#1a1a18' : '#ececec';
                }
                return { bg: bg, color: color || (isLight ? '#1a1a18' : '#ececec') };
            }

            function presetMatches(S, name) {
                var p = config.PRESETS[name];
                if (!p) return false;
                return Object.keys(p).every(function (k) { return S[k] === p[k]; });
            }

            function buildBody(name, ctx) {
                var body = node('div', 'crtl-body');
                var syncers = [];
                var sectionState = { typo: true, layout: false };

                function S() { return ctx.store.get(); }

                function row(parent, labelKey, control, dep) {
                    var r = node('label', 'crtl-row');
                    var lbl = node('span', '');
                    r.appendChild(lbl);
                    r.appendChild(control);
                    parent.appendChild(r);
                    syncers.push(function () {
                        lbl.textContent = t(S(), labelKey);
                        if (dep) r.toggleAttribute('data-off', !S()[dep]);
                    });
                    return r;
                }

                function toggle(parent, key, dep) {
                    var cb = node('input', 'crtl-sw');
                    cb.type = 'checkbox';
                    cb.addEventListener('change', function () { ctx.setSetting(key, cb.checked); });
                    syncers.push(function () { cb.checked = !!S()[key]; });
                    row(parent, key, cb, dep);
                }

                function slider(parent, key, step, format, dep) {
                    var wrap = node('span', 'crtl-ctl');
                    var r = node('input', 'crtl-range');
                    var v = node('span', 'crtl-val');
                    r.type = 'range';
                    r.min = config.LIMITS[key][0];
                    r.max = config.LIMITS[key][1];
                    r.step = step;
                    r.addEventListener('input', function () { ctx.setSetting(key, Number(r.value)); });
                    syncers.push(function () { r.value = S()[key]; v.textContent = format(S()[key]); });
                    wrap.appendChild(r);
                    wrap.appendChild(v);
                    row(parent, key, wrap, dep);
                }

                function selectControl(parent, key, options, dep) {
                    var sel = node('select', 'crtl-select');
                    var optEls = options.map(function (o) {
                        var opt = node('option');
                        opt.value = o.value;
                        sel.appendChild(opt);
                        return { el: opt, labelKey: o.labelKey };
                    });
                    sel.addEventListener('change', function () { ctx.setSetting(key, sel.value); });
                    syncers.push(function () {
                        var cur = S();
                        optEls.forEach(function (o) { o.el.textContent = t(cur, o.labelKey); });
                        sel.value = cur[key];
                    });
                    row(parent, key, sel, dep);
                }

                function fontTextInput(parent, key, allowEmpty, listId, dep) {
                    var input = node('input', 'crtl-text');
                    var err = node('div', 'crtl-err');
                    var errIcon = svgIcon('M8 3.5v5M8 11.5h.01', 12);
                    var errText = node('span', '');
                    var timer = null;
                    err.setAttribute('role', 'alert');
                    err.hidden = true;
                    err.appendChild(errIcon);
                    err.appendChild(errText);

                    input.type = 'text';
                    input.spellcheck = false;
                    if (listId) input.setAttribute('list', listId);
                    if (allowEmpty) input.placeholder = 'Cascadia Code';

                    input.addEventListener('input', function () {
                        var v = input.value.trim();
                        var ok = (allowEmpty && v === '') || config.FONT_NAME.test(v);
                        input.setAttribute('aria-invalid', String(!ok));
                        err.hidden = ok;
                        clearTimeout(timer);
                        if (ok) timer = setTimeout(function () { ctx.setSetting(key, v); }, 400);
                    });
                    input.addEventListener('blur', function () {
                        input.setAttribute('aria-invalid', 'false');
                        err.hidden = true;
                        input.value = S()[key] || '';
                    });

                    syncers.push(function () {
                        errText.textContent = t(S(), 'fontErr');
                        if (document.activeElement !== input) input.value = S()[key] || '';
                    });

                    row(parent, key, input, dep);
                    parent.appendChild(err);
                }

                function makeSection(secKey, titleKey) {
                    var sec = node('div', 'crtl-sec');
                    var btn = node('button', 'crtl-sec-btn');
                    btn.type = 'button';
                    var label = node('span', '');
                    var chev = svgIcon('M4 6l4 4 4-4', 14);
                    chev.setAttribute('class', 'crtl-chev');
                    btn.appendChild(label);
                    btn.appendChild(chev);

                    var secBody = node('div', 'crtl-sec-body');
                    btn.addEventListener('click', function () {
                        sectionState[secKey] = !sectionState[secKey];
                        btn.setAttribute('aria-expanded', String(sectionState[secKey]));
                        secBody.hidden = !sectionState[secKey];
                    });
                    syncers.push(function () {
                        label.textContent = t(S(), titleKey);
                        btn.setAttribute('aria-expanded', String(sectionState[secKey]));
                        secBody.hidden = !sectionState[secKey];
                    });
                    sec.appendChild(btn);
                    sec.appendChild(secBody);
                    body.appendChild(sec);
                    return secBody;
                }

                // Datalist populated from installer-detected installed Persian fonts + defaults.
                var datalist = node('datalist');
                datalist.id = 'crtl-fonts-' + name;
                ctx.store.fontChoices.forEach(function (f) {
                    var o = node('option');
                    o.value = f;
                    datalist.appendChild(o);
                });
                body.appendChild(datalist);

                // Quick preset chips.
                var presetRow = node('div', 'crtl-presets');
                var presetDefs = [
                    ['standard', 'presetStandard'],
                    ['full-fa', 'presetFullFa'],
                    ['reading', 'presetReading'],
                    ['dev', 'presetDev']
                ];
                presetDefs.forEach(function (pd) {
                    var chip = node('button', 'crtl-chip');
                    chip.type = 'button';
                    chip.addEventListener('click', function () { ctx.applyPreset(pd[0]); });
                    syncers.push(function () {
                        var cur = S();
                        chip.textContent = t(cur, pd[1]);
                        chip.setAttribute('aria-pressed', String(presetMatches(cur, pd[0])));
                    });
                    presetRow.appendChild(chip);
                });
                body.appendChild(presetRow);

                // Quick primary toggles.
                toggle(body, 'rtl');
                toggle(body, 'font');
                toggle(body, 'localizeUi');

                // Section 1: Typography & Font.
                var secTypo = makeSection('typo', 'secTypography');
                fontTextInput(secTypo, 'fontName', false, datalist.id, 'font');
                selectControl(secTypo, 'fontVariable', [
                    { value: 'auto', labelKey: 'optAuto' },
                    { value: 'variable', labelKey: 'optVar' },
                    { value: 'static', labelKey: 'optStatic' }
                ], 'font');
                fontTextInput(secTypo, 'monoFont', true, null, 'font');
                slider(secTypo, 'lineHeight', 0.1, function (v) { return v.toFixed(1); }, 'rtl');
                slider(secTypo, 'textScale', 5, function (v) { return v + '%'; }, 'rtl');
                toggle(secTypo, 'codeFont', 'font');
                toggle(secTypo, 'persianDigits', 'rtl');
                toggle(secTypo, 'fixLetterSpacing', 'rtl');

                // Section 2: Direction, Layout & Panel.
                var secLayout = makeSection('layout', 'secLayout');
                toggle(secLayout, 'lists', 'rtl');
                toggle(secLayout, 'tables', 'rtl');
                selectControl(secLayout, 'inputDir', [
                    { value: 'auto', labelKey: 'optAuto' },
                    { value: 'rtl', labelKey: 'optRtl' },
                    { value: 'ltr', labelKey: 'optLtr' }
                ], 'rtl');
                toggle(secLayout, 'mirror', 'rtl');
                selectControl(secLayout, 'accentMode', [
                    { value: 'claude', labelKey: 'optClaude' },
                    { value: 'blue', labelKey: 'optBlue' },
                    { value: 'neutral', labelKey: 'optNeutral' }
                ]);
                selectControl(secLayout, 'panelLang', [
                    { value: 'fa', labelKey: 'optFa' },
                    { value: 'en', labelKey: 'optEn' }
                ]);

                // Footer.
                var foot = node('div', 'crtl-foot');
                var hint = node('span', 'crtl-hint', 'Ctrl+Alt+Shift+S / R');
                var resetBtn = node('button', 'crtl-btn');
                resetBtn.type = 'button';
                resetBtn.addEventListener('click', function () {
                    ctx.resetSettings();
                    if (ctx.toast) ctx.toast(t(S(), 'resetToast'));
                });
                syncers.push(function () { resetBtn.textContent = t(S(), 'reset'); });
                foot.appendChild(hint);
                foot.appendChild(resetBtn);
                body.appendChild(foot);

                body.crtlSync = function () {
                    body.setAttribute('dir', S().panelLang === 'en' ? 'ltr' : 'rtl');
                    syncers.forEach(function (f) { f(); });
                };
                body.crtlSync();
                return body;
            }

            function buildFloat(ctx) {
                var root = node('div');
                var head = node('div', 'crtl-head');
                var titleWrap = node('span', 'crtl-title-wrap');
                var titleText = node('span', '');
                var x = node('button', 'crtl-x');
                var body = buildBody('float', ctx);

                root.setAttribute('data-crtl', 'float');
                x.type = 'button';
                x.appendChild(svgIcon('M4 4l8 8M12 4l-8 8', 14));
                x.addEventListener('click', function () { root.remove(); });

                titleWrap.appendChild(svgIcon('M2 4h12M2 8h12M2 12h8', 14));
                titleWrap.appendChild(titleText);
                head.appendChild(titleWrap);
                head.appendChild(x);
                root.appendChild(head);
                root.appendChild(body);

                // Drag floating panel by header.
                head.addEventListener('pointerdown', function (e) {
                    if (e.button !== 0 || x.contains(e.target)) return;
                    e.preventDefault();
                    var r = root.getBoundingClientRect();
                    var sx = e.clientX, sy = e.clientY, ox = r.left, oy = r.top;
                    head.setAttribute('data-dragging', '1');
                    root.style.right = 'auto';
                    root.style.left = ox + 'px';
                    root.style.top = oy + 'px';

                    function move(ev) {
                        var nx = Math.max(8, Math.min(window.innerWidth - r.width - 8, ox + (ev.clientX - sx)));
                        var ny = Math.max(8, Math.min(window.innerHeight - 60, oy + (ev.clientY - sy)));
                        root.style.left = nx + 'px';
                        root.style.top = ny + 'px';
                    }
                    function stop() {
                        head.removeAttribute('data-dragging');
                        document.removeEventListener('pointermove', move);
                        document.removeEventListener('pointerup', stop);
                        document.removeEventListener('pointercancel', stop);
                    }
                    document.addEventListener('pointermove', move);
                    document.addEventListener('pointerup', stop);
                    document.addEventListener('pointercancel', stop);
                });

                root.addEventListener('keydown', function (e) {
                    if (e.key === 'Escape') root.remove();
                    e.stopPropagation();
                });

                root.crtlSync = function () {
                    var S = ctx.store.get();
                    var isEn = S.panelLang === 'en';
                    root.setAttribute('dir', isEn ? 'ltr' : 'rtl');
                    titleText.textContent = t(S, 'title');
                    x.title = t(S, 'close');
                    x.setAttribute('aria-label', t(S, 'close'));
                    var colors = resolveSurfaceColors();
                    root.style.background = colors.bg;
                    root.style.color = colors.color;
                    body.crtlSync();
                };
                root.crtlSync();
                return root;
            }

            module.exports = {
                STRINGS: STRINGS,
                t: t,
                buildBody: buildBody,
                buildFloat: buildFloat
            };
        },
        "./rail": function (module, exports, require) {
            var panel = require('./panel');

            var STATE_ATTR = /^(id|aria-(controls|labelledby|describedby|expanded|pressed|busy)|data-(rail-card|rail-menu-open|rail-slot-off|panel-open|popup-open|open|closed|highlighted|starting-style|ending-style))$/;

            function copyEl(el, deep) {
                var c = el.cloneNode(deep);
                [c].concat(Array.prototype.slice.call(c.querySelectorAll('*'))).forEach(function (e) {
                    Array.prototype.slice.call(e.attributes).forEach(function (a) {
                        if (STATE_ATTR.test(a.name)) e.removeAttribute(a.name);
                    });
                });
                return c;
            }

            function reducedMotion() {
                return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            }

            function createRailManager(ctx) {
                var railPanel = null;
                var dragging = false;
                var nativeGrab = '';
                var menuWanted = 0;

                function S() { return ctx.store.get(); }

                function neighbor(card, up) {
                    for (var c = card; (c = up ? c.previousElementSibling : c.nextElementSibling);) {
                        if (c.hasAttribute('data-rail-card') && c.offsetHeight) return c;
                    }
                    return null;
                }

                function hop(card, nb, up) {
                    var top = card.offsetTop, nbTop = nb.offsetTop;
                    if (up) nb.before(card);
                    else nb.after(card);
                    if (nb.animate && !reducedMotion()) {
                        nb.animate([{ transform: 'translateY(' + (nbTop - nb.offsetTop) + 'px)' }, { transform: 'none' }],
                            { duration: 200, easing: 'ease' });
                    }
                    return card.offsetTop - top;
                }

                function saveRailAt() {
                    if (!railPanel || !railPanel.parentElement) return;
                    var cur = S();
                    var after = cur.railAt ? cur.railAt.split(',') : [];
                    Array.prototype.forEach.call(railPanel.parentElement.querySelectorAll(':scope > [data-rail-card]'), function (c) {
                        var id = c.getAttribute('data-rail-card'), i = after.indexOf(id);
                        var follows = !!(railPanel.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING);
                        if (follows && i < 0) after.push(id);
                        else if (!follows && i >= 0) after.splice(i, 1);
                    });
                    if (after.join(',') !== cur.railAt) ctx.setSetting('railAt', after.join(','));
                }

                function swallow(e) {
                    e.preventDefault();
                    e.stopPropagation();
                }

                function drag(e) {
                    if (e.button !== 0) return;
                    e.preventDefault();
                    var card = railPanel, y0 = e.clientY, dy = 0;
                    function move(ev) {
                        dy = ev.clientY - y0;
                        if (!dragging) {
                            if (Math.abs(dy) < 6) return;
                            dragging = true;
                            card.classList.add('bg-page');
                            card.style.zIndex = '1';
                        }
                        for (var up = dy < 0, nb; (nb = neighbor(card, up));) {
                            var mid = nb.offsetTop + nb.offsetHeight / 2;
                            if (up ? card.offsetTop + dy > mid : card.offsetTop + card.offsetHeight + dy < mid) break;
                            var d = hop(card, nb, up);
                            y0 += d;
                            dy -= d;
                        }
                        card.style.transform = 'translateY(' + dy + 'px)';
                    }
                    function end() {
                        document.removeEventListener('pointermove', move);
                        document.removeEventListener('pointerup', end);
                        document.removeEventListener('pointercancel', end);
                        if (!dragging) return;
                        dragging = false;
                        card.classList.remove('bg-page');
                        card.style.zIndex = card.style.transform = '';
                        if (card.animate && !reducedMotion()) {
                            card.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }],
                                { duration: 200, easing: 'ease' });
                        }
                        saveRailAt();
                        window.addEventListener('click', swallow, true);
                        setTimeout(function () { window.removeEventListener('click', swallow, true); }, 0);
                    }
                    document.addEventListener('pointermove', move);
                    document.addEventListener('pointerup', end);
                    document.addEventListener('pointercancel', end);
                }

                function buildRailCard(src) {
                    var srcSection = src.querySelector('[data-rail-section]');
                    var card = copyEl(src, false), section = copyEl(srcSection, false), head = copyEl(srcSection.firstElementChild, true);
                    var trigger = head.querySelector('button'), caret = trigger.children[1];
                    var grab = head.querySelector('[data-rail-grab]'), grip = head.querySelector('[data-rail-grip]');
                    var body = panel.buildBody('rail', ctx);

                    Array.prototype.slice.call(trigger.children).forEach(function (c, i) { if (i > 1 && c !== grab) c.remove(); });
                    Array.prototype.slice.call(head.children).forEach(function (c) { if (!c.contains(trigger) && c !== grip) c.remove(); });

                    card.className = card.className.split(/\s+/).filter(function (c) {
                        return c && !/^(hidden|contents|bg-page|has-\[.*\]:flex)$/.test(c);
                    }).concat('flex').join(' ');
                    card.style.cssText = '';
                    card.setAttribute('data-crtl', 'rail');
                    body.style.paddingInline = getComputedStyle(srcSection.querySelector('button')).paddingInlineStart;
                    section.appendChild(head);
                    section.appendChild(body);
                    card.appendChild(section);

                    trigger.addEventListener('click', function () { ctx.setSetting('collapsed', !S().collapsed); });
                    if (grab) grab.addEventListener('pointerdown', drag);
                    if (grip) {
                        grip.addEventListener('keydown', function (e) {
                            var up = e.key === 'ArrowUp', nb = (up || e.key === 'ArrowDown') && neighbor(card, up);
                            if (!nb) return;
                            e.preventDefault();
                            hop(card, nb, up);
                            grip.focus();
                            saveRailAt();
                        });
                    }
                    card.addEventListener('keydown', function (e) { e.stopPropagation(); });

                    card.crtlSync = function () {
                        var cur = S();
                        var title = panel.t(cur, 'title');
                        card.setAttribute('dir', cur.panelLang === 'en' ? 'ltr' : 'rtl');
                        trigger.firstElementChild.textContent = title;
                        section.setAttribute('aria-label', title);
                        if (grip) grip.setAttribute('aria-label', panel.t(cur, 'move') + ' ' + title);
                        body.crtlSync();
                        body.hidden = cur.collapsed;
                        trigger.setAttribute('aria-expanded', String(!cur.collapsed));
                        if (caret) {
                            var closedRot = cur.panelLang === 'en' ? '0deg' : '180deg';
                            caret.style.rotate = cur.collapsed ? closedRot : '90deg';
                            caret.style.transform = 'none';
                        }
                    };
                    return card;
                }

                function placeRailCard(cards) {
                    var after = S().railAt ? S().railAt.split(',') : [], score = 0, scores;
                    function side(c) {
                        var id = c.getAttribute('data-rail-card');
                        return id === nativeGrab ? 0 : after.indexOf(id) >= 0 ? 1 : -1;
                    }
                    cards.forEach(function (c) { if (side(c) > 0) score++; });
                    scores = [score].concat(cards.map(function (c) { return score -= side(c); }));
                    var best = Math.max.apply(null, scores), at = scores.indexOf(best);
                    var cur = railPanel.parentElement === cards[0].parentElement ? cards.filter(function (c) {
                        return c.compareDocumentPosition(railPanel) & Node.DOCUMENT_POSITION_FOLLOWING;
                    }).length : -1;
                    if (scores[cur] === best) at = cur;
                    var next = cards[at], last = cards[cards.length - 1];
                    if (next) { if (railPanel.nextElementSibling !== next) next.before(railPanel); }
                    else if (last.nextElementSibling !== railPanel) last.after(railPanel);
                }

                function mount() {
                    if (dragging || !document.body) return;
                    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-rail-card]'));
                    if (!cards.length) {
                        if (railPanel) railPanel.remove();
                        return;
                    }
                    cards = cards.filter(function (c) { return c.parentElement === cards[0].parentElement; });
                    if (S().railHidden || !cards.length) {
                        if (railPanel) railPanel.remove();
                        return;
                    }
                    if (!railPanel) {
                        var src = cards.filter(function (c) { return c.querySelector('[data-rail-section] button'); }).pop();
                        if (!src) return;
                        railPanel = buildRailCard(src);
                    }
                    var fresh = !railPanel.isConnected;
                    placeRailCard(cards);
                    saveRailAt();
                    if (fresh) railPanel.crtlSync();
                }

                function buildMenuItem(menu, tpl) {
                    var item = copyEl(tpl, true), on = item.querySelector('[data-checked]'), off = on.cloneNode(false), last = tpl;
                    off.removeAttribute('data-checked');
                    off.setAttribute('data-unchecked', '');
                    off.classList.remove('bg-fill-accent', 'border-transparent');
                    off.classList.add('border-strong', 'bg-transparent');
                    var w = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
                    for (var txt = w.nextNode(); txt; txt = w.nextNode()) {
                        if (txt.nodeValue.trim() && !on.contains(txt)) { txt.nodeValue = panel.t(S(), 'title'); break; }
                    }
                    item.setAttribute('data-crtl', 'menu');

                    function sync() {
                        var shown = !S().railHidden;
                        item.setAttribute('aria-checked', String(shown));
                        item.toggleAttribute('data-checked', shown);
                        item.toggleAttribute('data-unchecked', !shown);
                        (shown ? off : on).replaceWith(shown ? on : off);
                    }
                    function toggleItem(e) {
                        e.preventDefault();
                        e.stopPropagation();
                        ctx.setSetting('railHidden', !S().railHidden);
                        sync();
                    }
                    item.addEventListener('click', toggleItem);
                    item.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') toggleItem(e); });
                    item.addEventListener('pointerenter', function () { item.focus(); });
                    item.addEventListener('focus', function () { item.setAttribute('data-highlighted', ''); });
                    item.addEventListener('blur', function () { item.removeAttribute('data-highlighted'); });

                    menu.addEventListener('keydown', function (e) {
                        var down = e.key === 'ArrowDown';
                        if (!down && e.key !== 'ArrowUp') return;
                        var list = Array.prototype.slice.call(menu.querySelectorAll('[role^="menuitem"]:not([aria-disabled="true"])'));
                        var i = list.indexOf(document.activeElement), to = list[i + (down ? 1 : -1)];
                        if (i < 0 || !to || (list[i] !== item && to !== item)) return;
                        e.preventDefault();
                        e.stopPropagation();
                        to.focus();
                    }, true);

                    var plain = menu.querySelectorAll('[role="menuitem"]'), reset = plain[plain.length - 1];
                    if (reset && tpl.compareDocumentPosition(reset) & Node.DOCUMENT_POSITION_FOLLOWING) {
                        reset.addEventListener('click', function () {
                            ctx.setSettings({ collapsed: false, railHidden: false, railAt: '' });
                        });
                    }
                    while (last.nextElementSibling && last.nextElementSibling.getAttribute('role') === 'menuitemcheckbox') last = last.nextElementSibling;
                    last.after(item);
                    sync();
                }

                function checkMenu() {
                    if (!menuWanted || Date.now() - menuWanted >= 1000) return;
                    var menus = document.querySelectorAll('[role="menu"]');
                    for (var i = 0; i < menus.length; i++) {
                        var tpl = menus[i].querySelector('[role="menuitemcheckbox"][aria-checked="true"]');
                        if (!tpl || menus[i].querySelector('[data-crtl]')) continue;
                        menuWanted = 0;
                        buildMenuItem(menus[i], tpl);
                        return;
                    }
                }

                function bindEvents() {
                    document.addEventListener('pointerdown', function (e) {
                        var c = e.target.closest && e.target.closest('[data-rail-grab]');
                        nativeGrab = c && c.closest('[data-rail-card]') ? c.closest('[data-rail-card]').getAttribute('data-rail-card') : '';
                    }, true);
                    document.addEventListener('contextmenu', function (e) {
                        if (e.target.closest && e.target.closest('[data-rail-card] [data-rail-section] > :first-child')) menuWanted = Date.now();
                    }, true);
                }

                return {
                    mount: mount,
                    checkMenu: checkMenu,
                    bindEvents: bindEvents,
                    getPanel: function () { return railPanel; }
                };
            }

            module.exports = {
                createRailManager: createRailManager
            };
        },
        "./main": function (module, exports, require) {
            var config = require('./config');
            var styles = require('./styles');
            var localize = require('./localize');
            var dom = require('./dom');
            var panel = require('./panel');
            var rail = require('./rail');
            var diagnostics = require('./diagnostics');

            function bootstrap(installCfg) {
                if (typeof document === 'undefined' || typeof window === 'undefined') return;
                if (window.__claudeFaRtl) return;
                window.__claudeFaRtl = true;

                var store = config.createStore(installCfg);
                var localizer = localize.createLocalizer();
                var cssText = null;
                var floatPanel = null;
                var railMgr = null;

                function syncStyle() {
                    if (cssText === null) cssText = styles.buildCss(store.get());
                    styles.injectStyle(document, cssText);
                }

                function applyState(prev) {
                    var S = store.get();
                    cssText = null;
                    syncStyle();
                    if (!document.body) return;

                    if (!prev || prev.rtl !== S.rtl || prev.lists !== S.lists || prev.tables !== S.tables) {
                        if (S.rtl) dom.fix(document.body, S);
                        else dom.clearAll(document.body);
                    }
                    if (S.rtl && S.mirror) dom.setDir(document.documentElement, 'rtl');
                    else dom.clearDir(document.documentElement);

                    if (!prev || prev.localizeUi !== S.localizeUi) {
                        localizer.apply(document.body, S.localizeUi);
                    }
                }

                function syncPanels() {
                    if (railMgr) railMgr.mount();
                    var rp = railMgr ? railMgr.getPanel() : null;
                    [rp, floatPanel].forEach(function (p) { if (p && p.isConnected) p.crtlSync(); });
                }

                function setSettings(patch) {
                    var res = store.update(patch);
                    applyState(res.prev);
                    syncPanels();
                }

                function setSetting(key, value) {
                    var patch = {};
                    patch[key] = value;
                    setSettings(patch);
                }

                function applyPreset(name) {
                    var res = store.applyPreset(name);
                    if (!res) return;
                    applyState(res.prev);
                    syncPanels();
                }

                function resetSettings() {
                    var res = store.reset();
                    applyState(res.prev);
                    syncPanels();
                }

                var ctx = {
                    store: store,
                    localizer: localizer,
                    setSettings: setSettings,
                    setSetting: setSetting,
                    applyPreset: applyPreset,
                    resetSettings: resetSettings,
                    toast: diagnostics.toast,
                    getRailPanel: function () { return railMgr ? railMgr.getPanel() : null; }
                };

                railMgr = rail.createRailManager(ctx);
                railMgr.bindEvents();

                function openPanel() {
                    var rp = railMgr.getPanel();
                    if (rp && rp.isConnected) {
                        if (store.get().collapsed) setSetting('collapsed', false);
                        rp.scrollIntoView({ block: 'nearest' });
                        return;
                    }
                    if (floatPanel && floatPanel.isConnected) {
                        floatPanel.remove();
                        return;
                    }
                    floatPanel = floatPanel || panel.buildFloat(ctx);
                    document.body.appendChild(floatPanel);
                    floatPanel.crtlSync();
                }

                function toggleRtlQuick() {
                    var next = !store.get().rtl;
                    setSetting('rtl', next);
                    var isEn = store.get().panelLang === 'en';
                    diagnostics.toast(isEn
                        ? ('Claude RTL: ' + (next ? 'ON' : 'OFF'))
                        : ('\u0631\u0627\u0633\u062a\u200c\u0686\u06cc\u0646: ' + (next ? '\u0631\u0648\u0634\u0646' : '\u062e\u0627\u0645\u0648\u0634')));
                }

                document.addEventListener('keydown', function (e) {
                    if (!(e.ctrlKey && e.altKey && e.shiftKey)) return;
                    if (e.code === 'KeyD') { e.preventDefault(); diagnostics.dump(ctx); }
                    else if (e.code === 'KeyS') { e.preventDefault(); openPanel(); }
                    else if (e.code === 'KeyR') { e.preventDefault(); toggleRtlQuick(); }
                }, true);

                window.addEventListener('storage', function (e) {
                    if (e.key !== store.KEY && e.key !== null) return;
                    var res = store.reload();
                    applyState(res.prev);
                    syncPanels();
                });

                function init() {
                    applyState(null);
                    railMgr.mount();

                    dom.observe(document.documentElement, function (roots) {
                        var S = store.get();
                        syncStyle();
                        if (roots.length > 60) {
                            dom.fix(document.body, S);
                            if (S.localizeUi) localizer.apply(document.body, true);
                        } else {
                            for (var i = 0; i < roots.length; i++) {
                                var r = roots[i];
                                if (!r.isConnected) continue;
                                dom.fix(r, S);
                                if (S.localizeUi) localizer.apply(r, true);
                            }
                        }
                        railMgr.mount();
                    }, railMgr.checkMenu);
                }

                if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
                else init();
            }

            module.exports = {
                bootstrap: bootstrap
            };
        }
    };
    var __cache = {};
    function __require(id) {
        var key = id.replace(/\.js$/, "");
        if (__cache[key]) return __cache[key].exports;
        var fn = __modules[key];
        if (!fn) throw new Error("Unknown payload module: " + id);
        var m = { exports: {} };
        __cache[key] = m;
        fn(m, m.exports, __require);
        return m.exports;
    }
    var __embeddedCfg = {"version":"3.0.0","preset":null,"defaults":{"rtl":true,"lists":true,"tables":true,"inputDir":"auto","mirror":false,"font":true,"fontName":"Vazirmatn","fontVariable":"auto","codeFont":true,"monoFont":"","lineHeight":1.9,"textScale":100,"persianDigits":false,"fixLetterSpacing":true,"localizeUi":false,"panelLang":"fa","accentMode":"claude","collapsed":false,"railHidden":false,"railAt":""},"installedFonts":[]};
    var __runtimeCfg = (typeof window !== "undefined" && window.__claudeRtlRuntimeCfg && typeof window.__claudeRtlRuntimeCfg === "object") ? window.__claudeRtlRuntimeCfg : null;
    var __installCfg = __runtimeCfg ? Object.assign({}, __embeddedCfg, __runtimeCfg) : __embeddedCfg;
    __require("./main").bootstrap(__installCfg);
})();
// --- CLAUDE PERSIAN RTL (VAZIRMATN) END ---
