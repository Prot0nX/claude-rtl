#!/usr/bin/env node
// Small helpers for Patch-ClaudeRTL.ps1 (kept out of `node -e` because Windows
// PowerShell 5.1 mangles quotes in native-command arguments).
//   node asar-util.js hash <app.asar>             -> SHA256 of the asar header
//   node asar-util.js contains <file> <text>      -> exit 0 if found, 1 if not
//   node asar-util.js status <app.asar>           -> patched | third-party | clean | unknown
//   node asar-util.js validate-config <file.json> -> prints normalized config JSON
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const MARK_OURS = 'CLAUDE PERSIAN RTL (VAZIRMATN) START';
const MARK_THIRD = 'CLAUDE RTL PATCH START';

function readHeader(fd) {
    const pre = Buffer.alloc(16);
    fs.readSync(fd, pre, 0, 16, 0);
    const headerPickleSize = pre.readUInt32LE(4);
    const len = pre.readUInt32LE(12);
    const header = Buffer.alloc(len);
    fs.readSync(fd, header, 0, len, 16);
    return { header, dataStart: 8 + headerPickleSize };
}

function getEntry(headerObj, relPath) {
    let cur = headerObj;
    for (const part of relPath.split('/')) {
        if (!cur || !cur.files || !cur.files[part]) return null;
        cur = cur.files[part];
    }
    return cur;
}

const [cmd, file, text] = process.argv.slice(2);

if (cmd === 'hash') {
    const fd = fs.openSync(file, 'r');
    const { header } = readHeader(fd);
    fs.closeSync(fd);
    console.log(crypto.createHash('sha256').update(header).digest('hex'));
} else if (cmd === 'contains') {
    process.exit(fs.readFileSync(file).includes(text) ? 0 : 1);
} else if (cmd === 'status') {
    const fd = fs.openSync(file, 'r');
    const { header, dataStart } = readHeader(fd);
    const headerObj = JSON.parse(header.toString('utf8'));
    const candidates = ['.vite/build/mainView.js', '.vite/build/mainWindow.js'];
    let state = 'unknown';
    for (const rel of candidates) {
        const entry = getEntry(headerObj, rel);
        if (!entry || entry.unpacked || !entry.size) continue;
        const headLen = Math.min(entry.size, 8192);
        const buf = Buffer.alloc(headLen);
        fs.readSync(fd, buf, 0, headLen, dataStart + Number(entry.offset));
        const head = buf.toString('utf8');
        if (head.includes(MARK_OURS)) { state = 'patched'; break; }
        if (head.includes(MARK_THIRD)) { state = 'third-party'; break; }
        state = 'clean';
    }
    fs.closeSync(fd);
    console.log(state);
} else if (cmd === 'validate-config') {
    try {
        const cfgApi = require(path.join(__dirname, '..', 'src', 'payload', 'config.js'));
        const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
        const defaults = cfgApi.buildDefaults(raw);
        console.log(JSON.stringify({
            preset: raw.preset && cfgApi.PRESETS[raw.preset] ? raw.preset : null,
            defaults: defaults,
            installedFonts: cfgApi.getFontChoices(raw).filter(function (f) {
                return Array.isArray(raw.installedFonts) && raw.installedFonts.indexOf(f) !== -1;
            })
        }));
    } catch (e) {
        console.error(String(e && e.message ? e.message : e));
        process.exit(1);
    }
} else {
    console.error('usage: asar-util.js hash <asar> | contains <file> <text> | status <asar> | validate-config <json>');
    process.exit(2);
}
