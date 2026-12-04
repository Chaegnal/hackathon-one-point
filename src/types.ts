import type {BetaRunnableTool} from '@anthropic-ai/sdk/lib/tools/BetaRunnableTool';
import {z} from 'zod';
import type {AccessibilityScan} from './accessibility.ts';
import type {DependencyHealth} from './dependencies.ts';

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
            'What is wrong and who it affects, in plain words: 1 or 2 short sentences, at most 40 words. Do not repeat the title or the extract. Other occurrences as line numbers only, e.g. "Also lines 12 and 30."'
        ),
    fix_code: z
        .string()
        .nullable()
        .describe(
            'The corrected code, ready to paste: code only, no prose, no Markdown fence. Always whole statements or elements: when the faulty statement spans several lines (e.g. an assignment continued on the next line, a multi-line tag), give all of its lines fixed, never a fragment that ends mid-statement. A shell command when the fix is one (e.g. "git rm --cached .env"). null only if no code applies.'
        ),
    fix_note: z
        .string()
        .nullable()
        .describe(
            'Only if the code is not self-explanatory: 1 or 2 short sentences, at most 30 words, on what the code changes or what else to do. null otherwise.'
        ),
    new_dependency: z
        .string()
        .nullable()
        .describe(
            'Name of the package, library or external service the fix adds to the project: the name only, no command and no version (e.g. "helmet", or "helmet, cors" for several). null if the fix only uses what the project already has.'
        )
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
    justification: z
        .string()
        .describe('One short factual sentence, at most 30 words: what you checked and what you saw.'),
    fix_code: z
        .string()
        .nullable()
        .describe(
            'Corrected fix code, ready to paste, only when the "fix_code" of the finding is wrong, incomplete or does not fit the surrounding code. null to keep it.'
        ),
    new_dependency: z
        .string()
        .nullable()
        .describe(
            'Only read when you give "fix_code": name of the package, library or external service your corrected code adds to the project, the name only. null if it adds none.'
        )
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
    /** Set when the verifier replaced the fix proposed by the axis agent. */
    isFixRevised?: boolean;
    /**
     * Built by code from the git history, not by an axis agent: its file no longer holds the secret, so the
     * extract check, the link to the file and `read_file` do not apply to it.
     */
    history?: {commit: string; date: string; gitPath: string};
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
    /** `publishConfig.registry`: where the package is published, or null when it does not say. */
    publishRegistry: string | null;
}

export interface ToolResult<T> {
    isAvailable: boolean;
    /** Why the tool did not run or failed, if applicable (it is printed in the report). */
    note: string | null;
    results: T[];
}

export interface NpmAuditResult extends ToolResult<Vulnerability> {
    /** The package.json files npm audit ran on: a manifest missing here was not audited (failure or skipped). */
    auditedManifests: string[];
}

export interface SecretLeak {
    file: string;
    line: number;
    rule: string;
    description: string;
}

/** Secret found by `gitleaks git` in a past commit and no longer in the committed files. */
export interface HistoryLeak extends SecretLeak {
    /** Full hash of the oldest commit that added the secret. */
    commit: string;
    /** Date of that commit, `YYYY-MM-DD`. */
    date: string;
    /** Path at that commit, relative to the top of the git repository: the argument of `git show`. */
    gitPath: string;
}

/** Code matched by a semgrep rule: a lead for the Security agent, not a finding. */
export interface StaticAnalysisMatch {
    file: string;
    line: number;
    /** Last part of the rule identifier, e.g. `eval-detected`. */
    rule: string;
    /** Severity given by the rule, as semgrep writes it (ERROR, WARNING, INFO…). */
    severity: string;
    /** How often the rule is right according to its authors (HIGH, MEDIUM, LOW), when it says so. */
    confidence: string | null;
    owasp: string | null;
    cwe: string | null;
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
    /**
     * For a transitive package, the dependencies declared in the package.json that pull it, read from the
     * resolved lockfile. npm audit does not give them: its chain stops at the first package whose range
     * allows a fixed version (bcrypt → @mapbox/node-pre-gyp → tar stops at node-pre-gyp). Empty when
     * direct, or when the lockfile has no `packages` map (lockfile version 1).
     */
    pulledBy: string[];
}

export interface Inventory {
    root: string;
    name: string;
    commit: string | null;
    /** Release of the audited commit (`git describe --tags`), or null when the repository has no tag. */
    release: string | null;
    /**
     * Web address of the audited commit's files, e.g. `https://github.com/owner/repo/blob/<sha>`: a file
     * link is this base, the path and `#L<line>`. null when the remote is not on GitHub or GitLab, when no
     * remote branch contains the audited commit, or when the tracked files have local changes.
     */
    fileUrlBase: string | null;
    files: RepoFile[];
    manifests: PackageManifest[];
    gitleaks: ToolResult<SecretLeak>;
    /** Secrets removed from the files but still in the git history. */
    gitleaksHistory: ToolResult<HistoryLeak>;
    npmAudit: NpmAuditResult;
    /** Risky code matched by the semgrep rules. */
    semgrep: ToolResult<StaticAnalysisMatch>;
    /** Deprecated, abandoned and out-of-package.json libraries; filled after the inventory (network lookups). */
    dependencyHealth: ToolResult<DependencyHealth>;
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
    isSemgrepEnabled: boolean;
    maxIterations: number;
}
