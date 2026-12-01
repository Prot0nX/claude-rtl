// Unit tests for src/payload/*.js modules. Run: npm test (Node 18+, zero deps)
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');

const SRC = path.join(__dirname, '..', 'src', 'payload');
const config = require(path.join(SRC, 'config.js'));
const bidi = require(path.join(SRC, 'bidi.js'));
const styles = require(path.join(SRC, 'styles.js'));
const localize = require(path.join(SRC, 'localize.js'));

test('bidi.smartDir handles Persian, leading noise, mixed text, and English', () => {
    assert.strictEqual(bidi.smartDir('\u0633\u0644\u0627\u0645 \u062f\u0646\u06cc\u0627'), 'rtl');
    assert.strictEqual(bidi.smartDir('Hello world'), 'ltr');
    assert.strictEqual(bidi.smartDir('12345 --- !!!'), null);
    assert.strictEqual(bidi.smartDir('Patch-ClaudeRTL.ps1: \u0627\u0633\u06a9\u0631\u06cc\u067e\u062a \u0646\u0635\u0628'), 'rtl');
    assert.strictEqual(bidi.smartDir('https://example.com/path \u062a\u0648\u0636\u06cc\u062d \u0641\u0627\u0631\u0633\u06cc'), 'rtl');
    assert.strictEqual(bidi.smartDir('1. [x] "status": \u062a\u0627\u06cc\u06cc\u062f \u0634\u062f'), 'rtl');
    assert.strictEqual(bidi.smartDir('\uD83D\uDE80 \u0634\u0631\u0648\u0639 \u067e\u0631\u0648\u0698\u0647'), 'rtl');
    assert.strictEqual(bidi.smartDir('RTL \u0645\u062a\u0646 \u0641\u0627\u0631\u0633\u06cc \u0628\u06cc\u0634\u062a\u0631 Claude'), 'rtl');
});

test('bidi.proseText ignores CODE, PRE, and nested sublists inside LI', () => {
    const fakeLi = {
        tagName: 'LI',
        firstChild: {
            nodeType: 3,
            nodeValue: '\u0622\u06cc\u062a\u0645 \u0641\u0627\u0631\u0633\u06cc ',
            nextSibling: {
                nodeType: 1,
                tagName: 'CODE',
                firstChild: { nodeType: 3, nodeValue: 'veryLongEnglishIdentifierName', nextSibling: null },
                nextSibling: {
                    nodeType: 1,
                    tagName: 'UL',
                    firstChild: { nodeType: 3, nodeValue: 'nested english sublist item', nextSibling: null },
                    nextSibling: null
                }
            }
        }
    };
    const txt = bidi.proseText(fakeLi);
    assert.strictEqual(txt, '\u0622\u06cc\u062a\u0645 \u0641\u0627\u0631\u0633\u06cc ');
    assert.strictEqual(bidi.smartDir(txt), 'rtl');
});

test('bidi.tableDir votes across cells instead of relying on cell 0 only', () => {
    const cell = (text) => ({ tagName: 'TD', firstChild: { nodeType: 3, nodeValue: text, nextSibling: null } });
    const fakeTable = {
        querySelectorAll: () => [
            cell('ID'),
            cell('\u0646\u0627\u0645'),
            cell('\u0648\u0636\u0639\u06cc\u062a'),
            cell('1'),
            cell('\u06a9\u0627\u0631\u0628\u0631 \u0627\u0648\u0644'),
            cell('\u0641\u0639\u0627\u0644')
        ]
    };
    assert.strictEqual(bidi.tableDir(fakeTable), 'rtl');
});

test('config validates bounds, enums, presets, and backward compatibility', () => {
    const s = config.cleanSettings({
        lineHeight: 99,
        textScale: 10,
        fontName: 'Bad<script>',
        monoFont: 'JetBrains Mono',
        inputDir: 'invalid',
        accentMode: 'blue',
        rtl: 'not-bool'
    });
    assert.strictEqual(s.lineHeight, 2.6);
    assert.strictEqual(s.textScale, 80);
    assert.strictEqual(s.fontName, 'Vazirmatn');
    assert.strictEqual(s.monoFont, 'JetBrains Mono');
    assert.strictEqual(s.inputDir, 'auto');
    assert.strictEqual(s.accentMode, 'blue');
    assert.strictEqual(s.rtl, true);

    const legacyDefaults = config.buildDefaults({ mode: 'full', font: 'Sahel' });
    assert.strictEqual(legacyDefaults.mirror, true);
    assert.strictEqual(legacyDefaults.fontName, 'Sahel');

    // Store persists only diff against install defaults and reset preserves rail placement.
    const mem = {};
    const fakeStorage = {
        getItem: (k) => (k in mem ? mem[k] : null),
        setItem: (k, v) => { mem[k] = v; },
        removeItem: (k) => { delete mem[k]; }
    };
    const store = config.createStore({ preset: 'full-fa', installedFonts: ['Dana', 'Vazirmatn'] }, fakeStorage);
    assert.strictEqual(store.get().localizeUi, true);
    assert.strictEqual(store.fontChoices[0], 'Dana');
    assert.ok(!config.DEFAULT_FONT_CHOICES.includes('Tahoma'));
    assert.ok(!config.DEFAULT_FONT_CHOICES.includes('Segoe UI'));
    assert.ok(config.DEFAULT_FONT_CHOICES.includes('Estedad'));
    assert.ok(config.DEFAULT_FONT_CHOICES.includes('Mikhak'));
    store.update({ lineHeight: 2.2, railAt: 'tasks' });
    assert.match(mem[config.KEY], /"lineHeight":2\.2/);
    store.reset();
    assert.strictEqual(store.get().lineHeight, 1.9);
    assert.strictEqual(store.get().localizeUi, true);
    assert.strictEqual(store.get().railAt, 'tasks');
});

test('styles generates variable/static fonts, letter-spacing fix, OpenType digits, and focus rings', () => {
    const cfg = config.buildDefaults({
        defaults: {
            fontName: 'Vazirmatn',
            fontVariable: 'auto',
            monoFont: 'JetBrains Mono',
            inputDir: 'rtl',
            persianDigits: true,
            fixLetterSpacing: true,
            accentMode: 'claude'
        }
    });
    const css = styles.buildCss(cfg);
    assert.match(css, /font-weight:100 900/);
    assert.match(css, /local\("Vazirmatn Variable"\)/);
    assert.match(css, /"JetBrains Mono",ui-monospace/);
    assert.match(css, /direction:rtl;text-align:right;unicode-bidi:plaintext/);
    assert.match(css, /letter-spacing:normal!important/);
    assert.match(css, /font-feature-settings:"ss01" 1/);
    assert.match(css, /:focus-visible\{outline:2px solid var\(--crtl-accent\)/);
    assert.match(css, /prefers-reduced-motion:reduce/);
});

test('localize translates exact UI strings and restores originals cleanly', () => {
    assert.strictEqual(localize.translateString('New chat'), localize.DICT['New chat']);
    assert.strictEqual(localize.translateString('  Settings  '), '  ' + localize.DICT['Settings'] + '  ');
    assert.strictEqual(localize.translateString('Some user message in English'), null);

    for (const [k, v] of Object.entries(localize.DICT)) {
        assert.ok(typeof v === 'string' && v.trim().length > 0, 'empty translation for ' + k);
    }

    // Minimal DOM round-trip test (apply -> restoreAll).
    const attrs = {};
    const textNode = { nodeType: 3, nodeValue: 'New chat', isConnected: true };
    const btn = {
        nodeType: 1,
        tagName: 'BUTTON',
        childNodes: [textNode],
        closest: () => null,
        hasAttribute: (a) => a === 'placeholder',
        getAttribute: (a) => attrs[a],
        setAttribute: (a, val) => { attrs[a] = val; },
        removeAttribute: (a) => { delete attrs[a]; }
    };
    attrs.placeholder = 'Reply to Claude...';
    textNode.parentElement = btn;
    const root = { matches: () => false, querySelectorAll: () => [btn] };

    const loc = localize.createLocalizer();
    loc.apply(root, true);
    assert.strictEqual(textNode.nodeValue, localize.DICT['New chat']);
    assert.strictEqual(attrs.placeholder, localize.DICT['Reply to Claude...']);
    assert.strictEqual(loc.count(), 2);

    loc.apply(root, false);
    assert.strictEqual(textNode.nodeValue, 'New chat');
    assert.strictEqual(attrs.placeholder, 'Reply to Claude...');
    assert.strictEqual(loc.count(), 0);
});
