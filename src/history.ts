/**
 * Secrets of the git history, as findings.
 *
 * `gitleaks git` finds secrets in commits whose files no longer hold them. No
 * current file proves them, so no axis agent can report one: they are built
 * here by code. They are findings like the others, and not a table of their
 * own, for two reasons: they are counted in the Security grade and in the
 * quality gate of the studio, and the contradicting agent gives a verdict on
 * each one — a false positive of gitleaks on a deleted file is rejected
 * instead of reaching the report with the advice to revoke a secret.
 *
 * The verifier cannot open these files with `read_file`: `read_history_file`
 * shows it the file as it was in the commit, with the secret masked, which is
 * enough to tell a real credential from an example or a test fixture.
 */
import {betaZodTool} from '@anthropic-ai/sdk/helpers/beta/zod';
import {z} from 'zod';
import {readHistoryLines, shortCommit} from './inventory.ts';
import {maskSecrets} from './secrets.ts';
import type {AgentTool, Finding, Inventory, Journal} from './types.ts';

/** CWE-798 (hard-coded credentials) belongs to this OWASP Top 10 2021 category. */
const HISTORY_LEAK_RULE = 'OWASP A07:2021 – Identification and Authentication Failures';
/** Lines shown before and after the line of the secret. */
const CONTEXT_LINES = 25;
const MAX_CHARACTERS_PER_LINE = 400;

/** Quotes a path for a POSIX shell, so that a space or a `;` in a file name cannot break a copied command. */
export function shellQuote(value: string): string {
    return /^[\w@%+=:,./-]+$/.test(value) ? value : `'${value.replaceAll("'", "'\\''")}'`;
}

/**
 * One Security finding per secret of the history. Severity "critical": the scale of the audit puts a leak
 * of secrets there, and the history of a public repository is readable by anyone who clones it. The
 * verifier may lower it or reject the finding.
 */
export function historyLeakFindings(inventory: Inventory): Finding[] {
    return inventory.gitleaksHistory.results.map((leak) => ({
        id: '',
        axis: 'security' as const,
        severity: 'critical' as const,
        title: `Secret removed from the files but still readable in the git history (${leak.rule})`,
        file: leak.file,
        line: leak.line,
        extract: null,
        rule: HISTORY_LEAK_RULE,
        description: `${leak.description}, committed on ${leak.date} and deleted since. A later commit does not erase it: anyone who can clone the repository reads it in commit ${shortCommit(leak.commit)}.`,
        fix_code: `# 1. revoke the secret and replace it at its provider: this is what stops the leak\n# 2. then remove the file from every commit, and force-push once every clone is warned\ngit filter-repo --invert-paths --path ${shellQuote(leak.gitPath)}`,
        fix_note:
            'Revoking comes first: rewriting the history changes nothing as long as the secret is valid, and forks, clones and CI caches keep the old commits.',
        new_dependency: null,
        status: 'unverified' as const,
        isExtractFound: null,
        justification: null,
        history: {commit: leak.commit, date: leak.date, gitPath: leak.gitPath}
    }));
}

/**
 * Read tool given to the verifier for the findings of the history: the file as it was in the commit that
 * added the secret. Only the commits and paths of the scan can be read, and the value of the secrets is
 * masked, like everywhere else the audit writes.
 */
export function createHistoryTools(inventory: Inventory, findings: Finding[], journal: Journal): AgentTool[] {
    const readHistoryFile = betaZodTool({
        name: 'read_history_file',
        description:
            'Reads a file deleted from the repository, as it was in the commit that added the secret. For the findings whose file no longer exists: "read_file" cannot open them. Each line is prefixed with its number and a tab. The value of the secrets is masked (abc*****): judge the line from its context, not from the value.',
        inputSchema: z.object({
            id: z.string().describe('Identifier of the finding, as given in the list (e.g. "C7").')
        }),
        run: async (input) => {
            const trace = (result: string): string => {
                journal({type: 'tool', tool: 'read_history_file', input, characters: result.length});

                return result;
            };
            const finding = findings.find((candidate) => candidate.id === input.id.trim());
            if (!finding?.history) {
                const validIds = findings
                    .filter((candidate) => candidate.history)
                    .map((candidate) => candidate.id)
                    .join(', ');

                return trace(
                    `Error: "${input.id}" is not a finding of the git history. Valid identifiers: ${validIds || 'none'}.`
                );
            }
            const {commit, gitPath} = finding.history;
            const lines = readHistoryLines(inventory.root, commit, gitPath);
            if (lines === null) {
                return trace(`Error: git cannot read "${gitPath}" in commit ${shortCommit(commit)}.`);
            }
            const center = finding.line ?? 1;
            const start = Math.max(1, center - CONTEXT_LINES);
            const end = Math.min(lines.length, center + CONTEXT_LINES);
            const body = lines
                .slice(start - 1, end)
                .map(
                    (line, index) =>
                        `${start + index}\t${maskSecrets(line).slice(0, MAX_CHARACTERS_PER_LINE)}`
                )
                .join('\n');

            return trace(
                `${gitPath} in commit ${shortCommit(commit)} (${lines.length} lines in total), lines ${start} to ${end}:\n${body}`
            );
        }
    });

    return [readHistoryFile];
}
