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
import {runAxisAgent} from './agents.ts';
import {renderHtmlReport} from './html.ts';
import {buildInventory, formatInventory} from './inventory.ts';
import {
    buildRunDirectoryName,
    numberFindings,
    renderReport,
    writeSummary,
    type ReportData
} from './report.ts';
import {maskSecrets, maskSecretsDeep} from './secrets.ts';
import {
    AXES,
    AXIS_LABELS,
    emptyUsage,
    type Axis,
    type Config,
    type Finding,
    type Inventory,
    type Trace
} from './types.ts';
import {checkExtracts, verifyFindings} from './verification.ts';

const AXIS_ATTEMPTS = 2;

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
  --no-npm-audit         Do not run npm audit (useful offline)
  --help                 Show this help`;

/** Writes a JSON file after masking the secrets it may quote: these files are meant to be committed. */
function writeJson(filePath: string, data: unknown): void {
    fs.writeFileSync(filePath, `${JSON.stringify(maskSecretsDeep(data), null, 2)}\n`);
}

/** Errors worth retrying: the network or the API was unavailable for a moment. */
function isTransientError(error: unknown): boolean {
    return (
        error instanceof Anthropic.APIConnectionError ||
        error instanceof Anthropic.RateLimitError ||
        error instanceof Anthropic.InternalServerError ||
        (error instanceof Anthropic.APIError && (error.status ?? 0) >= 500)
    );
}

/**
 * Runs one axis agent, retried once on a transient API error. If it still fails, the axis is returned
 * without findings and with an "error" trace, so that the other axes are kept and the report says so.
 */
async function runAxisSafely(
    client: Anthropic,
    config: Config,
    inventory: Inventory,
    inventoryText: string,
    axis: Axis
): Promise<{findings: Finding[]; trace: Trace}> {
    const startedAt = Date.now();
    for (let attempt = 1; ; attempt++) {
        try {
            return await runAxisAgent(client, config, inventory, inventoryText, axis);
        } catch (error) {
            if (!isTransientError(error)) {
                throw error;
            }
            const message = (error as Error).message;
            if (attempt < AXIS_ATTEMPTS) {
                console.log(`  ${AXIS_LABELS[axis]}: API error (${message}), retrying the agent`);
                continue;
            }

            return {
                findings: [],
                trace: {
                    agent: `axis-${axis}`,
                    model: config.model,
                    system: '',
                    instruction: '',
                    events: [{type: 'error', message}],
                    stopReason: 'error',
                    usage: emptyUsage(),
                    durationMs: Date.now() - startedAt
                }
            };
        }
    }
}

async function main(): Promise<void> {
    const {values, positionals} = parseArgs({
        allowPositionals: true,
        options: {
            output: {type: 'string'},
            model: {type: 'string'},
            effort: {type: 'string', default: DEFAULT_EFFORT},
            'no-verification': {type: 'boolean', default: false},
            'no-npm-audit': {type: 'boolean', default: false},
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

    const config: Config = {
        model: values.model ?? process.env.AUDIT_MODEL ?? DEFAULT_MODEL,
        effort: values.effort as Config['effort'],
        isVerificationEnabled: !values['no-verification'],
        isNpmAuditEnabled: !values['no-npm-audit'],
        maxIterations: MAX_AGENT_ITERATIONS
    };
    const startedAt = new Date();
    const client = new Anthropic();
    // Fails before the inventory when nobody is logged in or when the model name is wrong.
    await client.models.retrieve(config.model);

    console.log(`▶ Inventory of ${root}`);
    const inventory = buildInventory(root, {isNpmAuditEnabled: config.isNpmAuditEnabled});
    const inventoryText = formatInventory(inventory);
    console.log(
        `  ${inventory.files.length} files, ${inventory.gitleaks.results.length} gitleaks secret(s), ${inventory.npmAudit.results.length} vulnerable dependencies`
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
    fs.writeFileSync(
        path.join(outputDirectory, 'inventory.md'),
        maskSecrets(`# Inventory — ${inventory.name}\n\n${inventoryText}\n`)
    );

    console.log(`▶ Axis agents (${config.model}, effort ${config.effort})`);
    const axisResults = await Promise.all(
        AXES.map(async (axis) => {
            const result = await runAxisSafely(client, config, inventory, inventoryText, axis);
            const seconds = Math.round(result.trace.durationMs / 1000);
            console.log(
                `  ${AXIS_LABELS[axis]}: ${result.findings.length} findings in ${result.trace.usage.requests} turns (${seconds} s, stop: ${result.trace.stopReason})`
            );
            writeJson(path.join(tracesDirectory, `${result.trace.agent}.json`), result.trace);

            return result;
        })
    );
    const findings: Finding[] = axisResults.flatMap((result) => result.findings);
    findings.forEach((finding, index) => (finding.id = `C${index + 1}`));
    const axisTraces: Trace[] = axisResults.map((result) => result.trace);

    checkExtracts(inventory, findings);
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
        inventoryText,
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
    if (failedAxes.length > 0) {
        console.error(
            `✖ ${failedAxes.map((trace) => trace.agent).join(', ')} failed: the report is incomplete, run the audit again.`
        );
        process.exitCode = 1;
    }
}

main().catch((error) => {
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
