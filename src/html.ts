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
    AGENT_SUMMARIES_NOTE,
    buildFileUrl,
    AXIS_NOT_RUN,
    describeAxisFailure,
    formatExtract,
    formatFixCode,
    isRevisedByReview,
    sumUsage,
    type ReportData
} from './report.ts';
import {maskSecrets} from './secrets.ts';
import {GRADE_LIMITS, PENALTIES, grade, qualityGate, type RunSummary} from './studio/runs.ts';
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

/** Icons drawn inline, as in the Audit Studio: the page loads nothing. */
const ICONS = {
    check: 'M4 12.5l5 5L20 6.5',
    cross: 'M6 6l12 12M18 6L6 18',
    wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
    warning: 'M12 3 2 20h20L12 3zM12 10v4M12 17v.5',
    moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z'
};
const icon = (name: keyof typeof ICONS): string =>
    `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS[name]}"/></svg>`;

/** Function calls, file names and HTML that the agents write without backticks, shown as code. */
const CODE_TOKEN = new RegExp(
    [
        '&lt;/?[a-z][\\w-]*(?:\\s(?:[^&]|&quot;|&#39;)*?)?/?&gt;',
        '\\b[\\w-]+=&quot;[^&]*?&quot;',
        '(?<![\\w/.-])[\\w$][\\w$.]*\\(\\)',
        '(?<![\\w/.-])[\\w.-]*(?:/[\\w.-]+)*\\.(?:js|mjs|cjs|ts|tsx|jsx|css|scss|html|ejs|json|yml|yaml|conf|md|sql|sh|env|lock)\\b(?![\\w/-])'
    ].join('|'),
    'g'
);

const STYLES = `
:root {
    color-scheme: light;
    --text: #111827; --muted: #4b5563; --background: #f6f7f9; --surface: #ffffff; --sunken: #f1f3f6;
    --border: #e3e6eb; --strong-border: #c9ced6; --accent: #3341b8; --accent-soft: #eef0ff;
    --critical: #b42318; --critical-soft: #fef0ee; --major: #9a4700; --major-soft: #fff4e6;
    --minor: #5f5300; --minor-soft: #f9f5d9; --pass: #146c43; --pass-soft: #e8f6ee; --fail: #b42318; --fail-soft: #fef0ee;
    --grade-A: #146c43; --grade-B: #437012; --grade-C: #786200; --grade-D: #9a4700; --grade-E: #b42318;
    --shadow: 0 1px 2px rgb(16 24 40 / 5%);
    --mono: ui-monospace, 'SF Mono', 'Cascadia Code', Menlo, Consolas, monospace;
}
/* Light by default; the "Dark theme" switch of the top bar turns the page dark, without script. Print stays light. */
@media screen {
    :root:has(#theme-dark:checked) {
        color-scheme: dark;
        --text: #eef0f4; --muted: #b3b9c6; --background: #0f1117; --surface: #171a22; --sunken: #1e222c;
        --border: #2a2f3a; --strong-border: #3b4250; --accent: #a9b3ff; --accent-soft: #222842;
        --critical: #ff9b91; --critical-soft: #35191a; --major: #ffbb7a; --major-soft: #33230f;
        --minor: #ebd673; --minor-soft: #2e2a12; --pass: #82dcaa; --pass-soft: #12291d; --fail: #ff9b91; --fail-soft: #35191a;
        --shadow: none;
    }
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; scroll-padding-top: 1.5rem; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
body { margin: 0; font: 16px/1.6 system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; color: var(--text); background: var(--background); -webkit-font-smoothing: antialiased; }
a { color: var(--accent); text-underline-offset: 3px; }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; border-radius: 6px; }
.skip-link { position: absolute; left: -999rem; top: 0.75rem; z-index: 20; padding: 0.5rem 0.9rem; border-radius: 8px; background: var(--accent); color: var(--surface); }
.skip-link:focus { left: 0.75rem; }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.top { background: var(--surface); border-bottom: 1px solid var(--border); }
.theme-switch { display: inline-flex; align-items: center; gap: 0.5rem; min-height: 2.5rem; padding: 0.4rem 0.9rem; border: 1px solid var(--border); border-radius: 999px; background: var(--surface); font-size: 0.92rem; cursor: pointer; user-select: none; }
.theme-switch:hover { border-color: var(--strong-border); }
.theme-switch:has(input:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }
.theme-switch input { width: 1.05rem; height: 1.05rem; margin: 0; accent-color: var(--accent); }
.theme-switch .icon { width: 1.1rem; height: 1.1rem; }
.top-inner, .page { max-width: 72rem; margin: 0 auto; padding: 0 1.25rem; }
.top-inner { height: 4rem; display: flex; align-items: center; gap: 1rem; }
.brand { display: flex; align-items: center; gap: 0.6rem; font-weight: 700; font-size: 1.05rem; margin-right: auto; }
.logo { display: grid; grid-template-columns: repeat(3, 6px); gap: 3px; align-items: end; }
.logo i { border-radius: 2px; }
.logo i:nth-child(1) { background: #6b8cff; height: 12px; }
.logo i:nth-child(2) { background: #e9b730; height: 20px; }
.logo i:nth-child(3) { background: #3cb878; height: 16px; }
.page { padding-top: 2rem; padding-bottom: 5rem; }
.eyebrow { margin: 0; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--muted); }
h1 { font-size: 1.9rem; line-height: 1.2; letter-spacing: -0.01em; margin: 0.2rem 0 0.4rem; overflow-wrap: anywhere; }
h2 { font-size: 1.35rem; margin: 3rem 0 1rem; }
h3 { font-size: 1.05rem; margin: 0; }
.muted { color: var(--muted); }
.meta { display: flex; flex-wrap: wrap; gap: 0.25rem 1.25rem; margin: 0 0 2rem; padding: 0; list-style: none; color: var(--muted); font-size: 0.95rem; }
.meta strong { color: var(--text); font-weight: 600; white-space: nowrap; }
code, pre { font-family: var(--mono); }
code { font-size: 0.88em; padding: 0.05rem 0.35rem; border-radius: 5px; background: var(--sunken); border: 1px solid var(--border); overflow-wrap: anywhere; }
pre { margin: 0; padding: 0.6rem 0.8rem; overflow-x: auto; font: 0.85rem/1.6 var(--mono); tab-size: 4; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; }
pre code { font-size: 1em; padding: 0; border: 0; background: none; overflow-wrap: normal; }
.card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; box-shadow: var(--shadow); }
.icon { width: 1em; height: 1em; flex: none; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.grade { display: inline-grid; place-items: center; width: 3rem; height: 3rem; border-radius: 12px; color: #fff; font-weight: 800; font-size: 1.5rem; flex: none; }
.grade.sm { width: 1.6rem; height: 1.6rem; border-radius: 6px; font-size: 0.85rem; }
.grade-A { background: var(--grade-A); } .grade-B { background: var(--grade-B); } .grade-C { background: var(--grade-C); }
.grade-D { background: var(--grade-D); } .grade-E { background: var(--grade-E); }
.sev { display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.85rem; font-weight: 600; white-space: nowrap; }
.sev::before { content: ''; width: 0.6rem; height: 0.6rem; border-radius: 50%; background: currentColor; flex: none; }
.sev.none { color: var(--muted); }
.sev.none::before { background: none; box-shadow: inset 0 0 0 1.5px currentColor; }
.sev.critical { color: var(--critical); } .sev.major { color: var(--major); } .sev.minor { color: var(--minor); }
.revised { padding: 0.4rem 0.75rem; border-left: 3px solid var(--muted); font-weight: 600; }
.gate { display: flex; align-items: center; gap: 0.9rem; padding: 1rem 1.25rem; border-radius: 14px; margin: 0 0 1.25rem; }
.gate.pass { background: var(--pass-soft); color: var(--pass); }
.gate.fail { background: var(--fail-soft); color: var(--fail); }
.gate .icon { width: 1.5rem; height: 1.5rem; }
.gate p { margin: 0; color: var(--text); }
.gate strong { color: inherit; }
.axes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin: 0; padding: 0; list-style: none; }
.axis-card { display: flex; align-items: center; gap: 1rem; padding: 1rem 1.1rem; }
.axis-card a { display: block; font-weight: 700; color: inherit; text-decoration: none; }
.axis-card a:hover { text-decoration: underline; }
.axis-detail { display: flex; flex-wrap: wrap; gap: 0.1rem 0.8rem; margin: 0; font-size: 0.9rem; color: var(--muted); }
.axis-detail .sev { font-weight: 500; }
.summary { margin-top: 1.25rem; padding: 1.25rem 1.4rem; }
.summary p { margin: 0 0 1rem; max-width: 75ch; }
.summary h3 { margin-bottom: 0.75rem; }
.summary .eyebrow { margin: 0 0 0.6rem; }
.priorities { margin: 0; padding: 0; list-style: none; counter-reset: priority; }
.priorities li { counter-increment: priority; position: relative; padding: 0.55rem 0 0.55rem 2.6rem; border-top: 1px solid var(--border); }
.priorities li::before { content: counter(priority); position: absolute; left: 0; top: 0.55rem; width: 1.7rem; height: 1.7rem; border-radius: 50%; background: var(--accent-soft); color: var(--accent); font-weight: 700; font-size: 0.875rem; line-height: 1.7rem; text-align: center; }
.filters { display: flex; flex-wrap: wrap; gap: 0.75rem 1.5rem; margin: 0 0 1rem; }
fieldset { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; border: 0; margin: 0; padding: 0; min-width: 0; }
legend { float: left; padding: 0; margin-right: 0.5rem; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--muted); }
fieldset label { display: inline-flex; align-items: center; gap: 0.45rem; min-height: 2.5rem; padding: 0.4rem 0.9rem; border: 1px solid var(--border); border-radius: 999px; background: var(--surface); font-size: 0.92rem; font-weight: 500; cursor: pointer; user-select: none; }
fieldset label:hover { border-color: var(--strong-border); }
fieldset label:has(input:checked) { background: var(--accent-soft); border-color: var(--accent); }
fieldset label:has(input:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }
fieldset input { width: 1.05rem; height: 1.05rem; accent-color: var(--accent); margin: 0; }
.table-card { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; }
th, td { text-align: left; padding: 0.6rem 1rem; border-bottom: 1px solid var(--border); vertical-align: top; }
thead th { font-size: 0.8rem; letter-spacing: 0.05em; text-transform: uppercase; color: var(--muted); background: var(--sunken); }
tbody tr:last-child td { border-bottom: 0; }
tbody tr:hover { background: var(--sunken); }
td p { margin: 0; }
caption { text-align: left; font-weight: 700; padding: 0.8rem 1rem; }
.section-count { color: var(--muted); font-weight: 400; }
.axis-failure { padding: 0.75rem 1rem; border-radius: 10px; background: var(--major-soft); }
.finding { margin: 0 0 0.75rem; overflow: hidden; }
.finding:target { outline: 3px solid var(--accent); outline-offset: 2px; }
.finding-header { padding: 0.9rem 1.1rem; border-bottom: 1px solid var(--border); }
.finding-tags { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.9rem; margin: 0 0 0.3rem; }
.finding-id { font: 600 0.85rem var(--mono); color: var(--muted); }
.finding h3 { font-size: 1.05rem; line-height: 1.4; }
.where { margin: 0.25rem 0 0; font-size: 0.88rem; color: var(--muted); overflow-wrap: anywhere; }
.finding-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; max-width: 60rem; padding: 1.1rem 1.25rem 1.25rem; }
.finding-body p { margin: 0; }
.finding-body .rich > * + * { margin-top: 0.5rem; }
.label { display: flex; align-items: center; gap: 0.4rem; margin: 0 0 0.3rem; font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); }
.code { border: 1px solid var(--border); border-radius: 10px; overflow: hidden; background: var(--surface); }
.code .name { padding: 0.4rem 0.8rem; background: var(--sunken); font-size: 0.82rem; color: var(--muted); border-bottom: 1px solid var(--border); overflow-wrap: anywhere; }
.code .name code { border: 0; padding: 0; background: none; }
.code pre { border: 0; border-radius: 0; }
.fix { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.65rem; padding: 0.85rem 1rem 1rem; border-radius: 10px; background: var(--pass-soft); }
.fix .label { margin: 0; color: var(--pass); }
.fix code { background: var(--surface); }
.fix pre, .fix .code { border-left: 3px solid var(--pass); }
.fix .code pre { border-left: 0; }
.fix pre code { background: none; }
.dependency { display: flex; gap: 0.5rem; align-items: flex-start; padding: 0.5rem 0.75rem; border-radius: 8px; background: var(--major-soft); }
.dependency .icon { color: var(--major); margin-top: 0.3rem; }
.links { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 1.25rem; font-size: 0.92rem; color: var(--muted); }
.back { margin: 0; font-size: 0.92rem; }
details { margin: 0.6rem 0; padding: 0.7rem 1rem; }
summary { cursor: pointer; color: var(--accent); width: fit-content; }
details[open] summary { margin-bottom: 0.5rem; }
details.help table { width: auto; margin: 0.5rem 0; }
details.help td, details.help th { padding: 0.3rem 1rem 0.3rem 0; border: 0; background: none; vertical-align: middle; }
@media (max-width: 46rem) {
    .axes { grid-template-columns: 1fr; }
    h1 { font-size: 1.6rem; }
}
@media print {
    body { background: none; }
    .top, .filters, .back { display: none; }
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

                return `<pre tabindex="0"><code>${escapeHtml(code)}</code></pre>`;
            }

            return segment
                .split(/\n{2,}/)
                .map((paragraph) => paragraph.trim())
                .filter(Boolean)
                .map((paragraph) => {
                    const html = escapeHtml(paragraph)
                        .split(/`([^`]+)`/)
                        .map((part, i) =>
                            i % 2 ? `<code>${part}</code>` : part.replace(CODE_TOKEN, '<code>$&</code>')
                        )
                        .join('')
                        .replace(/\n/g, '<br>');

                    return `<p>${html}</p>`;
                })
                .join('');
        })
        .join('');
}

function renderBadge(severity: Severity): string {
    return `<span class="sev ${severity}">${capitalize(severity)}</span>`;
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

/** The fix as in the Audit Studio: the note, then the code to paste, then the package it adds. */
function renderFix(finding: Finding): string {
    const fixCode = formatFixCode(finding.fix_code);
    const where = finding.file ? ` for <code>${escapeHtml(finding.file)}</code>` : '';
    const code = fixCode
        ? `<div class="code"><div class="name">Suggested code${where}</div><pre tabindex="0" role="region" aria-label="Suggested code, ${finding.id}"><code>${escapeHtml(fixCode)}</code></pre></div>`
        : '';
    const note = finding.fix_note?.trim()
        ? `<div class="rich">${renderRichText(finding.fix_note)}</div>`
        : '';
    const dependency = finding.new_dependency
        ? `<p class="dependency">${icon('warning')}<span><strong>New dependency:</strong> this fix adds <code>${escapeHtml(finding.new_dependency)}</code> to the project.</span></p>`
        : '';

    return `<div class="fix"><span class="label">${icon('wrench')}How to fix</span>${note || code || dependency ? `${note}${code}${dependency}` : '<p>No fix given.</p>'}</div>`;
}

/**
 * The review block of a finding card. That every finding was reviewed is said once, in the report header, so a
 * finding confirmed as is shows nothing. A finding the review changed says what changed, then why.
 */
function renderVerification(finding: Finding): string {
    if (finding.status !== 'confirmed') {
        return '<div><p class="label">Review</p><div class="rich"><p>Not verified (the review gave no verdict on this finding).</p></div></div>';
    }
    if (!isRevisedByReview(finding)) {
        return '';
    }
    const severityChange =
        (finding.initialSeverity
            ? `<p class="revised">Severity revised from ${finding.initialSeverity} to ${finding.severity} by the review.</p>`
            : '') + (finding.isFixRevised ? '<p class="revised">Fix corrected by the review.</p>' : '');
    const justification = finding.justification?.trim() ? renderRichText(finding.justification) : '';

    return `<div><p class="label">Why it holds</p><div class="rich">${severityChange}${justification}</div></div>`;
}

function renderFinding(finding: Finding, inventory: Inventory): string {
    const location = renderLinkedLocation(finding, inventory);
    const extract = finding.extract
        ? `<div class="code"><div class="name">${location}</div><pre tabindex="0" role="region" aria-label="Code quoted by the audit, ${finding.id}"><code>${escapeHtml(formatExtract(finding.extract))}</code></pre></div>`
        : '';

    return `<article class="finding card" id="${finding.id}" data-axis="${finding.axis}" data-severity="${finding.severity}">
<header class="finding-header">
<p class="finding-tags">${renderBadge(finding.severity)}<span class="finding-id">${finding.id}</span></p>
<h3>${escapeHtml(finding.title)}</h3>
<p class="where">${location} · ${AXIS_LABELS[finding.axis]}</p>
</header>
<div class="finding-body">
<div><p class="label">Problem</p><div class="rich">${renderRichText(finding.description)}</div></div>
${extract}
${renderFix(finding)}
${renderVerification(finding)}
<p class="links"><span>${escapeHtml(finding.rule)}</span><a class="back" href="#findings">Back to the list</a></p>
</div>
</article>`;
}

function renderFilters(): string {
    const checkbox = (group: string, value: string, label: string): string =>
        `<label><input type="checkbox" id="filter-${group}-${value}" checked> ${label}</label>`;

    return `<div class="filters">
<fieldset><legend>Axes</legend>${AXES.map((axis) => checkbox('axis', axis, AXIS_LABELS[axis])).join('')}</fieldset>
<fieldset><legend>Severities</legend>${SEVERITIES.map((severity) => checkbox('severity', severity, capitalize(severity))).join('')}</fieldset>
</div>`;
}

/**
 * Key figures of the audit, as in the Audit Studio: the quality gate, then one
 * card per axis with its A–E grade and its findings by severity.
 */
function renderOverview(retained: Finding[]): string {
    const count = (axis: Axis | null, severity: Severity | null): number =>
        retained.filter(
            (finding) =>
                (axis === null || finding.axis === axis) &&
                (severity === null || finding.severity === severity)
        ).length;
    const axes = Object.fromEntries(
        AXES.map((axis) => {
            const counts = {
                critical: count(axis, 'critical'),
                major: count(axis, 'major'),
                minor: count(axis, 'minor')
            };

            return [axis, {counts, ...grade(counts)}];
        })
    ) as RunSummary['axes'];
    const gate = qualityGate(axes);
    const critical = count(null, 'critical');
    const low = AXES.filter((axis) => axes[axis].grade > 'C').map((axis) => AXIS_LABELS[axis]);
    const reasons = [
        critical ? `${critical} critical finding${critical > 1 ? 's' : ''} to fix` : '',
        low.length ? `${low.join(', ').replace(/, ([^,]*)$/, ' and $1')} graded below C` : ''
    ].filter(Boolean);
    const gateText = gate.passed
        ? '<strong>Quality gate passed.</strong> No critical finding, and every axis is graded C or better.'
        : `<strong>Quality gate failed:</strong> ${reasons.join('; ')}.`;
    const axisCard = (axis: Axis): string => {
        const detail = SEVERITIES.map(
            (severity) =>
                `<span class="sev ${count(axis, severity) ? severity : 'none'}">${count(axis, severity)} ${severity}</span>`
        ).join('');

        return `<li class="axis-card card"><span class="grade grade-${axes[axis].grade}" aria-hidden="true">${axes[axis].grade}</span>
<span><a href="#axis-${axis}">${AXIS_LABELS[axis]}<span class="visually-hidden">, grade ${axes[axis].grade}</span></a>
<span class="axis-detail">${detail}</span></span></li>`;
    };

    return `<div class="gate ${gate.passed ? 'pass' : 'fail'}">${icon(gate.passed ? 'check' : 'cross')}<p>${gateText}</p></div>
<ul class="axes">
${AXES.map(axisCard).join('\n')}
</ul>`;
}

function renderGradeHelp(): string {
    // Read from the scale that grade() applies, so the help cannot drift from the grades.
    const rows = [
        ...GRADE_LIMITS.map(([letter, limit], index) => [
            letter,
            `${index === 0 ? 0 : GRADE_LIMITS[index - 1][1] + 1} to ${limit}`
        ]),
        ['E', `more than ${GRADE_LIMITS[GRADE_LIMITS.length - 1][1]}`]
    ]
        .map(
            ([letter, points]) =>
                `<tr><td><span class="grade sm grade-${letter}">${letter}</span></td><td>${points}</td></tr>`
        )
        .join('');

    return `<details class="help card"><summary>How are grades calculated?</summary>
<p>Each finding adds points to its axis: ${PENALTIES.critical} for a critical one, ${PENALTIES.major} for a major one, ${PENALTIES.minor} for a minor one.</p>
<table><thead><tr><th scope="col">Grade</th><th scope="col">Points</th></tr></thead><tbody>${rows}</tbody></table>
<p>The quality gate passes when there is no critical finding and every axis is graded C or better.</p></details>`;
}

function renderFindingList(retained: Finding[]): string {
    const rows = retained
        .map(
            (finding) =>
                `<tr data-axis="${finding.axis}" data-severity="${finding.severity}"><td><a href="#${finding.id}">${finding.id}</a></td><td>${renderBadge(finding.severity)}</td><td>${escapeHtml(finding.title)}</td><td>${renderLocation(finding)}</td></tr>`
        )
        .join('');

    return `<div class="table-card card" tabindex="0" role="region" aria-label="List of findings"><table>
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
<div class="table-card card" tabindex="0" role="region" aria-label="Findings rejected by the verification"><table>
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
    // When gitleaks is missing, both scans fail for the same reason: the line above already says it.
    if (inventory.gitleaksHistory.note && inventory.gitleaksHistory.note !== inventory.gitleaks.note) {
        notes.push(`gitleaks on the git history: ${inventory.gitleaksHistory.note}.`);
    }
    if (inventory.npmAudit.note) {
        notes.push(`${inventory.npmAudit.note}.`);
    }
    if (inventory.dependencyHealth.note) {
        notes.push(`Dependency health: ${inventory.dependencyHealth.note}.`);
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
${agentSummaries ? `<h3>Agent summaries (before the verification)</h3><p>${AGENT_SUMMARIES_NOTE}</p>` : ''}
${agentSummaries}
<p class="muted">Cost of the audit: ${total.requests} model requests in ${Math.round(data.durationMs / 1000)} s, ${totalInputTokens.toLocaleString('en-US')} input tokens (including ${total.cacheReadTokens.toLocaleString('en-US')} read from the cache) and ${total.outputTokens.toLocaleString('en-US')} output tokens.</p>
<details class="card"><summary>Inventory given to the agents</summary><pre tabindex="0" role="region" aria-label="Inventory"><code>${escapeHtml(data.inventoryText)}</code></pre></details>`;
}

export function renderHtmlReport(data: ReportData): string {
    const {inventory, config, retained, summary} = data;
    const generatedAt = data.date
        .toISOString()
        .replace('T', ' at ')
        .replace(/:\d{2}\.\d{3}Z$/, ' UTC');
    const summaryHtml = summary
        ? `<section class="summary card" aria-labelledby="summary-title"><h2 id="summary-title" class="eyebrow">Summary</h2>${renderRichText(summary.summary)}${summary.priorities.length > 0 ? `<h3>Where to start</h3><ol class="priorities">${summary.priorities.map((priority) => `<li>${escapeHtml(maskSecrets(priority))}</li>`).join('')}</ol>` : ''}</section>`
        : '';
    const axisSections = AXES.map((axis) => {
        const findings = retained.filter((finding) => finding.axis === axis);
        const trace = data.axisTraces.find((candidate) => candidate.agent === `axis-${axis}`);
        const failure = trace ? describeAxisFailure(trace, '') : AXIS_NOT_RUN;
        const warning = failure
            ? `<p class="axis-failure" role="note"><strong>⚠️ ${escapeHtml(failure)}</strong></p>`
            : '';
        const body =
            findings.length > 0
                ? findings.map((finding) => renderFinding(finding, inventory)).join('\n')
                : trace
                  ? '<p class="muted">No finding retained on this axis.</p>'
                  : '';

        return `<section data-axis="${axis}"><h2 id="axis-${axis}">${AXIS_LABELS[axis]} <span class="section-count">— ${findings.length} finding${findings.length > 1 ? 's' : ''}</span></h2>\n${warning}${body}</section>`;
    }).join('\n');
    const meta = [
        `Audited ${generatedAt} with <strong>${escapeHtml(config.model)}</strong>`,
        inventory.release ? `Release <strong>${escapeHtml(inventory.release)}</strong>` : '',
        inventory.commit ? `Commit <strong>${escapeHtml(inventory.commit)}</strong>` : '',
        `<strong>${inventory.files.length}</strong> files`,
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
<header class="top"><div class="top-inner"><span class="brand"><span class="logo" aria-hidden="true"><i></i><i></i><i></i></span>Audit Studio</span><label class="theme-switch"><input type="checkbox" id="theme-dark">${icon('moon')}Dark theme</label></div></header>
<div class="page">
<main>
<div>
<p class="eyebrow">Audit report</p>
<h1>${escapeHtml(inventory.name)}</h1>
<ul class="meta">${meta.map((item) => `<li>${item}</li>`).join('')}</ul>
</div>
${renderOverview(retained)}
${summaryHtml}
<h2 id="findings">Findings</h2>
${renderFilters()}
${renderFindingList(retained)}
${axisSections}
${renderRejected(data.rejected)}
${renderMethod(data)}
${renderGradeHelp()}
</main>
</div>
</body>
</html>
`;
}
