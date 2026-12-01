'use strict';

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
