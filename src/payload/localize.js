'use strict';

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
