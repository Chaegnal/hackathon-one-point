/**
 * Step 4 — Summary and rendering of the Markdown report.
 */
import Anthropic from '@anthropic-ai/sdk';
import {zodOutputFormat} from '@anthropic-ai/sdk/helpers/zod';
import {describeRevision} from './inventory.ts';
import {SUMMARY_SYSTEM_PROMPT} from './prompts.ts';
import {maskSecrets} from './secrets.ts';
import {
    AXES,
    AXIS_LABELS,
    AXIS_PREFIXES,
    SEVERITIES,
    SEVERITY_LABELS,
    SummarySchema,
    emptyUsage,
    type Config,
    type Finding,
    type Inventory,
    type Summary,
    type Trace,
    type Usage
} from './types.ts';

const MAX_OUTPUT_TOKENS = 16000;
const MAX_EXTRACT_CHARACTERS = 300;
const ID_PADDING = 2;
/** Indentation that keeps a multi-line text inside its Markdown list item. */
const LIST_ITEM_INDENT = '  ';

/**
 * Name of the directory of one audit run: UTC date and time, then the release of the audited repository
 * when it has one, e.g. `2026-12-04_10-32-05Z_v1.2.0`. Each run gets its own directory.
 */
export function buildRunDirectoryName(date: Date, release: string | null): string {
    const timestamp = date
        .toISOString()
        .replace('T', '_')
        .replace(/:/g, '-')
        .replace(/\.\d{3}Z$/, 'Z');
    const safeRelease = release?.replace(/[^a-zA-Z0-9._-]+/g, '-');

    return safeRelease ? `${timestamp}_${safeRelease}` : timestamp;
}

/**
 * Sorts the findings (axis, severity, file, line) and gives them their final
 * identifier. The justifications of the verifier quote the temporary
 * identifiers (C1, C2…): they are replaced by the final ones.
 */
export function numberFindings(findings: Finding[]): {retained: Finding[]; rejected: Finding[]} {
    const sortKey = (finding: Finding): string =>
        [
            AXES.indexOf(finding.axis),
            SEVERITIES.indexOf(finding.severity),
            finding.file ?? '',
            String(finding.line ?? 0).padStart(6, '0')
        ].join('|');
    const sorted = [...findings].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
    const retained = sorted.filter((finding) => finding.status !== 'rejected');
    const rejected = sorted.filter((finding) => finding.status === 'rejected');

    const finalIds = new Map<string, string>();
    for (const axis of AXES) {
        retained
            .filter((finding) => finding.axis === axis)
            .forEach((finding, index) =>
                finalIds.set(
                    finding.id,
                    `${AXIS_PREFIXES[axis]}-${String(index + 1).padStart(ID_PADDING, '0')}`
                )
            );
    }
    rejected.forEach((finding, index) =>
        finalIds.set(finding.id, `REJ-${String(index + 1).padStart(ID_PADDING, '0')}`)
    );

    for (const finding of sorted) {
        finding.justification =
            finding.justification?.replace(
                /\bC\d+\b/g,
                (temporaryId) => finalIds.get(temporaryId) ?? temporaryId
            ) ?? null;
    }
    for (const finding of sorted) {
        finding.id = finalIds.get(finding.id) ?? finding.id;
    }

    return {retained, rejected};
}

export async function writeSummary(
    client: Anthropic,
    config: Config,
    inventory: Inventory,
    retained: Finding[]
): Promise<{summary: Summary | null; usage: Usage}> {
    const usage = emptyUsage();
    if (retained.length === 0) {
        return {summary: null, usage};
    }
    const list = retained.map((finding) => ({
        id: finding.id,
        axis: AXIS_LABELS[finding.axis],
        severity: finding.severity,
        title: finding.title,
        file: finding.file,
        description: finding.description
    }));
    try {
        const response = await client.messages.parse({
            model: config.model,
            max_tokens: MAX_OUTPUT_TOKENS,
            system: SUMMARY_SYSTEM_PROMPT,
            messages: [
                {
                    role: 'user',
                    content: `Repository: ${inventory.name}\n\n<findings>\n${JSON.stringify(list, null, 2)}\n</findings>`
                }
            ],
            output_config: {effort: config.effort, format: zodOutputFormat(SummarySchema)}
        });
        usage.requests = 1;
        usage.inputTokens = response.usage.input_tokens;
        usage.outputTokens = response.usage.output_tokens;

        return {summary: response.parsed_output ?? null, usage};
    } catch (error) {
        // The summary is a reading comfort: its failure must not lose the report.
        console.error(`  summary unavailable: ${(error as Error).message}`);

        return {summary: null, usage};
    }
}

function formatLocation(finding: Finding, repositoryLabel: string): string {
    if (finding.file === null) {
        return repositoryLabel;
    }

    return `\`${finding.file}${finding.line ? `:${finding.line}` : ''}\``;
}

/**
 * Web link to the quoted line in the audited commit, or null when the remote is unknown, the file is not
 * tracked by git or was deleted (a finding of the git history): the link would lead nowhere.
 */
export function buildFileUrl(inventory: Inventory, finding: Finding): string | null {
    if (!inventory.fileUrlBase || finding.file === null || finding.history) {
        return null;
    }
    const file = inventory.files.find((candidate) => candidate.path === finding.file);
    if (file?.isGitTracked === false) {
        return null;
    }
    const filePath = finding.file
        .split('/')
        .map((segment) => encodeURIComponent(segment))
        .join('/');

    return `${inventory.fileUrlBase}/${filePath}${finding.line ? `#L${finding.line}` : ''}`;
}

/** Location of a finding, linked to the file when possible: [`index.html:40`](https://…#L40). */
function formatLinkedLocation(finding: Finding, inventory: Inventory): string {
    const location = formatLocation(finding, 'repository as a whole');
    const url = buildFileUrl(inventory, finding);

    return url ? `[${location}](${url})` : location;
}

const CODE_LANGUAGES: Record<string, string> = {
    html: 'html',
    htm: 'html',
    ejs: 'html',
    hbs: 'html',
    vue: 'vue',
    svelte: 'svelte',
    css: 'css',
    scss: 'scss',
    js: 'js',
    mjs: 'js',
    cjs: 'js',
    jsx: 'jsx',
    ts: 'ts',
    tsx: 'tsx',
    json: 'json',
    yml: 'yaml',
    yaml: 'yaml',
    conf: 'nginx',
    sh: 'sh',
    py: 'python',
    sql: 'sql'
};
const SHELL_COMMAND = /^(?:npm|npx|yarn|pnpm|git|docker|brew|rm|mv)\s/;

/** Language of a code block, from the file it belongs to; a fix may also be a shell command. */
export function guessCodeLanguage(file: string | null, code = ''): string {
    if (SHELL_COMMAND.test(code.trim())) {
        return 'sh';
    }
    const name = file?.split('/').at(-1)?.toLowerCase() ?? '';
    if (name === 'dockerfile' || name.endsWith('.dockerfile')) {
        return 'dockerfile';
    }
    if (name.startsWith('.env')) {
        return 'ini';
    }

    return CODE_LANGUAGES[name.split('.').at(-1) ?? ''] ?? '';
}

/** Fenced code block, its fence longer than any backtick run of the code, indented into a list item. */
function renderCodeBlock(code: string, language: string): string[] {
    const longestRun = Math.max(2, ...(code.match(/`+/g) ?? []).map((run) => run.length));
    const fence = '`'.repeat(longestRun + 1);

    return [`${fence}${language}`, ...code.split('\n'), fence].map((line) =>
        line ? `${LIST_ITEM_INDENT}${line}` : ''
    );
}

/** First line of the extract, masked and cut: the extract proves the finding, the link gives the rest. */
export function formatExtract(extract: string): string {
    return maskSecrets(extract.trim().split('\n')[0] ?? '').slice(0, MAX_EXTRACT_CHARACTERS);
}

const escapeTableCell = (text: string): string => text.replace(/\|/g, '\\|').replace(/\n+/g, ' ');

/** Masks secrets and indents the following lines so that code blocks stay inside the list item. */
const formatListItemText = (text: string): string =>
    maskSecrets(text).replace(/\n/g, `\n${LIST_ITEM_INDENT}`);

/**
 * True when the review changed the finding (its severity or its fix). Only then is its justification worth
 * showing: for a finding confirmed as is, it repeats the finding in other words.
 */
export function isRevisedByReview(finding: Finding): boolean {
    return Boolean(finding.initialSeverity) || finding.isFixRevised === true;
}

/**
 * The review lines of a finding. That every finding was reviewed is said once, at the top of the report, so a
 * finding confirmed as is shows nothing. A finding the review changed says what changed, then why.
 */
function renderVerification(finding: Finding): string[] {
    if (finding.status !== 'confirmed') {
        return ['- **Review:** not verified (the review gave no verdict on this finding)'];
    }
    if (!isRevisedByReview(finding)) {
        return [];
    }
    const lines: string[] = [];
    if (finding.initialSeverity) {
        lines.push(
            `- **Severity revised by the review:** ${SEVERITY_LABELS[finding.initialSeverity]} → ${SEVERITY_LABELS[finding.severity]}`
        );
    }
    if (finding.isFixRevised) {
        lines.push('- **Fix corrected by the review**');
    }
    if (finding.justification?.trim()) {
        lines.push(`- **Why it holds:** ${formatListItemText(finding.justification)}`);
    }

    return lines;
}

/**
 * Fix code as displayed: secrets masked, blank lines around it dropped, and the indentation the lines share
 * removed, since the model often copies the indentation of the file. Tabs are kept as they are: some files
 * require them (a Makefile recipe). null when there is no code.
 */
export function formatFixCode(code: string | null): string | null {
    const lines = (code ?? '').split('\n');
    while (lines.length > 0 && !lines[0]!.trim()) {
        lines.shift();
    }
    while (lines.length > 0 && !lines.at(-1)!.trim()) {
        lines.pop();
    }
    if (lines.length === 0) {
        return null;
    }
    // The leading whitespace common to all non-blank lines, compared character by character so that a tab
    // is never mistaken for spaces.
    const indents = lines.filter((line) => line.trim()).map((line) => /^\s*/.exec(line)![0]);
    let shared = indents[0]!;
    for (const indent of indents) {
        while (!indent.startsWith(shared)) {
            shared = shared.slice(0, -1);
        }
    }

    return maskSecrets(
        lines.map((line) => line.slice(Math.min(shared.length, line.length)).trimEnd()).join('\n')
    );
}

function renderFix(finding: Finding): string[] {
    const note = finding.fix_note?.trim() ? formatListItemText(finding.fix_note.trim()) : null;
    const code = formatFixCode(finding.fix_code);
    if (!code) {
        return [`- **Fix:** ${note ?? '—'}`, ...renderDependencyWarning(finding)];
    }
    const lines = ['- **Fix:**', '', ...renderCodeBlock(code, guessCodeLanguage(finding.file, code))];
    if (note) {
        lines.push('', `${LIST_ITEM_INDENT}${note}`);
    }

    return [...lines, ...renderDependencyWarning(finding)];
}

function renderDependencyWarning(finding: Finding): string[] {
    if (!finding.new_dependency) {
        return [];
    }

    return [
        '',
        `${LIST_ITEM_INDENT}> ⚠️ **New dependency:** this fix adds \`${finding.new_dependency.replaceAll('`', '').replace(/\s+/g, ' ')}\` to the project.`
    ];
}

function renderFinding(finding: Finding, inventory: Inventory): string {
    const location = formatLinkedLocation(finding, inventory);
    // The explicit anchor is the target of the links of the list of findings: the anchor a Markdown renderer
    // derives from the heading depends on the title.
    const lines: string[] = [
        `<a id="${finding.id}"></a>`,
        '',
        `### ${finding.id} · ${SEVERITY_LABELS[finding.severity]} · ${finding.title}`,
        ''
    ];
    if (finding.extract) {
        const extract = formatExtract(finding.extract);
        lines.push(
            `- **Extract** · ${location}`,
            '',
            ...renderCodeBlock(extract, guessCodeLanguage(finding.file))
        );
    } else {
        lines.push(`- **Where:** ${location}`);
    }
    lines.push(
        `- **Finding:** ${formatListItemText(finding.description)}`,
        ...renderFix(finding),
        `- **Rule:** ${finding.rule}`,
        ...renderVerification(finding)
    );

    return lines.join('\n');
}

export function sumUsage(usages: Usage[]): Usage {
    const total = emptyUsage();
    for (const usage of usages) {
        total.inputTokens += usage.inputTokens;
        total.outputTokens += usage.outputTokens;
        total.cacheReadTokens += usage.cacheReadTokens;
        total.cacheWriteTokens += usage.cacheWriteTokens;
        total.requests += usage.requests;
    }

    return total;
}

function renderSummarySection(retained: Finding[], summary: Summary | null): string[] {
    const lines: string[] = [
        '## Summary',
        '',
        '| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |',
        '|---|---:|---:|---:|---:|'
    ];
    for (const axis of AXES) {
        const counts = SEVERITIES.map(
            (severity) =>
                retained.filter((finding) => finding.axis === axis && finding.severity === severity).length
        );
        const total = counts.reduce((sum, count) => sum + count, 0);
        lines.push(`| ${AXIS_LABELS[axis]} | ${counts.join(' | ')} | **${total}** |`);
    }
    const totals = SEVERITIES.map(
        (severity) => retained.filter((finding) => finding.severity === severity).length
    );
    lines.push(
        `| **Total** | ${totals.map((count) => `**${count}**`).join(' | ')} | **${retained.length}** |`,
        ''
    );
    if (summary) {
        lines.push(summary.summary, '', '**Where to start:**', '');
        summary.priorities.forEach((priority, index) => lines.push(`${index + 1}. ${priority}`));
        lines.push('');
    }

    lines.push('**List of findings:**', '', '| Id | Severity | Finding | Location |', '|---|---|---|---|');
    for (const finding of retained) {
        lines.push(
            `| [${finding.id}](#${finding.id}) | ${SEVERITY_LABELS[finding.severity]} | ${escapeTableCell(finding.title)} | ${formatLocation(finding, 'repository')} |`
        );
    }
    lines.push('');

    return lines;
}

function renderRejectedSection(rejected: Finding[]): string[] {
    if (rejected.length === 0) {
        return [];
    }
    const lines: string[] = [
        '## Findings rejected by the verification',
        '',
        'These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.',
        '',
        '| Id | Axis | Proposed finding | Location | Reason for rejection |',
        '|---|---|---|---|---|'
    ];
    for (const finding of rejected) {
        lines.push(
            `| ${finding.id} | ${AXIS_LABELS[finding.axis]} | ${escapeTableCell(finding.title)} | ${formatLocation(finding, 'repository')} | ${escapeTableCell(maskSecrets(finding.justification ?? '—'))} |`
        );
    }
    lines.push('');

    return lines;
}

/** Says why the counts of an agent summary can differ from those of the report. */
export const AGENT_SUMMARIES_NOTE =
    'Each agent wrote its summary at the end of its exploration, before the verification: its counts and severities can differ from the final ones above.';

/** Warning for an axis left out with --axes: its empty section is not a result. */
export const AXIS_NOT_RUN =
    'This axis was not run in this audit (--axes option): an empty section is not a result.';

/**
 * Warning for an axis agent that stopped on an API error, or null. `quote` wraps the agent name (a backtick in
 * Markdown, nothing in HTML).
 */
export function describeAxisFailure(trace: Trace, quote: string): string | null {
    if (trace.stopReason !== 'error') {
        return null;
    }
    const error = trace.events.find((event) => event.type === 'error');
    const recorded = trace.events.filter((event) => event.type === 'finding').length;

    return `The ${quote}${trace.agent}${quote} agent failed (${String(error?.message ?? 'API error')}) after recording ${recorded} finding${recorded === 1 ? '' : 's'}: this axis is incomplete, run the audit again.`;
}

function renderMethodSection(inventory: Inventory, axisTraces: Trace[]): string[] {
    const lines: string[] = [
        '## Method and limits',
        '',
        '1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` (current files and git history), `semgrep` (static analysis) and `npm audit`.',
        '2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).',
        '3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.',
        '4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.',
        '',
        'The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.',
        ''
    ];
    if (!inventory.gitleaks.isAvailable) {
        lines.push(`- gitleaks did not run: ${inventory.gitleaks.note}.`);
    }
    // When gitleaks is missing, both scans fail for the same reason: the line above already says it.
    if (inventory.gitleaksHistory.note && inventory.gitleaksHistory.note !== inventory.gitleaks.note) {
        lines.push(`- gitleaks on the git history: ${inventory.gitleaksHistory.note}.`);
    }
    if (inventory.semgrep.note) {
        lines.push(`- ${inventory.semgrep.note}.`);
    }
    if (inventory.npmAudit.note) {
        lines.push(`- ${inventory.npmAudit.note}.`);
    }
    if (inventory.dependencyHealth.note) {
        lines.push(`- Dependency health: ${inventory.dependencyHealth.note}.`);
    }
    for (const trace of axisTraces) {
        if (trace.stopReason === 'max_iterations') {
            lines.push(
                `- The \`${trace.agent}\` agent reached its iteration cap: its exploration may be incomplete.`
            );
        }
        if (trace.stopReason === 'refusal') {
            lines.push(`- The \`${trace.agent}\` agent stopped on a model refusal: its axis is incomplete.`);
        }
        const failure = describeAxisFailure(trace, '`');
        if (failure) {
            lines.push(`- **${failure}**`);
        }
    }
    lines.push('', '### Agent summaries (before the verification)', '', AGENT_SUMMARIES_NOTE, '');
    for (const trace of axisTraces) {
        const texts = trace.events
            .filter((event) => event.type === 'text')
            .map((event) => String(event.text));
        const axis = AXES.find((candidate) => trace.agent === `axis-${candidate}`);
        lines.push(
            `<details><summary>${axis ? AXIS_LABELS[axis] : trace.agent}</summary>`,
            '',
            maskSecrets(texts.at(-1) ?? '_The agent wrote no summary._'),
            '',
            '</details>',
            ''
        );
    }

    return lines;
}

/** Everything a renderer needs to produce a report, whatever its format. */
export interface ReportData {
    inventory: Inventory;
    inventoryText: string;
    config: Config;
    retained: Finding[];
    rejected: Finding[];
    summary: Summary | null;
    axisTraces: Trace[];
    verificationTraces: Trace[];
    summaryUsage: Usage;
    date: Date;
    durationMs: number;
}

export function renderReport(data: ReportData): string {
    const {inventory, config, retained, rejected, axisTraces, verificationTraces} = data;
    const verificationNote = config.isVerificationEnabled
        ? ', each finding having been reviewed by a verifier agent'
        : ', without a verification step';
    const generatedAt = data.date
        .toISOString()
        .replace('T', ' at ')
        .replace(/:\d{2}\.\d{3}Z$/, ' UTC');
    const lines: string[] = [
        `# Audit report — ${inventory.name}`,
        '',
        '> Automatic audit on three axes: accessibility, security, green IT.  ',
        `> Audited repository: \`${inventory.name}\`${describeRevision(inventory, '`')} — ${inventory.files.length} files.  `,
        `> Generated on ${generatedAt} by \`${config.model}\` agents${verificationNote}.`,
        '',
        ...renderSummarySection(retained, data.summary)
    ];

    for (const axis of AXES) {
        const axisFindings = retained.filter((finding) => finding.axis === axis);
        lines.push(
            `## ${AXIS_LABELS[axis]} — ${axisFindings.length} finding${axisFindings.length > 1 ? 's' : ''}`,
            ''
        );
        const trace = axisTraces.find((candidate) => candidate.agent === `axis-${axis}`);
        const failure = trace ? describeAxisFailure(trace, '`') : AXIS_NOT_RUN;
        if (failure) {
            lines.push(`> ⚠️ **${failure}**`, '');
        }
        if (axisFindings.length === 0 && trace) {
            lines.push('No finding retained on this axis.', '');
        }
        for (const finding of axisFindings) {
            lines.push(renderFinding(finding, inventory), '');
        }
    }

    lines.push(...renderRejectedSection(rejected), ...renderMethodSection(inventory, axisTraces));

    const total = sumUsage(
        [...axisTraces, ...verificationTraces].map((trace) => trace.usage).concat(data.summaryUsage)
    );
    const totalInputTokens = total.inputTokens + total.cacheReadTokens + total.cacheWriteTokens;
    lines.push(
        '### Cost of the audit',
        '',
        `${total.requests} model requests in ${Math.round(data.durationMs / 1000)} s: ${totalInputTokens.toLocaleString('en-US')} input tokens (including ${total.cacheReadTokens.toLocaleString('en-US')} read from the cache) and ${total.outputTokens.toLocaleString('en-US')} output tokens.`,
        '',
        '## Appendix — repository inventory',
        '',
        '<details><summary>Inventory given to the agents</summary>',
        '',
        '```',
        data.inventoryText,
        '```',
        '',
        '</details>',
        ''
    );

    return lines.join('\n');
}
