/**
 * Step 2 — One agent per axis.
 *
 * Each agent explores the repository on its own with the read tools and
 * records its findings one by one through `report_finding`. The loop (model
 * call → tool execution → results sent back) is the tool runner of the SDK.
 */
import Anthropic from '@anthropic-ai/sdk';
import {betaZodTool} from '@anthropic-ai/sdk/helpers/beta/zod';
import {formatGreenFacts} from './green.ts';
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
    axis: Axis
): Promise<{findings: Finding[]; trace: Trace}> {
    const findings: Finding[] = [];

    const trace = await runAgent(client, config, {
        agent: `axis-${axis}`,
        system: buildAxisSystemPrompt(axis),
        // The Green IT agent also gets measured facts (dependency usage, third-party resources, costly patterns).
        instruction: buildAxisInstruction(
            axis === 'green-it'
                ? `${inventoryText}\n${formatGreenFacts(inventory).join('\n')}`
                : inventoryText
        ),
        tools: (journal) => [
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
    });

    return {findings, trace};
}
