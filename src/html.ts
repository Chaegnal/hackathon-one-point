/**
 * Step 4 (continued) — HTML rendering of the report.
 *
 * The page applies what the audit checks: it is a single self-contained file
 * (no script, no font, no image, no network request), it is usable with the
 * keyboard and it follows the color scheme of the reader. Filters rely on
 * checkboxes and the CSS `:has()` selector, so they need no JavaScript and the
 * whole report stays readable if they are not supported.
 *
 * Every text that comes from the audited repository or from the model is
 * escaped: an extract is often a piece of HTML.
 */
import {
    buildFileUrl,
    describeAxisFailure,
    formatExtract,
    formatFixCode,
    HISTORY_LEAKS_ADVICE,
    HISTORY_LEAKS_TITLE,
    sumUsage,
    type ReportData
} from './report.ts';
import {maskSecrets} from './secrets.ts';
import {
    AXES,
    AXIS_LABELS,
    SEVERITIES,
    type Axis,
    type Finding,
    type Inventory,
    type Severity
} from './types.ts';

const CODE_FENCE = '```';

const STYLES = `
:root {
    color-scheme: light dark;
    --text: #14161c; --muted: #565b6b; --background: #f4f5f8; --surface: #ffffff; --sunken: #f0f1f5;
    --border: #dcdfe7; --accent: #3b4cca; --accent-soft: #e8ebfd; --shadow: 0 1px 2px rgb(20 22 28 / 6%), 0 4px 16px rgb(20 22 28 / 5%);
    --critical: #c8261b; --critical-text: #8c1d18; --critical-soft: #fde7e5;
    --major: #c2590a; --major-text: #7a3b00; --major-soft: #fdecd8;
    --minor: #8f7400; --minor-text: #5a4b00; --minor-soft: #f8efc4;
    --ok-text: #14603a; --ok-soft: #e2f4e9;
}
@media (prefers-color-scheme: dark) {
    :root {
        --text: #eceef4; --muted: #a9aebd; --background: #0e1014; --surface: #181b22; --sunken: #10131a;
        --border: #2c313d; --accent: #a5b4ff; --accent-soft: #232a52; --shadow: 0 1px 2px rgb(0 0 0 / 40%);
        --critical: #ff6b5e; --critical-text: #ffb4ab; --critical-soft: #451613;
        --major: #ff9d45; --major-text: #ffcf9e; --major-soft: #40250b;
        --minor: #e3c64a; --minor-text: #f0df8a; --minor-soft: #383007;
        --ok-text: #8fe0b0; --ok-soft: #12321f;
    }
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; scroll-padding-top: 5.5rem; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
body {
    margin: 0 auto; padding: 2.5rem 1.25rem 5rem; max-width: 68rem;
    font: 1rem/1.6 system-ui, -apple-system, 'Segoe UI', sans-serif; color: var(--text); background: var(--background);
}
a { color: var(--accent); text-underline-offset: 0.15em; }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; border-radius: 0.25rem; }
.skip-link { position: absolute; left: -999rem; }
.skip-link:focus { position: static; }
.eyebrow { margin: 0; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--accent); }
h1 { font-size: clamp(1.9rem, 4vw, 2.6rem); line-height: 1.15; letter-spacing: -0.02em; margin: 0.25rem 0 0.4rem; overflow-wrap: anywhere; }
h2 { font-size: 1.4rem; letter-spacing: -0.01em; margin: 3rem 0 1rem; }
h3 { font-size: 1.05rem; margin: 0; }
.lead { margin: 0 0 1rem; color: var(--muted); }
.muted { color: var(--muted); }
.chips { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 0; padding: 0; list-style: none; }
.chip { padding: 0.2rem 0.7rem; border: 1px solid var(--border); border-radius: 2rem; background: var(--surface); font-size: 0.875rem; color: var(--muted); }
.chip strong { color: var(--text); font-weight: 600; }
code, pre { font: 0.875em/1.5 ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
code { background: var(--sunken); padding: 0.12em 0.35em; border-radius: 0.3rem; overflow-wrap: anywhere; }
pre { tab-size: 4; background: var(--sunken); border: 1px solid var(--border); padding: 0.75rem 0.9rem; border-radius: 0.5rem; overflow-x: auto; margin: 0.4rem 0; }
pre code { background: none; padding: 0; overflow-wrap: normal; font-size: 1em; }
.card { background: var(--surface); border: 1px solid var(--border); border-radius: 0.9rem; box-shadow: var(--shadow); }
.tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.9rem; margin: 2rem 0 0.9rem; padding: 0; list-style: none; }
.tile { padding: 1rem 1.15rem; border-top: 4px solid var(--border); }
.tile.critical { border-top-color: var(--critical); }
.tile.major { border-top-color: var(--major); }
.tile.minor { border-top-color: var(--minor); }
.tile.total { border-top-color: var(--accent); }
.tile-value { display: block; font-size: 2.3rem; font-weight: 700; line-height: 1.1; font-variant-numeric: tabular-nums; }
.tile-label { color: var(--muted); font-size: 0.9rem; }
.axes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.9rem; margin: 0; padding: 0; list-style: none; }
.axis-card { padding: 1rem 1.15rem; }
.axis-card a { font-weight: 700; font-size: 1.05rem; }
.axis-total { float: right; font-weight: 700; font-variant-numeric: tabular-nums; }
.bar { display: flex; gap: 2px; height: 0.6rem; margin: 0.75rem 0 0.6rem; border-radius: 1rem; overflow: hidden; background: var(--sunken); }
.bar span { min-width: 0.4rem; }
.bar .critical { background: var(--critical); }
.bar .major { background: var(--major); }
.bar .minor { background: var(--minor); }
.axis-detail { margin: 0; font-size: 0.875rem; color: var(--muted); }
.summary { margin-top: 0.9rem; padding: 1.25rem 1.4rem; }
.summary p { margin: 0 0 1rem; max-width: 75ch; }
.summary h3 { margin-bottom: 0.75rem; }
.summary .eyebrow { margin: 0 0 0.6rem; }
.priorities { margin: 0; padding: 0; list-style: none; counter-reset: priority; }
.priorities li { counter-increment: priority; position: relative; padding: 0.55rem 0 0.55rem 2.6rem; border-top: 1px solid var(--border); }
.priorities li::before {
    content: counter(priority); position: absolute; left: 0; top: 0.55rem; width: 1.7rem; height: 1.7rem; border-radius: 50%;
    background: var(--accent-soft); color: var(--accent); font-weight: 700; font-size: 0.875rem; line-height: 1.7rem; text-align: center;
}
.filters {
    position: sticky; top: 0.6rem; z-index: 1; display: flex; flex-wrap: wrap; gap: 0.5rem 1.5rem; padding: 0.6rem 0.9rem; margin: 0 0 1rem;
}
fieldset { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; border: 0; margin: 0; padding: 0; min-width: 0; }
legend { float: left; padding: 0; margin-right: 0.5rem; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); }
fieldset label {
    display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.25rem 0.75rem; border: 1px solid var(--border);
    border-radius: 2rem; font-size: 0.9rem; cursor: pointer; user-select: none;
}
fieldset label:has(input:checked) { background: var(--accent-soft); border-color: var(--accent); }
fieldset label:has(input:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }
fieldset input { accent-color: var(--accent); margin: 0; }
.table-card { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; }
th, td { text-align: left; padding: 0.55rem 0.9rem; border-bottom: 1px solid var(--border); vertical-align: top; }
thead th { font-size: 0.8rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); background: var(--sunken); }
tbody tr:last-child td { border-bottom: 0; }
tbody tr:hover { background: var(--sunken); }
td p { margin: 0; }
caption { text-align: left; font-weight: 700; padding: 0.8rem 0.9rem; }
.badge { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.1rem 0.6rem; border-radius: 2rem; font-size: 0.8rem; font-weight: 700; white-space: nowrap; }
.badge::before { content: ''; width: 0.5rem; height: 0.5rem; border-radius: 50%; background: currentColor; }
.badge.critical { color: var(--critical-text); background: var(--critical-soft); }
.badge.major { color: var(--major-text); background: var(--major-soft); }
.badge.minor { color: var(--minor-text); background: var(--minor-soft); }
.badge.confirmed { color: var(--ok-text); background: var(--ok-soft); }
.section-count { color: var(--muted); font-weight: 400; }
.finding { margin: 0 0 1rem; border-left: 5px solid var(--border); overflow: hidden; }
.finding[data-severity='critical'] { border-left-color: var(--critical); }
.finding[data-severity='major'] { border-left-color: var(--major); }
.finding[data-severity='minor'] { border-left-color: var(--minor); }
.finding:target { outline: 3px solid var(--accent); outline-offset: 2px; }
.finding-header { padding: 1rem 1.25rem 0.9rem; border-bottom: 1px solid var(--border); }
.finding-tags { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin: 0 0 0.45rem; font-size: 0.875rem; }
.finding-id { font: 700 0.875rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; color: var(--muted); }
.finding h3 { font-size: 1.15rem; line-height: 1.35; }
.finding dl { margin: 0; padding: 1rem 1.25rem; display: grid; grid-template-columns: 6.5rem 1fr; gap: 0.75rem 1rem; }
.finding dt { font-size: 0.8rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); padding-top: 0.15rem; }
.finding dd { margin: 0; min-width: 0; }
.finding dd p { margin: 0 0 0.4rem; max-width: 80ch; }
.finding dd > :last-child { margin-bottom: 0; }
.extract-location { margin: 0 0 0.3rem; }
.dependency { margin: 0.5rem 0 0; padding: 0.45rem 0.75rem; border-left: 4px solid var(--major); border-radius: 0.3rem; background: var(--major-soft); color: var(--major-text); }
.back { margin: 0; padding: 0 1.25rem 0.9rem; font-size: 0.875rem; }
details { margin: 0.6rem 0; padding: 0.7rem 1rem; }
summary { cursor: pointer; font-weight: 600; }
details[open] summary { margin-bottom: 0.5rem; }
@media (max-width: 46rem) {
    .tiles { grid-template-columns: repeat(2, 1fr); }
    .axes { grid-template-columns: 1fr; }
    .filters { position: static; }
    .finding dl { grid-template-columns: 1fr; gap: 0.15rem; }
    .finding dd { margin-bottom: 0.6rem; }
}
@media print {
    body { background: none; max-width: none; padding: 0; }
    .filters, .back { display: none; }
    .card { box-shadow: none; }
    .finding { break-inside: avoid; }
}
${AXES.map((axis) => `body:has(#filter-axis-${axis}:not(:checked)) main [data-axis="${axis}"]`).join(',\n')},
${SEVERITIES.map((severity) => `body:has(#filter-severity-${severity}:not(:checked)) main [data-severity="${severity}"]`).join(',\n')} { display: none; }
`;

export function escapeHtml(text: string): string {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Renders the small subset of Markdown the agents write in their texts: fenced
 * code blocks, inline code and paragraphs. Everything is escaped first.
 */
export function renderRichText(text: string): string {
    return maskSecrets(text)
        .split(CODE_FENCE)
        .map((segment, index) => {
            // Odd segments are inside a code fence; their first line is the language name.
            if (index % 2 === 1) {
                const code = segment.replace(/^[^\n]*\n/, '').replace(/\n$/, '');

                return `<pre><code>${escapeHtml(code)}</code></pre>`;
            }

            return segment
                .split(/\n{2,}/)
                .map((paragraph) => paragraph.trim())
                .filter(Boolean)
                .map((paragraph) => {
                    const html = escapeHtml(paragraph)
                        .replace(/`([^`]+)`/g, '<code>$1</code>')
                        .replace(/\n/g, '<br>');

                    return `<p>${html}</p>`;
                })
                .join('');
        })
        .join('');
}

function renderBadge(severity: Severity): string {
    return `<span class="badge ${severity}">${capitalize(severity)}</span>`;
}

function renderLocation(finding: Finding): string {
    if (finding.file === null) {
        return 'Repository as a whole';
    }

    return `<code>${escapeHtml(`${finding.file}${finding.line ? `:${finding.line}` : ''}`)}</code>`;
}

/** Location linked to the quoted line in the audited commit, when the remote is known. */
function renderLinkedLocation(finding: Finding, inventory: Inventory): string {
    const url = buildFileUrl(inventory, finding);

    return url ? `<a href="${escapeHtml(url)}">${renderLocation(finding)}</a>` : renderLocation(finding);
}

function renderFix(finding: Finding): string {
    const fixCode = formatFixCode(finding.fix_code);
    const code = fixCode ? `<pre><code>${escapeHtml(fixCode)}</code></pre>` : '';
    const note = finding.fix_note?.trim() ? renderRichText(finding.fix_note) : '';
    const dependency = finding.new_dependency
        ? `<p class="dependency"><strong>⚠️ New dependency:</strong> this fix adds <code>${escapeHtml(finding.new_dependency)}</code> to the project.</p>`
        : '';

    return code || note || dependency ? `${code}${note}${dependency}` : '<p>—</p>';
}

function describeVerification(finding: Finding): string {
    if (finding.status !== 'confirmed') {
        return '<p>Not verified (the review gave no verdict on this finding).</p>';
    }
    const severityChange = finding.initialSeverity
        ? ` Severity revised from ${finding.initialSeverity} to ${finding.severity}.`
        : '';

    return `<p><span class="badge confirmed">Confirmed by review</span>${severityChange}</p>${renderRichText(finding.justification ?? '')}`;
}

function renderFinding(finding: Finding, inventory: Inventory): string {
    const location = renderLinkedLocation(finding, inventory);
    const extract = finding.extract
        ? `<dt>Extract</dt><dd><p class="extract-location">${location}</p><pre><code>${escapeHtml(formatExtract(finding.extract))}</code></pre></dd>`
        : `<dt>Where</dt><dd>${location}</dd>`;

    return `<article class="finding card" id="${finding.id}" data-axis="${finding.axis}" data-severity="${finding.severity}">
<header class="finding-header">
<p class="finding-tags"><span class="finding-id">${finding.id}</span> ${renderBadge(finding.severity)}</p>
<h3>${escapeHtml(finding.title)}</h3>
</header>
<dl>
${extract}
<dt>Finding</dt><dd>${renderRichText(finding.description)}</dd>
<dt>Fix</dt><dd>${renderFix(finding)}</dd>
<dt>Rule</dt><dd>${escapeHtml(finding.rule)}</dd>
<dt>Review</dt><dd>${describeVerification(finding)}</dd>
</dl>
<p class="back"><a href="#findings">Back to the list</a></p>
</article>`;
}

function renderFilters(): string {
    const checkbox = (group: string, value: string, label: string): string =>
        `<label><input type="checkbox" id="filter-${group}-${value}" checked> ${label}</label>`;

    return `<div class="filters card">
<fieldset><legend>Axes</legend>${AXES.map((axis) => checkbox('axis', axis, AXIS_LABELS[axis])).join('')}</fieldset>
<fieldset><legend>Severities</legend>${SEVERITIES.map((severity) => checkbox('severity', severity, capitalize(severity))).join('')}</fieldset>
</div>`;
}

/** Key figures of the audit: one tile per severity, then one card per axis with its severity bar. */
function renderOverview(retained: Finding[]): string {
    const count = (axis: Axis | null, severity: Severity | null): number =>
        retained.filter(
            (finding) =>
                (axis === null || finding.axis === axis) &&
                (severity === null || finding.severity === severity)
        ).length;
    const tile = (kind: string, value: number, label: string): string =>
        `<li class="tile card ${kind}"><span class="tile-value">${value}</span> <span class="tile-label">${label}</span></li>`;
    const axisCard = (axis: Axis): string => {
        // The bar is decorative: the same figures are written right below it.
        const segments = SEVERITIES.filter((severity) => count(axis, severity) > 0)
            .map((severity) => `<span class="${severity}" style="flex-grow:${count(axis, severity)}"></span>`)
            .join('');
        const detail = SEVERITIES.map((severity) => `${count(axis, severity)} ${severity}`).join(' · ');

        return `<li class="axis-card card"><span class="axis-total">${count(axis, null)}</span><a href="#axis-${axis}">${AXIS_LABELS[axis]}</a>
<div class="bar" aria-hidden="true">${segments}</div>
<p class="axis-detail">${detail}</p></li>`;
    };

    return `<ul class="tiles">
${tile('total', count(null, null), 'findings retained')}
${SEVERITIES.map((severity) => tile(severity, count(null, severity), severity)).join('\n')}
</ul>
<ul class="axes">
${AXES.map(axisCard).join('\n')}
</ul>`;
}

function renderFindingList(retained: Finding[]): string {
    const rows = retained
        .map(
            (finding) =>
                `<tr data-axis="${finding.axis}" data-severity="${finding.severity}"><td><a href="#${finding.id}">${finding.id}</a></td><td>${renderBadge(finding.severity)}</td><td>${escapeHtml(finding.title)}</td><td>${renderLocation(finding)}</td></tr>`
        )
        .join('');

    return `<div class="table-card card"><table>
<caption>List of findings</caption>
<thead><tr><th scope="col">Id</th><th scope="col">Severity</th><th scope="col">Finding</th><th scope="col">Location</th></tr></thead>
<tbody>${rows}</tbody>
</table></div>`;
}

function renderRejected(rejected: Finding[]): string {
    if (rejected.length === 0) {
        return '';
    }
    const rows = rejected
        .map(
            (finding) =>
                `<tr><td>${finding.id}</td><td>${AXIS_LABELS[finding.axis]}</td><td>${escapeHtml(finding.title)}</td><td>${renderLocation(finding)}</td><td>${renderRichText(finding.justification ?? '—')}</td></tr>`
        )
        .join('');

    return `<h2>Findings rejected by the verification</h2>
<p>These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.</p>
<div class="table-card card"><table>
<thead><tr><th scope="col">Id</th><th scope="col">Axis</th><th scope="col">Proposed finding</th><th scope="col">Location</th><th scope="col">Reason for rejection</th></tr></thead>
<tbody>${rows}</tbody>
</table></div>`;
}

/** Secrets that only `gitleaks git` found: reported by the code, since no current file holds them. */
function renderHistoryLeaks(inventory: Inventory): string {
    const leaks = inventory.gitleaksHistory.results;
    if (leaks.length === 0) {
        return '';
    }
    const rows = leaks
        .map(
            (leak) =>
                `<tr><td><code>${escapeHtml(leak.file)}:${leak.line}</code></td><td>${escapeHtml(leak.rule)}</td><td><code>${escapeHtml(leak.commit)}</code> (${escapeHtml(leak.date)})</td></tr>`
        )
        .join('');

    return `<h3 id="history-leaks">${HISTORY_LEAKS_TITLE} <span class="section-count">— ${leaks.length}</span></h3>
<p>${escapeHtml(HISTORY_LEAKS_ADVICE)}</p>
<div class="table-card card"><table>
<thead><tr><th scope="col">File</th><th scope="col">Secret type</th><th scope="col">Added in commit</th></tr></thead>
<tbody>${rows}</tbody>
</table></div>`;
}

function renderMethod(data: ReportData): string {
    const {inventory, axisTraces} = data;
    const notes: string[] = [];
    if (!inventory.gitleaks.isAvailable) {
        notes.push(`gitleaks did not run: ${inventory.gitleaks.note}.`);
    }
    // When gitleaks did not run at all, the line above already says why.
    if (inventory.gitleaks.isAvailable && inventory.gitleaksHistory.note) {
        notes.push(`gitleaks on the git history: ${inventory.gitleaksHistory.note}.`);
    }
    if (inventory.npmAudit.note) {
        notes.push(`${inventory.npmAudit.note}.`);
    }
    for (const trace of axisTraces) {
        if (trace.stopReason === 'max_iterations') {
            notes.push(
                `The ${trace.agent} agent reached its iteration cap: its exploration may be incomplete.`
            );
        }
        if (trace.stopReason === 'refusal') {
            notes.push(`The ${trace.agent} agent stopped on a model refusal: its axis is incomplete.`);
        }
        const failure = describeAxisFailure(trace, '');
        if (failure) {
            notes.push(failure);
        }
    }
    const agentSummaries = axisTraces
        .map((trace) => {
            const texts = trace.events
                .filter((event) => event.type === 'text')
                .map((event) => String(event.text));
            const axis = AXES.find((candidate) => trace.agent === `axis-${candidate}`);

            return `<details class="card"><summary>${axis ? AXIS_LABELS[axis] : escapeHtml(trace.agent)} agent summary</summary>${renderRichText(texts.at(-1) ?? 'The agent wrote no summary.')}</details>`;
        })
        .join('');
    const total = sumUsage(
        [...axisTraces, ...data.verificationTraces].map((trace) => trace.usage).concat(data.summaryUsage)
    );
    const totalInputTokens = total.inputTokens + total.cacheReadTokens + total.cacheWriteTokens;

    return `<h2>Method and limits</h2>
<ol>
<li><strong>Inventory</strong> (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, <code>gitleaks</code> (current files and git history) and <code>npm audit</code>.</li>
<li><strong>One agent per axis</strong>: each one explores the repository on its own with read tools and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).</li>
<li><strong>Verification</strong>: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.</li>
<li><strong>Report</strong>: sorted by axis and severity, with a summary written from the retained findings only.</li>
</ol>
<p>The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.</p>
${notes.length > 0 ? `<ul>${notes.map((note) => `<li>${escapeHtml(note)}</li>`).join('')}</ul>` : ''}
${agentSummaries}
<p class="muted">Cost of the audit: ${total.requests} model requests in ${Math.round(data.durationMs / 1000)} s, ${totalInputTokens.toLocaleString('en-US')} input tokens (including ${total.cacheReadTokens.toLocaleString('en-US')} read from the cache) and ${total.outputTokens.toLocaleString('en-US')} output tokens.</p>
<details class="card"><summary>Inventory given to the agents</summary><pre><code>${escapeHtml(data.inventoryText)}</code></pre></details>`;
}

export function renderHtmlReport(data: ReportData): string {
    const {inventory, config, retained, summary} = data;
    const generatedAt = data.date
        .toISOString()
        .replace('T', ' at ')
        .replace(/:\d{2}\.\d{3}Z$/, ' UTC');
    const summaryHtml = summary
        ? `<section class="summary card" aria-labelledby="summary-title"><h2 id="summary-title" class="eyebrow">Summary</h2>${renderRichText(summary.summary)}<h3>Where to start</h3><ol class="priorities">${summary.priorities.map((priority) => `<li>${escapeHtml(maskSecrets(priority))}</li>`).join('')}</ol></section>`
        : '';
    const axisSections = AXES.map((axis) => {
        const findings = retained.filter((finding) => finding.axis === axis);
        const trace = data.axisTraces.find((candidate) => candidate.agent === `axis-${axis}`);
        const failure = trace ? describeAxisFailure(trace, '') : null;
        const warning = failure
            ? `<p class="axis-failure" role="note"><strong>⚠️ ${escapeHtml(failure)}</strong></p>`
            : '';
        const body =
            findings.length > 0
                ? findings.map((finding) => renderFinding(finding, inventory)).join('\n')
                : '<p class="muted">No finding retained on this axis.</p>';

        const historyLeaks = axis === 'security' ? renderHistoryLeaks(inventory) : '';

        return `<section data-axis="${axis}"><h2 id="axis-${axis}">${AXIS_LABELS[axis]} <span class="section-count">— ${findings.length} finding${findings.length > 1 ? 's' : ''}</span></h2>\n${warning}${body}${historyLeaks}</section>`;
    }).join('\n');
    const chips = [
        inventory.release ? `Release <strong>${escapeHtml(inventory.release)}</strong>` : '',
        inventory.commit ? `Commit <strong>${escapeHtml(inventory.commit)}</strong>` : '',
        `<strong>${inventory.files.length}</strong> files`,
        `Model <strong>${escapeHtml(config.model)}</strong>`,
        `<strong>${generatedAt}</strong>`,
        config.isVerificationEnabled ? 'Every finding reviewed by a verifier agent' : 'No verification step'
    ].filter(Boolean);

    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>Audit report — ${escapeHtml(inventory.name)}</title>
<style>${STYLES}</style>
</head>
<body>
<a class="skip-link" href="#findings">Skip to the findings</a>
<header>
<p class="eyebrow">Audit report</p>
<h1>${escapeHtml(inventory.name)}</h1>
<p class="lead">Automatic audit on three axes: accessibility, security, green IT.</p>
<ul class="chips">${chips.map((chip) => `<li class="chip">${chip}</li>`).join('')}</ul>
</header>
<main>
${renderOverview(retained)}
${summaryHtml}
<h2 id="findings">Findings</h2>
${renderFilters()}
${renderFindingList(retained)}
${axisSections}
${renderRejected(data.rejected)}
${renderMethod(data)}
</main>
</body>
</html>
`;
}
