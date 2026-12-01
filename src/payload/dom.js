'use strict';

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
