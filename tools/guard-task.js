#!/usr/bin/env node
// Generates Windows Task Scheduler XML (v1.2) for ClaudeRTL-AutoGuard.
// Triggers on MSIX Claude deployment events (EventID 400) and at user logon
// with a lightweight 30-minute repeat for Standalone updates / pending restarts.
//
// usage:
//   node tools/guard-task.js --script <ps1> --runtime-dir <dir> --config <json> [--admin] [--user <id>] [--out <xml>]
'use strict';
const fs = require('fs');
const path = require('path');

const TASK_NAME = 'ClaudeRTL-AutoGuard';
const EVENT_SUBSCRIPTION =
    '<QueryList><Query Id="0" Path="Microsoft-Windows-AppXDeploymentServer/Operational">' +
    '<Select Path="Microsoft-Windows-AppXDeploymentServer/Operational">' +
    "*[System[EventID=400]] and *[EventData[Data[@Name='PackageDisplayName']='Claude']]" +
    '</Select></Query></QueryList>';

function escapeXml(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function quotePsArg(value) {
    return '"' + String(value || '').replace(/"/g, '') + '"';
}

function buildTaskXml(opts) {
    const o = opts || {};
    if (!o.scriptPath || !o.runtimeDir || !o.configPath) {
        throw new Error('scriptPath, runtimeDir, and configPath are required');
    }

    const isAdmin = !!o.isAdmin;
    const argsList = [
        '-NoProfile',
        '-NonInteractive',
        '-WindowStyle', 'Hidden',
        '-ExecutionPolicy', 'Bypass',
        '-File', quotePsArg(o.scriptPath),
        '-GuardRun',
        '-Silent',
        '-NoRestart',
        '-RuntimeDir', quotePsArg(o.runtimeDir),
        '-ConfigFile', quotePsArg(o.configPath)
    ].join(' ');

    const principalLines = isAdmin
        ? [
            '    <Principal id="Author">',
            '      <UserId>S-1-5-18</UserId>',
            '      <RunLevel>HighestAvailable</RunLevel>',
            '    </Principal>'
        ]
        : [
            '    <Principal id="Author">',
            o.userSidOrName ? ('      <UserId>' + escapeXml(o.userSidOrName) + '</UserId>') : '',
            '      <LogonType>InteractiveToken</LogonType>',
            '      <RunLevel>LeastPrivilege</RunLevel>',
            '    </Principal>'
        ].filter(Boolean);

    const logonTriggerLines = [
        '    <LogonTrigger>',
        '      <Enabled>true</Enabled>',
        o.userSidOrName && !isAdmin ? ('      <UserId>' + escapeXml(o.userSidOrName) + '</UserId>') : '',
        '      <Delay>PT15S</Delay>',
        '      <Repetition>',
        '        <Interval>PT30M</Interval>',
        '        <StopAtDurationEnd>false</StopAtDurationEnd>',
        '      </Repetition>',
        '    </LogonTrigger>'
    ].filter(Boolean);

    const xml = [
        '<?xml version="1.0" encoding="UTF-16"?>',
        '<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">',
        '  <RegistrationInfo>',
        '    <Description>Automatically keeps the independent Claude RTL plugin hooked across Claude Desktop updates.</Description>',
        '  </RegistrationInfo>',
        '  <Triggers>',
        '    <EventTrigger>',
        '      <Enabled>true</Enabled>',
        '      <Subscription>' + escapeXml(EVENT_SUBSCRIPTION) + '</Subscription>',
        '      <Delay>PT3S</Delay>',
        '    </EventTrigger>',
        logonTriggerLines.join('\r\n'),
        '  </Triggers>',
        '  <Principals>',
        principalLines.join('\r\n'),
        '  </Principals>',
        '  <Settings>',
        '    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>',
        '    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>',
        '    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>',
        '    <AllowHardTerminate>true</AllowHardTerminate>',
        '    <StartWhenAvailable>true</StartWhenAvailable>',
        '    <RunOnlyIfNetworkAvailable>false</RunOnlyIfNetworkAvailable>',
        '    <IdleSettings>',
        '      <StopOnIdleEnd>false</StopOnIdleEnd>',
        '      <RestartOnIdle>false</RestartOnIdle>',
        '    </IdleSettings>',
        '    <AllowStartOnDemand>true</AllowStartOnDemand>',
        '    <Enabled>true</Enabled>',
        '    <Hidden>true</Hidden>',
        '    <RunOnlyIfIdle>false</RunOnlyIfIdle>',
        '    <WakeToRun>false</WakeToRun>',
        '    <ExecutionTimeLimit>PT2M</ExecutionTimeLimit>',
        '    <Priority>7</Priority>',
        '  </Settings>',
        '  <Actions Context="Author">',
        '    <Exec>',
        '      <Command>powershell.exe</Command>',
        '      <Arguments>' + escapeXml(argsList) + '</Arguments>',
        '    </Exec>',
        '  </Actions>',
        '</Task>'
    ].join('\r\n') + '\r\n';

    return xml;
}

function parseCli(argv) {
    const out = { scriptPath: '', runtimeDir: '', configPath: '', isAdmin: false, userSidOrName: '', outPath: '' };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--script' && argv[i + 1]) out.scriptPath = argv[++i];
        else if (a === '--runtime-dir' && argv[i + 1]) out.runtimeDir = argv[++i];
        else if (a === '--config' && argv[i + 1]) out.configPath = argv[++i];
        else if (a === '--user' && argv[i + 1]) out.userSidOrName = argv[++i];
        else if (a === '--out' && argv[i + 1]) out.outPath = argv[++i];
        else if (a === '--admin') out.isAdmin = true;
        else {
            console.error('usage: guard-task.js --script <ps1> --runtime-dir <dir> --config <json> [--admin] [--user <id>] [--out <xml>]');
            process.exit(2);
        }
    }
    return out;
}

function main() {
    const args = parseCli(process.argv.slice(2));
    const xml = buildTaskXml(args);
    if (args.outPath) {
        fs.mkdirSync(path.dirname(path.resolve(args.outPath)), { recursive: true });
        const bom = Buffer.from([0xFF, 0xFE]);
        const body = Buffer.from(xml, 'utf16le');
        fs.writeFileSync(args.outPath, Buffer.concat([bom, body]));
    } else {
        process.stdout.write(xml);
    }
}

if (require.main === module) main();

module.exports = {
    TASK_NAME: TASK_NAME,
    EVENT_SUBSCRIPTION: EVENT_SUBSCRIPTION,
    escapeXml: escapeXml,
    buildTaskXml: buildTaskXml
};
