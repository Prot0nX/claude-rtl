'use strict';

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
