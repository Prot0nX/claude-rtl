#!/usr/bin/env node
// Assembles src/payload/*.js into a single pure-ASCII IIFE payload with optional
// embedded install configuration (--config <file.json>). Zero dependencies.
//
// usage: node tools/build-payload.js [--config <config.json>] [--out <out.js>]
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src', 'payload');
const MODULES = ['config', 'bidi', 'styles', 'localize', 'dom', 'diagnostics', 'panel', 'rail', 'main'];
const MARK_START = '// --- CLAUDE PERSIAN RTL (VAZIRMATN) START ---';
const MARK_END = '// --- CLAUDE PERSIAN RTL (VAZIRMATN) END ---';

function toPureAscii(str) {
    return str.replace(/[\u007f-\uffff]/g, function (ch) {
        return '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0');
    });
}

function parseArgs(argv) {
    const out = { configPath: null, outPath: null };
    for (let i = 0; i < argv.length; i++) {
        if (argv[i] === '--config' && argv[i + 1]) out.configPath = argv[++i];
        else if (argv[i] === '--out' && argv[i + 1]) out.outPath = argv[++i];
        else {
            console.error('usage: build-payload.js [--config <config.json>] [--out <out.js>]');
            process.exit(2);
        }
    }
    return out;
}

function loadInstallConfig(configPath) {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    const cfgApi = require(path.join(SRC_DIR, 'config.js'));
    let raw = {};
    if (configPath) {
        raw = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    }
    const defaults = cfgApi.buildDefaults(raw);
    const installedFonts = cfgApi.getFontChoices(raw).filter(function (f) {
        return Array.isArray(raw.installedFonts) && raw.installedFonts.indexOf(f) !== -1;
    });
    return {
        version: pkg.version,
        preset: raw.preset && cfgApi.PRESETS[raw.preset] ? raw.preset : null,
        defaults: defaults,
        installedFonts: installedFonts
    };
}

function buildBundle(installConfig) {
    const modEntries = MODULES.map(function (name) {
        const filePath = path.join(SRC_DIR, name + '.js');
        const body = fs.readFileSync(filePath, 'utf8').replace(/^'use strict';\r?\n/, '').trim();
        return '        "./' + name + '": function (module, exports, require) {\n' +
            body.split(/\r?\n/).map(function (line) { return line ? '            ' + line : ''; }).join('\n') +
            '\n        }';
    });

    const cfgJson = toPureAscii(JSON.stringify(installConfig));
    const lines = [
        MARK_START,
        '// Claude RTL - assembled from src/payload/*.js (pure ASCII, zero dependencies).',
        ';(function () {',
        '    "use strict";',
        '    var __modules = {',
        modEntries.join(',\n'),
        '    };',
        '    var __cache = {};',
        '    function __require(id) {',
        '        var key = id.replace(/\\.js$/, "");',
        '        if (__cache[key]) return __cache[key].exports;',
        '        var fn = __modules[key];',
        '        if (!fn) throw new Error("Unknown payload module: " + id);',
        '        var m = { exports: {} };',
        '        __cache[key] = m;',
        '        fn(m, m.exports, __require);',
        '        return m.exports;',
        '    }',
        '    var __embeddedCfg = ' + cfgJson + ';',
        '    var __runtimeCfg = (typeof window !== "undefined" && window.__claudeRtlRuntimeCfg && typeof window.__claudeRtlRuntimeCfg === "object") ? window.__claudeRtlRuntimeCfg : null;',
        '    var __installCfg = __runtimeCfg ? Object.assign({}, __embeddedCfg, __runtimeCfg) : __embeddedCfg;',
        '    __require("./main").bootstrap(__installCfg);',
        '})();',
        MARK_END
    ];
    return toPureAscii(lines.join('\n')) + '\n';
}

function main() {
    const args = parseArgs(process.argv.slice(2));
    const cfg = loadInstallConfig(args.configPath);
    const outText = buildBundle(cfg);
    if (args.outPath) {
        fs.mkdirSync(path.dirname(path.resolve(args.outPath)), { recursive: true });
        fs.writeFileSync(args.outPath, outText, 'utf8');
    } else {
        process.stdout.write(outText);
    }
}

if (require.main === module) main();

module.exports = {
    loadInstallConfig: loadInstallConfig,
    buildBundle: buildBundle,
    toPureAscii: toPureAscii
};
