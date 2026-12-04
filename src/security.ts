/**
 * Security facts, computed by code before any model call.
 *
 * An agent that reads one file at a time misses what spans several files: a
 * route mounted without its authentication middleware, a request parameter
 * that reaches a SQL query three lines later, a session configured in another
 * file. These facts are computed here and given to the Security agent as
 * leads: the agent still reads the code and decides whether each one is real.
 *
 * Everything is static and approximate on purpose: regular expressions over
 * lines, a taint tracking limited to one file, and Express only for routes.
 */
import path from 'node:path';
import {readLines} from './inventory.ts';
import {maskSecrets, maskValue, registerKnownSecrets} from './secrets.ts';
import type {Inventory, RepoFile} from './types.ts';

const MAX_FACTS_PER_KIND = 12;
const MAX_ROUTES = 80;
/** Lines read after a route declaration to find what its handler does. */
const HANDLER_LINES = 40;
/** Lines read after a call to find its options object (`jwt.sign(…, {expiresIn})`, `session({…})`). */
const OPTIONS_LINES = 12;
const MIN_BCRYPT_ROUNDS = 10;
const LARGE_BODY_LIMIT_MB = 10;

const CODE_FILE = /\.(c|m)?(j|t)sx?$/;
const TEMPLATE_FILE = /\.(html?|ejs|hbs|handlebars|pug|njk|twig|vue|svelte)$/;

const EXPRESS_IMPORT = /require\(\s*["']express["']\s*\)|from\s+["']express["']/;
const EXPRESS_OBJECT = /(?:const|let|var)\s+(\w+)\s*=\s*(?:express\s*\(\s*\)|(?:express\.)?Router\s*\(\s*\))/;
const ROUTE_DECLARATION = /^\s*(\w+)\.(get|post|put|patch|delete|all)\s*\(\s*(["'`])([^"'`]*)\3\s*,(.*)$/;
const USE_DECLARATION = /^\s*(\w+)\.use\s*\((.*)$/;
/** `const users = require("./x")`, `const {router} = require("./x")`, `import users, {admin as a} from "./x"`. */
const LOCAL_MODULE =
    /(?:const|let|var)\s+(\{[^}]*\}|[\w$]+)\s*=\s*require\(\s*["'`](\.[^"'`]+)["'`]\s*\)|import\s+(?!type\s)([^"'`;]+?)\s+from\s+["'`](\.[^"'`]+)["'`]/;
/** One name picked inside braces: `router`, `router: orders`, `adminRouter as admin`, `type Options`. */
const PICKED_NAME = /^(?:type\s+)?([A-Za-z_$][\w$]*)(?:\s*(?::|\bas\b)\s*([A-Za-z_$][\w$]*))?$/;
/** A router required where it is mounted: `app.use("/users", auth, require("./routes/users"))`. */
const INLINE_REQUIRE = /^require\(\s*["'`](\.[^"'`]+)["'`]\s*\)$/;
/** Start of an inline handler: `function`, `async (req…`, `(req, res) =>`, `req =>`. */
const INLINE_HANDLER = /\b(?:async\s+)?function\b|\basync\s*\(|\(\s*req\b|\breq\s*=>/;
/** A function written inside a call: `asyncHandler(async (req, res) => {…})`. */
const FUNCTION_IN_CALL = /=>|\bfunction\b/;
const MAX_MIDDLEWARE_LABEL = 40;
const AUTH_MIDDLEWARE =
    /auth|login|logged|connect[eé]|jwt|token|verif|requir|ensure|protect|guard|admin|role|exiger|permission|passport|habilit/i;
/** Plumbing middleware: listed for every route, it would hide the middleware that matters. */
const INFRASTRUCTURE_MIDDLEWARE =
    /^(?:express\.(?:json|urlencoded|static|raw|text)|bodyParser\.|cookieParser|morgan|logger|cors|helmet|compression|serveIndex|session|cookieSession|methodOverride)\b/i;
const RATE_LIMIT_MIDDLEWARE = /limit|limiteur|throttle|slow|brute/i;
const DEFAULT_USER_PROPERTIES = ['req.session', 'req.user', 'req.auth', 'res.locals.user'];
/** Files where a `req.X =` assignment stores the logged-in user. */
const AUTH_FILE = /auth|session|login|jwt|passport|guard|connexion/i;
const REQUEST_PROPERTY_ASSIGNMENT =
    /\b(req\.[A-Za-z_$][\w$]*|res\.locals\.[A-Za-z_$][\w$]*)\s*=(?!=)\s*(.*)$/;
const PRIVATE_ROUTE =
    /admin|export|backup|compte|account|profil|user|utilisateur|membre|member|dashboard|tableau|settings|parametre|commande|order|reservation|paiement|payment|facture|invoice|message|upload|delete|api\/me\b/i;
/** Routes that must stay open to anonymous users. */
const PUBLIC_ROUTE = /login|connexion|signin|sign-in|register|inscription|signup|sign-up|forgot|oubli|lost/i;
const BUILT_IN_REQUEST_FIELDS = new Set([
    'body',
    'query',
    'params',
    'headers',
    'cookies',
    'signedCookies',
    'files',
    'file',
    'method',
    'url',
    'originalUrl',
    'path',
    'ip',
    'ips',
    'hostname',
    'protocol',
    'secure',
    'xhr',
    'baseUrl',
    'route'
]);
const USER_PROPERTY_NAME =
    /user|utilisateur|compte|account|membre|member|auth|identity|session|current|principal/i;
const USER_VALUE =
    /\bjwt\.|\bverify\s*\(|\bdecode\s*\(|\bsession\b|\bfind\w*\s*\(|\bget(?:User|Utilisateur)\b/i;
/** Lines read to complete a call that continues on the next lines (`router.post("/", auth,` then the handler). */
const CALL_LINES = 6;
const SENSITIVE_ROUTE = /login|connexion|signin|register|inscription|password|mot-de-passe|reset|otp/i;

/** Where user-controlled data enters the code, on the server and in the browser. */
const INPUT_SOURCE =
    /\breq\.(?:query|body|params|cookies|headers|files?)\b|\breq\.get\s*\(|\blocation\.(?:search|hash)\b|\bURLSearchParams\b|\bsearchParams\.get\s*\(|\bdocument\.(?:cookie|referrer|URL)\b|\bwindow\.name\b|\bevent\.data\b|\buse(?:Search)?Params\s*\(/;
const ASSIGNMENT = /(?:const|let|var)\s+(\{[^}]*\}|\[[^\]]*\]|[A-Za-z_$][\w$]*)\s*=\s*(.+)$/;
const IDENTIFIER = /[A-Za-z_$][\w$]*/g;
/** Names too common to be followed: tracking them would flag half of the file. */
const UNTRACKED_NAMES = new Set(['req', 'res', 'next', 'err', 'error', 'e', 'i', 'data', 'result', 'value']);

const SQL_STATEMENT =
    /\b(?:SELECT\s[\s\S]*\sFROM|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|WHERE\s|ORDER\s+BY\s|GROUP\s+BY\s)/i;
/** `sql += " AND x = " + y`, `sql = sql + …`: a query already built, extended with more text. */
const SQL_APPEND = /^\s*([A-Za-z_$][\w$]*)\s*(?:\+=|=\s*\1\s*\+)\s*(.+)$/;
const STRING_BUILDING = /\$\{|["'`]\s*\+\s*[\w$(]|[\w$)\]]\s*\+\s*["'`]/;
const CHILD_PROCESS = /child_process/;
/** `exec(`, `cp.exec(`, `require("child_process").exec(`; not `db.exec(` or `regex.exec(`. */
const COMMAND_CALL =
    /(?:\brequire\(\s*["'`](?:node:)?child_process["'`]\s*\)\.|(?<![\w.])(?:child_process\.|cp\.|childProcess\.)?)(?:exec|execSync|spawn|spawnSync|execFile|execFileSync)\s*\(/;
const CODE_EVALUATION =
    /\beval\s*\(|\bnew\s+Function\s*\(|\bvm\.(?:runIn\w*|Script)\b|\b(?:unserialize|deserialize)\s*\(|\bset(?:Timeout|Interval)\s*\(\s*["'`]/;
const DOM_HTML_SINK =
    /\.(?:innerHTML|outerHTML)\s*\+?=(?!=)|\.insertAdjacentHTML\s*\(|\bdocument\.write(?:ln)?\s*\(|\.html\s*\(\s*[^)\s]|dangerouslySetInnerHTML|\bv-html\s*=/;
/** Right-hand side made of a single string literal: `el.innerHTML = "<p>Fixed</p>";` writes nothing from outside. */
const LITERAL_ONLY = /=\s*(["'])[^"'`$+]*\1\s*;?\s*$/;
/** Target that starts with a fixed local path (`"/trajet/" + id`, `"login.html?…"`): not an open redirect. */
const LOCAL_REDIRECT = /(?:redirect\s*\(|=)\s*(["'`])(?!\/\/|https?:|javascript:)[^"'`$]/i;
/** Lines read to complete a statement that continues on the next lines (`el.innerHTML =` then the value). */
const STATEMENT_LINES = 4;
const RAW_TEMPLATE_OUTPUT = /<%-(?!\s*include\b)|\{\{\{|!\{|\|\s*safe\b/;
const HTML_RESPONSE = /\bres\.(?:send|write|end)\s*\(.*<[a-z]/i;
const REDIRECT =
    /\bres\.redirect\s*\(|\b(?:window\.)?location(?:\.href)?\s*=(?!=)|\blocation\.(?:assign|replace)\s*\(/;
const FILE_ACCESS =
    /\bfs\.\w+\s*\(|\b(?:readFile\w*|writeFile\w*|createReadStream|createWriteStream|unlink\w*)\s*\(|\bres\.(?:sendFile|download|attachment)\s*\(|\bpath\.(?:join|resolve)\s*\(/;
const OUTBOUND_REQUEST =
    /\b(?:axios(?:\.\w+)?|fetch|request(?:\.\w+)?|got|needle|superagent\.\w+|https?\.(?:get|request))\s*\(/;
const ERROR_TO_CLIENT =
    /\bres\.[\w.()\s"'0-9]*\b(?:send|json|render|end|write)\s*\(.*(?:\b(?:err|error)\.(?:stack|message|sql)\b|\(\s*(?:err|error)\s*\))/;
const WEAK_HASH = /createHash\(\s*["'](?:md5|sha1)["']|\b(?:md5|sha1)\s*\(/i;
const INSECURE_RANDOM = /Math\.random\s*\(/;
const SECRET_CONTEXT = /token|password|passwd|secret|reset|otp|code|key|session|mdp|jeton|cle|clé/i;
const BCRYPT_ROUNDS = /\b(?:genSalt|genSaltSync|hash|hashSync)\s*\([^)]*?(?:,\s*|\()(\d{1,2})\s*[,)]/;
const JWT_SIGN = /\bjwt\.sign\s*\(/;
const JWT_VERIFY = /\bjwt\.verify\s*\(/;
const JWT_DECODE = /\bjwt\.decode\s*\(/;
/** The call that takes the secret as second argument. */
const JWT_CALL = /\bjwt\.(?:sign|verify)\s*\(/;
const JWT_IGNORE_EXPIRATION = /ignoreExpiration\s*:\s*true/;
const JWT_NONE = /algorithms?\s*:\s*\[?\s*["']none["']/i;
const MASS_ASSIGNMENT =
    /\.\.\.\s*req\.body\b|Object\.assign\s*\([^)]*req\.body|\.(?:create|update|insert|save|findByIdAndUpdate|updateOne|insertOne|updateMany)\s*\(\s*req\.body\s*[,)]|Object\.(?:keys|entries)\s*\(\s*req\.body\s*\)/;
/** A field a client must not set freely. `res.status(…)` is a call, not a field. */
const PRIVILEGED_FIELD =
    /\b(?:role|roles|is_?admin|admin|statut|status|tarif|price|prix|amount|montant|owner|utilisateur_id|user_id|userId)\b(?!\s*\()/i;
const BROWSER_STORAGE =
    /(?:localStorage|sessionStorage)\.setItem\s*\(\s*["'`][^"'`]*(?:token|jwt|auth|session|password|mdp|secret)/i;
const TLS_DISABLED = /rejectUnauthorized\s*:\s*false|NODE_TLS_REJECT_UNAUTHORIZED|strictSSL\s*:\s*false/;
const SENSITIVE_LOG =
    /\b(?:console\.(?:log|info|debug|warn|error)|logger\.\w+)\s*\(.*\b(?:password|passwd|mot_?de_?passe|motdepasse|mdp|token|secret|req\.body|authorization|cookie)\b/i;

/** A name that holds a credential: `JWT_SECRET`, `smtpPassword`, `pass`, `apiKey`. */
const SENSITIVE_NAME =
    /secret|passw|\bpass\b|(?:^|[_.-])pass$|pwd|mdp|motdepasse|token|jeton|api[_-]?key|apikey|private[_-]?key|credential|signing[_-]?key|auth[_-]?key/i;
/** A name that describes a credential instead of holding one: `passwordLabel`, `token_ttl`, `secretName`. */
const NOT_A_SECRET_NAME =
    /(?:name|ref|file|path|url|uri|id|type|label|hint|title|text|message|error|field|input|selector|header|prefix|suffix|regex|pattern|length|expir\w*|ttl)$/i;
/** `#password-input`, `.token-field`: a CSS selector. */
const SELECTOR_VALUE = /^[#.][\w-]+$/;
/** `POSTGRES_PASSWORD: s3cret`, `- POSTGRES_PASSWORD=s3cret`: an unquoted value in a YAML file. */
const YAML_FILE = /\.ya?ml$/;
const YAML_UNQUOTED = /^\s*(?:-\s+)?([A-Za-z0-9_.-]+)\s*[:=]\s*([^\s"'`#&*|>{[$][^\s#]*)\s*(?:#.*)?$/;
const ENV_FALLBACK =
    /(?:process\.env\.([A-Za-z0-9_]+)|process\.env\[\s*["'`]([A-Za-z0-9_]+)["'`]\s*\]|import\.meta\.env\.([A-Za-z0-9_]+))\s*(?:\|\||\?\?)\s*(["'`])([^"'`\n]*)\4/;
const NAMED_LITERAL = /([A-Za-z0-9_$.-]+)["']?\s*[:=]\s*(["'`])([^"'`\n\\]+)\2/g;
const ENV_LINE = /^\s*(?:export\s+)?([A-Za-z0-9_.-]+)\s*=\s*(.*?)\s*$/;
const ENV_FILE = /(?:^|\/)\.env(?:\.[\w-]+)?$/;
const ENV_TEMPLATE_FILE = /\.(?:example|sample|template|dist|defaults?)$/i;
const CONFIG_FILE = /\.(?:json|ya?ml|toml|ini|conf|properties|cfg)$/;
const NOT_A_CONFIG_FILE =
    /(?:^|\/)(?:package(?:-lock)?|tsconfig[\w.-]*|composer(?:\.lock)?|\.prettierrc[\w.]*)\.json$/;
/** Values that stand for a secret instead of being one: `<token>`, `your-key-here`, `changeme`, `${SECRET}`. */
const PLACEHOLDER_VALUE =
    /^(?:x{3,}|\*{3,}|\.{3}|<.*>|\$\{.*\}|\{\{.*\}\}|%\w+%|your[-_ ]|change[-_ ]?me|replace|example|placeholder|todo|dummy|none|null|undefined|true|false)/i;
const MIN_SECRET_LENGTH = 8;
const MIN_ENTROPY_LENGTH = 20;
const MIN_ENTROPY = 4;
/** `const key = "…"`: the name tells nothing, so only the shape of the value can. */
const UNNAMED_LITERAL = /(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=\s*(["'`])([A-Za-z0-9_\-+=]{20,})\1/;
const NOT_A_SECRET_CONTEXT = /integrity|sha\d*|hash|checksum|uuid|nonce|version|require\(|import\s/i;

export interface SecurityFact {
    kind: string;
    file: string;
    line: number;
    text: string;
    /** User input reaches this line, directly or through a tracked variable. */
    hasInput?: boolean;
}

interface SourceLine {
    file: string;
    line: number;
    text: string;
}

function shorten(line: string): string {
    const trimmed = line.trim();

    return trimmed.length > 140 ? `${trimmed.slice(0, 137)}…` : trimmed;
}

function textFiles(inventory: Inventory, pattern: RegExp): RepoFile[] {
    return inventory.files.filter((file) => !file.isBinary && !file.isGenerated && pattern.test(file.path));
}

function linesOf(inventory: Inventory, file: RepoFile): SourceLine[] {
    return (readLines(inventory, file.path) ?? []).map((text, index) => ({
        file: file.path,
        line: index + 1,
        text
    }));
}

/**
 * The statement starting at a line: that line, and the next ones while the
 * statement visibly continues (open brackets, a line ending with `=`, `+`, `,`…,
 * or a next line starting with `+`, `.`, `?`…). Files without semicolons end
 * a statement at the end of a complete line.
 */
function statementAt(lines: string[], index: number): string {
    const statement: string[] = [];
    let depth = 0;
    for (let offset = 0; offset < STATEMENT_LINES; offset++) {
        const text = lines[index + offset];
        if (text === undefined) {
            break;
        }
        statement.push(text);
        const code = text.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""');
        depth += (code.match(/[([{]/g) ?? []).length - (code.match(/[)\]}]/g) ?? []).length;
        // `exec(cmd, function (err) {`: the body of a callback is not part of the call.
        if (/\{\s*$/.test(code)) {
            break;
        }
        const next = lines[index + offset + 1] ?? '';
        const continues = depth > 0 || /[=+\-*/,(?:&|.]\s*$/.test(code) || /^\s*[+\-*/.?:&|]/.test(next);
        if (!continues) {
            break;
        }
    }

    return statement.join('\n');
}

/** `el.innerHTML = "<p>Fixed</p>";`, possibly over two lines, writes nothing that comes from outside. */
const isLiteralOnly = (lines: string[], index: number): boolean =>
    LITERAL_ONLY.test(statementAt(lines, index).replace(/\s*\n\s*/g, ' '));

/** Skips comment lines: a commented-out `eval(` is not a lead. */
const isComment = (text: string): boolean => /^\s*(\/\/|\*|\/\*|#|<!--)/.test(text);

// ───────────────────────────── Taint tracking ─────────────────────────────

const escapeRegex = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A variable that holds user input, and where it came from. */
interface TaintedName {
    origin: string;
    line: number;
}

/**
 * Follows, within one file and in reading order, the variables assigned from
 * user input, then the variables assigned from those. It ignores scopes and
 * reassignments: good enough to point at a line, not to prove a flow.
 */
export function findTaintedNames(lines: string[]): Map<string, TaintedName> {
    const tainted = new Map<string, TaintedName>();
    lines.forEach((text, index) => {
        const assignment = ASSIGNMENT.exec(text);
        if (!assignment) {
            return;
        }
        const [, target = '', value = ''] = assignment;
        const source = INPUT_SOURCE.exec(value)?.[0];
        const parent = source
            ? null
            : [...tainted.keys()].find((name) => new RegExp(`\\b${escapeRegex(name)}\\b`).test(value));
        const origin = source ?? (parent ? tainted.get(parent)!.origin : null);
        if (!origin) {
            return;
        }
        // In `{ id: userId }`, both names are bound; renames make both worth following.
        for (const name of target.match(IDENTIFIER) ?? []) {
            if (!UNTRACKED_NAMES.has(name) && !tainted.has(name)) {
                tainted.set(name, {origin: origin.replace(/\s*\($/, ''), line: index + 1});
            }
        }
    });

    return tainted;
}

/** Says whether a line uses user input, directly or through a tracked variable. */
function describeInput(
    text: string,
    tainted: Map<string, TaintedName>
): {label: string; isRequest: boolean} | null {
    const direct = INPUT_SOURCE.exec(text)?.[0];
    if (direct) {
        return {
            label: `user input on this line (${direct.replace(/\s*\($/, '')})`,
            isRequest: direct.startsWith('req.')
        };
    }
    for (const [name, taint] of tainted) {
        if (new RegExp(`\\b${escapeRegex(name)}\\b`).test(text)) {
            return {
                label: `uses \`${name}\` (from ${taint.origin}, line ${taint.line})`,
                isRequest: taint.origin.startsWith('req.')
            };
        }
    }

    return null;
}

// ───────────────────────────── Dangerous calls ─────────────────────────────

/**
 * Lines where data reaches a dangerous call: SQL, commands, code evaluation,
 * HTML, redirects, files, outbound requests, errors sent to the client. Calls
 * that are only dangerous with user input (redirect, file, outbound request)
 * are listed only when a tracked input reaches them.
 */
export function findDangerousCalls(inventory: Inventory): SecurityFact[] {
    const facts: SecurityFact[] = [];
    for (const file of textFiles(inventory, new RegExp(`${CODE_FILE.source}|${TEMPLATE_FILE.source}`))) {
        const lines = linesOf(inventory, file);
        const rawLines = lines.map(({text}) => text);
        const tainted = findTaintedNames(rawLines);
        const isCode = CODE_FILE.test(file.path);
        const usesChildProcess = rawLines.some((text) => CHILD_PROCESS.test(text));
        // Variables that hold a query, and the last line of the query statement already reported.
        const sqlNames = new Set<string>();
        let sqlCoveredUntil = 0;
        let input: ReturnType<typeof describeInput> = null;
        const add = (kind: string, {line, text}: SourceLine, note: string | null) =>
            facts.push({
                kind,
                file: file.path,
                line,
                text: `${shorten(text)}${note ? ` — ${note}` : ''}`,
                hasInput: input !== null
            });

        for (const source of lines) {
            const {text} = source;
            if (isComment(text)) {
                continue;
            }
            input = describeInput(statementAt(rawLines, source.line - 1), tainted);
            if (!isCode) {
                if (RAW_TEMPLATE_OUTPUT.test(text)) {
                    add('raw-template', source, input?.label ?? null);
                }
                if (DOM_HTML_SINK.test(text) && !isLiteralOnly(rawLines, source.line - 1)) {
                    add('dom-html', source, input?.label ?? null);
                }
                continue;
            }
            // A query already built and extended: `sql += " AND x = " + y`.
            const append = SQL_APPEND.exec(text);
            const statement = statementAt(rawLines, source.line - 1);
            if (append && sqlNames.has(append[1] ?? '') && (STRING_BUILDING.test(text) || input)) {
                sqlCoveredUntil = source.line;
                add(
                    'sql',
                    source,
                    `query \`${append[1]}\` extended by concatenation${input ? ` — ${input.label}` : ': check where the added text comes from'}`
                );
            } else if (
                // The whole statement: a query concatenated over several lines puts `+ value` on another line.
                source.line > sqlCoveredUntil &&
                SQL_STATEMENT.test(statement) &&
                STRING_BUILDING.test(statement)
            ) {
                sqlCoveredUntil = source.line + statement.split('\n').length - 1;
                add(
                    'sql',
                    source,
                    input?.label ?? 'no tracked input on this line: check where the values come from'
                );
            }
            if (SQL_STATEMENT.test(text)) {
                sqlNames.add(ASSIGNMENT.exec(text)?.[1] ?? '');
            }
            if (usesChildProcess && COMMAND_CALL.test(text)) {
                add('command', source, input?.label ?? null);
            }
            if (CODE_EVALUATION.test(text)) {
                add('eval', source, input?.label ?? null);
            }
            if (DOM_HTML_SINK.test(text) && !isLiteralOnly(rawLines, source.line - 1)) {
                add('dom-html', source, input?.label ?? null);
            }
            if (HTML_RESPONSE.test(text) && STRING_BUILDING.test(text)) {
                add('html-response', source, input?.label ?? null);
            }
            if (input && REDIRECT.test(text) && !LOCAL_REDIRECT.test(text)) {
                add('redirect', source, input.label);
            }
            if (input?.isRequest && FILE_ACCESS.test(text)) {
                add('file-path', source, input.label);
            }
            if (input?.isRequest && OUTBOUND_REQUEST.test(text)) {
                add('outbound-request', source, input.label);
            }
            if (ERROR_TO_CLIENT.test(text)) {
                add('error-leak', source, null);
            }
        }
    }

    // Lines with user input first: they are the most likely to be real.
    return facts.sort((a, b) => Number(Boolean(b.hasInput)) - Number(Boolean(a.hasInput)));
}

/** Variables that hold the whole body: `const data = req.body;`. */
function findBodyNames(lines: string[]): Set<string> {
    const names = new Set<string>();
    for (const text of lines) {
        const name = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*req\.body\s*;?\s*$/.exec(text)?.[1];
        if (name) {
            names.add(name);
        }
    }

    return names;
}

// ───────────────────────────── Risky patterns ─────────────────────────────

/** Weak hashing and randomness, JWT options, mass assignment, tokens in browser storage, TLS, sensitive logs. */
export function findRiskyPatterns(inventory: Inventory): SecurityFact[] {
    const facts: SecurityFact[] = [];
    const repoVerifiesJwt = textFiles(inventory, CODE_FILE).some((file) =>
        (readLines(inventory, file.path) ?? []).some((text) => !isComment(text) && JWT_VERIFY.test(text))
    );
    for (const file of textFiles(inventory, CODE_FILE)) {
        const lines = linesOf(inventory, file);
        const add = (kind: string, {line, text}: SourceLine, note: string) =>
            facts.push({kind, file: file.path, line, text: `${shorten(text)} — ${note}`});
        // The call and the lines above it, where bcrypt is usually required.
        const lookBack = (index: number): string =>
            lines
                .slice(Math.max(0, index - OPTIONS_LINES), index + 1)
                .map(({text}) => text)
                .join('\n');
        const window = (index: number): string =>
            lines
                .slice(index, index + OPTIONS_LINES)
                .map(({text}) => text)
                .join('\n');

        const rawLines = lines.map(({text}) => text);
        const bodyNames = findBodyNames(rawLines);
        lines.forEach((source, index) => {
            const {text} = source;
            if (isComment(text)) {
                return;
            }
            if (JWT_CALL.test(text)) {
                const secret = splitCallArguments(
                    statementAt(rawLines, index)
                        .replace(/\n\s*/g, ' ')
                        .slice(text.search(JWT_CALL) + (JWT_CALL.exec(text)?.[0].length ?? 0))
                ).parts[1];
                if (secret && /^["'`]/.test(secret)) {
                    add('jwt', source, 'signed or verified with a literal secret written in the code');
                } else if (secret && ENV_FALLBACK.test(secret)) {
                    add(
                        'jwt',
                        source,
                        'secret with a literal fallback (env || "…"): anyone who reads the code can forge tokens'
                    );
                }
            }
            if (JWT_IGNORE_EXPIRATION.test(text)) {
                add('jwt', source, 'ignoreExpiration: true, an expired token is still accepted');
            }
            if (WEAK_HASH.test(text)) {
                add('weak-crypto', source, 'MD5/SHA-1: broken for passwords and signatures');
            }
            if (INSECURE_RANDOM.test(text) && SECRET_CONTEXT.test(text)) {
                add(
                    'weak-crypto',
                    source,
                    'Math.random is predictable: use crypto.randomBytes / randomUUID for secrets'
                );
            }
            const rounds = BCRYPT_ROUNDS.exec(text);
            if (rounds && /bcrypt/i.test(lookBack(index)) && Number(rounds[1]) < MIN_BCRYPT_ROUNDS) {
                add('weak-crypto', source, `bcrypt cost ${rounds[1]}, below ${MIN_BCRYPT_ROUNDS}`);
            }
            if (JWT_SIGN.test(text) && !/expiresIn|\bexp\s*:/.test(window(index))) {
                add(
                    'jwt',
                    source,
                    `no expiresIn in the next ${OPTIONS_LINES} lines: the token may never expire`
                );
            }
            if (JWT_VERIFY.test(text) && !/algorithms\s*:/.test(window(index))) {
                add('jwt', source, 'no algorithms option: the accepted algorithms are not pinned');
            }
            if (JWT_DECODE.test(text)) {
                // `req.user = jwt.decode(…)`, or `const claims = jwt.decode(…)` then `req.user = claims`.
                const decoded = ASSIGNMENT.exec(text)?.[1] ?? '';
                const fillsRequest =
                    REQUEST_PROPERTY_ASSIGNMENT.test(text) ||
                    (/^[\w$]+$/.test(decoded) &&
                        window(index)
                            .split('\n')
                            .some((next) =>
                                new RegExp(`\\b${escapeRegex(decoded)}\\b`).test(
                                    REQUEST_PROPERTY_ASSIGNMENT.exec(next)?.[2] ?? ''
                                )
                            ));
                const authenticates = fillsRequest
                    ? ' — here it fills the logged-in user: any client can forge a token (authentication bypass)'
                    : AUTH_FILE.test(file.path)
                      ? ' — in an authentication file: check its result is not trusted as the logged-in user'
                      : '';
                add(
                    'jwt',
                    source,
                    `jwt.decode does not check the signature: it must not be used to authenticate${authenticates}${repoVerifiesJwt ? '' : '; no jwt.verify anywhere in the repository'}`
                );
            }
            if (JWT_NONE.test(text)) {
                add('jwt', source, 'the "none" algorithm accepts unsigned tokens');
            }
            const usesBodyVariable = [...bodyNames].some((name) =>
                new RegExp(
                    `\\.\\.\\.\\s*${escapeRegex(name)}\\b|Object\\.assign\\s*\\([^)]*\\b${escapeRegex(name)}\\b|\\.(?:create|update|insert|save|findByIdAndUpdate|updateOne|insertOne|updateMany)\\s*\\(\\s*${escapeRegex(name)}\\s*[,)]`
                ).test(text)
            );
            if (MASS_ASSIGNMENT.test(text) || usesBodyVariable) {
                const touchesPrivilegedFields = PRIVILEGED_FIELD.test(window(index));
                add(
                    'mass-assignment',
                    source,
                    `the whole request body is used${usesBodyVariable ? ' (through a variable)' : ''}: a client can set fields such as role or id${touchesPrivilegedFields ? '; the handler also handles status, price or owner fields: privilege escalation or tampering' : ''}`
                );
            }
            if (BROWSER_STORAGE.test(text)) {
                add(
                    'browser-storage',
                    source,
                    'a token in localStorage/sessionStorage is readable by any script (XSS)'
                );
            }
            if (TLS_DISABLED.test(text)) {
                add('tls', source, 'certificate checking disabled');
            }
            if (SENSITIVE_LOG.test(text)) {
                add('sensitive-log', source, 'a secret or personal data may be written to the logs');
            }
        });
    }

    return facts;
}

// ───────────────────────────── Hardcoded secrets ─────────────────────────────

function shannonEntropy(value: string): number {
    const counts = new Map<string, number>();
    for (const character of value) {
        counts.set(character, (counts.get(character) ?? 0) + 1);
    }

    return [...counts.values()].reduce((sum, count) => {
        const share = count / value.length;

        return sum - share * Math.log2(share);
    }, 0);
}

const globToRegex = (glob: string): string =>
    glob.replace(/\*\*\/|\*\*|\*|\?|[^*?]+/g, (token) => {
        if (token === '**/') {
            return '(?:.*/)?';
        }
        if (token === '**') {
            return '.*';
        }
        if (token === '*') {
            return '[^/]*';
        }

        return token === '?' ? '[^/]' : escapeRegex(token);
    });

/**
 * Says whether a root `.gitignore` excludes a file: last matching line wins,
 * `!` re-includes, a `/` anchors the pattern to the root. Approximate on
 * purpose (no nested `.gitignore`).
 */
export function isGitIgnored(filePath: string, gitignore: string[]): boolean {
    let isIgnored = false;
    for (const raw of gitignore) {
        const line = raw.trim();
        if (!line || line.startsWith('#')) {
            continue;
        }
        const isNegated = line.startsWith('!');
        const unanchored = (isNegated ? line.slice(1) : line).replace(/\/$/, '');
        const pattern = unanchored.replace(/^\//, '');
        const body = globToRegex(pattern);
        const matches = unanchored.includes('/')
            ? new RegExp(`^${body}(?:/|$)`).test(filePath)
            : filePath.split('/').some((segment) => new RegExp(`^${body}$`).test(segment));
        if (matches) {
            isIgnored = !isNegated;
        }
    }

    return isIgnored;
}

const isUsableSecret = (value: string): boolean =>
    value.length >= MIN_SECRET_LENGTH &&
    /[^A-Za-z]/.test(value) &&
    !PLACEHOLDER_VALUE.test(value) &&
    !/^(?:https?:|process\.|import\.|\.{0,2}\/)/.test(value);

/** A literal in code or configuration: a sentence or a selector is a label, not a credential. */
const isUsableLiteral = (name: string, value: string): boolean =>
    SENSITIVE_NAME.test(name) &&
    !NOT_A_SECRET_NAME.test(name) &&
    isUsableSecret(value) &&
    !/\s/.test(value) &&
    !SELECTOR_VALUE.test(value);

/**
 * Credentials written in the files, which gitleaks misses when they follow no
 * known format (an SMTP password, a JWT secret, a database password):
 * - a fallback literal behind an environment variable (`process.env.X || "…"`),
 *   which keeps the service running with a public value instead of failing;
 * - a literal assigned to a name that holds a credential;
 * - a `.env` file in the repository that `.gitignore` does not exclude;
 * - a long random-looking string assigned to an innocuous name.
 * Values are masked: the facts are given to a model and written to reports.
 */
export function findSecretLeads(inventory: Inventory): SecurityFact[] {
    const facts: SecurityFact[] = [];
    const gitignore = readLines(inventory, '.gitignore') ?? [];
    const candidates = textFiles(inventory, /./).filter(
        (file) =>
            CODE_FILE.test(file.path) ||
            ENV_FILE.test(file.path) ||
            (CONFIG_FILE.test(file.path) && !NOT_A_CONFIG_FILE.test(file.path))
    );
    for (const file of candidates) {
        const isEnvFile = ENV_FILE.test(file.path) && !ENV_TEMPLATE_FILE.test(file.path);
        // The value found is masked as such: the patterns of `maskSecrets` do not know every name used here.
        // It is masked before the line is shortened, which may cut the closing quote the patterns rely on.
        const add = ({line, text}: SourceLine, value: string, note: string) => {
            if (isUsableSecret(value)) {
                registerKnownSecrets([value]);
            }
            const masked = value === '' ? text : text.replaceAll(value, maskValue(value));
            facts.push({
                kind: 'hardcoded-secret',
                file: file.path,
                line,
                text: `${shorten(maskSecrets(masked))} — ${note}`
            });
        };
        for (const source of linesOf(inventory, file)) {
            const {text} = source;
            if (isComment(text) || ENV_TEMPLATE_FILE.test(file.path)) {
                continue;
            }
            if (isEnvFile) {
                const assignment = ENV_LINE.exec(text);
                const value = (assignment?.[2] ?? '').replace(/^["']|["']$/g, '');
                if (assignment && SENSITIVE_NAME.test(assignment[1] ?? '') && isUsableSecret(value)) {
                    const ignored = isGitIgnored(file.path, gitignore);
                    add(
                        source,
                        value,
                        ignored
                            ? 'a real-looking value in a .env file that .gitignore excludes: check it was never committed (git history)'
                            : '.env is not excluded by .gitignore: if it is committed, the secret is public, rotate it'
                    );
                }
                continue;
            }
            const fallback = ENV_FALLBACK.exec(text);
            if (fallback) {
                const variable = fallback[1] ?? fallback[2] ?? fallback[3] ?? '';
                const target = text.slice(0, fallback.index);
                if (
                    (SENSITIVE_NAME.test(variable) || SENSITIVE_NAME.test(target)) &&
                    !PLACEHOLDER_VALUE.test(fallback[5] ?? '') &&
                    (fallback[5] ?? '') !== ''
                ) {
                    add(
                        source,
                        fallback[5] ?? '',
                        `fallback \`${variable}\` || literal: the service starts with a value anyone can read in the code; fail at startup when the variable is missing`
                    );
                    continue;
                }
            }
            const named =
                [...text.matchAll(NAMED_LITERAL)]
                    .map(([, name = '', , value = '']) => ({name, value}))
                    .find(({name, value}) => isUsableLiteral(name, value)) ??
                (YAML_FILE.test(file.path)
                    ? [YAML_UNQUOTED.exec(text)]
                          .map((match) => ({name: match?.[1] ?? '', value: match?.[2] ?? ''}))
                          .find(({name, value}) => isUsableLiteral(name, value))
                    : undefined);
            if (named) {
                add(
                    source,
                    named.value,
                    `literal assigned to \`${named.name}\`: move it to an environment variable or a secret store`
                );
                // One lead per line: the same value is not reported again as a random-looking string.
                continue;
            }
            const unnamed = UNNAMED_LITERAL.exec(text);
            const unnamedValue = unnamed?.[2] ?? '';
            if (
                unnamed &&
                CODE_FILE.test(file.path) &&
                unnamedValue.length >= MIN_ENTROPY_LENGTH &&
                /[a-z]/.test(unnamedValue) &&
                /[A-Z]/.test(unnamedValue) &&
                /\d/.test(unnamedValue) &&
                shannonEntropy(unnamedValue) >= MIN_ENTROPY &&
                !NOT_A_SECRET_CONTEXT.test(text)
            ) {
                add(
                    source,
                    unnamedValue,
                    `random-looking string of ${unnamedValue.length} characters (entropy ${shannonEntropy(unnamedValue).toFixed(1)}): a key or a token under an innocuous name?`
                );
            }
        }
    }

    return facts;
}

// ───────────────────────────── Express routes ─────────────────────────────

/**
 * Whether a handler uses the logged-in user to restrict access to an object:
 * a comparison (`resa.utilisateur_id !== req.user.id`, `role === "admin"`) or
 * the user passed as a query value next to the id. Reading `req.user.id` to
 * create an object does not count.
 */
function checksOwnership(handler: string, currentUser: RegExp): boolean {
    const user = `(?:${currentUser.source})[\\w$.?]*`;
    const nothing = '(?:undefined|null|true|false)\\b';
    // The user is one side of the comparison, and the other side is a value: `req.user.id === undefined` only
    // checks that somebody is logged in.
    const comparesUser = new RegExp(
        `${user}\\s*[!=]==?(?!=)(?!\\s*${nothing})|(?<!\\b(?:undefined|null|true|false))\\s*[!=]==?\\s*(?:\\w+\\()?${user}`
    );

    return handler.split('\n').some((text) => {
        if (isComment(text)) {
            return false;
        }
        const usesUser = currentUser.test(text);
        const compares = comparesUser.test(text) || /\.includes\s*\(|\bequals\s*\(/.test(text);
        // A query condition, or the values of one: the id of the object next to the user. The user's own
        // `.id` is not the id of the object, and an INSERT has no condition.
        const filters = /\bwhere\b/i.test(text) || /\[[^\]]*(?:\breq\.params\b|(?<![.\w$])id\b)/.test(text);

        return (usesUser && (compares || filters)) || /\.role\s*[!=]==?\s*["'`]/.test(text);
    });
}

export interface Route {
    method: string;
    /** Full path once the router is mounted, or the local path followed by "(mount not found)". */
    path: string;
    file: string;
    line: number;
    /** Middleware that runs before the handler: global, at the mount, on the router, then on the route. */
    middleware: string[];
    /** The handler reads the logged-in user (req.session, req.user…). */
    readsCurrentUser: boolean;
    /** The handler compares the object's owner or the role with the logged-in user, or filters its query on it. `undefined`: handler not read, or it never uses the id. */
    checksOwnership?: boolean;
    /** The handler is a reference (`ctrl.getOrder`): its body was not read, so `readsCurrentUser` says nothing. */
    handlerReference?: string;
}

/** Where a router file is mounted by another file, as written there. */
interface DirectMount {
    parent: string;
    prefix: string;
    /** Middleware in front of the mount in the parent: `use` before it (global or covering its path), then its own. */
    middleware: string[];
    /** Name the mounted router is exported under (`{adminRouter}`), or null when the whole module is mounted. */
    routerName: string | null;
}

/** Where a router file ends up once the mounts of its parents are followed up to the app. */
interface Mount {
    prefix: string;
    /** Middleware from the app down to this router, in Express order. */
    middleware: string[];
    /** False when a parent router is mounted nowhere: the prefix is then incomplete. */
    isComplete: boolean;
    /** Name the mounted router is exported under, or null when the whole module is mounted. */
    routerName: string | null;
}

/**
 * Splits the arguments of a call into top-level expressions, respecting
 * brackets and quotes: `express.static(path.join(a, b), {maxAge: 1}), auth`
 * gives two arguments. Stops at the parenthesis that closes the call; `isClosed`
 * is false when the text ends first (the call continues on the next lines).
 */
export function splitCallArguments(text: string): {parts: string[]; isClosed: boolean} {
    const parts: string[] = [];
    let depth = 0;
    let quote: string | null = null;
    let current = '';
    let isClosed = false;
    for (let index = 0; index < text.length; index++) {
        const character = text[index]!;
        if (quote) {
            current += character;
            if (character === '\\') {
                current += text[++index] ?? '';
            } else if (character === quote) {
                quote = null;
            }
            continue;
        }
        if (character === '"' || character === "'" || character === '`') {
            quote = character;
        } else if ('([{'.includes(character)) {
            depth++;
        } else if (')]}'.includes(character)) {
            if (depth === 0) {
                isClosed = true;
                break;
            }
            depth--;
        } else if (character === ',' && depth === 0) {
            parts.push(current.trim());
            current = '';
            continue;
        }
        current += character;
    }
    parts.push(current.trim());

    return {parts: parts.filter(Boolean), isClosed};
}

export const splitArguments = (text: string): string[] => splitCallArguments(text).parts;

/**
 * Arguments of a call that starts on line `index`, read over the next lines
 * until the call closes: `router.post("/:id", requireAuth,` then the handler.
 */
function readCallArguments(lines: string[], index: number, firstLineRest: string): string {
    let text = firstLineRest;
    for (let offset = 1; offset < CALL_LINES && !splitCallArguments(text).isClosed; offset++) {
        const next = lines[index + offset];
        if (next === undefined) {
            break;
        }
        text += ` ${next.trim()}`;
    }

    return text;
}

/** A handler written in place: `function (req, res) {`, `async (req, res) =>`, `req => …`. */
const isInlineHandler = (argument: string): boolean =>
    /^(?:async\b|function\b|\(|[\w$]+\s*=>)/.test(argument);

/** How a middleware is shown: `auth`, `exigerRole("admin")`, or `express.static(…)` when its arguments are long. */
function middlewareLabel(argument: string): string {
    // A call that continues on the next lines (`session({`) is cut: show its name only.
    const isComplete = (argument.match(/[([{]/g) ?? []).length === (argument.match(/[)\]}]/g) ?? []).length;
    if (argument.length <= MAX_MIDDLEWARE_LABEL && isComplete) {
        return argument;
    }
    const callee = /^[\w$.]+/.exec(argument)?.[0];

    return callee ? `${callee}(…)` : `${argument.slice(0, MAX_MIDDLEWARE_LABEL)}…`;
}

/**
 * Middleware of a route or of a `use`, from the arguments after the path.
 * A route ends with its handler: written in place, or a reference
 * (`router.get("/", ctrl.list)`), which is then dropped and returned, but only
 * when the whole call was read. A handler written in place inside a wrapper
 * (`asyncHandler(async (req, res) => {…})`) is dropped too, but it is not a
 * reference: its body is under the route. A `use` has no handler.
 */
function middlewareNames(
    argumentsText: string,
    endsWithHandler: boolean
): {middleware: string[]; handlerReference?: string} {
    const {parts, isClosed} = splitCallArguments(argumentsText);
    const handlerIndex = parts.findIndex(isInlineHandler);
    if (handlerIndex !== -1 || !endsWithHandler) {
        return {
            middleware: (handlerIndex === -1 ? parts : parts.slice(0, handlerIndex)).map(middlewareLabel)
        };
    }
    const middleware = parts.map(middlewareLabel);
    // Cut before its end, the call may still have its handler written in place on the next lines.
    if (!isClosed) {
        return {middleware};
    }
    const isWrittenInPlace = FUNCTION_IN_CALL.test(parts.at(-1) ?? '');
    const handlerReference = middleware.pop();

    return handlerReference === undefined || isWrittenInPlace ? {middleware} : {middleware, handlerReference};
}

/**
 * Says whether a middleware authenticates, from its name only: `requireAuth`,
 * `exigerRole("admin")`, `passport.authenticate("jwt")`. Plumbing middleware
 * (`express.json({ verify })`, `passport.initialize()`) never counts, nor do
 * the arguments of a call, nor a rate limiter (`loginLimiter`).
 */
export function isAuthMiddleware(label: string): boolean {
    if (INFRASTRUCTURE_MIDDLEWARE.test(label) || /^passport\.(?:initialize|session)\b/.test(label)) {
        return false;
    }
    const callee = /^[\w$.]+/.exec(label)?.[0] ?? '';

    return AUTH_MIDDLEWARE.test(callee) && !RATE_LIMIT_MIDDLEWARE.test(callee);
}

function resolveLocalModule(inventory: Inventory, fromFile: string, specifier: string): string | null {
    const base = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), specifier));
    const known = new Set(inventory.files.map((file) => file.path));
    // TypeScript ESM imports `./routes/users.js` from `routes/users.ts`.
    const typeScriptSource = base.replace(/\.(c|m)?js$/, '.$1ts');
    const candidates = [
        base,
        typeScriptSource,
        typeScriptSource.replace(/ts$/, 'tsx'),
        ...['.js', '.ts', '.mjs', '.cjs'].map((extension) => `${base}${extension}`),
        `${base}/index.js`,
        `${base}/index.ts`
    ];

    return candidates.find((candidate) => known.has(candidate)) ?? null;
}

const joinPaths = (prefix: string, local: string): string =>
    `/${`${prefix}/${local}`.split('/').filter(Boolean).join('/')}`;

/** `/admin/users/:id` is under `/admin`; `/administration` is not. */
const isUnder = (local: string, prefix: string): boolean => {
    const normalizedPrefix = joinPaths('', prefix);
    const normalizedLocal = joinPaths('', local);

    return (
        normalizedPrefix === '/' ||
        normalizedLocal === normalizedPrefix ||
        normalizedLocal.startsWith(`${normalizedPrefix}/`)
    );
};

/**
 * Where this repository keeps the logged-in user: the usual names, plus every
 * `req.X =` set in an authentication file that looks like a user
 * (`req.utilisateur = jwt.verify(…)`), and every `res.locals.X =` set from the
 * session. Built-in request fields (`req.body = sanitize(req.body)`) never count.
 */
export function findUserProperties(inventory: Inventory): string[] {
    const properties = new Set(DEFAULT_USER_PROPERTIES);
    for (const file of textFiles(inventory, CODE_FILE)) {
        for (const text of readLines(inventory, file.path) ?? []) {
            const assignment = REQUEST_PROPERTY_ASSIGNMENT.exec(text);
            const [, property = '', value = ''] = assignment ?? [];
            const name = property.split('.').at(-1) ?? '';
            const looksLikeUser = USER_PROPERTY_NAME.test(name) || USER_VALUE.test(value);
            const isRequestUser =
                property.startsWith('req.') &&
                !BUILT_IN_REQUEST_FIELDS.has(name) &&
                AUTH_FILE.test(file.path) &&
                looksLikeUser;
            const isLocalsUser =
                property.startsWith('res.locals.') && /\breq\.(?:session|user)\b/.test(value);
            if (assignment && (isRequestUser || isLocalsUser)) {
                properties.add(property);
            }
        }
    }

    return [...properties];
}

interface ExpressFile {
    file: RepoFile;
    lines: string[];
    /** Names bound to an Express app or router (`app`, `router`, `api`…). */
    objects: Set<string>;
    /** Local modules required by the file, by the name they are bound to. */
    modules: Map<string, string>;
    /** Name each of these is exported under by its module, for those picked by name (`{a}`, `{a: b}`, `{a as b}`). */
    exportedNames: Map<string, string>;
}

/**
 * Local names bound by a `require` or an `import`: `users`, `* as ns`,
 * `users, {admin}`, and inside braces `{router}`, `{a: b}` and `{a as b}`
 * (bound to the name after the colon or `as`). A name picked inside braces
 * keeps the name it is exported under, to tell the routers of one file apart.
 */
function boundNames(binding: string): Array<{name: string; exportedName: string | null}> {
    const picked = /\{([^}]*)\}/.exec(binding)?.[1] ?? '';
    const whole = binding
        .replace(/\{[^}]*\}/, '')
        .split(',')
        .map((part) => /([A-Za-z_$][\w$]*)\s*$/.exec(part.trim())?.[1])
        .filter((name): name is string => Boolean(name))
        .map((name) => ({name, exportedName: null}));
    const named = picked
        .split(',')
        .map((part) => PICKED_NAME.exec(part.trim()))
        .filter((match): match is RegExpExecArray => match !== null)
        .map((match) => ({name: match[2] ?? match[1] ?? '', exportedName: match[1] ?? null}));

    return [...whole, ...named];
}

function readExpressFile(inventory: Inventory, file: RepoFile): ExpressFile {
    const lines = readLines(inventory, file.path) ?? [];
    const objects = new Set(['app', 'router']);
    const modules = new Map<string, string>();
    const exportedNames = new Map<string, string>();
    for (const text of lines) {
        const object = EXPRESS_OBJECT.exec(text);
        if (object?.[1]) {
            objects.add(object[1]);
        }
        const module = LOCAL_MODULE.exec(text);
        const binding = module?.[1] ?? module?.[3];
        const specifier = module?.[2] ?? module?.[4];
        const resolved = binding && specifier ? resolveLocalModule(inventory, file.path, specifier) : null;
        if (binding && resolved) {
            for (const {name, exportedName} of boundNames(binding)) {
                modules.set(name, resolved);
                if (exportedName) {
                    exportedNames.set(name, exportedName);
                }
            }
        }
    }

    return {file, lines, objects, modules, exportedNames};
}

/**
 * A `use` call: its optional path prefix and the middleware or routers it
 * applies, as written (`arguments`, to find the routers) and as shown (`names`).
 */
function parseUse(
    expressFile: ExpressFile,
    index: number
): {prefix: string | null; arguments: string[]; names: string[]} | null {
    const use = USE_DECLARATION.exec(expressFile.lines[index] ?? '');
    if (!use || !expressFile.objects.has(use[1] ?? '')) {
        return null;
    }
    const argumentsText = readCallArguments(expressFile.lines, index, use[2] ?? '');
    const prefix = /^\s*(["'`])([^"'`]*)\1\s*,?/.exec(argumentsText);
    const {parts} = splitCallArguments(prefix ? argumentsText.slice(prefix[0].length) : argumentsText);
    // An error handler written in place ends the list: it is not middleware in front of the routes.
    const handlerIndex = parts.findIndex(isInlineHandler);
    const written = handlerIndex === -1 ? parts : parts.slice(0, handlerIndex);

    return {prefix: prefix?.[2] ?? null, arguments: written, names: written.map(middlewareLabel)};
}

/**
 * Express routes with their full path and the middleware in front of them.
 * Middleware order follows Express: `use` only applies to what is declared
 * after it, in the same file, and a `use` with a path only to the routes under it.
 */
export function findRoutes(inventory: Inventory): Route[] {
    const currentUser = new RegExp(
        findUserProperties(inventory)
            .map((property) => `\\b${escapeRegex(property)}\\b`)
            .join('|')
    );
    const expressFiles = textFiles(inventory, CODE_FILE)
        .filter((file) => (readLines(inventory, file.path) ?? []).some((text) => EXPRESS_IMPORT.test(text)))
        .map((file) => readExpressFile(inventory, file));
    // A local module is a router when it declares routes or creates a Router: anything else is middleware.
    const routerFiles = new Set(
        expressFiles
            .filter(({lines, objects}) =>
                lines.some(
                    (text) =>
                        /\bRouter\s*\(/.test(text) || objects.has(ROUTE_DECLARATION.exec(text)?.[1] ?? '')
                )
            )
            .map(({file}) => file.path)
    );
    /** The router file an argument of `use` stands for: a bound name, or a `require` written in place. */
    const routerOf = (expressFile: ExpressFile, argument: string | undefined): string | null => {
        const inline = INLINE_REQUIRE.exec(argument ?? '')?.[1];
        const target = inline
            ? resolveLocalModule(inventory, expressFile.file.path, inline)
            : expressFile.modules.get(argument ?? '');

        return target && routerFiles.has(target) ? target : null;
    };
    /** The middleware of a `use`, without the routers it mounts. */
    const middlewareOf = (expressFile: ExpressFile, use: {arguments: string[]; names: string[]}): string[] =>
        use.names.filter((_name, index) => !routerOf(expressFile, use.arguments[index]));

    // Middleware applied by `use` up to a line, with the path it is limited to (null: everything after it).
    type Applied = Array<{prefix: string | null; names: string[]}>;
    const appliedUnder = (applied: Applied, localPath: string): string[] =>
        applied
            .filter(({prefix}) => prefix === null || isUnder(localPath, prefix))
            .flatMap(({names}) => names);

    // First pass: where each router file is mounted, and by which file, with which middleware.
    const directMounts = new Map<string, DirectMount[]>();
    for (const expressFile of expressFiles) {
        const applied: Applied = [];
        expressFile.lines.forEach((_text, index) => {
            const use = parseUse(expressFile, index);
            if (!use) {
                return;
            }
            const targetFile = routerOf(expressFile, use.arguments.at(-1));
            if (targetFile) {
                const prefix = use.prefix ?? '/';
                const mount = {
                    parent: expressFile.file.path,
                    prefix,
                    // `app.use("/api", auth)` then `app.use("/api/users", users)`: auth runs in front of users.
                    middleware: [...appliedUnder(applied, prefix), ...middlewareOf(expressFile, use)],
                    routerName: expressFile.exportedNames.get(use.arguments.at(-1) ?? '') ?? null
                };
                directMounts.set(targetFile, [...(directMounts.get(targetFile) ?? []), mount]);
            }
            applied.push({prefix: use.prefix, names: middlewareOf(expressFile, use)});
        });
    }
    // A router mounted by another router (app → api → users) gets the prefixes and middleware of every level.
    const appFiles = new Set(
        expressFiles
            .filter(({lines}) => lines.some((text) => /\bexpress\s*\(\s*\)/.test(text)))
            .map(({file}) => file.path)
    );
    const resolveMounts = (filePath: string, visiting: Set<string>): Mount[] =>
        (directMounts.get(filePath) ?? [])
            .filter(({parent}) => !visiting.has(parent))
            .flatMap((direct) => {
                const parentMounts = resolveMounts(direct.parent, new Set([...visiting, filePath]));
                if (parentMounts.length === 0) {
                    return [
                        {
                            prefix: joinPaths('', direct.prefix),
                            middleware: direct.middleware,
                            isComplete: appFiles.has(direct.parent),
                            routerName: direct.routerName
                        }
                    ];
                }

                return parentMounts.map((parent) => ({
                    prefix: joinPaths(parent.prefix, direct.prefix),
                    middleware: [...parent.middleware, ...direct.middleware],
                    isComplete: parent.isComplete,
                    routerName: direct.routerName
                }));
            });

    // Second pass: the routes of each file, under each of its mounts.
    const routes: Route[] = [];
    for (const expressFile of expressFiles) {
        const {file, lines, objects} = expressFile;
        const fileMounts = resolveMounts(file.path, new Set());
        // The routers this file declares routes on: a mount by name only takes the routes of that router.
        const routers = new Set(
            lines.map((text) => ROUTE_DECLARATION.exec(text)?.[1] ?? '').filter((name) => objects.has(name))
        );
        const applied: Applied = [];
        lines.forEach((text, index) => {
            const use = parseUse(expressFile, index);
            if (use) {
                // A mounted router is not middleware for the routes of this file.
                applied.push({prefix: use.prefix, names: middlewareOf(expressFile, use)});
                return;
            }
            const route = ROUTE_DECLARATION.exec(text);
            if (!route || !objects.has(route[1] ?? '')) {
                return;
            }
            const [, , method = '', , localPath = '', firstLineRest = ''] = route;
            const body = lines.slice(index, index + HANDLER_LINES);
            // `db.get("SELECT …", …)` looks like a route: only a known app or router ends the handler.
            const nextRoute = body.findIndex(
                (line, offset) => offset > 0 && objects.has(ROUTE_DECLARATION.exec(line)?.[1] ?? '')
            );
            const handler = (nextRoute === -1 ? body : body.slice(0, nextRoute)).join('\n');
            const {middleware: own, handlerReference} = middlewareNames(
                readCallArguments(lines, index, firstLineRest),
                true
            );
            const fromUse = appliedUnder(applied, localPath);
            const base = {
                method: method.toUpperCase(),
                file: file.path,
                line: index + 1,
                readsCurrentUser: handlerReference === undefined && currentUser.test(handler),
                ...(handlerReference === undefined && /\breq\.params\b/.test(handler)
                    ? {checksOwnership: checksOwnership(handler, currentUser)}
                    : {}),
                ...(handlerReference === undefined ? {} : {handlerReference})
            };
            // A name this file declares no route on (renamed on export) says nothing: the mount takes every route.
            const routeMounts = fileMounts.filter(
                ({routerName}) => routerName === null || !routers.has(routerName) || routerName === route[1]
            );
            if (routeMounts.length === 0) {
                const isApp = /^\s*app\./.test(text);
                routes.push({
                    ...base,
                    path: isApp ? joinPaths('', localPath) : `${joinPaths('', localPath)} (mount not found)`,
                    middleware: [...fromUse, ...own]
                });
            }
            for (const mount of routeMounts) {
                const fullPath = joinPaths(mount.prefix, localPath);
                routes.push({
                    ...base,
                    path: mount.isComplete ? fullPath : `${fullPath} (mount not found)`,
                    middleware: [...mount.middleware, ...fromUse, ...own]
                });
            }
        });
    }

    return routes;
}

/** Warnings about one route, from its middleware and its handler. */
export function describeRouteRisks(route: Route): string[] {
    const risks: string[] = [];
    const hasAuth = route.middleware.some(isAuthMiddleware);
    const takesId = /:\w+/.test(route.path);
    // Login, registration and forgotten password are public by design; changing a password or an admin reset is not.
    // The last segment names the action: `/compte/connexion` is a login, `/users/password` a password change.
    const action =
        route.path
            .split('/')
            .filter((segment) => segment && !segment.startsWith(':'))
            .at(-1) ?? '';
    const isPublicByDesign = PUBLIC_ROUTE.test(action) && !/admin/i.test(route.path);
    // A public GET (home page, catalogue, health check) is normal: warn on changes and on private-looking paths.
    const mayNeedAuth = !isPublicByDesign && (route.method !== 'GET' || PRIVATE_ROUTE.test(route.path));
    // A handler defined elsewhere was not read: say so instead of claiming what it does.
    const elsewhere =
        route.handlerReference === undefined
            ? null
            : `handler \`${route.handlerReference}\` defined elsewhere`;
    if (!hasAuth && mayNeedAuth) {
        if (elsewhere) {
            risks.push(`no authentication middleware (${elsewhere}: check it refuses anonymous calls)`);
        } else if (route.readsCurrentUser) {
            risks.push(
                'no authentication middleware (the handler reads the user: check it refuses anonymous calls)'
            );
        } else {
            risks.push('no authentication middleware or check');
        }
    }
    // Without authentication, "no authentication" already says it all.
    if (takesId && hasAuth && !route.readsCurrentUser) {
        risks.push(
            elsewhere
                ? `takes an id, ${elsewhere}: not checked whether it reads the logged-in user (possible IDOR)`
                : 'takes an id but never reads the logged-in user: possible IDOR'
        );
    }
    // Behind authentication and reading the user, but nothing restricts the object to its owner.
    if (
        takesId &&
        hasAuth &&
        route.readsCurrentUser &&
        route.checksOwnership === false &&
        (route.method !== 'GET' || PRIVATE_ROUTE.test(route.path))
    ) {
        risks.push(
            'takes an id and reads the logged-in user, but no ownership or role comparison was found: possible IDOR'
        );
    }
    // The callee only, and never plumbing: `bodyParser.json({ limit: "50mb" })` is not a rate limit.
    const hasRateLimit = route.middleware.some(
        (name) =>
            !INFRASTRUCTURE_MIDDLEWARE.test(name) &&
            RATE_LIMIT_MIDDLEWARE.test(/^[\w$.]+/.exec(name)?.[0] ?? '')
    );
    if (SENSITIVE_ROUTE.test(route.path) && !hasRateLimit) {
        risks.push('no rate limit on this route');
    }

    return risks;
}

// ───────────────────────────── Server settings ─────────────────────────────

/** Express-level settings: headers, CORS, sessions, cookies, rate limits, CSRF, static files, body size. */
export function findServerSettings(inventory: Inventory): string[] {
    const files = textFiles(inventory, CODE_FILE).filter((file) =>
        (readLines(inventory, file.path) ?? []).some((text) => EXPRESS_IMPORT.test(text))
    );
    if (files.length === 0) {
        return [];
    }
    const lines = files.flatMap((file) => linesOf(inventory, file)).filter(({text}) => !isComment(text));
    const all = lines.map(({text}) => text).join('\n');
    const at = ({file, line, text}: SourceLine): string => `${file}:${line} — ${shorten(text)}`;
    const notes: string[] = [];
    const block = (source: SourceLine): string => {
        const fileLines = lines.filter(({file}) => file === source.file);
        const start = fileLines.indexOf(source);

        return fileLines
            .slice(start, start + OPTIONS_LINES)
            .map(({text}) => text)
            .join('\n');
    };

    notes.push(
        /helmet\s*\(|Content-Security-Policy|X-Frame-Options|Strict-Transport-Security/i.test(all)
            ? 'Security headers: helmet() or explicit headers found (check which ones).'
            : 'Security headers: no helmet() and no explicit CSP, HSTS or X-Frame-Options header.'
    );
    for (const source of lines.filter(({text}) => /\bcors\s*\(/.test(text) && !/require|import/.test(text))) {
        const options = block(source);
        const isOpen = /cors\s*\(\s*\)/.test(source.text) || /origin\s*:\s*(["']\*["']|true)/.test(options);
        const withCredentials = /credentials\s*:\s*true/.test(options);
        notes.push(
            `CORS at ${at(source)}${isOpen ? ` — open to every origin${withCredentials ? ', with credentials' : ''}` : ''}`
        );
    }
    for (const source of lines.filter(({text}) => /\b(?:session|cookieSession)\s*\(\s*\{/.test(text))) {
        const options = block(source);
        const problems: string[] = [];
        if (/secret\s*:\s*["'`]/.test(options)) {
            problems.push('hardcoded secret');
        } else if (/secret\s*:[^,\n]*\|\|\s*["'`]/.test(options)) {
            problems.push('hardcoded fallback secret');
        }
        if (!/secure\s*:\s*(true|process|[^,\n]*production)/.test(options)) {
            problems.push('cookie without secure: true');
        }
        if (/httpOnly\s*:\s*false/.test(options)) {
            problems.push('httpOnly: false');
        }
        if (!/sameSite\s*:/.test(options)) {
            problems.push('no sameSite');
        }
        notes.push(`Session at ${at(source)}${problems.length > 0 ? ` — ${problems.join(', ')}` : ''}`);
    }
    for (const source of lines.filter(({text}) => /\bres\.cookie\s*\(/.test(text))) {
        const options = block(source).split(/;\s*\n/)[0] ?? '';
        const missing = ['httpOnly', 'secure', 'sameSite'].filter(
            (flag) => !new RegExp(`${flag}\\s*:`).test(options)
        );
        if (missing.length > 0) {
            notes.push(`Cookie set at ${at(source)} — without ${missing.join(', ')}`);
        }
    }
    const rateLimits = lines.filter(({text}) =>
        /rateLimit\s*\(|express-rate-limit|slowDown\s*\(|express-brute/.test(text)
    );
    notes.push(
        rateLimits.length > 0
            ? `Rate limiting: found at ${rateLimits.map(({file, line}) => `${file}:${line}`).join(', ')}.`
            : 'Rate limiting: none found (login and password reset can be brute-forced).'
    );
    const usesCookieAuth = /\b(?:session|cookieSession)\s*\(|\bres\.cookie\s*\(/.test(all);
    if (usesCookieAuth && !/csrf|csurf|lusca|sameSite\s*:\s*["'](strict|lax)/i.test(all)) {
        notes.push('CSRF: cookie-based authentication without a CSRF token or a sameSite strict/lax cookie.');
    }
    for (const source of lines.filter(({text}) => /express\.static\s*\(/.test(text))) {
        const servesRoot =
            /express\.static\s*\(\s*(?:__dirname|["']\.\/?["']|process\.cwd\(\)|path\.(?:join|resolve)\(\s*__dirname\s*\))\s*[,)]/.test(
                source.text
            );
        const dotfiles = /dotfiles\s*:\s*["']allow["']/.test(source.text);
        if (servesRoot || dotfiles) {
            notes.push(
                `Static files at ${at(source)} — ${servesRoot ? 'serves the project root: source code, .env and database files can be downloaded' : 'dotfiles allowed'}`
            );
        }
    }
    for (const source of lines.filter(
        ({text}) => /\bserveIndex\s*\(|serve-index/.test(text) && !/require|import/.test(text)
    )) {
        notes.push(`Directory listing at ${at(source)}`);
    }
    for (const source of lines) {
        const limit = /limit\s*:\s*["'](\d+)\s*mb["']/i.exec(source.text);
        if (limit && Number(limit[1]) >= LARGE_BODY_LIMIT_MB) {
            notes.push(
                `Request body limit of ${limit[1]} MB at ${at(source)} — large bodies make denial of service cheap`
            );
        }
    }

    return notes;
}

// ───────────────────────────── Formatting ─────────────────────────────

function formatFacts(facts: SecurityFact[]): string[] {
    const lines = facts
        .slice(0, MAX_FACTS_PER_KIND)
        .map((fact) => `- ${fact.file}:${fact.line} — ${fact.text}`);
    if (facts.length > MAX_FACTS_PER_KIND) {
        lines.push(`- … and ${facts.length - MAX_FACTS_PER_KIND} more (use search).`);
    }

    return lines;
}

const KIND_TITLES: Record<string, string> = {
    sql: 'SQL built from strings (concatenation or template literal)',
    command: 'System commands',
    eval: 'Code evaluation and deserialization',
    'dom-html': 'HTML written into the page (DOM XSS sinks)',
    'raw-template': 'Unescaped template output',
    'html-response': 'HTML responses built from strings',
    redirect: 'Redirects to a URL built from user input',
    'file-path': 'File paths built from the request',
    'outbound-request': 'Outbound requests to a URL from the request (SSRF)',
    'error-leak': 'Errors sent to the client',
    'weak-crypto': 'Weak hashing or randomness',
    jwt: 'JWT usage',
    'mass-assignment': 'Request body used as a whole',
    'browser-storage': 'Tokens in browser storage',
    tls: 'TLS verification disabled',
    'sensitive-log': 'Sensitive data in logs',
    'hardcoded-secret': 'Credentials written in the files (gitleaks does not see them all)'
};

function formatRoutes(routes: Route[]): string[] {
    if (routes.length === 0) {
        return ['No Express route found.'];
    }
    const lines = routes.slice(0, MAX_ROUTES).map((route) => {
        const shown = route.middleware.filter((name) => !INFRASTRUCTURE_MIDDLEWARE.test(name));
        const middleware = shown.length > 0 ? shown.join(', ') : 'none';
        const risks = describeRouteRisks(route);

        return `- ${route.method} ${route.path} — ${route.file}:${route.line} — middleware: ${middleware}${risks.length > 0 ? ` — ⚠ ${risks.join('; ')}` : ''}`;
    });
    if (routes.length > MAX_ROUTES) {
        lines.push(`- … and ${routes.length - MAX_ROUTES} more routes (use search).`);
    }

    return lines;
}

/** Markdown section appended to the inventory given to the Security agent. */
export function formatSecurityFacts(inventory: Inventory): string[] {
    const lines = [
        '',
        '## Security facts (computed by code and given to the Security agent only: leads to check in the code, not findings)',
        '',
        '### Express routes (full path, middleware in front of the handler, warnings)',
        ...formatRoutes(findRoutes(inventory)),
        '',
        '### Server settings'
    ];
    const settings = findServerSettings(inventory);
    lines.push(
        ...(settings.length === 0 ? ['No Express server detected.'] : settings.map((note) => `- ${note}`))
    );

    const facts = [
        ...findDangerousCalls(inventory),
        ...findRiskyPatterns(inventory),
        ...findSecretLeads(inventory)
    ];
    for (const [kind, title] of Object.entries(KIND_TITLES)) {
        const ofKind = facts.filter((fact) => fact.kind === kind);
        if (ofKind.length > 0) {
            lines.push('', `### ${title}`, ...formatFacts(ofKind));
        }
    }

    return lines;
}
