/**
 * Secret masking. Everything the audit writes to disk (report, findings,
 * traces) is meant to be committed, so the value of a secret quoted by an
 * agent must not be published again.
 *
 * This is a best-effort, pattern-based masking: it covers the usual forms
 * (quoted literal after `=`, `:` or `||`, and `.env` style lines), not every
 * possible way of writing a secret.
 */

const SENSITIVE_WORD =
    /secret|passw|pwd|mdp|motdepasse|token|jeton|api[_-]?key|apikey|private[_-]?key|credential/i;
/** Quoted literal after `=`, `:` or `||`, e.g. `|| "value"` or `password: 'value'`. */
const QUOTED_LITERAL = /((?:=|:|\|\|)\s*)(["'`])([^"'`]{6,})\2/g;
/** `.env` style line: KEY=value without quotes. */
const ENV_ASSIGNMENT = /^(\s*[A-Za-z0-9_.-]+\s*=\s*)([^"'`\s]{6,})\s*$/;
const VISIBLE_CHARACTERS = 3;
const MAX_MASK_LENGTH = 12;

function maskValue(value: string): string {
    const maskLength = Math.min(value.length - VISIBLE_CHARACTERS, MAX_MASK_LENGTH);

    return `${value.slice(0, VISIBLE_CHARACTERS)}${'*'.repeat(maskLength)}`;
}

function maskLine(line: string): string {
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
