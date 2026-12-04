/**
 * Secret masking. Everything the audit writes to disk (report, findings,
 * traces) is meant to be committed, so the value of a secret quoted by an
 * agent must not be published again.
 *
 * Secrets detected by gitleaks, and the values assigned to a sensitive name in
 * the audited files, are masked by exact value wherever they appear, including
 * in the prose of an agent. The others rely on a best-effort, pattern-based
 * masking: it covers the usual forms (quoted literal after `=`, `:` or `||`,
 * and `.env` style lines), not every possible way of writing a secret.
 */

const SENSITIVE_WORD =
    /secret|passw|pwd|mdp|motdepasse|token|jeton|api[_-]?key|apikey|private[_-]?key|credential/i;
/**
 * Quoted literal after `=`, `:` or `||`, e.g. `|| "value"` or `password: 'value'`. The quotes may be
 * escaped (`\"value\"`): findings are embedded as JSON in the instruction given to the verifier.
 */
const QUOTED_LITERAL = /((?:=|:|\|\|)\s*)(\\?["'`])([^"'`\\]{6,})\2/g;
/** `.env` style line: KEY=value without quotes. */
const ENV_ASSIGNMENT = /^(\s*[A-Za-z0-9_.-]+\s*=\s*)([^"'`\s]{6,})\s*$/;
const NAME = '[A-Za-z0-9_.-]*';
/** Quoted value assigned to a name that contains a sensitive word, e.g. `JWT_SECRET || "value"`. */
const SENSITIVE_QUOTED_ASSIGNMENT = new RegExp(
    `${NAME}(?:${SENSITIVE_WORD.source})${NAME}["']?\\s*(?:=|:|\\|\\|)\\s*["'\`]([^"'\`\\\\\\s]+)["'\`]`,
    'gi'
);
/** `.env` style line whose key contains a sensitive word. */
const SENSITIVE_ENV_ASSIGNMENT = new RegExp(
    `^\\s*${NAME}(?:${SENSITIVE_WORD.source})${NAME}\\s*=\\s*([^"'\`\\s]+)\\s*$`,
    'gim'
);
/** Below this length, or made of letters only, a value is more likely a word than a secret. */
const MIN_COLLECTED_LENGTH = 8;
const VISIBLE_CHARACTERS = 3;
const MAX_MASK_LENGTH = 12;

/** Exact secret values reported by gitleaks: they are masked wherever they appear, whatever the syntax. */
const knownSecrets = new Set<string>();

/** Registers exact secret values to mask in everything written to disk. */
export function registerKnownSecrets(values: string[]): void {
    for (const value of values) {
        if (value.length > VISIBLE_CHARACTERS) {
            knownSecrets.add(value);
        }
    }
}

/**
 * Finds the values assigned to a sensitive name in the text of an audited
 * file, so that they can be registered and masked everywhere. A value must
 * look like a secret (long enough, not a plain word, not a URL): masking a
 * common word everywhere would damage the report.
 */
export function collectSecretValues(text: string): string[] {
    const candidates = [
        ...[...text.matchAll(SENSITIVE_QUOTED_ASSIGNMENT)].map((match) => match[1] ?? ''),
        ...[...text.matchAll(SENSITIVE_ENV_ASSIGNMENT)].map((match) => match[1] ?? '')
    ];

    return candidates.filter(
        (value) =>
            value.length >= MIN_COLLECTED_LENGTH &&
            /[^A-Za-z]/.test(value) &&
            !/^(https?:|process\.|import\.)/.test(value)
    );
}

/** Keeps the first characters of a secret and hides the rest, whatever its length. */
export function maskValue(value: string): string {
    const maskLength = Math.min(value.length - VISIBLE_CHARACTERS, MAX_MASK_LENGTH);

    return `${value.slice(0, VISIBLE_CHARACTERS)}${'*'.repeat(maskLength)}`;
}

function maskLine(rawLine: string): string {
    let line = rawLine;
    for (const secret of knownSecrets) {
        line = line.replaceAll(secret, maskValue(secret));
    }
    if (!SENSITIVE_WORD.test(line)) {
        return line;
    }

    return line
        .replace(
            QUOTED_LITERAL,
            (_match, before: string, quote: string, value: string) =>
                `${before}${quote}${maskValue(value)}${quote}`
        )
        .replace(ENV_ASSIGNMENT, (_match, before: string, value: string) => `${before}${maskValue(value)}`);
}

/** Masks the value of the secrets found in a text, line by line. */
export function maskSecrets(text: string): string {
    return text.split('\n').map(maskLine).join('\n');
}

/** Applies `maskSecrets` to every string of a JSON-like value. */
export function maskSecretsDeep<T>(value: T): T {
    if (typeof value === 'string') {
        return maskSecrets(value) as T;
    }
    if (Array.isArray(value)) {
        return value.map(maskSecretsDeep) as T;
    }
    if (value !== null && typeof value === 'object') {
        return Object.fromEntries(
            Object.entries(value).map(([key, nested]) => [key, maskSecretsDeep(nested)])
        ) as T;
    }

    return value;
}
