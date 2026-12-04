/**
 * Step 4 — Summary and rendering of the Markdown report.
 *
 * The report is written in French: it is read by a French-speaking jury.
 */
import Anthropic from '@anthropic-ai/sdk';
import {zodOutputFormat} from '@anthropic-ai/sdk/helpers/zod';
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
                    content: `Dépôt : ${inventory.name}\n\n<constats>\n${JSON.stringify(list, null, 2)}\n</constats>`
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

const escapeTableCell = (text: string): string => text.replace(/\|/g, '\\|').replace(/\n+/g, ' ');

/** Masks secrets and indents the following lines so that code blocks stay inside the list item. */
const formatListItemText = (text: string): string =>
    maskSecrets(text).replace(/\n/g, `\n${LIST_ITEM_INDENT}`);

function describeVerification(finding: Finding): string {
    if (finding.status !== 'confirmed') {
        return "non vérifié (la relecture n'a pas rendu de verdict sur ce constat)";
    }
    const severityChange = finding.initialSeverity
        ? ` (sévérité revue : ${SEVERITY_LABELS[finding.initialSeverity]} → ${SEVERITY_LABELS[finding.severity]})`
        : '';
    const justification = finding.justification ? ` — ${formatListItemText(finding.justification)}` : '';

    return `confirmé par relecture${severityChange}${justification}`;
}

function renderFinding(finding: Finding): string {
    const lines: string[] = [
        `### ${finding.id} · ${SEVERITY_LABELS[finding.severity]} · ${finding.title}`,
        '',
        `- **Où :** ${formatLocation(finding, 'dépôt dans son ensemble')}`,
        `- **Règle :** ${finding.rule}`,
        `- **Constat :** ${formatListItemText(finding.description)}`
    ];
    if (finding.extract) {
        const extract = maskSecrets(finding.extract.trim().split('\n')[0] ?? '').slice(
            0,
            MAX_EXTRACT_CHARACTERS
        );
        lines.push(
            '- **Extrait :**',
            '',
            `${LIST_ITEM_INDENT}\`\`\``,
            `${LIST_ITEM_INDENT}${extract}`,
            `${LIST_ITEM_INDENT}\`\`\``
        );
    }
    lines.push(
        `- **Correction :** ${formatListItemText(finding.fix)}`,
        `- **Vérification :** ${describeVerification(finding)}`
    );

    return lines.join('\n');
}

function sumUsage(usages: Usage[]): Usage {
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
        '## Synthèse',
        '',
        '| Axe | 🔴 Critique | 🟠 Majeure | 🟡 Mineure | Total |',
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
        lines.push(summary.summary, '', '**Par où commencer :**', '');
        summary.priorities.forEach((priority, index) => lines.push(`${index + 1}. ${priority}`));
        lines.push('');
    }

    lines.push(
        '**Sommaire des constats :**',
        '',
        '| Id | Sévérité | Constat | Emplacement |',
        '|---|---|---|---|'
    );
    for (const finding of retained) {
        lines.push(
            `| ${finding.id} | ${SEVERITY_LABELS[finding.severity]} | ${escapeTableCell(finding.title)} | ${formatLocation(finding, 'dépôt')} |`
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
        '## Constats écartés par la vérification',
        '',
        "Ces constats ont été proposés par un agent d'axe puis rejetés à la relecture. Ils sont listés par transparence : ils ne comptent pas dans la synthèse.",
        '',
        '| Id | Axe | Constat proposé | Emplacement | Motif du rejet |',
        '|---|---|---|---|---|'
    ];
    for (const finding of rejected) {
        lines.push(
            `| ${finding.id} | ${AXIS_LABELS[finding.axis]} | ${escapeTableCell(finding.title)} | ${formatLocation(finding, 'dépôt')} | ${escapeTableCell(maskSecrets(finding.justification ?? '—'))} |`
        );
    }
    lines.push('');

    return lines;
}

function renderMethodSection(inventory: Inventory, axisTraces: Trace[]): string[] {
    const lines: string[] = [
        '## Méthode et limites',
        '',
        '1. **Inventaire** (code, sans modèle) : arborescence, poids et dimensions des fichiers, repérage du code généré, manifestes npm, `gitleaks` et `npm audit`.',
        '2. **Un agent par axe** : chacun explore le dépôt seul avec des outils de lecture (`list_files`, `read_file`, `search`) et une liste de contrôle tirée des référentiels (RGAA/WCAG, OWASP, RGESN/CNUMR).',
        '3. **Vérification** : un contrôle automatique retrouve chaque extrait cité dans son fichier et recale le numéro de ligne ; puis un agent contradicteur relit le code et confirme, corrige ou rejette chaque constat.',
        '4. **Rapport** : tri par axe et par sévérité, synthèse rédigée à partir des seuls constats retenus.',
        '',
        "L'audit est statique : le code n'est ni exécuté ni rendu dans un navigateur. Les contrastes sont calculés à partir des couleurs déclarées dans les CSS, et les poids sont ceux des fichiers du dépôt, pas ceux d'une page chargée. Les valeurs des secrets cités sont masquées.",
        ''
    ];
    if (!inventory.gitleaks.isAvailable) {
        lines.push(`- gitleaks n'a pas été exécuté : ${inventory.gitleaks.note}.`);
    }
    if (inventory.npmAudit.note) {
        lines.push(`- ${inventory.npmAudit.note}.`);
    }
    for (const trace of axisTraces) {
        if (trace.stopReason === 'max_iterations') {
            lines.push(
                `- L'agent \`${trace.agent}\` a atteint son plafond d'itérations : son exploration est peut-être incomplète.`
            );
        }
        if (trace.stopReason === 'refusal') {
            lines.push(
                `- L'agent \`${trace.agent}\` s'est arrêté sur un refus du modèle : son axe est incomplet.`
            );
        }
    }
    lines.push('', '### Bilan des agents', '');
    for (const trace of axisTraces) {
        const texts = trace.events
            .filter((event) => event.type === 'text')
            .map((event) => String(event.text));
        const axis = AXES.find((candidate) => trace.agent === `axis-${candidate}`);
        lines.push(
            `<details><summary>${axis ? AXIS_LABELS[axis] : trace.agent}</summary>`,
            '',
            maskSecrets(texts.at(-1) ?? "_L'agent n'a pas rédigé de bilan._"),
            '',
            '</details>',
            ''
        );
    }

    return lines;
}

export function renderReport(data: {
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
}): string {
    const {inventory, config, retained, rejected, axisTraces, verificationTraces} = data;
    const verificationNote = config.isVerificationEnabled
        ? ', chaque constat ayant été relu par un agent vérificateur'
        : ', sans étape de vérification';
    const generatedAt = data.date
        .toISOString()
        .replace('T', ' à ')
        .replace(/:\d{2}\.\d{3}Z$/, ' UTC');
    const lines: string[] = [
        `# Rapport d'audit — ${inventory.name}`,
        '',
        '> Audit automatique sur trois axes : accessibilité, sécurité, green IT.  ',
        `> Dépôt audité : \`${inventory.name}\`${inventory.commit ? ` (commit \`${inventory.commit}\`)` : ''} — ${inventory.files.length} fichiers.  `,
        `> Généré le ${generatedAt} par des agents \`${config.model}\`${verificationNote}.`,
        '',
        ...renderSummarySection(retained, data.summary)
    ];

    for (const axis of AXES) {
        const axisFindings = retained.filter((finding) => finding.axis === axis);
        lines.push(
            `## ${AXIS_LABELS[axis]} — ${axisFindings.length} constat${axisFindings.length > 1 ? 's' : ''}`,
            ''
        );
        if (axisFindings.length === 0) {
            lines.push('Aucun constat retenu sur cet axe.', '');
        }
        for (const finding of axisFindings) {
            lines.push(renderFinding(finding), '');
        }
    }

    lines.push(...renderRejectedSection(rejected), ...renderMethodSection(inventory, axisTraces));

    const total = sumUsage(
        [...axisTraces, ...verificationTraces].map((trace) => trace.usage).concat(data.summaryUsage)
    );
    const totalInputTokens = total.inputTokens + total.cacheReadTokens + total.cacheWriteTokens;
    lines.push(
        "### Coût de l'audit",
        '',
        `${total.requests} requêtes au modèle en ${Math.round(data.durationMs / 1000)} s : ${totalInputTokens.toLocaleString('fr-FR')} tokens en entrée (dont ${total.cacheReadTokens.toLocaleString('fr-FR')} relus depuis le cache) et ${total.outputTokens.toLocaleString('fr-FR')} tokens en sortie.`,
        '',
        '## Annexe — inventaire du dépôt',
        '',
        '<details><summary>Inventaire fourni aux agents</summary>',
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
