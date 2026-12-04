/**
 * Baseline: iterate on a past audit instead of starting from zero.
 *
 * `--baseline <report directory | findings.json>` loads the findings of a previous run. Findings that sit in a
 * file untouched since that run are carried over as they are, already verified: no agent reads that file again
 * and the verifier skips them. The axis agents only audit the files that changed (and what is not tied to one
 * file), and the verifier only judges their new findings. This is where the tokens are saved.
 *
 * Limit: a finding that depends on another file ("never imported", "no protected route") is kept as long as its
 * own file is unchanged. Run a full audit from time to time.
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {compareFindings} from './studio/runs.ts';
import type {Axis, Finding} from './types.ts';

export interface Baseline {
    commit: string;
    date: string | null;
    retained: Finding[];
    rejected: Finding[];
    /** Files added, modified or deleted since the baseline commit (committed or not). */
    changedFiles: Set<string>;
}

interface BaselineFile {
    commit?: string | null;
    date?: string;
    retained?: Finding[];
    rejected?: Finding[];
}

/** A commit hash, short or full: the value comes from a file and is passed to git as an argument. */
const COMMIT_HASH = /^[0-9a-f]{4,64}$/i;

function git(root: string, args: string[]): string | null {
    try {
        return execFileSync('git', ['-C', root, ...args], {
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'ignore'],
            maxBuffer: 64 * 1024 * 1024
        });
    } catch {
        return null;
    }
}

/** Files that differ from `commit`: committed changes, local changes and untracked files. Paths are relative to `root`. */
export function listChangedFiles(root: string, commit: string): Set<string> | null {
    const top = git(root, ['rev-parse', '--show-toplevel'])?.trim();
    const diff = git(root, ['diff', '--name-only', '-z', '--no-renames', commit]);
    const untracked = git(root, ['ls-files', '--others', '--exclude-standard', '-z']);
    if (!top || diff === null || untracked === null) {
        return null;
    }
    // `diff` paths are relative to the top of the repository, `ls-files` ones to `root`.
    const prefix = path.relative(fs.realpathSync(top), root).split(path.sep).join('/');
    const toRoot = (file: string): string | null =>
        !prefix ? file : file.startsWith(`${prefix}/`) ? file.slice(prefix.length + 1) : null;
    const changed = new Set<string>();
    for (const file of diff.split('\0').filter(Boolean)) {
        const relative = toRoot(file);
        if (relative) {
            changed.add(relative);
        }
    }
    for (const file of untracked.split('\0').filter(Boolean)) {
        changed.add(file);
    }

    return changed;
}

export function loadBaseline(source: string, root: string): Baseline {
    const resolved = path.resolve(source);
    const file =
        fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()
            ? path.join(resolved, 'findings.json')
            : resolved;
    if (!fs.existsSync(file)) {
        throw new Error(`Baseline "${source}": findings.json not found`);
    }
    let data: BaselineFile;
    try {
        data = JSON.parse(fs.readFileSync(file, 'utf8')) as BaselineFile;
    } catch (error) {
        throw new Error(`Baseline "${source}": invalid JSON (${(error as Error).message})`);
    }
    if (!Array.isArray(data.retained) || !Array.isArray(data.rejected)) {
        throw new Error(`Baseline "${source}": not a findings.json written by this tool`);
    }
    if (!data.commit) {
        throw new Error(
            `Baseline "${source}": no commit recorded, the files that changed since cannot be known`
        );
    }
    if (typeof data.commit !== 'string' || !COMMIT_HASH.test(data.commit)) {
        throw new Error(`Baseline "${source}": the recorded commit is not a commit hash`);
    }
    const changedFiles = listChangedFiles(root, data.commit);
    if (!changedFiles) {
        throw new Error(
            `Baseline "${source}": cannot compare "${root}" with commit ${data.commit} (not a git repository, or the commit is unknown)`
        );
    }

    return {
        commit: data.commit,
        date: data.date ?? null,
        retained: data.retained,
        rejected: data.rejected,
        changedFiles
    };
}

/** Note added by a previous carry-over, removed before a new one is added. */
const CARRIED_OVER_NOTE = / \(Carried over from the baseline audit of commit [^)]*\)$/;

/**
 * Baseline findings of an axis kept as they are: tied to a file that did not change. Findings about the
 * repository as a whole, built from the git history, or in a changed file are left to the agents and the
 * verifier. The final identifier is dropped, `numberFindings` assigns a new one. The status is kept: a
 * finding the baseline audit did not verify (`--no-verification`) goes to the verifier of this run.
 */
export function carryOverFindings(baseline: Baseline, axes: readonly Axis[]): Finding[] {
    return baseline.retained
        .filter(
            (finding) =>
                axes.includes(finding.axis) &&
                finding.file !== null &&
                !finding.history &&
                !baseline.changedFiles.has(finding.file)
        )
        .map((finding) => ({
            ...finding,
            id: '',
            isExtractFound: null,
            justification:
                finding.status === 'confirmed'
                    ? `${(finding.justification ?? 'Confirmed.').replace(CARRIED_OVER_NOTE, '')} (Carried over from the baseline audit of commit ${baseline.commit}: file unchanged.)`
                    : finding.justification
        }));
}

/**
 * The agents are only told not to report again in unchanged files: when one does, its finding duplicates a
 * carried-over one. Returns `findings` without those duplicates; the carried-over finding is the one kept.
 * Call it after the extract check, which normalises the file paths.
 */
export function dropBaselineDuplicates(carried: Finding[], findings: Finding[]): Finding[] {
    const kept = new Set(carried);
    const reported = findings.filter(
        (finding) => !kept.has(finding) && !finding.history && finding.status === 'unverified'
    );
    const duplicates = new Set(
        compareFindings(
            carried.filter((finding) => finding.status !== 'rejected'),
            reported
        ).persisting.map((pair) => pair.after)
    );

    return findings.filter((finding) => !duplicates.has(finding));
}

const MAX_LISTED_FILES = 300;

/** Block added to the instruction of an axis agent: restricts its work to what changed. */
export function buildBaselineInstruction(baseline: Baseline, axis: Axis): string {
    const files = [...baseline.changedFiles].sort();
    const listed = files.slice(0, MAX_LISTED_FILES).join('\n');
    const more = files.length > MAX_LISTED_FILES ? `\n… and ${files.length - MAX_LISTED_FILES} more` : '';
    const previous = (findings: Finding[]): string =>
        findings
            .filter(
                (finding) =>
                    finding.axis === axis && finding.file !== null && baseline.changedFiles.has(finding.file)
            )
            .map((finding) => `- ${finding.file}:${finding.line ?? '?'} ${finding.title}`)
            .join('\n') || '(none)';

    return `

<baseline commit="${baseline.commit}">
This is an incremental audit. The repository was already audited at commit ${baseline.commit}. The findings of that audit in files that did not change are kept by the tool: do not read those files again for the sake of re-checking them, and do not report them.
Audit only the files listed in <changed_files> below (changed or added since), read them in full, and the aspects of your checklist that are about the repository as a whole (e.g. a missing file, a configuration). Deleted files are listed too: ignore them.
Report every problem that is present now in a changed file, including one the previous audit already reported (the previous finding is dropped, so report it again if it still exists, with its current line).

<changed_files>
${listed || '(none)'}${more}
</changed_files>

<previously_reported_in_changed_files>
${previous(baseline.retained)}
</previously_reported_in_changed_files>

<previously_rejected_in_changed_files note="found false or irrelevant by the verifier: do not report them again unless the code is different now">
${previous(baseline.rejected)}
</previously_rejected_in_changed_files>
</baseline>`;
}
