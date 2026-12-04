/**
 * Audit Studio — local dashboard: `npm run studio`.
 *
 * A dependency-free HTTP server bound to 127.0.0.1. It lists the runs of the
 * reports/ folder, shows and compares them, serves their HTML reports, and
 * launches new audits with the CLI, streaming its output (server-sent events).
 *
 * Only requests addressed to this host are answered (DNS rebinding), and
 * audits can only be launched from the Studio page itself (Origin check):
 * another web site open in the browser cannot spend the user's API credits.
 */
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {AXES, type Axis} from '../types.ts';
import {listAlerts, summarizeOutcome} from './alerts.ts';
import {loadAudits, saveAudit, type AuditRecord} from './activity.ts';
import {advancePipeline, createPipeline, endPipeline} from './pipeline.ts';
import {SAFE_NAME, compareFindings, listRuns, readRun, readSourceExcerpt} from './runs.ts';

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PAGE = path.join(PROJECT_ROOT, 'studio', 'index.html');
const CLI = path.join(PROJECT_ROOT, 'src', 'index.ts');
/** Whether the CLI of this checkout documents --axes: without it, only the three axes together can be run. */
const IS_AXIS_CHOICE_AVAILABLE = fs.readFileSync(CLI, 'utf8').includes('--axes');
const MODEL_NAME = /^[\w.:/-]{1,80}$/;
const MAX_BODY_BYTES = 10_000;
/** Lines of output kept per audit, replayed to a page that connects late. */
const MAX_LOG_LINES = 2000;

const {values} = parseArgs({
    options: {
        port: {type: 'string', default: '4173'},
        reports: {type: 'string', default: path.join(PROJECT_ROOT, 'reports')},
        repos: {type: 'string', default: path.join(PROJECT_ROOT, '..', 'repos')}
    }
});
const PORT = Number(values.port);
const REPORTS_ROOT = path.resolve(values.reports);
const REPOS_ROOT = path.resolve(values.repos);
/** Paths of the audited repositories, remembered when the Studio launches an audit. */
const REPOSITORIES_FILE = path.join(REPORTS_ROOT, '.studio-repositories.json');
const ALLOWED_HOSTS = new Set([`127.0.0.1:${PORT}`, `localhost:${PORT}`]);

interface Audit extends AuditRecord {
    listeners: Set<http.ServerResponse>;
}
/** The history of the Activity page: the saved audits, then the ones launched since the Studio started. */
const audits = new Map<string, Audit>(
    loadAudits(REPORTS_ROOT).map((record) => [record.id, {...record, listeners: new Set()}])
);
/** Pages following every audit (the activity indicator): they get one event per step change, not every log line. */
const activityListeners = new Set<http.ServerResponse>();

/** What the page shows of an audit: no log, which has its own stream. */
function describeAudit(audit: Audit) {
    return {
        id: audit.id,
        repository: path.basename(audit.repositoryPath),
        model: audit.model,
        status: audit.status,
        result: audit.result,
        startedAt: audit.startedAt,
        endedAt: audit.endedAt,
        steps: audit.pipeline.steps,
        error: audit.pipeline.error,
        outcome: audit.outcome
    };
}

function listAudits() {
    return [...audits.values()].sort((a, b) => b.startedAt - a.startedAt).map(describeAudit);
}

function notifyActivity(audit: Audit): void {
    try {
        saveAudit(REPORTS_ROOT, audit);
    } catch (error) {
        // The history is a convenience: a full disk must not stop the audit.
        console.error(`Audit Studio: could not save the audit ${audit.id}: ${(error as Error).message}`);
    }
    const message = `event: audit\ndata: ${JSON.stringify(describeAudit(audit))}\n\n`;
    for (const listener of activityListeners) {
        listener.write(message);
    }
}

function readRepositories(): Record<string, string> {
    const known: Record<string, string> = {};
    if (fs.existsSync(REPOS_ROOT)) {
        for (const name of fs.readdirSync(REPOS_ROOT)) {
            const candidate = path.join(REPOS_ROOT, name);
            if (SAFE_NAME.test(name) && fs.statSync(candidate).isDirectory()) {
                known[name] = candidate;
            }
        }
    }
    try {
        Object.assign(known, JSON.parse(fs.readFileSync(REPOSITORIES_FILE, 'utf8')));
    } catch {
        // No repository launched from the Studio yet.
    }

    return known;
}

function rememberRepository(repositoryPath: string): void {
    const known = readRepositories();
    known[path.basename(repositoryPath)] = repositoryPath;
    fs.mkdirSync(REPORTS_ROOT, {recursive: true});
    fs.writeFileSync(REPOSITORIES_FILE, `${JSON.stringify(known, null, 2)}\n`);
}

function sendJson(response: http.ServerResponse, status: number, data: unknown): void {
    response.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
    });
    response.end(JSON.stringify(data));
}

function sendFile(response: http.ServerResponse, filePath: string, contentType: string, csp: string): void {
    response.writeHead(200, {
        'Content-Type': contentType,
        'Content-Security-Policy': csp,
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Cache-Control': 'no-cache'
    });
    fs.createReadStream(filePath).pipe(response);
}

function readBody(request: http.IncomingMessage): Promise<unknown> {
    return new Promise((resolve, reject) => {
        let body = '';
        request.on('data', (chunk: Buffer) => {
            body += chunk.toString('utf8');
            if (body.length > MAX_BODY_BYTES) {
                reject(new Error('body too large'));
                request.destroy();
            }
        });
        request.on('end', () => {
            try {
                resolve(JSON.parse(body));
            } catch {
                reject(new Error('invalid JSON'));
            }
        });
    });
}

function broadcast(audit: Audit, event: string, data: unknown): void {
    for (const listener of audit.listeners) {
        listener.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    }
}

function launchAudit(input: {path?: unknown; model?: unknown; axes?: unknown}): Audit {
    const repositoryPath = typeof input.path === 'string' ? path.resolve(input.path) : '';
    if (!repositoryPath || !fs.existsSync(repositoryPath) || !fs.statSync(repositoryPath).isDirectory()) {
        throw new Error('The repository path is not a directory of this machine.');
    }
    const model = typeof input.model === 'string' && input.model ? input.model : 'claude-haiku-5-5';
    if (!MODEL_NAME.test(model)) {
        throw new Error('Invalid model name.');
    }
    const axes = Array.isArray(input.axes)
        ? (input.axes.filter((axis) => (AXES as readonly unknown[]).includes(axis)) as Axis[])
        : [];
    if (axes.length === 0) {
        throw new Error('Choose at least one axis.');
    }
    const args = [CLI, repositoryPath, '--model', model];
    // The CLI runs every axis by default; --axes is only passed for a subset.
    if (axes.length < AXES.length) {
        if (!IS_AXIS_CHOICE_AVAILABLE) {
            throw new Error(
                'This version of the CLI cannot run a subset of the axes: select the three axes.'
            );
        }
        args.push('--axes', axes.join(','));
    }
    const audit: Audit = {
        id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        repositoryPath,
        model,
        lines: [],
        listeners: new Set(),
        status: 'running',
        result: null,
        startedAt: Date.now(),
        endedAt: null,
        pipeline: createPipeline(axes, Date.now()),
        outcome: null
    };
    audits.set(audit.id, audit);
    rememberRepository(repositoryPath);
    notifyActivity(audit);

    const child = spawn(path.join(PROJECT_ROOT, 'node_modules', '.bin', 'tsx'), args, {
        cwd: PROJECT_ROOT,
        env: process.env,
        stdio: ['ignore', 'pipe', 'pipe']
    });
    const onLine = (line: string) => {
        if (line.trim()) {
            audit.lines.push(line);
            if (audit.lines.length > MAX_LOG_LINES) {
                audit.lines.shift();
            }
            broadcast(audit, 'line', line);
            if (advancePipeline(audit.pipeline, line, Date.now())) {
                notifyActivity(audit);
            }
            const written = /Report written: (.+)$/.exec(line);
            if (written?.[1]) {
                const runDirectory = path.dirname(path.resolve(PROJECT_ROOT, written[1].trim()));
                audit.result = {
                    repository: path.basename(path.dirname(runDirectory)),
                    run: path.basename(runDirectory)
                };
            }
        }
    };
    // A chunk can end in the middle of a line: the unfinished part waits for the next chunk.
    const readLines = (stream: NodeJS.ReadableStream) => {
        let pending = '';
        stream.setEncoding('utf8');
        stream.on('data', (chunk: string) => {
            const lines = (pending + chunk).split('\n');
            pending = lines.pop() ?? '';
            lines.forEach(onLine);
        });
        stream.on('end', () => onLine(pending));
    };
    readLines(child.stdout);
    readLines(child.stderr);
    let isEnded = false;
    const end = (code: number | null) => {
        if (isEnded) {
            return;
        }
        isEnded = true;
        audit.status = code === 0 && audit.result ? 'done' : 'failed';
        audit.endedAt = Date.now();
        if (audit.result) {
            try {
                audit.outcome = summarizeOutcome(REPORTS_ROOT, audit.result.repository, audit.result.run);
            } catch {
                // The summary is a bonus: the end of the audit is notified without it.
            }
        }
        endPipeline(audit.pipeline, audit.status === 'done', audit.endedAt);
        broadcast(audit, 'end', {status: audit.status, result: audit.result});
        notifyActivity(audit);
        for (const listener of audit.listeners) {
            listener.end();
        }
        audit.listeners.clear();
    };
    child.on('close', end);
    // The CLI could not be started (tsx missing): without this listener the error would stop the Studio.
    child.on('error', (error) => {
        onLine(`The audit could not be started: ${error.message}`);
        end(null);
    });

    return audit;
}

async function handle(request: http.IncomingMessage, response: http.ServerResponse): Promise<void> {
    if (!ALLOWED_HOSTS.has(request.headers.host ?? '')) {
        response.writeHead(421).end();
        return;
    }
    const url = new URL(request.url ?? '/', `http://${request.headers.host}`);
    let parts: string[];
    try {
        parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
    } catch {
        sendJson(response, 400, {error: 'Malformed URL.'});
        return;
    }

    if (request.method === 'GET' && url.pathname === '/') {
        sendFile(
            response,
            PAGE,
            'text/html; charset=utf-8',
            "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'"
        );
        return;
    }
    // reports/<repository>/<run>/REPORT.html: self-contained, no script allowed.
    if (
        request.method === 'GET' &&
        parts[0] === 'reports' &&
        parts.length === 4 &&
        parts[3] === 'REPORT.html'
    ) {
        const [, repository = '', run = ''] = parts;
        const filePath = path.join(REPORTS_ROOT, repository, run, 'REPORT.html');
        if (SAFE_NAME.test(repository) && SAFE_NAME.test(run) && fs.existsSync(filePath)) {
            sendFile(
                response,
                filePath,
                'text/html; charset=utf-8',
                "default-src 'none'; style-src 'unsafe-inline'; img-src data:"
            );
            return;
        }
    }
    if (request.method === 'GET' && url.pathname === '/api/runs') {
        sendJson(response, 200, {
            runs: listRuns(REPORTS_ROOT),
            repositories: readRepositories(),
            isAxisChoiceAvailable: IS_AXIS_CHOICE_AVAILABLE
        });
        return;
    }
    if (request.method === 'GET' && parts[0] === 'api' && parts[1] === 'runs' && parts.length === 4) {
        const run = readRun(REPORTS_ROOT, parts[2] ?? '', parts[3] ?? '');
        sendJson(response, run ? 200 : 404, run ?? {error: 'Run not found.'});
        return;
    }
    if (request.method === 'GET' && url.pathname === '/api/compare') {
        const repository = url.searchParams.get('repository') ?? '';
        const before = readRun(REPORTS_ROOT, repository, url.searchParams.get('before') ?? '');
        const after = readRun(REPORTS_ROOT, repository, url.searchParams.get('after') ?? '');
        if (!before || !after) {
            sendJson(response, 404, {error: 'Run not found.'});
            return;
        }
        const {findings: beforeFindings, rejectedFindings: _b, ...beforeSummary} = before;
        const {findings: afterFindings, rejectedFindings: _a, ...afterSummary} = after;
        sendJson(response, 200, {
            before: beforeSummary,
            after: afterSummary,
            ...compareFindings(beforeFindings, afterFindings)
        });
        return;
    }
    // Source lines around a finding, read from the audited repository on this machine.
    if (request.method === 'GET' && url.pathname === '/api/source') {
        const root = readRepositories()[url.searchParams.get('repository') ?? ''];
        const line = Number(url.searchParams.get('line')) || null;
        const excerpt = root ? readSourceExcerpt(root, url.searchParams.get('file') ?? '', line) : null;
        sendJson(response, excerpt ? 200 : 404, excerpt ?? {error: 'Source not available on this machine.'});
        return;
    }
    if (request.method === 'POST' && url.pathname === '/api/audits') {
        const origin = request.headers.origin ?? '';
        if (
            !ALLOWED_HOSTS.has(origin.replace(/^http:\/\//, '')) ||
            !/application\/json/.test(request.headers['content-type'] ?? '')
        ) {
            sendJson(response, 403, {error: 'Audits can only be launched from the Studio page.'});
            return;
        }
        try {
            const audit = launchAudit((await readBody(request)) as Record<string, unknown>);
            sendJson(response, 201, {id: audit.id, audit: describeAudit(audit)});
        } catch (error) {
            sendJson(response, 400, {error: (error as Error).message});
        }
        return;
    }
    if (request.method === 'GET' && url.pathname === '/api/alerts') {
        sendJson(response, 200, listAlerts(REPORTS_ROOT, readRepositories()));
        return;
    }
    if (request.method === 'GET' && url.pathname === '/api/audits') {
        sendJson(response, 200, listAudits());
        return;
    }
    if (request.method === 'GET' && url.pathname === '/api/audits/events') {
        response.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-store',
            Connection: 'keep-alive'
        });
        response.write(`event: snapshot\ndata: ${JSON.stringify(listAudits())}\n\n`);
        activityListeners.add(response);
        request.on('close', () => activityListeners.delete(response));
        return;
    }
    if (request.method === 'GET' && parts[0] === 'api' && parts[1] === 'audits' && parts[3] === 'events') {
        const audit = audits.get(parts[2] ?? '');
        if (!audit) {
            sendJson(response, 404, {error: 'Audit not found.'});
            return;
        }
        response.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-store',
            Connection: 'keep-alive'
        });
        for (const line of audit.lines) {
            response.write(`event: line\ndata: ${JSON.stringify(line)}\n\n`);
        }
        if (audit.status !== 'running') {
            response.end(
                `event: end\ndata: ${JSON.stringify({status: audit.status, result: audit.result})}\n\n`
            );
            return;
        }
        audit.listeners.add(response);
        request.on('close', () => audit.listeners.delete(response));
        return;
    }
    sendJson(response, 404, {error: 'Not found.'});
}

http.createServer((request, response) => {
    handle(request, response).catch((error: Error) => {
        if (!response.headersSent) {
            sendJson(response, 500, {error: error.message});
        }
    });
}).listen(PORT, '127.0.0.1', () => {
    console.log(`Audit Studio: http://127.0.0.1:${PORT}  (reports: ${REPORTS_ROOT})`);
});
