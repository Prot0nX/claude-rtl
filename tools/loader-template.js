#!/usr/bin/env node
// Minimal pure-ASCII main-process loader injected into Claude's Electron entry
// file (package.json -> main). Reads the independent plugin and config from
// user data directories at runtime so Claude updates only need a thin re-hook.
//
// usage: node tools/loader-template.js [--plugin-path <p>] [--config-path <p>] [--out <file>]
'use strict';
const fs = require('fs');
const path = require('path');

const LOADER_START = '// --- CLAUDE PERSIAN RTL LOADER START ---';
const LOADER_END = '// --- CLAUDE PERSIAN RTL LOADER END ---';

function parseArgs(argv) {
    const out = { pluginPath: '', configPath: '', outPath: '' };
    for (let i = 0; i < argv.length; i++) {
        if (argv[i] === '--plugin-path' && argv[i + 1]) out.pluginPath = argv[++i];
        else if (argv[i] === '--config-path' && argv[i + 1]) out.configPath = argv[++i];
        else if (argv[i] === '--out' && argv[i + 1]) out.outPath = argv[++i];
        else {
            console.error('usage: loader-template.js [--plugin-path <p>] [--config-path <p>] [--out <file>]');
            process.exit(2);
        }
    }
    return out;
}

function buildLoaderCode(options) {
    const opts = options || {};
    const customPlugin = typeof opts.pluginPath === 'string' ? opts.pluginPath.trim() : '';
    const customConfig = typeof opts.configPath === 'string' ? opts.configPath.trim() : '';

    const lines = [
        LOADER_START,
        ';(function () {',
        '    "use strict";',
        '    try {',
        '        if (typeof global === "undefined" || global.__claudeRtlLoader) return;',
        '        global.__claudeRtlLoader = true;',
        '        var electron = require("electron");',
        '        var app = electron && electron.app;',
        '        if (!app || typeof app.on !== "function") return;',
        '        var fs = require("fs");',
        '        var path = require("path");',
        '        var os = require("os");',
        '        var URL_OK = /^(file:\\/\\/|app:\\/\\/|claude:\\/\\/|https:\\/\\/([a-z0-9-]+\\.)?claude\\.(ai|com)(\\/|$))/i;',
        '        var CUSTOM_PLUGIN = ' + JSON.stringify(customPlugin) + ';',
        '        var CUSTOM_CONFIG = ' + JSON.stringify(customConfig) + ';',
        '        function firstExisting(candidates) {',
        '            for (var i = 0; i < candidates.length; i++) {',
        '                var p = candidates[i];',
        '                if (p && typeof p === "string") {',
        '                    try { if (fs.existsSync(p)) return p; } catch (_) {}',
        '                }',
        '            }',
        '            return null;',
        '        }',
        '        function resolvePluginPaths() {',
        '            var home = "";',
        '            try { home = os.homedir() || ""; } catch (_) {}',
        '            var localDir = process.env.LOCALAPPDATA || (home ? path.join(home, "AppData", "Local") : "");',
        '            var roamDir = process.env.APPDATA || (home ? path.join(home, "AppData", "Roaming") : "");',
        '            var progData = process.env.ProgramData || process.env.ALLUSERSPROFILE || "";',
        '            var pluginCandidates = [];',
        '            if (CUSTOM_PLUGIN) pluginCandidates.push(CUSTOM_PLUGIN);',
        '            if (localDir) pluginCandidates.push(path.join(localDir, "claude-rtl", "plugin", "claude-rtl.js"));',
        '            if (home) pluginCandidates.push(path.join(home, "AppData", "Local", "claude-rtl", "plugin", "claude-rtl.js"));',
        '            if (progData) pluginCandidates.push(path.join(progData, "claude-rtl", "plugin", "claude-rtl.js"));',
        '            var configCandidates = [];',
        '            if (CUSTOM_CONFIG) configCandidates.push(CUSTOM_CONFIG);',
        '            if (roamDir) configCandidates.push(path.join(roamDir, "claude-rtl", "config.json"));',
        '            if (home) configCandidates.push(path.join(home, "AppData", "Roaming", "claude-rtl", "config.json"));',
        '            return {',
        '                pluginPath: firstExisting(pluginCandidates),',
        '                configPath: firstExisting(configCandidates)',
        '            };',
        '        }',
        '        function buildInjectedScript() {',
        '            var resolved = resolvePluginPaths();',
        '            if (!resolved.pluginPath) return null;',
        '            var pluginCode = "";',
        '            try { pluginCode = fs.readFileSync(resolved.pluginPath, "utf8"); } catch (_) { return null; }',
        '            if (!pluginCode) return null;',
        '            var prefix = "";',
        '            if (resolved.configPath) {',
        '                try {',
        '                    var rawCfg = fs.readFileSync(resolved.configPath, "utf8");',
        '                    var parsedCfg = JSON.parse(rawCfg);',
        '                    if (parsedCfg && typeof parsedCfg === "object" && !Array.isArray(parsedCfg)) {',
        '                        prefix = "window.__claudeRtlRuntimeCfg = " + JSON.stringify(parsedCfg) + ";\\n";',
        '                    }',
        '                } catch (_) {}',
        '            }',
        '            return prefix + pluginCode;',
        '        }',
        '        function injectWebContents(wc) {',
        '            if (!wc || wc.isDestroyed && wc.isDestroyed()) return;',
        '            try {',
        '                var url = typeof wc.getURL === "function" ? String(wc.getURL() || "") : "";',
        '                if (!URL_OK.test(url)) return;',
        '                var code = buildInjectedScript();',
        '                if (!code) return;',
        '                if (typeof wc.executeJavaScriptInIsolatedWorld === "function") {',
        '                    Promise.resolve(wc.executeJavaScriptInIsolatedWorld(947, [{ code: code }])).catch(function () { try { if (typeof wc.executeJavaScript === "function") Promise.resolve(wc.executeJavaScript(code, false)).catch(function () {}); } catch (_) {} });',
        '                } else if (typeof wc.executeJavaScript === "function") {',
        '                    Promise.resolve(wc.executeJavaScript(code, false)).catch(function () {});',
        '                }',
        '            } catch (_) {}',
        '        }',
        '        app.on("web-contents-created", function (_ev, wc) {',
        '            try {',
        '                if (!wc || typeof wc.on !== "function") return;',
        '                wc.on("dom-ready", function () { injectWebContents(wc); });',
        '            } catch (_) {}',
        '        });',
        '    } catch (_) {}',
        '})();',
        LOADER_END
    ];

    return lines.join('\n') + '\n';
}

function main() {
    const args = parseArgs(process.argv.slice(2));
    const code = buildLoaderCode({ pluginPath: args.pluginPath, configPath: args.configPath });
    if (args.outPath) {
        fs.mkdirSync(path.dirname(path.resolve(args.outPath)), { recursive: true });
        fs.writeFileSync(args.outPath, code, 'utf8');
    } else {
        process.stdout.write(code);
    }
}

if (require.main === module) main();

module.exports = {
    LOADER_START: LOADER_START,
    LOADER_END: LOADER_END,
    buildLoaderCode: buildLoaderCode
};
