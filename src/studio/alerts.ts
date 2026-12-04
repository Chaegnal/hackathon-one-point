/**
 * Audit Studio — alerts: what deserves the user's attention in the runs of reports/.
 *
 * Every alert comes from the latest run of a repository and says what to do
 * next: a regression since the previous run, an incomplete audit, a committed
 * secret, or an audit older than the code. The summary of a finished audit uses
 * the same comparison, so the end notification says what changed. Nothing here
 * calls a model or the network; git is only read, for the outdated audits.
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {AXES, AXIS_LABELS, type Axis, type Finding} from '../types.ts';
import {compareFindings, listRuns, readRun, type RunDetail, type RunSummary} from './runs.ts';

export type AlertLevel = 'critical' | 'warning' | 'info';

export interface Alert {
    /** Stable for a run: a dismissed alert comes back only with a new run. */
    id: string;
    repository: string;
    run: string;
    kind: 'regression' | 'incomplete' | 'secret' | 'outdated';
    level: AlertLevel;
    title: string;
    detail: string;
    /** Where to act: a Studio route (#/…) or the report of the run. */
    action: {label: string; href: string};
}

/** What changed in a finished audit, compared with the previous run of the repository. */
export interface RunOutcome {
    repository: string;
    run: string;
    gatePassed: boolean;
    /** null for the first audit of a repository. */
    previousGatePassed: boolean | null;
    critical: number;
    newCritical: number;
    added: number;
    fixed: number;
    gradeChanges: {axis: Axis; label: string; before: string; after: string}[];
    failedAxes: string[];
}

/** Reads how many commits the repository has after the audited one; null when it cannot be told. */
export type CommitsSince = (repositoryRoot: string, commit: string) => number | null;

export const gitCommitsSince: CommitsSince = (repositoryRoot, commit) => {
    try {
        const count = execFileSync('git', ['-C', repositoryRoot, 'rev-list', '--count', `${commit}..HEAD`], {
            encoding: 'utf8',
            timeout: 3000,
            stdio: ['ignore', 'pipe', 'ignore']
        });

        return Number(count.trim());
    } catch {
        // Not a git repository, or the audited commit is unknown here: no alert rather than a wrong one.
        return null;
    }
};

const SECRET_WORDS = /secret|api key|apikey|token|credential|password|private key/i;
/** A secret written in the repository, not one used by a workflow or held at run time. */
const COMMITTED = /committed|hard-?coded|plain text|\.env\b/i;

/** Axis agents that stopped on an error: their axis is incomplete. */
export function failedAxes(reportsRoot: string, repository: string, run: string): string[] {
    const tracesDirectory = path.join(reportsRoot, repository, run, 'traces');
    if (!fs.existsSync(tracesDirectory)) {
        return [];
    }

    return AXES.filter((axis) => {
        try {
            const trace = JSON.parse(
                fs.readFileSync(path.join(tracesDirectory, `axis-${axis}.json`), 'utf8')
            );

            return trace.stopReason === 'error';
        } catch {
            return false;
        }
    }).map((axis) => AXIS_LABELS[axis]);
}

/** Critical findings about a committed secret, in the files or in the git history. */
function secretFindings(findings: Finding[]): Finding[] {
    return findings.filter(
        (finding) =>
            finding.history !== undefined ||
            (finding.severity === 'critical' &&
                SECRET_WORDS.test(finding.title) &&
                (COMMITTED.test(finding.title) || /CWE-798/.test(finding.rule)))
    );
}

/** The run before `run` in its repository, read in full. `runs` is the output of listRuns: most recent first. */
function previousRun(
    reportsRoot: string,
    repository: string,
    run: string,
    runs: RunSummary[]
): RunDetail | null {
    const ofRepository = runs.filter((candidate) => candidate.repository === repository);
    const index = ofRepository.findIndex((candidate) => candidate.run === run);
    const previous = index >= 0 ? ofRepository[index + 1] : undefined;

    return previous ? readRun(reportsRoot, repository, previous.run) : null;
}

export function summarizeOutcome(reportsRoot: string, repository: string, run: string): RunOutcome | null {
    const current = readRun(reportsRoot, repository, run);
    if (!current) {
        return null;
    }

    return compareWithPrevious(
        reportsRoot,
        current,
        previousRun(reportsRoot, repository, run, listRuns(reportsRoot))
    );
}

function compareWithPrevious(
    reportsRoot: string,
    current: RunDetail,
    previous: RunDetail | null
): RunOutcome {
    const {repository, run} = current;
    const comparison = previous ? compareFindings(previous.findings, current.findings) : null;
    const gradeChanges = previous
        ? AXES.filter((axis) => previous.axes[axis].grade !== current.axes[axis].grade).map((axis) => ({
              axis,
              label: AXIS_LABELS[axis],
              before: previous.axes[axis].grade,
              after: current.axes[axis].grade
          }))
        : [];

    return {
        repository,
        run,
        gatePassed: current.gate.passed,
        previousGatePassed: previous ? previous.gate.passed : null,
        critical: AXES.reduce((sum, axis) => sum + current.axes[axis].counts.critical, 0),
        newCritical: comparison
            ? comparison.added.filter((finding) => finding.severity === 'critical').length
            : 0,
        added: comparison ? comparison.added.length : 0,
        fixed: comparison ? comparison.fixed.length : 0,
        gradeChanges,
        failedAxes: failedAxes(reportsRoot, repository, run)
    };
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
const enumeration = new Intl.ListFormat('en', {type: 'conjunction'});
const route = (...parts: string[]) => `#/${parts.map(encodeURIComponent).join('/')}`;

/** The alerts of the latest run of every repository, most serious first. */
export function listAlerts(
    reportsRoot: string,
    repositoryRoots: Record<string, string>,
    commitsSince: CommitsSince = gitCommitsSince
): Alert[] {
    // Read once: listing the runs parses every findings.json of the reports folder.
    const runs = listRuns(reportsRoot);
    const latest = new Map<string, string>();
    for (const run of runs) {
        if (!latest.has(run.repository)) {
            latest.set(run.repository, run.run);
        }
    }
    const alerts: Alert[] = [];
    for (const [repository, run] of latest) {
        const current = readRun(reportsRoot, repository, run);
        if (!current) {
            continue;
        }
        const id = (kind: Alert['kind']) => `${repository}/${run}/${kind}`;
        const previous = previousRun(reportsRoot, repository, run, runs);
        const outcome = compareWithPrevious(reportsRoot, current, previous);

        const drops = outcome.gradeChanges.filter((change) => change.after > change.before);
        const gateLost = outcome.previousGatePassed === true && !outcome.gatePassed;
        if (previous && (outcome.newCritical > 0 || drops.length > 0 || gateLost)) {
            const parts = [
                outcome.newCritical > 0 ? `${plural(outcome.newCritical, 'new critical problem')}` : '',
                ...drops.map((change) => `${change.label} ${change.before} → ${change.after}`),
                gateLost ? 'the quality gate no longer passes' : ''
            ].filter(Boolean);
            alerts.push({
                id: id('regression'),
                repository,
                run,
                kind: 'regression',
                level: outcome.newCritical > 0 || gateLost ? 'critical' : 'warning',
                title: 'Regression since the previous audit',
                detail: `${parts.join(', ')}.`,
                action: {label: 'See what changed', href: route('compare', repository, previous.run, run)}
            });
        }

        if (outcome.failedAxes.length > 0) {
            alerts.push({
                id: id('incomplete'),
                repository,
                run,
                kind: 'incomplete',
                level: 'warning',
                title: 'Incomplete audit',
                detail: `${
                    outcome.failedAxes.length === 1
                        ? `The ${outcome.failedAxes[0]} agent failed: its grade only counts`
                        : `The ${enumeration.format(outcome.failedAxes)} agents failed: their grades only count`
                } the problems found before the error.`,
                action: {label: 'Audit again', href: route('new', repository)}
            });
        }

        const secrets = secretFindings(current.findings);
        if (secrets.length > 0) {
            alerts.push({
                id: id('secret'),
                repository,
                run,
                kind: 'secret',
                level: 'critical',
                title: secrets.length === 1 ? 'Secret committed' : `${secrets.length} secrets committed`,
                detail: `${secrets[0]!.title}${secrets.length > 1 ? ` (and ${secrets.length - 1} more)` : ''}. Revoke what was exposed, then remove it from the files and from the git history.`,
                action: {label: 'See the problems', href: route('project', repository, run)}
            });
        }

        const root = repositoryRoots[repository];
        const since = root && current.commit ? commitsSince(root, current.commit) : null;
        if (since !== null && since > 0) {
            alerts.push({
                id: id('outdated'),
                repository,
                run,
                kind: 'outdated',
                level: 'info',
                title: 'Audit older than the code',
                detail: `${plural(since, 'commit')} since the audited commit ${current.commit}: the results may no longer match the code.`,
                action: {label: 'Audit again', href: route('new', repository)}
            });
        }
    }
    const rank: Record<AlertLevel, number> = {critical: 0, warning: 1, info: 2};

    return alerts.sort((a, b) => rank[a.level] - rank[b.level]);
}
