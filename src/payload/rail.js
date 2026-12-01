'use strict';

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
