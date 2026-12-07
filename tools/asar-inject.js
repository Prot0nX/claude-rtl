#!/usr/bin/env node
// Rewrites an Electron app.asar, prepending either a full payload to selected
// targets or a thin main-process loader (--main-loader) to package.json -> main.
// Unpacked entries are kept as-is. File integrity blocks are recomputed.
//
// usage:
//   node asar-inject.js <in.asar> <out.asar> <payload.js> <[?]file>...
//   node asar-inject.js --main-loader <in.asar> <out.asar> <loader.js>
// Prints the SHA256 of the new header (what Electron's asar integrity checks).
'use strict';
const fs = require('fs');
const crypto = require('crypto');

const MARK_START = '// --- CLAUDE PERSIAN RTL (VAZIRMATN) START ---';
const MARK_END = '// --- CLAUDE PERSIAN RTL (VAZIRMATN) END ---';
const LOADER_START = '// --- CLAUDE PERSIAN RTL LOADER START ---';
const LOADER_END = '// --- CLAUDE PERSIAN RTL LOADER END ---';
const LEGACY_PRELOADS = new Set([
    '.vite/build/mainView.js',
    '.vite/build/mainWindow.js',
    '.vite/build/quickWindow.js'
]);
const BLOCK = 4 * 1024 * 1024;

function readAsar(path) {
    const fd = fs.openSync(path, 'r');
    const pre = Buffer.alloc(8);
    fs.readSync(fd, pre, 0, 8, 0);
    const headerPickleSize = pre.readUInt32LE(4);
    const hp = Buffer.alloc(headerPickleSize);
    fs.readSync(fd, hp, 0, headerPickleSize, 8);
    const strLen = hp.readUInt32LE(4);
    const header = JSON.parse(hp.subarray(8, 8 + strLen).toString('utf8'));
    return { fd, header, dataStart: 8 + headerPickleSize };
}

function integrity(buf) {
    const blocks = [];
    for (let i = 0; i < buf.length; i += BLOCK) {
        blocks.push(crypto.createHash('sha256').update(buf.subarray(i, i + BLOCK)).digest('hex'));
    }
    if (!blocks.length) blocks.push(crypto.createHash('sha256').update(Buffer.alloc(0)).digest('hex'));
    return {
        algorithm: 'SHA256',
        hash: crypto.createHash('sha256').update(buf).digest('hex'),
        blockSize: BLOCK,
        blocks,
    };
}

function stripBlock(text, startMark, endMark) {
    let cur = text;
    while (true) {
        const s = cur.indexOf(startMark);
        if (s === -1) return cur;
        const e = cur.indexOf(endMark, s);
        if (e === -1) throw new Error('marker start without end: ' + startMark);
        const rest = cur.slice(e + endMark.length).replace(/^\r?\n/, '');
        const head = cur.slice(0, s).replace(/"use strict";\r?\n$/, '');
        cur = head + rest;
    }
}

// Remove any earlier copy of our payload or loader so re-running never stacks it.
function stripInjected(text) {
    return stripBlock(stripBlock(text, MARK_START, MARK_END), LOADER_START, LOADER_END);
}

function parseTargets(targets) {
    const required = new Set();
    const optional = new Set();
    for (const raw of targets) {
        const isOpt = raw.startsWith('?');
        const norm = (isOpt ? raw.slice(1) : raw).replace(/\\/g, '/').replace(/^\/+/, '');
        if (!norm) continue;
        if (isOpt) optional.add(norm);
        else {
            optional.delete(norm);
            required.add(norm);
        }
    }
    return { required, optional };
}

function normalizeEntryPath(p) {
    return String(p || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '');
}

function parseCli(argv) {
    if (argv[0] === '--main-loader') {
        const [, inPath, outPath, payloadPath] = argv;
        return { mainLoader: true, inPath, outPath, payloadPath, targets: [] };
    }
    const [inPath, outPath, payloadPath, ...targets] = argv;
    return { mainLoader: false, inPath, outPath, payloadPath, targets };
}

function main() {
    const args = parseCli(process.argv.slice(2));
    if (!args.inPath || !args.outPath || !args.payloadPath || (!args.mainLoader && !args.targets.length)) {
        console.error('usage: asar-inject.js [--main-loader] <in.asar> <out.asar> <payload.js> [<[?]file>...]');
        process.exit(2);
    }
    const payload = fs.readFileSync(args.payloadPath, 'utf8').trim();
    const src = readAsar(args.inPath);

    // Walk entries in header order, collecting packed files and their new data.
    const files = [];
    (function walk(node, prefix) {
        for (const name of Object.keys(node.files)) {
            const entry = node.files[name];
            const p = prefix ? prefix + '/' + name : name;
            if (entry.files) walk(entry, p);
            else if (!entry.unpacked && !entry.link) files.push({ p, entry });
        }
    })(src.header, '');

    for (const f of files) {
        const buf = Buffer.alloc(f.entry.size);
        if (f.entry.size) fs.readSync(src.fd, buf, 0, f.entry.size, src.dataStart + Number(f.entry.offset));
        f.data = buf;
    }
    fs.closeSync(src.fd);

    let targetsList = args.targets;
    if (args.mainLoader) {
        const pkgFile = files.find((f) => f.p === 'package.json');
        if (!pkgFile) {
            console.error('package.json not found in asar');
            process.exit(1);
        }
        let mainRel = '';
        try {
            const pkg = JSON.parse(pkgFile.data.toString('utf8'));
            mainRel = normalizeEntryPath(pkg && pkg.main);
        } catch (e) {
            console.error('invalid package.json in asar: ' + e.message);
            process.exit(1);
        }
        if (!mainRel) {
            console.error('package.json has no "main" entry');
            process.exit(1);
        }
        targetsList = [mainRel];
    }

    const { required, optional } = parseTargets(targetsList);
    let offset = 0;
    const injected = [];
    const cleaned = [];

    for (const f of files) {
        if (required.has(f.p) || optional.has(f.p)) {
            const original = stripInjected(f.data.toString('utf8'));
            f.data = Buffer.from('"use strict";\n' + payload + '\n' + original, 'utf8');
            f.entry.integrity = integrity(f.data);
            injected.push(f.p);
            required.delete(f.p);
            optional.delete(f.p);
        } else if (args.mainLoader && LEGACY_PRELOADS.has(f.p)) {
            const text = f.data.toString('utf8');
            if (text.indexOf(MARK_START) !== -1) {
                const stripped = stripInjected(text);
                f.data = Buffer.from(stripped, 'utf8');
                f.entry.integrity = integrity(f.data);
                cleaned.push(f.p);
            }
        }
        f.entry.size = f.data.length;
        f.entry.offset = String(offset);
        offset += f.data.length;
    }

    if (required.size) {
        console.error('not found in asar: ' + [...required].join(', '));
        process.exit(1);
    }
    if (!injected.length) {
        console.error('no target files were injected');
        process.exit(1);
    }
    for (const p of optional) console.error('skipped optional: ' + p);

    const json = JSON.stringify(src.header);
    const strBuf = Buffer.from(json, 'utf8');
    const padded = Math.ceil((4 + strBuf.length) / 4) * 4;
    const headerPickle = Buffer.alloc(4 + padded);
    headerPickle.writeUInt32LE(padded, 0);
    headerPickle.writeUInt32LE(strBuf.length, 4);
    strBuf.copy(headerPickle, 8);
    const sizePickle = Buffer.alloc(8);
    sizePickle.writeUInt32LE(4, 0);
    sizePickle.writeUInt32LE(headerPickle.length, 4);

    const out = fs.openSync(args.outPath, 'w');
    fs.writeSync(out, sizePickle);
    fs.writeSync(out, headerPickle);
    for (const f of files) if (f.data.length) fs.writeSync(out, f.data);
    fs.closeSync(out);

    for (const p of cleaned) console.error('cleaned legacy payload: ' + p);
    for (const p of injected) console.error('injected: ' + p);
    console.log(crypto.createHash('sha256').update(json).digest('hex'));
}

main();
