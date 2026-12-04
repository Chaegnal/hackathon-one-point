/**
 * Audit Studio — the history of the audits launched from the Studio.
 *
 * Every audit is saved in reports/.studio-activity/<id>.json (its workflow, its
 * result and its log) each time a step changes, so the Activity page keeps it
 * after the Studio restarts. The folder is local, as .studio-repositories.json:
 * the reports themselves stay the shared record.
 */
import fs from 'node:fs';
import path from 'node:path';
import {endPipeline, type Pipeline} from './pipeline.ts';
import type {RunOutcome} from './alerts.ts';

/** What is saved of an audit: everything but its live connections. */
export interface AuditRecord {
    id: string;
    repositoryPath: string;
    model: string;
    lines: string[];
    status: 'running' | 'done' | 'failed';
    result: {repository: string; run: string} | null;
    startedAt: number;
    endedAt: number | null;
    pipeline: Pipeline;
    outcome: RunOutcome | null;
}

const ID = /^[a-z0-9]{1,40}$/;
/** Audits read back at start: the most recent ones, enough for any history worth scrolling. */
const MAX_AUDITS = 500;

export function activityDirectory(reportsRoot: string): string {
    return path.join(reportsRoot, '.studio-activity');
}

export function saveAudit(reportsRoot: string, audit: AuditRecord): void {
    const directory = activityDirectory(reportsRoot);
    fs.mkdirSync(directory, {recursive: true});
    const record: AuditRecord = {
        id: audit.id,
        repositoryPath: audit.repositoryPath,
        model: audit.model,
        lines: audit.lines,
        status: audit.status,
        result: audit.result,
        startedAt: audit.startedAt,
        endedAt: audit.endedAt,
        pipeline: audit.pipeline,
        outcome: audit.outcome
    };
    // Written beside, then renamed: a Studio stopped mid-write leaves the previous record whole.
    const file = path.join(directory, `${audit.id}.json`);
    fs.writeFileSync(`${file}.tmp`, JSON.stringify(record));
    fs.renameSync(`${file}.tmp`, file);
}

/**
 * The saved audits, most recent first. An audit still "running" in its record
 * was cut short when the Studio stopped: it is read back as failed, at the time
 * of its last save.
 */
export function loadAudits(reportsRoot: string): AuditRecord[] {
    const directory = activityDirectory(reportsRoot);
    if (!fs.existsSync(directory)) {
        return [];
    }
    const audits: AuditRecord[] = [];
    for (const name of fs.readdirSync(directory)) {
        const id = name.replace(/\.json$/, '');
        if (!name.endsWith('.json') || !ID.test(id)) {
            continue;
        }
        const file = path.join(directory, name);
        try {
            const audit = JSON.parse(fs.readFileSync(file, 'utf8')) as AuditRecord;
            if (audit.id !== id || !Array.isArray(audit.pipeline?.steps)) {
                continue;
            }
            if (audit.status === 'running') {
                const stoppedAt = Math.max(audit.startedAt, fs.statSync(file).mtimeMs);
                audit.status = 'failed';
                audit.endedAt = stoppedAt;
                audit.pipeline.error ??= 'The Studio stopped during this audit.';
                endPipeline(audit.pipeline, false, stoppedAt);
            }
            audits.push(audit);
        } catch {
            // A damaged record is left out rather than stopping the Studio.
        }
    }

    return audits.sort((a, b) => b.startedAt - a.startedAt).slice(0, MAX_AUDITS);
}
