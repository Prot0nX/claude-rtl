#!/usr/bin/env node
// Small helpers for Patch-ClaudeRTL.ps1 (kept out of `node -e` because Windows
// PowerShell 5.1 mangles quotes in native-command arguments).
//   node asar-util.js hash <app.asar>             -> SHA256 of the asar header
//   node asar-util.js contains <file> <text>      -> exit 0 if found, 1 if not
//   node asar-util.js status <app.asar>           -> plugin | patched | third-party | clean | unknown
//   node asar-util.js main-entry <app.asar>       -> normalized package.json main path
//   node asar-util.js validate-config <file.json> -> prints normalized config JSON
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const MARK_LOADER = 'CLAUDE PERSIAN RTL LOADER START';
const MARK_OURS = 'CLAUDE PERSIAN RTL (VAZIRMATN) START';
const MARK_THIRD = 'CLAUDE RTL PATCH START';

function readHeader(fd) {
    const size = fs.fstatSync(fd).size;
    if (size < 16) throw new Error('Invalid or empty asar archive (size ' + size + ')');
    const pre = Buffer.alloc(16);
    if (fs.readSync(fd, pre, 0, 16, 0) !== 16) throw new Error('Truncated asar preamble');
    const headerPickleSize = pre.readUInt32LE(4);
    const len = pre.readUInt32LE(12);
    if (!len || len > 64 * 1024 * 1024 || 16 + len > size) {
        throw new Error('Invalid asar header length (' + len + ' for size ' + size + ')');
    }
    const header = Buffer.alloc(len);
    if (fs.readSync(fd, header, 0, len, 16) !== len) throw new Error('Truncated asar header');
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

function readMainEntry(fd, headerObj, dataStart) {
    const pkgEntry = getEntry(headerObj, 'package.json');
    if (!pkgEntry || pkgEntry.unpacked || !pkgEntry.size) return '';
    const buf = Buffer.alloc(pkgEntry.size);
    fs.readSync(fd, buf, 0, pkgEntry.size, dataStart + Number(pkgEntry.offset));
    try {
        const pkg = JSON.parse(buf.toString('utf8'));
        return String((pkg && pkg.main) || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '');
    } catch (_) {
        return '';
    }
}

const [cmd, file, text] = process.argv.slice(2);

if (cmd === 'hash') {
    let fd = null;
    try {
        fd = fs.openSync(file, 'r');
        const { header } = readHeader(fd);
        console.log(crypto.createHash('sha256').update(header).digest('hex'));
    } catch (e) {
        console.error(String(e && e.message ? e.message : e));
        process.exit(1);
    } finally {
        if (fd !== null) try { fs.closeSync(fd); } catch (_) {}
    }
} else if (cmd === 'contains') {
    process.exit(fs.readFileSync(file).includes(text) ? 0 : 1);
} else if (cmd === 'main-entry') {
    let fd = null;
    try {
        fd = fs.openSync(file, 'r');
        const { header, dataStart } = readHeader(fd);
        const headerObj = JSON.parse(header.toString('utf8'));
        const mainRel = readMainEntry(fd, headerObj, dataStart);
        if (!mainRel) process.exit(1);
        console.log(mainRel);
    } catch (e) {
        console.error(String(e && e.message ? e.message : e));
        process.exit(1);
    } finally {
        if (fd !== null) try { fs.closeSync(fd); } catch (_) {}
    }
} else if (cmd === 'status') {
    let fd = null;
    try {
        fd = fs.openSync(file, 'r');
        const { header, dataStart } = readHeader(fd);
        const headerObj = JSON.parse(header.toString('utf8'));

        const mainRel = readMainEntry(fd, headerObj, dataStart);
        if (mainRel) {
            const mainEntry = getEntry(headerObj, mainRel);
            if (mainEntry && !mainEntry.unpacked && mainEntry.size) {
                const headLen = Math.min(mainEntry.size, 8192);
                const buf = Buffer.alloc(headLen);
                fs.readSync(fd, buf, 0, headLen, dataStart + Number(mainEntry.offset));
                if (buf.toString('utf8').includes(MARK_LOADER)) {
                    console.log('plugin');
                    return;
                }
            }
        }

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
        console.log(state);
    } catch (e) {
        console.log('unknown');
    } finally {
        if (fd !== null) try { fs.closeSync(fd); } catch (_) {}
    }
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
    console.error('usage: asar-util.js hash <asar> | contains <file> <text> | status <asar> | main-entry <asar> | validate-config <json>');
    process.exit(2);
}
