/**
 * Audit Studio — the workflow of a running audit, read from the CLI output.
 *
 * The audit runs in four phases, as src/index.ts orchestrates them:
 * 1. facts: the inventory, built by code (files, gitleaks, npm audit, dependency health);
 * 2. explore: one AI agent per axis, in parallel;
 * 3. verify: a code check of the quoted extracts, then one contradicting AI agent per file
 *    (a few files at a time);
 * 4. report: an AI summary, then the reports written by code.
 *
 * The CLI prints one marker line per step (▶ Inventory, ▶ Axis agents, one line
 * per finished axis or verified file, ▶ Summary, ✔ Report written). The Studio
 * turns them into steps, as a CI shows its jobs: pending, running, done, failed
 * or skipped, with their start and end times. Nothing here calls a model.
 */
import {AXES, AXIS_LABELS, type Axis} from '../types.ts';

export type StepStatus = 'pending' | 'running' | 'done' | 'failed' | 'skipped';
export type Phase = 'facts' | 'explore' | 'verify' | 'report';

/** One verified file: a job of the verification step, like a CI matrix entry. */
export interface Job {
    name: string;
    status: 'done' | 'failed';
    detail: string;
}

export interface Step {
    key: 'inventory' | Axis | 'extracts' | 'verification' | 'summary' | 'report';
    label: string;
    phase: Phase;
    /** Done by code (no model) or by an AI agent. */
    kind: 'code' | 'agent';
    status: StepStatus;
    startedAt: number | null;
    endedAt: number | null;
    /** Short result of the step, such as "13 findings" or "23/24 confirmed". */
    detail: string;
    jobs: Job[];
}

export interface Pipeline {
    steps: Step[];
    /** Last error line of the CLI (✖ …), shown when the audit fails. */
    error: string | null;
}

const AXIS_BY_LABEL = new Map(AXES.map((axis) => [AXIS_LABELS[axis], axis]));
const plural = (count: string | number, word: string) => `${count} ${word}${Number(count) === 1 ? '' : 's'}`;

/** The workflow of a new audit: the inventory starts at once. */
export function createPipeline(axes: readonly Axis[], now: number): Pipeline {
    const step = (key: Step['key'], label: string, phase: Phase, kind: Step['kind']): Step => ({
        key,
        label,
        phase,
        kind,
        status: 'pending',
        startedAt: null,
        endedAt: null,
        detail: '',
        jobs: []
    });
    const steps = [
        step('inventory', 'Inventory', 'facts', 'code'),
        ...AXES.filter((axis) => axes.includes(axis)).map((axis) =>
            step(axis, AXIS_LABELS[axis], 'explore', 'agent')
        ),
        step('extracts', 'Extract check', 'verify', 'code'),
        step('verification', 'Contradicting agents', 'verify', 'agent'),
        step('summary', 'Summary', 'report', 'agent'),
        step('report', 'Reports written', 'report', 'code')
    ];
    start(steps[0]!, now);

    return {steps, error: null};
}

function start(step: Step, now: number): void {
    if (step.status === 'pending') {
        step.status = 'running';
        step.startedAt = now;
    }
}

function finish(step: Step, now: number, status: StepStatus = 'done'): void {
    if (step.status === 'running' || step.status === 'pending') {
        step.startedAt ??= now;
        step.status = status;
        step.endedAt = now;
    }
}

/**
 * Moves the workflow forward with one line of the CLI output. Returns whether
 * a step changed status or got a new job, so the Studio only notifies the page
 * of real changes.
 */
export function advancePipeline(pipeline: Pipeline, line: string, now: number): boolean {
    const signature = () => pipeline.steps.map((step) => `${step.status}${step.jobs.length}`).join();
    const before = signature();
    const find = (key: Step['key']) => pipeline.steps.find((step) => step.key === key)!;
    const axisSteps = pipeline.steps.filter((step) => step.phase === 'explore');
    const verification = find('verification');
    const text = line.trimEnd();

    const inventoryDetail = /^\s+(\d+ files)/.exec(text);
    const axisDone = /^\s+(.+?): (\d+) findings? in /.exec(text);
    const axisRetry = /^\s+(.+?): API error/.exec(text);
    const extracts = /^▶ Extract check: (\d+) extract\(s\) not found out of (\d+) findings?/.exec(text);
    const verified = /^\s+(.+): (\d+)\/(\d+) confirmed$/.exec(text);
    const unverified = /^\s+(.+): verification failed/.exec(text);
    const summary = /^▶ Summary: (\d+) findings? retained, (\d+) rejected/.exec(text);

    if (inventoryDetail && find('inventory').status === 'running') {
        find('inventory').detail = inventoryDetail[1]!;
    } else if (text.startsWith('▶ Axis agents')) {
        finish(find('inventory'), now);
        axisSteps.forEach((step) => start(step, now));
    } else if (axisDone && AXIS_BY_LABEL.has(axisDone[1]!)) {
        const step = pipeline.steps.find((candidate) => candidate.key === AXIS_BY_LABEL.get(axisDone[1]!));
        if (step) {
            // An agent that failed every attempt still prints its line, with the "error" stop reason.
            finish(step, now, /stop: error\)$/.test(text) ? 'failed' : 'done');
            step.detail = plural(axisDone[2]!, 'finding');
        }
    } else if (axisRetry && AXIS_BY_LABEL.has(axisRetry[1]!)) {
        const step = pipeline.steps.find((candidate) => candidate.key === AXIS_BY_LABEL.get(axisRetry[1]!));
        if (step) {
            step.detail = 'API error, retrying';
        }
    } else if (extracts) {
        // The CLI prints this line once the check is over: it is a step of code, without wait.
        axisSteps.forEach((step) => finish(step, now));
        const step = find('extracts');
        finish(step, now);
        step.detail =
            extracts[1] === '0'
                ? `${plural(extracts[2]!, 'extract')} found`
                : `${extracts[1]} of ${plural(extracts[2]!, 'extract')} not found`;
    } else if (text.startsWith('▶ Verification')) {
        start(verification, now);
    } else if ((verified || unverified) && verification.status === 'running') {
        verification.jobs.push(
            verified
                ? {name: verified[1]!, status: 'done', detail: `${verified[2]}/${verified[3]} confirmed`}
                : {name: unverified![1]!, status: 'failed', detail: 'verification failed'}
        );
        const totals = verification.jobs
            .map((job) => /^(\d+)\/(\d+)/.exec(job.detail))
            .filter((match) => match !== null)
            .reduce(
                ([confirmed, total], match) => [confirmed + Number(match[1]), total + Number(match[2])],
                [0, 0]
            );
        verification.detail = `${totals[0]}/${totals[1]} confirmed · ${plural(verification.jobs.length, 'file')}`;
    } else if (summary) {
        axisSteps.forEach((step) => finish(step, now));
        finish(find('extracts'), now);
        finish(verification, now, verification.status === 'running' ? 'done' : 'skipped');
        const step = find('summary');
        start(step, now);
        step.detail = `${plural(summary[1]!, 'finding')} retained, ${summary[2]} rejected`;
    } else if (text.startsWith('✔ Report written')) {
        finish(find('summary'), now);
        const report = find('report');
        finish(report, now);
        report.detail = 'REPORT.md, REPORT.html, findings.json';
    } else if (text.startsWith('✖')) {
        pipeline.error = text.replace(/^✖\s*/, '');
    }

    return signature() !== before;
}

/** The end of the CLI: running steps fail with it, or are closed if it succeeded. */
export function endPipeline(pipeline: Pipeline, isSuccess: boolean, now: number): void {
    for (const step of pipeline.steps) {
        if (step.status === 'running') {
            finish(step, now, isSuccess ? 'done' : 'failed');
        } else if (step.status === 'pending') {
            // The audit is over: a step that never started will not run.
            step.status = 'skipped';
        }
    }
}
