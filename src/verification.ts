/**
 * Step 3 — Verification of the findings, in two stages.
 *
 * 1. Deterministic check: does the quoted file exist? is the extract in it?
 *    If so, the line number is realigned on the extract.
 * 2. Contradicting agent: it reads the code again and confirms or rejects each
 *    finding. Findings are grouped by file, all axes together, which also
 *    lets it spot duplicates.
 */
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import {betaZodTool} from '@anthropic-ai/sdk/helpers/beta/zod';
import {cleanToolInput, runAgent} from './agents.ts';
import {createHistoryTools} from './history.ts';
import {findFile, formatNpmAuditSection, readLines, shortCommit} from './inventory.ts';
import {VERIFIER_SYSTEM_PROMPT} from './prompts.ts';
import {createReadTools} from './tools.ts';
import {
    AXIS_LABELS,
    VerdictSchema,
    emptyUsage,
    type Config,
    type Finding,
    type Inventory,
    type Trace
} from './types.ts';

/** Below this length, an extract is too short to be searched reliably. */
const MIN_EXTRACT_LENGTH = 4;
/**
 * When the extract is longer than the line (the agent copied several lines),
 * the line must cover at least this share of the extract to count as a match.
 * Without it, any short line such as `</div>` would validate an invented extract.
 */
const MIN_LINE_COVERAGE = 0.5;
const VERIFICATION_CONCURRENCY = 4;
const REPOSITORY_GROUP = '(repository)';
/** The findings of the git history are verified together, by one agent that can read past commits. */
const HISTORY_GROUP = '(git history)';

const normalizeWhitespace = (text: string): string => text.replace(/\s+/g, ' ').trim();

function isExtractOnLine(extract: string, line: string): boolean {
    if (line.length < MIN_EXTRACT_LENGTH) {
        return false;
    }
    if (line.includes(extract)) {
        return true;
    }

    return extract.includes(line) && line.length >= extract.length * MIN_LINE_COVERAGE;
}

/** Deterministic check: mutates the findings in place. */
export function checkExtracts(inventory: Inventory, findings: Finding[]): void {
    for (const finding of findings) {
        // A finding of the git history quotes a file that no longer exists: there is nothing to check here.
        if (finding.file === null || finding.history) {
            continue;
        }
        const file = findFile(inventory, finding.file);
        if (!file) {
            finding.status = 'rejected';
            finding.justification = `Automatic rejection: the file "${finding.file}" does not exist in the repository.`;
            continue;
        }
        finding.file = file.path;
        const lines = readLines(inventory, file.path);
        // Binary file (e.g. an image that is too heavy): there is no extract to check.
        if (lines === null) {
            continue;
        }
        if (finding.line !== null && (finding.line < 1 || finding.line > lines.length)) {
            finding.line = null;
        }
        const extract = normalizeWhitespace(finding.extract ?? '');
        if (extract.length < MIN_EXTRACT_LENGTH) {
            continue;
        }

        const matchingLines: number[] = [];
        lines.forEach((line, index) => {
            if (isExtractOnLine(extract, normalizeWhitespace(line))) {
                matchingLines.push(index + 1);
            }
        });
        finding.isExtractFound = matchingLines.length > 0;
        if (matchingLines.length > 0) {
            const reference = finding.line ?? matchingLines[0]!;
            finding.line = matchingLines.reduce((closest, candidate) =>
                Math.abs(candidate - reference) < Math.abs(closest - reference) ? candidate : closest
            );
        }
    }
}

/** Words that come with package names in a `new_dependency` value without naming a package. */
const DEPENDENCY_FILLER_WORDS = new Set(['and', 'or', 'the', 'npm', 'yarn', 'pnpm', 'install', 'add', 'i']);

/**
 * Package names quoted in a `new_dependency` value, in lower case and without their version: "npm install
 * helmet@7", "express-rate-limit and helmet" or "helmet, cors (npm)". A scope keeps its leading "@".
 */
export function parseDependencyNames(value: string): string[] {
    return value
        .toLowerCase()
        .split(/[\s,;+]+/)
        .filter(
            (word) =>
                word && !DEPENDENCY_FILLER_WORDS.has(word) && !word.startsWith('-') && !word.startsWith('(')
        )
        .map((word) => {
            const versionAt = word.indexOf('@', 1);

            return versionAt > 0 ? word.slice(0, versionAt) : word;
        });
}

/**
 * Deterministic check: a fix does not add a dependency that a package.json of the repository already
 * declares. The declared names are dropped from the value, which is cleared when none is left. Mutates the
 * findings in place.
 */
export function checkNewDependencies(inventory: Inventory, findings: Finding[]): void {
    const declared = new Set(
        inventory.manifests.flatMap((manifest) =>
            [...Object.keys(manifest.dependencies), ...Object.keys(manifest.devDependencies)].map((name) =>
                name.toLowerCase()
            )
        )
    );
    for (const finding of findings) {
        const names = parseDependencyNames(finding.new_dependency ?? '');
        const newNames = names.filter((name) => !declared.has(name));
        if (newNames.length === 0) {
            finding.new_dependency = null;
        } else if (newNames.length < names.length) {
            finding.new_dependency = newNames.join(', ');
        }
    }
}

/**
 * The npm audit results the verifier needs to judge the findings of a package.json (or of the repository as
 * a whole): without them it can only read the manifest, cannot check an advisory, and invents a reason to
 * reject a real one ("with no lockfile, a fresh install gets patched versions"). Empty for other files.
 */
export function describeNpmAuditFacts(inventory: Inventory, file: string | null): string {
    const {npmAudit} = inventory;
    if (!npmAudit.isAvailable || (file !== null && path.posix.basename(file) !== 'package.json')) {
        return '';
    }
    // A manifest that was not audited (failure, timeout) must not be presented as clean: say nothing about it.
    if (file !== null && !npmAudit.auditedManifests.includes(file)) {
        return '';
    }
    const results =
        file === null
            ? npmAudit.results
            : npmAudit.results.filter((vulnerability) => vulnerability.manifest === file);
    const facts = formatNpmAuditSection({...npmAudit, results}).join('\n');

    return `\n\nnpm audit results, computed by code on the resolved dependency tree. When the repository commits no lockfile, the audit ran on one generated with the latest versions the package.json allows, which is what a fresh install gets. These results are facts: an advisory listed here does affect the installed version. Do not reject a dependency finding because the advisory cannot be checked offline or because a fresh install would resolve patched versions. A finding that claims a known vulnerability for an npm package absent from these results is not backed by npm audit. Judge every other kind of finding as usual.\n<npm_audit>\n${facts}\n</npm_audit>`;
}

function describeExtractCheck(finding: Finding): string {
    if (finding.isExtractFound === null) {
        return 'not applicable';
    }

    return finding.isExtractFound ? 'found in file' : 'not found';
}

async function verifyGroup(
    client: Anthropic,
    config: Config,
    inventory: Inventory,
    agentName: string,
    group: Finding[]
): Promise<Trace> {
    const list = group.map((finding) => ({
        id: finding.id,
        axis: AXIS_LABELS[finding.axis],
        title: finding.title,
        severity: finding.severity,
        file: finding.file,
        line: finding.line,
        extract: finding.extract,
        extract_check: describeExtractCheck(finding),
        ...(finding.history
            ? {
                  git_history: `file deleted since, added in commit ${shortCommit(finding.history.commit)}: use read_history_file`
              }
            : {}),
        rule: finding.rule,
        description: finding.description,
        fix_code: finding.fix_code,
        fix_note: finding.fix_note,
        new_dependency: finding.new_dependency
    }));
    const isHistoryGroup = group.some((finding) => finding.history);
    let scope = 'about the repository as a whole';
    if (isHistoryGroup) {
        scope = 'about secrets found in the git history, in files deleted since';
    } else if (group[0]?.file) {
        scope = `about the file "${group[0].file}"`;
    }

    return runAgent(client, config, {
        agent: agentName,
        system: VERIFIER_SYSTEM_PROMPT,
        instruction: `Verify the following ${group.length} findings ${scope}.\n\n<findings>\n${JSON.stringify(list, null, 2)}\n</findings>${describeNpmAuditFacts(inventory, group[0]?.file ?? null)}`,
        tools: (journal) => [
            ...createReadTools(inventory, journal),
            ...(isHistoryGroup ? createHistoryTools(inventory, group, journal) : []),
            betaZodTool({
                name: 'submit_verdict',
                description:
                    'Records the verification verdict of a finding. Call it once for each finding of the list.',
                inputSchema: VerdictSchema,
                run: async (rawInput) => {
                    const input = cleanToolInput(rawInput);
                    const finding = group.find((candidate) => candidate.id === input.id.trim());
                    if (!finding) {
                        const validIds = group.map((candidate) => candidate.id).join(', ');

                        return `Error: no finding "${input.id}" in the list. Valid identifiers: ${validIds}.`;
                    }
                    journal({type: 'verdict', verdict: input});
                    finding.status = input.verdict;
                    finding.justification = input.justification;
                    if (input.severity !== finding.severity) {
                        finding.initialSeverity = finding.severity;
                        finding.severity = input.severity;
                    }
                    const lines = finding.file === null ? null : readLines(inventory, finding.file);
                    const isLineValid =
                        lines !== null &&
                        input.line !== null &&
                        input.line >= 1 &&
                        input.line <= lines.length;
                    if (input.verdict === 'confirmed' && isLineValid) {
                        finding.line = input.line;
                    }
                    if (input.verdict === 'confirmed' && input.fix_code?.trim()) {
                        finding.fix_code = input.fix_code;
                        finding.isFixRevised = true;
                        finding.new_dependency = input.new_dependency;
                        checkNewDependencies(inventory, [finding]);
                    }

                    return `Verdict recorded for ${finding.id}.`;
                }
            })
        ]
    });
}

/** Runs tasks with a limited number of simultaneous calls. */
async function runWithConcurrency<T, R>(
    items: T[],
    limit: number,
    task: (item: T) => Promise<R>
): Promise<R[]> {
    const results: R[] = new Array(items.length);
    let nextIndex = 0;
    const worker = async () => {
        while (nextIndex < items.length) {
            const index = nextIndex++;
            results[index] = await task(items[index]!);
        }
    };
    await Promise.all(Array.from({length: Math.min(limit, items.length)}, worker));

    return results;
}

export async function verifyFindings(
    client: Anthropic,
    config: Config,
    inventory: Inventory,
    findings: Finding[],
    log: (message: string) => void
): Promise<Trace[]> {
    const groups = new Map<string, Finding[]>();
    for (const finding of findings) {
        // Already rejected by the deterministic check, or confirmed by a baseline audit (file unchanged).
        if (finding.status !== 'unverified') {
            continue;
        }
        const key = finding.history ? HISTORY_GROUP : (finding.file ?? REPOSITORY_GROUP);
        groups.set(key, [...(groups.get(key) ?? []), finding]);
    }

    return runWithConcurrency([...groups.entries()], VERIFICATION_CONCURRENCY, async ([key, group]) => {
        const agentName = `verification-${key.replace(/[^a-zA-Z0-9.-]+/g, '_')}`;
        try {
            const trace = await verifyGroup(client, config, inventory, agentName, group);
            const confirmedCount = group.filter((finding) => finding.status === 'confirmed').length;
            log(`  ${key}: ${confirmedCount}/${group.length} confirmed`);

            return trace;
        } catch (error) {
            // A failed verification does not lose the findings: they stay "unverified".
            const message = (error as Error).message;
            log(`  ${key}: verification failed (${message})`);

            return {
                agent: agentName,
                model: config.model,
                system: VERIFIER_SYSTEM_PROMPT,
                instruction: '',
                events: [{type: 'error', message}],
                stopReason: 'error',
                usage: emptyUsage(),
                durationMs: 0
            };
        }
    });
}
