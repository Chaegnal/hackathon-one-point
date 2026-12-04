/**
 * Audit Studio — the steps of a running audit, read from the CLI output.
 *
 * The CLI prints one marker line per step (▶ Inventory, ▶ Axis agents, one
 * line per finished axis, ▶ Verification, ▶ Summary, ✔ Report written). The
 * Studio turns them into a pipeline, as a CI shows its jobs: each step is
 * pending, running, done, failed or skipped, with its start and end times.
 * Nothing here calls a model or the network.
 */
import {AXES, AXIS_LABELS, type Axis} from '../types.ts';

export type StepStatus = 'pending' | 'running' | 'done' | 'failed' | 'skipped';

export interface Step {
    key: 'inventory' | Axis | 'verification' | 'report';
    label: string;
    status: StepStatus;
    startedAt: number | null;
    endedAt: number | null;
    /** Short result of the step, such as "13 findings" or "23/24 confirmed". */
    detail: string;
}

export interface Pipeline {
    steps: Step[];
    /** Last error line of the CLI (✖ …), shown when the audit fails. */
    error: string | null;
}

const AXIS_BY_LABEL = new Map(AXES.map((axis) => [AXIS_LABELS[axis], axis]));

/** The pipeline of a new audit: the inventory starts at once. */
export function createPipeline(axes: readonly Axis[], now: number): Pipeline {
    const step = (key: Step['key'], label: string): Step => ({
        key,
        label,
        status: 'pending',
        startedAt: null,
        endedAt: null,
        detail: ''
    });
    const steps = [
        step('inventory', 'Inventory'),
        ...AXES.filter((axis) => axes.includes(axis)).map((axis) => step(axis, AXIS_LABELS[axis])),
        step('verification', 'Verification'),
        step('report', 'Report')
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
 * Moves the pipeline forward with one line of the CLI output. Returns whether
 * a step changed status, so the Studio only notifies the page of real changes.
 */
export function advancePipeline(pipeline: Pipeline, line: string, now: number): boolean {
    const before = pipeline.steps.map((step) => step.status).join();
    const find = (key: Step['key']) => pipeline.steps.find((step) => step.key === key);
    const axisSteps = pipeline.steps.filter((step) => (AXES as readonly string[]).includes(step.key));
    const text = line.trimEnd();

    const inventoryDetail = /^\s+(\d+ files)/.exec(text);
    const axisDone = /^\s+(.+?): (\d+) findings? in /.exec(text);
    const axisRetry = /^\s+(.+?): API error/.exec(text);
    const verified = /^\s+.+: (\d+)\/(\d+) confirmed/.exec(text);
    const summary = /^▶ Summary: (\d+) findings? retained/.exec(text);

    if (inventoryDetail && find('inventory')?.status === 'running') {
        find('inventory')!.detail = inventoryDetail[1]!;
    } else if (text.startsWith('▶ Axis agents')) {
        finish(find('inventory')!, now);
        axisSteps.forEach((step) => start(step, now));
    } else if (axisDone && AXIS_BY_LABEL.has(axisDone[1]!)) {
        const step = find(AXIS_BY_LABEL.get(axisDone[1]!)!);
        if (step) {
            finish(step, now);
            step.detail = `${axisDone[2]} finding${axisDone[2] === '1' ? '' : 's'}`;
        }
    } else if (axisRetry && AXIS_BY_LABEL.has(axisRetry[1]!)) {
        const step = find(AXIS_BY_LABEL.get(axisRetry[1]!)!);
        if (step) step.detail = 'API error, retrying';
    } else if (text.startsWith('▶ Extract check')) {
        axisSteps.forEach((step) => finish(step, now));
    } else if (text.startsWith('▶ Verification')) {
        start(find('verification')!, now);
    } else if (verified && find('verification')?.status === 'running') {
        const step = find('verification')!;
        const [confirmed, total] = (/^(\d+)\/(\d+)/.exec(step.detail) ?? ['', '0', '0']).slice(1).map(Number);
        step.detail = `${confirmed! + Number(verified[1])}/${total! + Number(verified[2])} confirmed`;
    } else if (summary) {
        axisSteps.forEach((step) => finish(step, now));
        const verification = find('verification')!;
        finish(verification, now, verification.status === 'running' ? 'done' : 'skipped');
        const report = find('report')!;
        start(report, now);
        report.detail = `${summary[1]} finding${summary[1] === '1' ? '' : 's'}`;
    } else if (text.startsWith('✔ Report written')) {
        finish(find('report')!, now);
    } else if (text.startsWith('✖')) {
        pipeline.error = text.replace(/^✖\s*/, '');
    }

    return pipeline.steps.map((step) => step.status).join() !== before;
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
