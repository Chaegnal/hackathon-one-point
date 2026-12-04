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
import {describeRevision} from './inventory.ts';
import {sumUsage, type ReportData} from './report.ts';
import {maskSecrets} from './secrets.ts';
import {AXES, AXIS_LABELS, SEVERITIES, type Axis, type Finding, type Severity} from './types.ts';

const MAX_EXTRACT_CHARACTERS = 300;
const CODE_FENCE = '```';

const STYLES = `
:root {
    color-scheme: light dark;
    --text: #1c1b1f; --muted: #55535c; --background: #ffffff; --surface: #f4f3f7; --border: #c9c7d0;
    --link: #1a4fb4;
    --critical-text: #8c1d18; --critical-background: #fce4e2;
    --major-text: #7a3b00; --major-background: #fdebd3;
    --minor-text: #5a4b00; --minor-background: #faf1c0;
}
@media (prefers-color-scheme: dark) {
    :root {
        --text: #e9e7ee; --muted: #b4b1bd; --background: #17161b; --surface: #222127; --border: #4a4853;
        --link: #a8c4ff;
        --critical-text: #ffb4ab; --critical-background: #4a1512;
        --major-text: #ffcf9e; --major-background: #43260a;
        --minor-text: #f0df8a; --minor-background: #3a3206;
    }
}
* { box-sizing: border-box; }
body {
    margin: 0 auto; padding: 1.5rem 1rem 4rem; max-width: 62rem;
    font: 1rem/1.55 system-ui, sans-serif; color: var(--text); background: var(--background);
}
a { color: var(--link); }
:focus-visible { outline: 3px solid var(--link); outline-offset: 2px; }
.skip-link { position: absolute; left: -999rem; }
.skip-link:focus { position: static; }
h1 { font-size: 1.7rem; line-height: 1.25; margin: 0 0 0.5rem; }
h2 { font-size: 1.35rem; margin: 2.5rem 0 0.75rem; padding-top: 1rem; border-top: 1px solid var(--border); }
h3 { font-size: 1.05rem; margin: 0 0 0.6rem; }
.meta, .muted { color: var(--muted); }
code, pre { font: 0.9em/1.45 ui-monospace, monospace; }
code { background: var(--surface); padding: 0.1em 0.3em; border-radius: 0.25rem; overflow-wrap: anywhere; }
pre { background: var(--surface); padding: 0.75rem; border-radius: 0.4rem; overflow-x: auto; margin: 0.4rem 0; }
pre code { background: none; padding: 0; overflow-wrap: normal; }
.table-wrapper { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; margin: 0.75rem 0; }
th, td { text-align: left; padding: 0.4rem 0.6rem; border-bottom: 1px solid var(--border); vertical-align: top; }
td.number, th.number { text-align: right; font-variant-numeric: tabular-nums; }
caption { text-align: left; font-weight: 600; padding-bottom: 0.4rem; }
.badge { display: inline-block; padding: 0.1rem 0.55rem; border-radius: 1rem; font-size: 0.85rem; font-weight: 600; white-space: nowrap; }
.badge.critical { color: var(--critical-text); background: var(--critical-background); }
.badge.major { color: var(--major-text); background: var(--major-background); }
.badge.minor { color: var(--minor-text); background: var(--minor-background); }
fieldset { border: 1px solid var(--border); border-radius: 0.4rem; margin: 0 0 0.75rem; padding: 0.5rem 0.9rem; }
legend { font-weight: 600; padding: 0 0.3rem; }
fieldset label { display: inline-block; margin: 0.2rem 1rem 0.2rem 0; }
.finding { border: 1px solid var(--border); border-radius: 0.5rem; padding: 1rem; margin: 0 0 1rem; }
.finding dl { margin: 0; display: grid; grid-template-columns: 7.5rem 1fr; gap: 0.4rem 0.75rem; }
.finding dt { font-weight: 600; color: var(--muted); }
.finding dd { margin: 0; min-width: 0; }
.finding dd p { margin: 0 0 0.4rem; }
.finding-id { font-family: ui-monospace, monospace; }
details { margin: 0.5rem 0; }
summary { cursor: pointer; font-weight: 600; }
@media (max-width: 40rem) { .finding dl { grid-template-columns: 1fr; gap: 0.1rem; } .finding dd { margin-bottom: 0.5rem; } }
@media print { fieldset { display: none; } .finding { break-inside: avoid; } }
${AXES.map((axis) => `body:has(#filter-axis-${axis}:not(:checked)) [data-axis="${axis}"]`).join(',\n')},
${SEVERITIES.map((severity) => `body:has(#filter-severity-${severity}:not(:checked)) [data-severity="${severity}"]`).join(',\n')} { display: none; }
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

function describeVerification(finding: Finding): string {
    if (finding.status !== 'confirmed') {
        return '<p>Not verified (the review gave no verdict on this finding).</p>';
    }
    const severityChange = finding.initialSeverity
        ? ` Severity revised from ${finding.initialSeverity} to ${finding.severity}.`
        : '';

    return `<p>Confirmed by review.${severityChange}</p>${renderRichText(finding.justification ?? '')}`;
}

function renderFinding(finding: Finding): string {
    const extract = finding.extract
        ? `<dt>Extract</dt><dd><pre><code>${escapeHtml(
              maskSecrets(finding.extract.trim().split('\n')[0] ?? '').slice(0, MAX_EXTRACT_CHARACTERS)
          )}</code></pre></dd>`
        : '';

    return `<article class="finding" id="${finding.id}" data-axis="${finding.axis}" data-severity="${finding.severity}">
<h3><span class="finding-id">${finding.id}</span> ${renderBadge(finding.severity)} ${escapeHtml(finding.title)}</h3>
<dl>
<dt>Where</dt><dd>${renderLocation(finding)}</dd>
<dt>Rule</dt><dd>${escapeHtml(finding.rule)}</dd>
<dt>Finding</dt><dd>${renderRichText(finding.description)}</dd>
${extract}
<dt>Fix</dt><dd>${renderRichText(finding.fix)}</dd>
<dt>Verification</dt><dd>${describeVerification(finding)}</dd>
</dl>
</article>`;
}

function renderFilters(): string {
    const checkbox = (group: string, value: string, label: string): string =>
        `<label><input type="checkbox" id="filter-${group}-${value}" checked> ${label}</label>`;

    return `<fieldset><legend>Show axes</legend>${AXES.map((axis) => checkbox('axis', axis, AXIS_LABELS[axis])).join('')}</fieldset>
<fieldset><legend>Show severities</legend>${SEVERITIES.map((severity) => checkbox('severity', severity, capitalize(severity))).join('')}</fieldset>`;
}

function renderCountTable(retained: Finding[]): string {
    const count = (axis: Axis | null, severity: Severity | null): number =>
        retained.filter(
            (finding) =>
                (axis === null || finding.axis === axis) &&
                (severity === null || finding.severity === severity)
        ).length;
    const row = (label: string, axis: Axis | null): string =>
        `<tr><th scope="row">${label}</th>${SEVERITIES.map((severity) => `<td class="number">${count(axis, severity)}</td>`).join('')}<td class="number"><strong>${count(axis, null)}</strong></td></tr>`;

    return `<div class="table-wrapper"><table>
<caption>Findings by axis and severity</caption>
<thead><tr><th scope="col">Axis</th>${SEVERITIES.map((severity) => `<th scope="col" class="number">${capitalize(severity)}</th>`).join('')}<th scope="col" class="number">Total</th></tr></thead>
<tbody>${AXES.map((axis) => row(AXIS_LABELS[axis], axis)).join('')}${row('Total', null)}</tbody>
</table></div>`;
}

function renderFindingList(retained: Finding[]): string {
    const rows = retained
        .map(
            (finding) =>
                `<tr data-axis="${finding.axis}" data-severity="${finding.severity}"><td><a href="#${finding.id}">${finding.id}</a></td><td>${renderBadge(finding.severity)}</td><td>${escapeHtml(finding.title)}</td><td>${renderLocation(finding)}</td></tr>`
        )
        .join('');

    return `<div class="table-wrapper"><table>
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
<div class="table-wrapper"><table>
<thead><tr><th scope="col">Id</th><th scope="col">Axis</th><th scope="col">Proposed finding</th><th scope="col">Location</th><th scope="col">Reason for rejection</th></tr></thead>
<tbody>${rows}</tbody>
</table></div>`;
}

function renderMethod(data: ReportData): string {
    const {inventory, axisTraces} = data;
    const notes: string[] = [];
    if (!inventory.gitleaks.isAvailable) {
        notes.push(`gitleaks did not run: ${inventory.gitleaks.note}.`);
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
    }
    const agentSummaries = axisTraces
        .map((trace) => {
            const texts = trace.events
                .filter((event) => event.type === 'text')
                .map((event) => String(event.text));
            const axis = AXES.find((candidate) => trace.agent === `axis-${candidate}`);

            return `<details><summary>${axis ? AXIS_LABELS[axis] : escapeHtml(trace.agent)} agent summary</summary>${renderRichText(texts.at(-1) ?? 'The agent wrote no summary.')}</details>`;
        })
        .join('');
    const total = sumUsage(
        [...axisTraces, ...data.verificationTraces].map((trace) => trace.usage).concat(data.summaryUsage)
    );
    const totalInputTokens = total.inputTokens + total.cacheReadTokens + total.cacheWriteTokens;

    return `<h2>Method and limits</h2>
<ol>
<li><strong>Inventory</strong> (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, <code>gitleaks</code> and <code>npm audit</code>.</li>
<li><strong>One agent per axis</strong>: each one explores the repository on its own with read tools and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).</li>
<li><strong>Verification</strong>: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.</li>
<li><strong>Report</strong>: sorted by axis and severity, with a summary written from the retained findings only.</li>
</ol>
<p>The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.</p>
${notes.length > 0 ? `<ul>${notes.map((note) => `<li>${escapeHtml(note)}</li>`).join('')}</ul>` : ''}
${agentSummaries}
<p class="muted">Cost of the audit: ${total.requests} model requests in ${Math.round(data.durationMs / 1000)} s, ${totalInputTokens.toLocaleString('en-US')} input tokens (including ${total.cacheReadTokens.toLocaleString('en-US')} read from the cache) and ${total.outputTokens.toLocaleString('en-US')} output tokens.</p>
<details><summary>Inventory given to the agents</summary><pre><code>${escapeHtml(data.inventoryText)}</code></pre></details>`;
}

export function renderHtmlReport(data: ReportData): string {
    const {inventory, config, retained, summary} = data;
    const generatedAt = data.date
        .toISOString()
        .replace('T', ' at ')
        .replace(/:\d{2}\.\d{3}Z$/, ' UTC');
    const verificationNote = config.isVerificationEnabled
        ? 'each finding having been reviewed by a verifier agent'
        : 'without a verification step';
    const summaryHtml = summary
        ? `${renderRichText(summary.summary)}<h3>Where to start</h3><ol>${summary.priorities.map((priority) => `<li>${escapeHtml(maskSecrets(priority))}</li>`).join('')}</ol>`
        : '';
    const axisSections = AXES.map((axis) => {
        const findings = retained.filter((finding) => finding.axis === axis);
        const body =
            findings.length > 0
                ? findings.map(renderFinding).join('\n')
                : '<p>No finding retained on this axis.</p>';

        return `<section data-axis="${axis}"><h2>${AXIS_LABELS[axis]} — ${findings.length} finding${findings.length > 1 ? 's' : ''}</h2>\n${body}</section>`;
    }).join('\n');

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
<h1>Audit report — ${escapeHtml(inventory.name)}</h1>
<p class="meta">Automatic audit on three axes: accessibility, security, green IT.<br>
Audited repository: ${escapeHtml(inventory.name)}${escapeHtml(describeRevision(inventory, ''))} — ${inventory.files.length} files.<br>
Generated on ${generatedAt} by ${escapeHtml(config.model)} agents, ${verificationNote}.</p>
</header>
<main>
<h2>Summary</h2>
${renderCountTable(retained)}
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
