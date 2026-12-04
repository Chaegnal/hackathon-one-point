/**
 * Entry point: `npm run audit -- <repository-path>`
 *
 *   inventory (code) → 3 axis agents in parallel → verification → report
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import Anthropic from '@anthropic-ai/sdk';
import {AgentRunError, AXIS_FACTS, AXIS_RETRY_DELAY_MS, runAxisAgentWithRetry} from './agents.ts';
import {carryOverFindings, dropBaselineDuplicates, loadBaseline} from './baseline.ts';
import {historyLeakFindings} from './history.ts';
import {renderHtmlReport} from './html.ts';
import {checkDependencyHealth, countFlagged} from './dependencies.ts';
import {buildInventory, formatInventory} from './inventory.ts';
import {
    buildRunDirectoryName,
    numberFindings,
    renderReport,
    writeSummary,
    type ReportData
} from './report.ts';
import {buildNotification, configuredChannels, sendNotifications} from './notify.ts';
import {maskSecrets, maskSecretsDeep} from './secrets.ts';
import {AXES, AXIS_LABELS, type Axis, type Config, type Finding, type Trace} from './types.ts';
import {checkExtracts, checkNewDependencies, verifyFindings} from './verification.ts';

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EFFORTS: readonly string[] = ['low', 'medium', 'high', 'xhigh', 'max'];
/**
 * Cheapest Claude model: good enough to test and iterate. Pass `--model claude-opus-5-5` for the reports that
 * are delivered, its severities are better calibrated.
 */
const DEFAULT_MODEL = 'claude-haiku-5-5';
const DEFAULT_EFFORT = 'high';
/** Maximum number of model requests for one agent. */
const MAX_AGENT_ITERATIONS = 80;

const HELP = `Usage: npm run audit -- <repository-path> [options]

Options:
  --output <directory>   Report directory (default: reports/<repository-name>/<date>_<time>[_<release>])
  --model <id>           Claude model (default: ${DEFAULT_MODEL}, or the AUDIT_MODEL variable)
  --effort <level>       low | medium | high | xhigh | max (default: ${DEFAULT_EFFORT})
  --no-verification      Do not run the verifier agent
  --no-npm-audit         Do not run npm audit nor query the npm registry, deps.dev and OSV (useful offline)
  --no-semgrep           Do not run semgrep, which downloads its rules (useful offline)
  --no-notify            Do not post the summary to Discord / Slack (DISCORD_WEBHOOK_URL, SLACK_WEBHOOK_URL)
  --axes <list>          Only run these axes, comma-separated (default: ${AXES.join(',')}); for evaluation runs
  --baseline <path>      Past report directory (or its findings.json) to iterate on: only the files changed since
                         are audited and verified again, the other findings are carried over (saves tokens)
  --help                 Show this help`;

/** Writes a JSON file after masking the secrets it may quote: these files are meant to be committed. */
function writeJson(filePath: string, data: unknown): void {
    fs.writeFileSync(filePath, `${JSON.stringify(maskSecretsDeep(data), null, 2)}\n`);
}

/**
 * Loads `.env` at the root of this project, when there is one, so the API key does not have to be exported
 * in every terminal. Variables already set in the environment win. The file is ignored by git.
 */
function loadEnvFile(): void {
    const envFile = path.join(PROJECT_ROOT, '.env');
    if (!fs.existsSync(envFile)) {
        return;
    }
    // Node does not override a variable that is already set.
    process.loadEnvFile(envFile);
}

async function main(): Promise<void> {
    loadEnvFile();
    const {values, positionals} = parseArgs({
        allowPositionals: true,
        options: {
            output: {type: 'string'},
            model: {type: 'string'},
            effort: {type: 'string', default: DEFAULT_EFFORT},
            'no-verification': {type: 'boolean', default: false},
            'no-npm-audit': {type: 'boolean', default: false},
            'no-semgrep': {type: 'boolean', default: false},
            'no-notify': {type: 'boolean', default: false},
            axes: {type: 'string', default: AXES.join(',')},
            baseline: {type: 'string'},
            help: {type: 'boolean', default: false}
        }
    });
    if (values.help || positionals.length !== 1) {
        console.log(HELP);
        process.exit(values.help ? 0 : 1);
    }

    const root = fs.realpathSync(path.resolve(positionals[0]!));
    if (!fs.statSync(root).isDirectory()) {
        throw new Error(`"${root}" is not a directory`);
    }
    if (!EFFORTS.includes(values.effort)) {
        throw new Error(`Unknown effort "${values.effort}", expected one of: ${EFFORTS.join(', ')}`);
    }

    const axes = values.axes.split(',').map((axis) => axis.trim());
    const unknownAxis = axes.find((axis) => !(AXES as readonly string[]).includes(axis));
    if (unknownAxis) {
        throw new Error(`Unknown axis "${unknownAxis}", expected some of: ${AXES.join(', ')}`);
    }

    const baseline = values.baseline ? loadBaseline(values.baseline, root) : undefined;
    const config: Config = {
        model: values.model ?? process.env.AUDIT_MODEL ?? DEFAULT_MODEL,
        effort: values.effort as Config['effort'],
        isVerificationEnabled: !values['no-verification'],
        isNpmAuditEnabled: !values['no-npm-audit'],
        isSemgrepEnabled: !values['no-semgrep'],
        maxIterations: MAX_AGENT_ITERATIONS
    };
    // Read first: the webhook URLs are registered as secrets before anything is written.
    const notifications = values['no-notify']
        ? {channels: [], warnings: []}
        : configuredChannels(process.env);
    for (const warning of notifications.warnings) {
        console.warn(`⚠ ${warning}`);
    }
    const startedAt = new Date();
    const client = new Anthropic();
    // Fails before the inventory when nobody is logged in or when the model name is wrong.
    await client.models.retrieve(config.model);

    if (baseline) {
        console.log(
            `▶ Baseline: commit ${baseline.commit}, ${baseline.changedFiles.size} file(s) changed since, ${baseline.retained.length} finding(s) to carry over or redo`
        );
    }
    console.log(`▶ Inventory of ${root}`);
    const inventory = buildInventory(root, {
        isNpmAuditEnabled: config.isNpmAuditEnabled,
        isSemgrepEnabled: config.isSemgrepEnabled
    });
    if (config.isNpmAuditEnabled) {
        try {
            inventory.dependencyHealth = await checkDependencyHealth(inventory);
        } catch (error) {
            // The registry, deps.dev and OSV lookups are extra facts: the audit goes on without them.
            inventory.dependencyHealth.note = `dependency health failed: ${(error as Error).message}`;
        }
    }
    const inventoryText = formatInventory(inventory);
    console.log(
        `  ${inventory.files.length} files, ${inventory.gitleaks.results.length} gitleaks secret(s) + ${inventory.gitleaksHistory.results.length} removed but still in the git history, ${inventory.semgrep.results.length} semgrep match(es), ${inventory.npmAudit.results.length} vulnerable dependencies, ${countFlagged(inventory.dependencyHealth)} deprecated or vulnerable libraries beyond npm audit`
    );

    const outputDirectory = path.resolve(
        values.output ??
            path.join(
                PROJECT_ROOT,
                'reports',
                inventory.name,
                buildRunDirectoryName(startedAt, inventory.release)
            )
    );
    const tracesDirectory = path.join(outputDirectory, 'traces');
    // Traces of a previous run are removed: verification traces are named after the files that had findings.
    fs.rmSync(tracesDirectory, {recursive: true, force: true});
    fs.mkdirSync(tracesDirectory, {recursive: true});
    // What is published: the shared inventory, then the facts only one axis agent receives (Green IT,
    // Security). All may quote a line or a URL that carries a secret.
    const axisFacts = AXES.flatMap((axis) => AXIS_FACTS[axis]?.(inventory) ?? []);
    const publishedInventoryText = maskSecrets([inventoryText, ...axisFacts].join('\n'));
    fs.writeFileSync(
        path.join(outputDirectory, 'inventory.md'),
        `# Inventory — ${inventory.name}\n\n${publishedInventoryText}\n`
    );

    console.log(`▶ Axis agents (${config.model}, effort ${config.effort})`);
    const axisResults = await Promise.all(
        AXES.filter((axis) => axes.includes(axis)).map(async (axis) => {
            const result = await runAxisAgentWithRetry(
                client,
                config,
                inventory,
                inventoryText,
                axis,
                (message) =>
                    console.log(
                        `  ${AXIS_LABELS[axis]}: API error (${message}), restarting the agent in ${AXIS_RETRY_DELAY_MS / 1000} s`
                    ),
                baseline
            );
            const seconds = Math.round(result.trace.durationMs / 1000);
            console.log(
                `  ${AXIS_LABELS[axis]}: ${result.findings.length} findings in ${result.trace.usage.requests} turns (${seconds} s, stop: ${result.trace.stopReason})`
            );
            writeJson(path.join(tracesDirectory, `${result.trace.agent}.json`), result.trace);

            return result;
        })
    );
    // The secrets of the git history are findings built by code: they are verified and graded like the others.
    const carried: Finding[] = baseline ? carryOverFindings(baseline, axes as Axis[]) : [];
    const reported: Finding[] = [
        ...carried,
        ...axisResults.flatMap((result) => result.findings),
        ...historyLeakFindings(inventory)
    ];
    const axisTraces: Trace[] = axisResults.map((result) => result.trace);

    checkExtracts(inventory, reported);
    checkNewDependencies(inventory, reported);
    // An agent that reported again in an unchanged file duplicates a finding carried over from the baseline.
    const findings: Finding[] = baseline ? dropBaselineDuplicates(carried, reported) : reported;
    findings.forEach((finding, index) => (finding.id = `C${index + 1}`));
    const missingExtracts = findings.filter((finding) => finding.isExtractFound === false).length;
    console.log(
        `▶ Extract check: ${missingExtracts} extract(s) not found out of ${findings.length} findings`
    );

    let verificationTraces: Trace[] = [];
    if (config.isVerificationEnabled && findings.length > 0) {
        console.log('▶ Verification');
        verificationTraces = await verifyFindings(client, config, inventory, findings, console.log);
        for (const trace of verificationTraces) {
            writeJson(path.join(tracesDirectory, `${trace.agent}.json`), trace);
        }
    }

    const {retained, rejected} = numberFindings(findings);
    console.log(`▶ Summary: ${retained.length} findings retained, ${rejected.length} rejected`);
    const {summary, usage: summaryUsage} = await writeSummary(client, config, inventory, retained);

    const reportData: ReportData = {
        inventory,
        inventoryText: publishedInventoryText,
        config,
        retained,
        rejected,
        summary,
        axisTraces,
        verificationTraces,
        summaryUsage,
        date: startedAt,
        durationMs: Date.now() - startedAt.getTime()
    };
    fs.writeFileSync(path.join(outputDirectory, 'REPORT.md'), renderReport(reportData));
    fs.writeFileSync(path.join(outputDirectory, 'REPORT.html'), renderHtmlReport(reportData));
    writeJson(path.join(outputDirectory, 'findings.json'), {
        repository: inventory.name,
        commit: inventory.commit,
        release: inventory.release,
        date: startedAt.toISOString(),
        model: config.model,
        retained,
        rejected
    });
    console.log(`✔ Report written: ${path.relative(process.cwd(), path.join(outputDirectory, 'REPORT.md'))}`);
    const failedAxes = axisTraces.filter((trace) => trace.stopReason === 'error');
    if (notifications.channels.length > 0) {
        const notification = buildNotification({
            repository: inventory.name,
            commit: inventory.commit,
            model: config.model,
            durationMs: reportData.durationMs,
            retained,
            rejected,
            summary,
            failedAxes: failedAxes.map((trace) => trace.agent.replace(/^axis-/, '') as Axis),
            reportPath: path.join(outputDirectory, 'REPORT.html'),
            studioUrl: process.env.STUDIO_URL
        });
        for (const line of await sendNotifications(notification, notifications.channels)) {
            console.log(`${line.endsWith('sent') ? '✔' : '⚠'} ${line}`);
        }
    }
    if (failedAxes.length > 0) {
        console.error(
            `✖ ${failedAxes.map((trace) => trace.agent).join(', ')} failed: the report is incomplete, run the audit again.`
        );
        process.exitCode = 1;
    }
}

main().catch((caught) => {
    // A transient error that was not retried (verification, summary) is reported as the original API error.
    const error = caught instanceof AgentRunError ? caught.cause : caught;
    const message = (error as Error).message ?? '';
    if (error instanceof Anthropic.AuthenticationError) {
        console.error('✖ Claude credentials rejected. Run `ant auth login` or set ANTHROPIC_API_KEY.');
    } else if (message.includes('Could not resolve authentication method')) {
        console.error('✖ No Claude credentials found. Run `ant auth login` or set ANTHROPIC_API_KEY.');
    } else if (error instanceof Anthropic.NotFoundError) {
        console.error(`✖ Unknown model or resource (${message}). Check --model and AUDIT_MODEL.`);
    } else if (error instanceof Anthropic.RateLimitError) {
        console.error('✖ Claude API rate limit reached. Try again in a moment.');
    } else if (error instanceof Anthropic.APIError) {
        console.error(`✖ Claude API error (${error.status}): ${error.message}`);
    } else {
        console.error(`✖ ${message}`);
    }
    process.exit(1);
});
