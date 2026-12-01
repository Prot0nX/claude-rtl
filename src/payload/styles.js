'use strict';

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
