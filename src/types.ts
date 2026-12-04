import type {BetaRunnableTool} from '@anthropic-ai/sdk/lib/tools/BetaRunnableTool';
import {z} from 'zod';
import type {AccessibilityScan} from './accessibility.ts';

export const AXES = ['accessibility', 'security', 'green-it'] as const;
export type Axis = (typeof AXES)[number];

export const SEVERITIES = ['critical', 'major', 'minor'] as const;
export type Severity = (typeof SEVERITIES)[number];

/** Axis names as displayed in the report. */
export const AXIS_LABELS: Record<Axis, string> = {
    accessibility: 'Accessibility',
    security: 'Security',
    'green-it': 'Green IT'
};

/** Prefixes of the final finding identifiers (`SEC-01`…). */
export const AXIS_PREFIXES: Record<Axis, string> = {
    accessibility: 'A11Y',
    security: 'SEC',
    'green-it': 'GREEN'
};

/** Severity names as displayed in the report. */
export const SEVERITY_LABELS: Record<Severity, string> = {
    critical: '🔴 Critical',
    major: '🟠 Major',
    minor: '🟡 Minor'
};

/** What an axis agent provides when it calls the `report_finding` tool. */
export const FindingSchema = z.object({
    title: z.string().describe('Short and precise title of the problem (one line).'),
    severity: z.enum(SEVERITIES).describe('critical, major or minor, according to the given scale.'),
    file: z
        .string()
        .nullable()
        .describe(
            'Relative path of the file, as listed in the inventory. null only if the finding is about the repository as a whole (e.g. a missing file).'
        ),
    line: z
        .number()
        .int()
        .nullable()
        .describe('Line number of the problem (first occurrence). null if there is no file.'),
    extract: z
        .string()
        .nullable()
        .describe(
            'EXACT copy of a single line of the file that proves the problem, without the line number. null if there is no file.'
        ),
    rule: z
        .string()
        .describe(
            'Reference in the standard, e.g. "RGAA 1.1", "WCAG 1.4.3", "OWASP A03:2021", "RGESN 4.6", "CNUMR BP 034".'
        ),
    description: z
        .string()
        .describe(
            'What is wrong and its concrete impact, in 1 to 3 sentences. Mention the other occurrences if any.'
        ),
    fix: z.string().describe('Concrete fix, with a code example when useful.')
});
export type RawFinding = z.infer<typeof FindingSchema>;

/** What the verifier agent provides when it calls the `submit_verdict` tool. */
export const VerdictSchema = z.object({
    id: z.string().describe('Identifier of the finding, as given in the list (e.g. "C7").'),
    verdict: z.enum(['confirmed', 'rejected']),
    severity: z.enum(SEVERITIES).describe('Severity retained according to the scale.'),
    line: z
        .number()
        .int()
        .nullable()
        .describe('Exact line number of the problem, or null if the finding is not about a line.'),
    justification: z.string().describe('One or two factual sentences: what you checked and what you saw.')
});

/** Executive summary written from the retained findings. */
export const SummarySchema = z.object({
    summary: z.string(),
    priorities: z.array(z.string())
});
export type Summary = z.infer<typeof SummarySchema>;

export type Status = 'confirmed' | 'rejected' | 'unverified';

export interface Finding extends RawFinding {
    /** Temporary identifier (C1, C2…), then final identifier (SEC-01…) in the report. */
    id: string;
    axis: Axis;
    status: Status;
    /** Result of the deterministic check: was the quoted extract found in the file? null when not applicable. */
    isExtractFound: boolean | null;
    /** Explanation given by the verifier, or by the deterministic check for an automatic rejection. */
    justification: string | null;
    /** Optional severity proposed by the axis agent, set when the verifier changed it. */
    initialSeverity?: Severity;
}

export interface RepoFile {
    path: string;
    bytes: number;
    isBinary: boolean;
    lineCount: number | null;
    /** File produced by a tool (dist/, minified bundle, source map, lockfile…). */
    isGenerated: boolean;
    /** null when the audited directory is not a git repository. */
    isGitTracked: boolean | null;
    /** Optional pixel dimensions, read from the header of PNG files. */
    image?: {width: number; height: number};
}

export interface PackageManifest {
    path: string;
    name: string | null;
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
    scripts: Record<string, string>;
    /** Name of the lockfile found next to the manifest, or null if there is none. */
    lockfile: string | null;
}

export interface ToolResult<T> {
    isAvailable: boolean;
    /** Why the tool did not run or failed, if applicable (it is printed in the report). */
    note: string | null;
    results: T[];
}

export interface SecretLeak {
    file: string;
    line: number;
    rule: string;
    description: string;
}

export interface Vulnerability {
    packageName: string;
    severity: string;
    range: string;
    titles: string[];
    fix: string;
    manifest: string;
    /** true when the package is declared in the package.json, false when pulled by another dependency. */
    isDirect: boolean;
}

export interface Inventory {
    root: string;
    name: string;
    commit: string | null;
    /** Release of the audited commit (`git describe --tags`), or null when the repository has no tag. */
    release: string | null;
    files: RepoFile[];
    manifests: PackageManifest[];
    gitleaks: ToolResult<SecretLeak>;
    npmAudit: ToolResult<Vulnerability>;
    accessibility: AccessibilityScan;
}

export interface Usage {
    inputTokens: number;
    outputTokens: number;
    cacheReadTokens: number;
    cacheWriteTokens: number;
    requests: number;
}

export const emptyUsage = (): Usage => ({
    inputTokens: 0,
    outputTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
    requests: 0
});

/** Records one event (tool call, text, finding, verdict) in the trace of an agent. */
export type Journal = (event: Record<string, unknown>) => void;

/** Each tool has its own input type, so a list of tools is heterogeneous. */
export type AgentTool = BetaRunnableTool<any>;

/** Execution trace of an agent: prompts sent, tool calls, texts produced. Committed with the report. */
export interface Trace {
    agent: string;
    model: string;
    system: string;
    instruction: string;
    events: Array<Record<string, unknown>>;
    stopReason: string | null;
    usage: Usage;
    durationMs: number;
}

export interface Config {
    model: string;
    effort: 'low' | 'medium' | 'high' | 'xhigh' | 'max';
    isVerificationEnabled: boolean;
    isNpmAuditEnabled: boolean;
    maxIterations: number;
}
