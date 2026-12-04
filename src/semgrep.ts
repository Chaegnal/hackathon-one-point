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
const MAX_MESSAGE_LENGTH = 300;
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

function shorten(message: string): string {
    const text = message.replace(/\s+/g, ' ').trim();

    return text.length > MAX_MESSAGE_LENGTH ? `${text.slice(0, MAX_MESSAGE_LENGTH - 1)}…` : text;
}

/**
 * Reads the JSON report of `semgrep scan --json`, run from the audited root (paths are relative to it).
 * The matched code is not kept: the agent reads it in the file, and the audit must not copy a secret.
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
            file.startsWith('..') ||
            file.startsWith('/') ||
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
                cwe: pickCwe(asList(metadata.cwe)),
                message: shorten(String(extra.message ?? ''))
            }
        ];
    });
    matches.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.rule.localeCompare(b.rule));
    const errorCount = Array.isArray(errors) ? errors.length : 0;

    return {
        isAvailable: true,
        note: errorCount > 0 ? `semgrep reported ${errorCount} error(s): its scan may be incomplete` : null,
        results: matches
    };
}

function describeSemgrepFailure(error: unknown): string {
    const failure = error as NodeJS.ErrnoException;
    if (failure.code === 'ENOENT') {
        return 'semgrep is not installed on this machine';
    }
    if (failure.code === 'ETIMEDOUT') {
        return `semgrep was stopped after ${Math.round(SEMGREP_TIMEOUT_MS / 1000)} s (timeout)`;
    }

    return 'semgrep failed (it downloads its rules: check the network)';
}

/**
 * Runs semgrep on the audited files. The audited repository is not trusted: its `nosemgrep` comments and
 * its .gitignore do not hide code from the scan. Nothing about the code is sent (`--metrics=off`).
 */
export function runSemgrep(root: string): ToolResult<StaticAnalysisMatch> {
    try {
        const output = execFileSync(
            'semgrep',
            [
                'scan',
                '--config',
                SEMGREP_RULES,
                '--metrics=off',
                '--disable-version-check',
                '--disable-nosem',
                '--no-git-ignore',
                '--exclude',
                'node_modules',
                '--timeout',
                String(SEMGREP_FILE_TIMEOUT_S),
                '--json',
                '--quiet',
                '.'
            ],
            {
                cwd: root,
                encoding: 'utf8',
                stdio: ['ignore', 'pipe', 'ignore'],
                timeout: SEMGREP_TIMEOUT_MS,
                maxBuffer: 64 * 1024 * 1024
            }
        );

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
        'Leads to check in the code, not findings: a rule can match safe code, and several rules can match the same line for one problem. semgrep misses what its rules do not describe (it follows no data across files).'
    );
    for (const match of semgrep.results) {
        const references = [match.owasp ? `OWASP ${match.owasp}` : null, match.cwe]
            .filter(Boolean)
            .join(', ');
        const level = match.confidence ? `${match.severity}, confidence ${match.confidence}` : match.severity;
        lines.push(
            `- ${match.file}:${match.line} — ${match.rule} (${level}${references ? `; ${references}` : ''}) — ${match.message}`
        );
    }

    return lines;
}
