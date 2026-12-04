/**
 * Static analysis with semgrep: rules written by hand that match risky code (eval of a string, unescaped
 * template output, session cookie without flags). It is one more deterministic tool of the inventory, next
 * to gitleaks and npm audit: its results are leads the Security agent checks in the code, not findings.
 */
import {execFileSync} from 'node:child_process';
import type {StaticAnalysisMatch, ToolResult} from './types.ts';

/** Rule pack of the semgrep registry, downloaded at each run: the audit needs the network for this step. */
const SEMGREP_RULES = 'p/default';
const SEMGREP_TIMEOUT_MS = 120_000;
/** Seconds semgrep may spend on one file (minified bundles) before it skips it. */
const SEMGREP_FILE_TIMEOUT_S = 20;
/** Same limit as the text files the inventory reads: semgrep skips files over 1 MB by default, without a word. */
const SEMGREP_MAX_FILE_BYTES = 5_000_000;
/** How many unread files the note names. */
const MAX_NAMED_ERRORS = 5;

/**
 * The audited repository is not trusted, so nothing it contains may hide code from the scan: `nosemgrep`
 * comments, `.gitignore` and `.semgrepignore` files are all ignored. Ignoring `.semgrepignore` also drops
 * the default list of semgrep (tests/, dist/, vendor/, *.min.js), so `.git` and `node_modules` are excluded
 * by hand. `--x-ignore-semgrepignore-files` is not a stable option: if a later semgrep drops it, the scan
 * fails and the report says semgrep did not run. Nothing about the code is sent (`--metrics=off`).
 */
export const SEMGREP_ARGUMENTS = [
    'scan',
    '--config',
    SEMGREP_RULES,
    '--metrics=off',
    '--disable-version-check',
    '--disable-nosem',
    '--no-git-ignore',
    '--x-ignore-semgrepignore-files',
    '--exclude',
    'node_modules',
    '--exclude',
    '.git',
    '--max-target-bytes',
    String(SEMGREP_MAX_FILE_BYTES),
    '--timeout',
    String(SEMGREP_FILE_TIMEOUT_S),
    '--json',
    '--quiet',
    '.'
];
const IGNORED_DIRECTORIES = new Set(['.git', 'node_modules']);

type RawEntry = Record<string, unknown>;

const asRecord = (value: unknown): RawEntry =>
    typeof value === 'object' && value !== null ? (value as RawEntry) : {};

const asList = (value: unknown): string[] =>
    Array.isArray(value) ? value.map(String) : typeof value === 'string' ? [value] : [];

/** "A03:2021 - Injection" from the categories of a rule: the 2021 edition is the one the checklist quotes. */
function pickOwasp(categories: string[]): string | null {
    return categories.find((category) => category.includes(':2021')) ?? categories[0] ?? null;
}

/** "CWE-79" from "CWE-79: Improper Neutralization of Input During Web Page Generation". */
function pickCwe(weaknesses: string[]): string | null {
    return weaknesses[0]?.match(/^CWE-\d+/)?.[0] ?? null;
}

/**
 * Reads the JSON report of `semgrep scan --json`, run from the audited root (paths are relative to it).
 * Neither the matched code nor the message of the rule is kept: semgrep writes names and strings of the
 * audited code into its messages, which would let the repository put text of its choice in the inventory
 * (or a secret in the report). The rule name, its OWASP category and its CWE say what to look for, and the
 * agent reads the line in the file.
 */
export function parseSemgrepReport(report: unknown): ToolResult<StaticAnalysisMatch> {
    const {results, errors} = asRecord(report);
    if (!Array.isArray(results)) {
        return {isAvailable: false, note: 'semgrep gave no result list', results: []};
    }
    const matches = results.flatMap((raw): StaticAnalysisMatch[] => {
        const entry = asRecord(raw);
        const extra = asRecord(entry.extra);
        const metadata = asRecord(extra.metadata);
        const file = String(entry.path ?? '').replace(/^\.\//, '');
        const line = Number(asRecord(entry.start).line);
        if (
            !file ||
            file.startsWith('/') ||
            file.split('/').includes('..') ||
            file.split('/').some((segment) => IGNORED_DIRECTORIES.has(segment)) ||
            !Number.isInteger(line)
        ) {
            return [];
        }

        return [
            {
                file,
                line,
                rule: String(entry.check_id ?? '')
                    .split('.')
                    .pop() as string,
                severity: String(extra.severity ?? 'UNKNOWN'),
                confidence: typeof metadata.confidence === 'string' ? metadata.confidence : null,
                owasp: pickOwasp(asList(metadata.owasp)),
                cwe: pickCwe(asList(metadata.cwe))
            }
        ];
    });
    matches.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.rule.localeCompare(b.rule));

    return {
        isAvailable: true,
        note: describeScanErrors(Array.isArray(errors) ? errors : []),
        results: matches
    };
}

/** Says which files semgrep could not read in full (syntax error, per-file timeout), or null when none. */
function describeScanErrors(errors: unknown[]): string | null {
    if (errors.length === 0) {
        return null;
    }
    const files = [
        ...new Set(
            errors.flatMap((error) => {
                const file = asRecord(error).path;

                return typeof file === 'string' && file ? [file.replace(/^\.\//, '')] : [];
            })
        )
    ];
    const named = files.slice(0, MAX_NAMED_ERRORS).join(', ');
    const rest = files.length > MAX_NAMED_ERRORS ? ` and ${files.length - MAX_NAMED_ERRORS} more` : '';

    return `semgrep reported ${errors.length} error(s), its scan may be incomplete${named ? ` (${named}${rest})` : ''}`;
}

export function describeSemgrepFailure(error: unknown): string {
    const failure = error as NodeJS.ErrnoException & {status?: number | null};
    if (failure.code === 'ENOENT') {
        return 'semgrep is not installed on this machine';
    }
    if (failure.code === 'ETIMEDOUT') {
        return `semgrep was stopped after ${Math.round(SEMGREP_TIMEOUT_MS / 1000)} s (timeout)`;
    }
    if (failure.code === 'ENOBUFS') {
        return 'semgrep gave a report too large to read';
    }
    if (error instanceof SyntaxError) {
        return 'semgrep gave a report that is not valid JSON';
    }
    if (typeof failure.status === 'number') {
        return `semgrep failed with exit code ${failure.status} (it downloads its rules: without network it cannot run)`;
    }

    return `semgrep failed: ${(error as Error).message}`;
}

/** Runs semgrep on the audited files, from the audited root: the paths of its report are relative to it. */
export function runSemgrep(root: string): ToolResult<StaticAnalysisMatch> {
    try {
        const output = execFileSync('semgrep', SEMGREP_ARGUMENTS, {
            cwd: root,
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'ignore'],
            timeout: SEMGREP_TIMEOUT_MS,
            maxBuffer: 64 * 1024 * 1024
        });

        return parseSemgrepReport(JSON.parse(output));
    } catch (error) {
        return {isAvailable: false, note: describeSemgrepFailure(error), results: []};
    }
}

/** Section of the inventory given to the agents. */
export function formatSemgrepSection(semgrep: ToolResult<StaticAnalysisMatch>): string[] {
    if (!semgrep.isAvailable) {
        return [`Not run: ${semgrep.note}.`];
    }
    const lines: string[] = [];
    if (semgrep.note) {
        lines.push(`Note: ${semgrep.note}.`);
    }
    if (semgrep.results.length === 0) {
        lines.push('No rule matched (which does not prove the code is safe: semgrep only knows its rules).');

        return lines;
    }
    lines.push(
        'Leads to check in the code, not findings: a rule can match safe code, and several rules can match the same line for one problem. semgrep misses what its rules do not describe (it follows no data across files). Each line gives the place, the rule and what it is about: read the code there.'
    );
    for (const match of semgrep.results) {
        const references = [match.owasp ? `OWASP ${match.owasp}` : null, match.cwe]
            .filter(Boolean)
            .join(', ');
        const level = match.confidence ? `${match.severity}, confidence ${match.confidence}` : match.severity;
        lines.push(
            `- ${match.file}:${match.line} — ${match.rule} (${level}${references ? `; ${references}` : ''})`
        );
    }

    return lines;
}
