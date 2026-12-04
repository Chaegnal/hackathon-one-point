/**
 * Posts the Discord / Slack notification of a run that is already written, without auditing again (demo, or a
 * channel added after the run). Reads findings.json and the priorities of REPORT.md; no model call.
 *
 * Usage: npm run notify -- reports/<repository>/<run>
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildNotification, configuredChannels, sendNotifications} from './notify.ts';
import type {Finding} from './types.ts';

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Numbered list under "Where to start" in REPORT.md. */
export function readPriorities(report: string): string[] {
    const start = report.indexOf('**Where to start:**');
    if (start < 0) {
        return [];
    }
    const priorities: string[] = [];
    for (const line of report.slice(start).split('\n').slice(1)) {
        const item = /^\d+\.\s+(.*)$/.exec(line.trim());
        if (item) {
            priorities.push(item[1]);
        } else if (priorities.length > 0 && line.trim()) {
            break;
        }
    }

    return priorities;
}

async function main(): Promise<void> {
    const directory = process.argv[2];
    if (!directory || !fs.existsSync(path.join(directory, 'findings.json'))) {
        console.error(
            'Usage: npm run notify -- reports/<repository>/<run>   (a directory that holds findings.json)'
        );
        process.exit(1);
    }
    const envFile = path.join(PROJECT_ROOT, '.env');
    if (fs.existsSync(envFile)) {
        process.loadEnvFile(envFile);
    }
    const {channels, warnings} = configuredChannels(process.env);
    warnings.forEach((warning) => console.warn(`⚠ ${warning}`));
    if (channels.length === 0) {
        console.error(
            '✖ No channel: set DISCORD_WEBHOOK_URL and/or SLACK_WEBHOOK_URL (environment or .env).'
        );
        process.exit(1);
    }
    const data = JSON.parse(fs.readFileSync(path.join(directory, 'findings.json'), 'utf8')) as {
        repository: string;
        commit: string | null;
        model: string;
        retained: Finding[];
        rejected: Finding[];
    };
    const reportFile = path.join(directory, 'REPORT.md');
    const priorities = fs.existsSync(reportFile) ? readPriorities(fs.readFileSync(reportFile, 'utf8')) : [];
    const notification = buildNotification({
        repository: data.repository,
        commit: data.commit,
        model: data.model,
        durationMs: null,
        retained: data.retained,
        rejected: data.rejected,
        summary: {summary: '', priorities},
        failedAxes: [],
        reportPath: path.resolve(directory, 'REPORT.html')
    });
    const lines = await sendNotifications(notification, channels);
    lines.forEach((line) => console.log(`${line.endsWith('sent') ? '✔' : '✖'} ${line}`));
    process.exitCode = lines.every((line) => line.endsWith('sent')) ? 0 : 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
    await main();
}
