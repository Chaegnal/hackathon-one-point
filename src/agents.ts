/**
 * Step 2 — One agent per axis.
 *
 * Each agent explores the repository on its own with the read tools and
 * records its findings one by one through `report_finding`. The loop (model
 * call → tool execution → results sent back) is the tool runner of the SDK.
 */
import Anthropic from '@anthropic-ai/sdk';
import {betaZodTool} from '@anthropic-ai/sdk/helpers/beta/zod';
import {buildBaselineInstruction, type Baseline} from './baseline.ts';
import {formatGreenFacts} from './green.ts';
import {formatSecurityFacts} from './security.ts';
import {buildAxisInstruction, buildAxisSystemPrompt} from './prompts.ts';
import {createReadTools} from './tools.ts';
import {
    FindingSchema,
    emptyUsage,
    type AgentTool,
    type Axis,
    type Config,
    type Finding,
    type Inventory,
    type Journal,
    type Trace
} from './types.ts';

// An agent may think, then emit many report_finding calls in a single turn: 16k tokens were not enough and the
// turn was cut before any tool call. Values this high require streaming (the SDK refuses them otherwise).
const MAX_OUTPUT_TOKENS = 64000;

/** Facts computed by code that only one axis agent receives, appended to the shared inventory. */
export const AXIS_FACTS: Partial<Record<Axis, (inventory: Inventory) => string[]>> = {
    'green-it': formatGreenFacts,
    security: formatSecurityFacts
};

/**
 * Small models sometimes leave the end of their tool call syntax at the end of
 * a text field (a closing tag named after the field, then a closing `invoke`
 * tag). Only closing tags at the very end of the text are removed, and only
 * when the last one belongs to that syntax: tags quoted from the audited code
 * are kept.
 */
const TRAILING_CLOSING_TAGS = /(?:\s*<\/[a-z_:]+>)+\s*$/;
const TOOL_SYNTAX_END = /<\/(?:[a-z]+:)?(?:invoke|parameter|function_calls)>\s*$/;

export function stripToolResidue(text: string): string {
    return TOOL_SYNTAX_END.test(text) ? text.replace(TRAILING_CLOSING_TAGS, '') : text;
}

/** Applies `stripToolResidue` to every text field of a tool input. */
export function cleanToolInput<T extends Record<string, unknown>>(input: T): T {
    const entries = Object.entries(input).map(([key, value]) => [
        key,
        typeof value === 'string' ? stripToolResidue(value) : value
    ]);

    return Object.fromEntries(entries) as T;
}

// The SDK client already retries each request twice with backoff: an axis agent that still fails is restarted
// once, after a pause, before its axis is given up.
export const AXIS_ATTEMPTS = 2;
export const AXIS_RETRY_DELAY_MS = 20_000;
/** `error.type` of an error sent in the middle of a stream, where the SDK leaves `status` undefined. */
const TRANSIENT_ERROR_TYPES = new Set(['overloaded_error', 'api_error', 'rate_limit_error']);

/** Errors worth retrying: the network or the API was unavailable for a moment. */
export function isTransientError(error: unknown): boolean {
    if (error instanceof Anthropic.APIConnectionError) {
        return true;
    }
    if (!(error instanceof Anthropic.APIError)) {
        // A connection cut in the middle of a stream: the SDK wraps the network error in a plain AnthropicError.
        return error instanceof Anthropic.AnthropicError && error.cause instanceof Error;
    }
    if (error.status === undefined || error.status === null) {
        return TRANSIENT_ERROR_TYPES.has(String(error.type));
    }

    return error.status === 429 || error.status >= 500;
}

/** A transient API error, with the trace of the agent up to the failure (its stop reason is "error"). */
export class AgentRunError extends Error {
    constructor(
        readonly trace: Trace,
        override readonly cause: unknown
    ) {
        super((cause as Error).message);
        this.name = 'AgentRunError';
    }
}

/** Runs an agent until it stops calling tools, and returns its full trace. */
export async function runAgent(
    client: Anthropic,
    config: Config,
    params: {agent: string; system: string; instruction: string; tools: (journal: Journal) => AgentTool[]}
): Promise<Trace> {
    const startedAt = Date.now();
    const trace: Trace = {
        agent: params.agent,
        model: config.model,
        system: params.system,
        instruction: params.instruction,
        events: [],
        stopReason: null,
        usage: emptyUsage(),
        durationMs: 0
    };
    const journal: Journal = (event) => trace.events.push(event);

    const runner = client.beta.messages.toolRunner({
        model: config.model,
        max_tokens: MAX_OUTPUT_TOKENS,
        system: params.system,
        messages: [{role: 'user', content: params.instruction}],
        tools: params.tools(journal),
        thinking: {type: 'adaptive'},
        output_config: {effort: config.effort},
        // The prefix (system + tools + history) is read again on every turn: cache it.
        cache_control: {type: 'ephemeral'},
        // A security audit may be mistaken for an offensive request: on a refusal,
        // the API replays the request on the fallback model.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        max_iterations: config.maxIterations,
        stream: true
    });

    try {
        for await (const stream of runner) {
            const message = await stream.finalMessage();
            trace.usage.requests++;
            trace.usage.inputTokens += message.usage.input_tokens;
            trace.usage.outputTokens += message.usage.output_tokens;
            trace.usage.cacheReadTokens += message.usage.cache_read_input_tokens ?? 0;
            trace.usage.cacheWriteTokens += message.usage.cache_creation_input_tokens ?? 0;
            trace.stopReason = message.stop_reason;
            for (const block of message.content) {
                if (block.type === 'text' && block.text.trim()) {
                    journal({type: 'text', text: block.text});
                }
            }
        }
    } catch (error) {
        if (!isTransientError(error)) {
            throw error;
        }
        trace.stopReason = 'error';
        journal({type: 'error', message: (error as Error).message});
        trace.durationMs = Date.now() - startedAt;
        throw new AgentRunError(trace, error);
    }

    // "tool_use" at the end of the loop means the iteration cap was reached before the agent finished.
    if (trace.stopReason === 'tool_use') {
        trace.stopReason = 'max_iterations';
    }
    trace.durationMs = Date.now() - startedAt;

    return trace;
}

export async function runAxisAgent(
    client: Anthropic,
    config: Config,
    inventory: Inventory,
    inventoryText: string,
    axis: Axis,
    baseline?: Baseline
): Promise<{findings: Finding[]; trace: Trace}> {
    const findings: Finding[] = [];
    const axisFacts = AXIS_FACTS[axis]?.(inventory) ?? [];

    const params = {
        agent: `axis-${axis}`,
        system: buildAxisSystemPrompt(axis),
        // Some agents also get facts computed by code, that only they need.
        instruction: buildAxisInstruction(
            axisFacts.length > 0 ? `${inventoryText}\n${axisFacts.join('\n')}` : inventoryText,
            baseline ? buildBaselineInstruction(baseline, axis) : ''
        ),
        tools: (journal: Journal) => [
            ...createReadTools(inventory, journal),
            betaZodTool({
                name: 'report_finding',
                description:
                    'Records an audit finding in the report. Call it once per established problem, as soon as it is established. It is the only way to make a problem appear in the report.',
                inputSchema: FindingSchema,
                run: async (rawInput) => {
                    const input = cleanToolInput(rawInput);
                    findings.push({
                        ...input,
                        id: '',
                        axis,
                        status: 'unverified',
                        isExtractFound: null,
                        justification: null
                    });
                    journal({type: 'finding', finding: input});

                    return `Finding #${findings.length} recorded.`;
                }
            })
        ]
    };
    try {
        return {findings, trace: await runAgent(client, config, params)};
    } catch (error) {
        // The findings recorded before a transient API error are kept: the caller decides what to do with them.
        if (error instanceof AgentRunError) {
            return {findings, trace: error.trace};
        }
        throw error;
    }
}

type AxisResult = {findings: Finding[]; trace: Trace};

function addUsage(total: Trace['usage'], usage: Trace['usage']): void {
    total.inputTokens += usage.inputTokens;
    total.outputTokens += usage.outputTokens;
    total.cacheReadTokens += usage.cacheReadTokens;
    total.cacheWriteTokens += usage.cacheWriteTokens;
    total.requests += usage.requests;
}

/**
 * Runs an axis agent and restarts it after a pause when it stopped on a transient API error. A successful
 * attempt is returned whole (a restarted agent reports everything again). When every attempt fails, the one
 * that recorded the most findings is returned with its "error" stop reason. The usage covers every attempt.
 */
export async function retryAxisAgent(
    attempt: () => Promise<AxisResult>,
    options: {attempts: number; delayMs: number; onRetry?: (message: string) => void}
): Promise<AxisResult> {
    const usage = emptyUsage();
    let best: AxisResult | null = null;
    for (let index = 1; ; index++) {
        const result = await attempt();
        addUsage(usage, result.trace.usage);
        if (result.trace.stopReason !== 'error') {
            return {...result, trace: {...result.trace, usage}};
        }
        if (!best || result.findings.length > best.findings.length) {
            best = result;
        }
        if (index >= options.attempts) {
            return {...best, trace: {...best.trace, usage}};
        }
        const error = result.trace.events.find((event) => event.type === 'error');
        options.onRetry?.(String(error?.message ?? 'API error'));
        await new Promise((resolve) => setTimeout(resolve, options.delayMs));
    }
}

export function runAxisAgentWithRetry(
    client: Anthropic,
    config: Config,
    inventory: Inventory,
    inventoryText: string,
    axis: Axis,
    onRetry: (message: string) => void,
    baseline?: Baseline
): Promise<AxisResult> {
    return retryAxisAgent(() => runAxisAgent(client, config, inventory, inventoryText, axis, baseline), {
        attempts: AXIS_ATTEMPTS,
        delayMs: AXIS_RETRY_DELAY_MS,
        onRetry
    });
}
