/**
 * Audit Studio — reading of the local report directories.
 *
 * The reports/ folder is the database: one directory per run, written by the
 * CLI (findings.json, REPORT.html, traces/). Nothing here calls a model or the
 * network.
 */
import fs from 'node:fs';
import path from 'node:path';
import {AXES, SEVERITIES, type Axis, type Finding, type Severity} from '../types.ts';

/** Directory and run names accepted in URLs: no separator, no "..". */
export const SAFE_NAME = /^[\w][\w.-]*$/;

/** Price per million tokens, in dollars, to estimate the cost of a run. Cache writes cost 1.25× the input. */
const PRICES: {pattern: RegExp; input: number; output: number; cacheRead: number}[] = [
    {pattern: /haiku/, input: 0.1, output: 0.5, cacheRead: 0.01},
    {pattern: /sonnet/, input: 2, output: 10, cacheRead: 0.1},
    {pattern: /opus/, input: 4, output: 20, cacheRead: 0.2},
    {pattern: /fable|mythos/, input: 8, output: 40, cacheRead: 0.2}
];

/** Penalty of a finding by severity, used for the A–E grade of an axis. */
export const PENALTIES: Record<Severity, number> = {critical: 10, major: 4, minor: 1};
/** Highest penalty for each grade; above the last one, the grade is E. */
export const GRADE_LIMITS: [string, number][] = [
    ['A', 2],
    ['B', 8],
    ['C', 20],
    ['D', 40]
];

export type Counts = Record<Severity, number>;

export interface Usage {
    requests: number;
    inputTokens: number;
    outputTokens: number;
    cacheReadTokens: number;
    cacheWriteTokens: number;
    durationMs: number;
}

export interface RunSummary {
    repository: string;
    run: string;
    date: string;
    model: string;
    commit: string | null;
    release: string | null;
    axes: Record<Axis, {counts: Counts; grade: string; penalty: number}>;
    total: number;
    rejected: number;
    usage: Usage;
    /** Estimated cost in dollars, or null for an unknown model. */
    cost: number | null;
    hasHtml: boolean;
    gate: Gate;
}

export interface RunDetail extends RunSummary {
    findings: Finding[];
    rejectedFindings: Finding[];
}

interface FindingsFile {
    repository: string;
    commit: string | null;
    release: string | null;
    date: string;
    model: string;
    retained: Finding[];
    rejected: Finding[];
}

export function emptyCounts(): Counts {
    return {critical: 0, major: 0, minor: 0};
}

export function grade(counts: Counts): {grade: string; penalty: number} {
    const penalty = SEVERITIES.reduce((sum, severity) => sum + counts[severity] * PENALTIES[severity], 0);
    const found = GRADE_LIMITS.find(([, limit]) => penalty <= limit);

    return {grade: found ? found[0] : 'E', penalty};
}

export interface Gate {
    passed: boolean;
    /** Plain-language reasons why the gate failed, empty when it passed. */
    reasons: string[];
}

const AXIS_LABELS: Record<Axis, string> = {
    accessibility: 'Accessibility',
    security: 'Security',
    'green-it': 'Green IT'
};

/** Quality gate: no critical finding, and no axis graded below C. */
export function qualityGate(axes: RunSummary['axes']): Gate {
    const reasons: string[] = [];
    const critical = AXES.reduce((sum, axis) => sum + axes[axis].counts.critical, 0);
    if (critical > 0) {
        reasons.push(`${critical} critical finding${critical > 1 ? 's' : ''} (0 allowed)`);
    }
    for (const axis of AXES) {
        if (axes[axis].grade > 'C') {
            reasons.push(`${AXIS_LABELS[axis]} graded ${axes[axis].grade} (C or better required)`);
        }
    }

    return {passed: reasons.length === 0, reasons};
}

export function estimateCost(model: string, usage: Usage): number | null {
    const price = PRICES.find((candidate) => candidate.pattern.test(model));
    if (!price) {
        return null;
    }

    return (
        (usage.inputTokens * price.input +
            usage.cacheWriteTokens * price.input * 1.25 +
            usage.cacheReadTokens * price.cacheRead +
            usage.outputTokens * price.output) /
        1_000_000
    );
}

function readUsage(runDirectory: string): Usage {
    const usage: Usage = {
        requests: 0,
        inputTokens: 0,
        outputTokens: 0,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        durationMs: 0
    };
    const tracesDirectory = path.join(runDirectory, 'traces');
    if (!fs.existsSync(tracesDirectory)) {
        return usage;
    }
    let longestAxis = 0;
    let verification = 0;
    for (const name of fs.readdirSync(tracesDirectory).filter((file) => file.endsWith('.json'))) {
        try {
            const trace = JSON.parse(fs.readFileSync(path.join(tracesDirectory, name), 'utf8'));
            const traceUsage = trace.usage ?? {};
            usage.requests += traceUsage.requests ?? 0;
            usage.inputTokens += traceUsage.inputTokens ?? 0;
            usage.outputTokens += traceUsage.outputTokens ?? 0;
            usage.cacheReadTokens += traceUsage.cacheReadTokens ?? 0;
            usage.cacheWriteTokens += traceUsage.cacheWriteTokens ?? 0;
            // Axis agents run in parallel, then the verifiers: the duration is the longest axis plus the verifiers.
            if (name.startsWith('axis-')) {
                longestAxis = Math.max(longestAxis, trace.durationMs ?? 0);
            } else {
                verification = Math.max(verification, trace.durationMs ?? 0);
            }
        } catch {
            // An unreadable trace does not prevent the run from being listed.
        }
    }
    usage.durationMs = longestAxis + verification;

    return usage;
}

function summarize(reportsRoot: string, repository: string, run: string): RunDetail | null {
    const runDirectory = path.join(reportsRoot, repository, run);
    const findingsPath = path.join(runDirectory, 'findings.json');
    if (!fs.existsSync(findingsPath)) {
        return null;
    }
    let data: FindingsFile;
    try {
        data = JSON.parse(fs.readFileSync(findingsPath, 'utf8'));
    } catch {
        return null;
    }
    // Older reports store the line as a string.
    const normalize = (findings: unknown): Finding[] =>
        (Array.isArray(findings) ? (findings as Finding[]) : []).map((finding) => ({
            ...finding,
            line: finding.line === null || finding.line === undefined ? null : Number(finding.line) || null
        }));
    const retained = normalize(data.retained);
    const rejected = normalize(data.rejected);
    const axes = Object.fromEntries(
        AXES.map((axis) => {
            const counts = emptyCounts();
            for (const finding of retained.filter((candidate) => candidate.axis === axis)) {
                if (SEVERITIES.includes(finding.severity)) {
                    counts[finding.severity]++;
                }
            }
            return [axis, {counts, ...grade(counts)}];
        })
    ) as RunSummary['axes'];
    const usage = readUsage(runDirectory);

    return {
        repository,
        run,
        date: data.date ?? run,
        model: data.model ?? 'unknown',
        commit: data.commit ?? null,
        release: data.release ?? null,
        axes,
        total: retained.length,
        rejected: rejected.length,
        usage,
        cost: estimateCost(data.model ?? '', usage),
        hasHtml: fs.existsSync(path.join(runDirectory, 'REPORT.html')),
        gate: qualityGate(axes),
        findings: retained,
        rejectedFindings: rejected
    };
}

/** Every run of the reports folder, most recent first. */
export function listRuns(reportsRoot: string): RunSummary[] {
    if (!fs.existsSync(reportsRoot)) {
        return [];
    }
    const runs: RunSummary[] = [];
    for (const repository of fs.readdirSync(reportsRoot)) {
        const repositoryDirectory = path.join(reportsRoot, repository);
        if (!SAFE_NAME.test(repository) || !fs.statSync(repositoryDirectory).isDirectory()) {
            continue;
        }
        for (const run of fs.readdirSync(repositoryDirectory)) {
            if (!SAFE_NAME.test(run)) {
                continue;
            }
            const detail = summarize(reportsRoot, repository, run);
            if (detail) {
                const {findings: _findings, rejectedFindings: _rejected, ...summary} = detail;
                runs.push(summary);
            }
        }
    }

    return runs.sort((a, b) => b.date.localeCompare(a.date));
}

export function readRun(reportsRoot: string, repository: string, run: string): RunDetail | null {
    if (!SAFE_NAME.test(repository) || !SAFE_NAME.test(run)) {
        return null;
    }

    return summarize(reportsRoot, repository, run);
}

// ---------------------------------------------------------------------------
// Comparison of two runs of the same repository

const STOP_WORDS = new Set([
    'the',
    'a',
    'an',
    'of',
    'on',
    'in',
    'to',
    'for',
    'and',
    'or',
    'with',
    'without',
    'no',
    'is',
    'are',
    'by',
    'at',
    'from'
]);

function words(text: string): Set<string> {
    return new Set(
        text
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter((word) => word.length > 1 && !STOP_WORDS.has(word))
    );
}

/** Similarity of two findings: 0 when they cannot be the same problem, up to 1. */
export function similarity(a: Finding, b: Finding): number {
    if (a.axis !== b.axis || (a.file ?? '') !== (b.file ?? '')) {
        return 0;
    }
    const left = words(`${a.title} ${a.rule ?? ''}`);
    const right = words(`${b.title} ${b.rule ?? ''}`);
    const shared = [...left].filter((word) => right.has(word)).length;
    const union = new Set([...left, ...right]).size || 1;
    const closeLines = a.line !== null && b.line !== null && Math.abs((a.line ?? 0) - (b.line ?? 0)) <= 3;
    const sameExtract = Boolean(a.extract && b.extract && a.extract.trim() === b.extract.trim());

    return shared / union + (closeLines ? 0.3 : 0) + (sameExtract ? 0.5 : 0);
}

/** Above this score, two findings of two runs are taken as the same problem. */
const SAME_PROBLEM = 0.45;

export interface Comparison {
    before: RunSummary;
    after: RunSummary;
    fixed: Finding[];
    added: Finding[];
    persisting: {before: Finding; after: Finding}[];
}

/** What changed between two runs: problems fixed, new problems, problems still there. */
export function compareFindings(before: Finding[], after: Finding[]): Omit<Comparison, 'before' | 'after'> {
    const pairs: {before: Finding; after: Finding; score: number}[] = [];
    for (const old of before) {
        for (const current of after) {
            const score = similarity(old, current);
            if (score >= SAME_PROBLEM) {
                pairs.push({before: old, after: current, score});
            }
        }
    }
    // Best pairs first, each finding in one pair at most.
    pairs.sort((a, b) => b.score - a.score);
    const usedBefore = new Set<Finding>();
    const usedAfter = new Set<Finding>();
    const persisting: {before: Finding; after: Finding}[] = [];
    for (const pair of pairs) {
        if (usedBefore.has(pair.before) || usedAfter.has(pair.after)) {
            continue;
        }
        usedBefore.add(pair.before);
        usedAfter.add(pair.after);
        persisting.push({before: pair.before, after: pair.after});
    }

    return {
        fixed: before.filter((finding) => !usedBefore.has(finding)),
        added: after.filter((finding) => !usedAfter.has(finding)),
        persisting
    };
}

// ---------------------------------------------------------------------------
// Source excerpt around a finding

/** Lines shown before and after the line of a finding. */
const CONTEXT_LINES = 6;
const MAX_SOURCE_BYTES = 2_000_000;

export interface SourceExcerpt {
    file: string;
    start: number;
    lines: string[];
}

/** Lines around `line` in `file`, read inside `repositoryRoot` only; null when outside or unreadable. */
export function readSourceExcerpt(
    repositoryRoot: string,
    file: string,
    line: number | null
): SourceExcerpt | null {
    try {
        // Real paths: a symbolic link of the repository must not lead outside of it.
        const root = fs.realpathSync(repositoryRoot);
        const filePath = fs.realpathSync(path.resolve(root, file));
        if (!filePath.startsWith(root + path.sep)) {
            return null;
        }
        const stat = fs.statSync(filePath);
        if (!stat.isFile() || stat.size > MAX_SOURCE_BYTES) {
            return null;
        }
        const all = fs.readFileSync(filePath, 'utf8').split('\n');
        if (all.slice(0, 50).some((text) => text.includes('\u0000'))) {
            return null;
        }
        const center = line && line > 0 ? Math.min(line, all.length) : 1;
        const start = Math.max(1, center - CONTEXT_LINES);

        return {
            file,
            start,
            lines: all.slice(start - 1, center + CONTEXT_LINES).map((text) => text.slice(0, 400))
        };
    } catch {
        return null;
    }
}
