/**
 * Green IT facts, computed by code before any model call.
 *
 * Small models miss cross-file waste (a dependency imported for a single call,
 * a third-party library loaded by a shared header, a network call inside a
 * loop). These facts are measured here and given to the agent as leads: the
 * agent still reads the code and decides whether each one is a real problem.
 */
import {HEAVY_PACKAGES, describeThirdPartyUrl, formatPageFacts} from './green-pages.ts';
import {formatBytes, readLines} from './inventory.ts';
import type {Inventory, RepoFile} from './types.ts';

/** Above this weight, an image or a media file is listed as heavy. */
const HEAVY_ASSET_BYTES = 100 * 1024;
const MAX_FACTS_PER_KIND = 12;
/** Lines scanned after a loop header to find an expensive call in its body. */
const LOOP_BODY_LINES = 8;

const CODE_FILE = /\.(c|m)?(j|t)sx?$/;
const MARKUP_FILE = /\.(html?|ejs|hbs|handlebars|pug|vue|svelte|njk|twig|php|jsx|tsx)$/;
const STYLE_FILE = /\.(css|scss|sass|less)$/;
const MEDIA_FILE =
    /\.(png|jpe?g|gif|webp|avif|bmp|tiff?|svg|ico|mp4|webm|mov|mp3|wav|ogg|woff2?|ttf|otf|eot)$/i;
/** Templates included by every page: what they load is loaded everywhere. */
const SHARED_TEMPLATE =
    /(partials?|layouts?|includes?|head|header|entete|en-tete|footer|pied|base|_app|_document)/i;

const THIRD_PARTY_URL =
    /(?:src|href)\s*=\s*["']((?:https?:)?\/\/[^"'\s]+)["']|@import\s+(?:url\()?["']?((?:https?:)?\/\/[^"')\s]+)|url\(\s*["']?((?:https?:)?\/\/[^"')\s]+)/gi;
const SET_INTERVAL = /setInterval\s*\(/;
const INTERVAL_DELAY = /,\s*([\d_*\s]+)\s*\)\s*;?\s*$/;
// Array methods count only with a callback, so that `L.map("id")` is not taken for a loop.
const LOOP_HEADER =
    /\bfor\s*\(|\bwhile\s*\(|\.(forEach|map|filter|reduce|some|every)\s*\(\s*(async\s+)?(function\b|\(|\w+\s*=>)/;
const EXPENSIVE_CALL =
    /\bawait\b|\bfetch\s*\(|\baxios\b|\bhttps?\.(get|request)\s*\(|\bdb\.\w+\s*\(|\.query\s*\(|\.prepare\s*\(|\.exec\s*\(|\breadFileSync\s*\(|\bquerySelector(All)?\s*\(|\bgetElementBy\w+\s*\(/;
const SQL_SELECT = /\bSELECT\b[\s\S]*\bFROM\b/i;
const SCROLL_LISTENER = /addEventListener\s*\(\s*["'](scroll|resize|mousemove|touchmove)["']/;
const PAGE_RELOAD = /location\.reload\s*\(/;
const SYNC_IO = /\b(readFileSync|writeFileSync|existsSync|readdirSync|statSync)\s*\(/;

export interface GreenFact {
    kind: string;
    file: string;
    line: number;
    text: string;
}

function textFiles(inventory: Inventory, pattern: RegExp): RepoFile[] {
    return inventory.files.filter((file) => !file.isBinary && !file.isGenerated && pattern.test(file.path));
}

function shorten(line: string): string {
    const trimmed = line.trim();

    return trimmed.length > 140 ? `${trimmed.slice(0, 137)}…` : trimmed;
}

/**
 * A build output that copies a source asset (`dist/img/a.png` next to
 * `public/img/a.png`): listing both would lead to two findings for one image.
 * Generated assets without a source (bundled fonts) are kept.
 */
function isBuildCopy(file: RepoFile, inventory: Inventory): boolean {
    if (!file.isGenerated) {
        return false;
    }
    const name = file.path.split('/').pop();

    return inventory.files.some(
        (other) => !other.isGenerated && other.bytes === file.bytes && other.path.split('/').pop() === name
    );
}

/** Images, media and fonts above the threshold, heaviest first. Build copies of a source asset are left out. */
export function findHeavyAssets(inventory: Inventory): RepoFile[] {
    return inventory.files
        .filter(
            (file) =>
                MEDIA_FILE.test(file.path) && file.bytes >= HEAVY_ASSET_BYTES && !isBuildCopy(file, inventory)
        )
        .sort((a, b) => b.bytes - a.bytes);
}

/**
 * Names bound by a require/import of the package on this line: default,
 * namespace and named imports, and destructured requires. Empty for a
 * side-effect import (`import "x"`) or a direct call (`require("x").config()`).
 */
function boundIdentifiers(line: string, packageName: string): string[] {
    const escaped = packageName.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
    const source = `["']${escaped}(?:/[^"']*)?["']`;
    const named = (list: string) =>
        list
            .split(',')
            .map(
                (part) =>
                    part
                        .trim()
                        .split(/\s+as\s+|\s*:\s*/)
                        .pop()
                        ?.trim() ?? ''
            )
            .filter((name) => /^[\w$]+$/.test(name));
    const importMatch = new RegExp(`import\\s+([^;]*?)\\s+from\\s+${source}`).exec(line);
    if (importMatch?.[1]) {
        const clause = importMatch[1];
        const names = named(/\{([^}]*)\}/.exec(clause)?.[1] ?? '');
        const defaultName = /^\s*(?:\*\s+as\s+)?([\w$]+)/.exec(clause.replace(/\{[^}]*\}/, ''))?.[1];
        return defaultName ? [defaultName, ...names] : names;
    }
    const requireMatch = new RegExp(
        `(?:const|let|var)\\s+(\\{[^}]*\\}|[\\w$]+)\\s*=\\s*require\\(\\s*${source}\\s*\\)\\s*;?\\s*$`
    ).exec(line);
    if (requireMatch?.[1]) {
        return requireMatch[1].startsWith('{') ? named(requireMatch[1].slice(1, -1)) : [requireMatch[1]];
    }

    return [];
}

export interface DependencyUsage {
    name: string;
    manifest: string;
    isDev: boolean;
    /**
     * uses is null when the import binds no name the scan can count: side-effect import (`import "x"`)
     * or direct call (`require("x").config()`). Default, namespace and named imports are counted.
     */
    imports: {file: string; line: number; uses: number | null}[];
}

/**
 * Where each declared dependency is imported, and how many times the imported
 * name is used in that file afterwards. One or two uses of a large library is
 * the "heavy dependency for three functions" pattern.
 */
export function findDependencyUsage(inventory: Inventory): DependencyUsage[] {
    const sources = textFiles(inventory, new RegExp(`${CODE_FILE.source}|${MARKUP_FILE.source}`));
    const usages: DependencyUsage[] = [];
    for (const manifest of inventory.manifests) {
        const declared = [
            ...Object.keys(manifest.dependencies).map((name) => ({name, isDev: false})),
            ...Object.keys(manifest.devDependencies).map((name) => ({name, isDev: true}))
        ];
        for (const {name, isDev} of declared) {
            const usage: DependencyUsage = {name, manifest: manifest.path, isDev, imports: []};
            const escaped = name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
            const importPattern = new RegExp(
                `require\\(\\s*["']${escaped}(/[^"']*)?["']\\s*\\)|from\\s+["']${escaped}(/[^"']*)?["']|import\\s+["']${escaped}(/[^"']*)?["']|import\\(\\s*["']${escaped}(/[^"']*)?["']`
            );
            for (const file of sources) {
                const lines = readLines(inventory, file.path) ?? [];
                lines.forEach((line, index) => {
                    if (!importPattern.test(line)) {
                        return;
                    }
                    const identifiers = boundIdentifiers(line, name);
                    let uses: number | null = null;
                    if (identifiers.length > 0) {
                        // `$` is not a word character: delimit names by what cannot be part of an identifier.
                        const usePattern = new RegExp(
                            `(?<![\\w$.])(${identifiers.map((identifier) => identifier.replace(/\$/g, '\\$')).join('|')})(?![\\w$])`,
                            'g'
                        );
                        uses = lines.reduce(
                            (total, other, otherIndex) =>
                                otherIndex === index ? total : total + (other.match(usePattern)?.length ?? 0),
                            0
                        );
                    }
                    usage.imports.push({file: file.path, line: index + 1, uses});
                });
            }
            usages.push(usage);
        }
    }

    return usages;
}

/** Scripts, style sheets, fonts and frames loaded from another origin. */
export function findThirdPartyResources(inventory: Inventory): GreenFact[] {
    const facts: GreenFact[] = [];
    for (const file of textFiles(inventory, new RegExp(`${MARKUP_FILE.source}|${STYLE_FILE.source}`))) {
        const lines = readLines(inventory, file.path) ?? [];
        lines.forEach((line, index) => {
            for (const match of line.matchAll(THIRD_PARTY_URL)) {
                const url = match[1] ?? match[2] ?? match[3] ?? '';
                // Plain links to other sites load nothing.
                if (/<a\s/i.test(line) && !/<(script|link|iframe|img|source|video|audio)\b/i.test(line)) {
                    continue;
                }
                const shared = SHARED_TEMPLATE.test(file.path)
                    ? ' [shared template: loaded on every page]'
                    : '';
                facts.push({
                    kind: 'third-party',
                    file: file.path,
                    line: index + 1,
                    text: `${url}${describeThirdPartyUrl(url)}${shared}`
                });
            }
        });
    }

    return facts;
}

/** Code patterns that often waste requests, CPU or bandwidth. */
export function findCostlyPatterns(inventory: Inventory): GreenFact[] {
    const facts: GreenFact[] = [];
    for (const file of textFiles(inventory, new RegExp(`${CODE_FILE.source}|${MARKUP_FILE.source}`))) {
        const lines = readLines(inventory, file.path) ?? [];
        lines.forEach((line, index) => {
            const at = {file: file.path, line: index + 1};
            if (SET_INTERVAL.test(line)) {
                // The delay is often on the closing line of the callback.
                const closing = lines
                    .slice(index, index + 15)
                    .find((candidate) => INTERVAL_DELAY.test(candidate));
                const delay = closing ? INTERVAL_DELAY.exec(closing)?.[1]?.trim() : undefined;
                const stopped = lines.some((candidate) => /clearInterval\s*\(/.test(candidate));
                // A timer in server code runs for every instance, whether anybody uses the site or not.
                const isServer =
                    lines.some((candidate) => /require\(|module\.exports|from\s+["']node:/.test(candidate)) &&
                    !lines.some((candidate) => /\b(document|window)\./.test(candidate));
                facts.push({
                    kind: 'polling',
                    ...at,
                    text: `${isServer ? '[server-side job] ' : ''}setInterval${delay ? ` every ${delay} ms` : ''}${stopped ? '' : ', no clearInterval in the file'}: ${shorten(line)}`
                });
            }
            if (LOOP_HEADER.test(line) && !/^\s*(\/\/|\*)/.test(line)) {
                for (let offset = 0; offset <= LOOP_BODY_LINES && index + offset < lines.length; offset++) {
                    const body = lines[index + offset] ?? '';
                    // Stop at the end of a one-line loop or of the block.
                    if (offset > 0 && /^\s*\}\s*\)?\s*;?\s*$/.test(body)) {
                        break;
                    }
                    const callText = offset === 0 ? line.replace(LOOP_HEADER, '') : body;
                    if (EXPENSIVE_CALL.test(callText)) {
                        facts.push({
                            kind: 'call-in-loop',
                            ...at,
                            text: `loop at line ${index + 1}, call at line ${index + offset + 1}: ${shorten(body)}`
                        });
                        break;
                    }
                }
            }
            if (
                SQL_SELECT.test(line) ||
                (/\bSELECT\b/i.test(line) && /\bFROM\b/i.test(lines[index + 1] ?? ''))
            ) {
                // Follow the statement only while it goes on: concatenation or an open template literal.
                let statement = line;
                for (let next = index + 1; next < index + 4 && next < lines.length; next++) {
                    const isOpenTemplate = (statement.match(/`/g)?.length ?? 0) % 2 === 1;
                    if (!isOpenTemplate && !/\+\s*$/.test(statement)) {
                        break;
                    }
                    statement += ` ${lines[next]}`;
                }
                if (
                    !/\bLIMIT\b/i.test(statement) &&
                    !/\bWHERE\b[^"'`]*\b(id|email)\s*=\s*(\?|\d+|\$\d+|:\w+)/i.test(statement)
                ) {
                    facts.push({kind: 'sql-no-limit', ...at, text: shorten(line)});
                }
            }
            if (SCROLL_LISTENER.test(line)) {
                facts.push({kind: 'scroll-listener', ...at, text: shorten(line)});
            }
            if (PAGE_RELOAD.test(line)) {
                facts.push({kind: 'page-reload', ...at, text: shorten(line)});
            }
            if (SYNC_IO.test(line) && !/^\s*(\/\/|\*)/.test(line)) {
                facts.push({kind: 'sync-io', ...at, text: shorten(line)});
            }
            if (/<video\b[^>]*\bautoplay/i.test(line)) {
                facts.push({kind: 'video-autoplay', ...at, text: shorten(line)});
            }
            if (/<iframe\b/i.test(line) && !/loading\s*=\s*["']lazy/i.test(line)) {
                facts.push({kind: 'iframe-eager', ...at, text: shorten(line)});
            }
            if (/<img\b/i.test(line)) {
                const noSize = !/\bwidth\s*=/.test(line) || !/\bheight\s*=/.test(line);
                // A templated src is usually an image repeated in a list: lazy loading matters there.
                const isListImage =
                    /src\s*=\s*(["'][^"']*(<%|\{\{|\$\{)|\{)/.test(line) && !/loading\s*=/i.test(line);
                if (noSize || isListImage) {
                    const notes = [
                        noSize ? 'no width/height' : '',
                        isListImage ? 'templated src without loading="lazy"' : ''
                    ];
                    facts.push({
                        kind: 'img-eager',
                        ...at,
                        text: `${notes.filter(Boolean).join(', ')}: ${shorten(line)}`
                    });
                }
            }
        });
    }

    return facts;
}

/** Delivery settings of an Express server: compression and HTTP cache of static files. */
export function findExpressDelivery(inventory: Inventory): string[] {
    const notes: string[] = [];
    const servers = textFiles(inventory, CODE_FILE).filter((file) =>
        (readLines(inventory, file.path) ?? []).some((line) =>
            /require\(\s*["']express["']\s*\)|from\s+["']express["']/.test(line)
        )
    );
    if (servers.length === 0) {
        return notes;
    }
    const allLines = servers.flatMap((file) =>
        (readLines(inventory, file.path) ?? []).map((line, index) => ({
            file: file.path,
            line: index + 1,
            text: line
        }))
    );
    const usesCompression = allLines.some(({text}) => /compression\s*\(|shrink-ray|brotli/i.test(text));
    notes.push(
        usesCompression
            ? 'Express: a compression middleware is used (good practice already present).'
            : 'Express: no compression middleware found (compression(), or compression done by a reverse proxy?).'
    );
    for (const {file, line, text} of allLines.filter(({text}) => /express\.static\s*\(/.test(text))) {
        const cached = /maxAge|immutable|setHeaders|Cache-Control/i.test(text);
        notes.push(
            `Express static files at ${file}:${line}: ${cached ? 'HTTP cache configured (good practice already present)' : 'no maxAge/Cache-Control option'} — ${shorten(text)}`
        );
    }

    return notes;
}

function formatFacts(facts: GreenFact[]): string[] {
    const lines = facts
        .slice(0, MAX_FACTS_PER_KIND)
        .map((fact) => `- ${fact.file}:${fact.line} — ${fact.text}`);
    if (facts.length > MAX_FACTS_PER_KIND) {
        lines.push(`- … and ${facts.length - MAX_FACTS_PER_KIND} more (use search).`);
    }

    return lines;
}

const PATTERN_TITLES: Record<string, string> = {
    polling: 'Periodic timers (setInterval)',
    'call-in-loop': 'Await, network, database or DOM calls inside a loop',
    'sql-no-limit': 'SQL SELECT without LIMIT (and not a lookup by id/email)',
    'scroll-listener': 'Scroll/resize/move listeners',
    'page-reload': 'Full page reloads',
    'sync-io': 'Synchronous file system calls',
    'video-autoplay': 'Videos that start on their own',
    'iframe-eager': 'Iframes without loading="lazy"',
    'img-eager': 'Images without dimensions, or list images without lazy loading'
};

/** Markdown section appended to the inventory. */
export function formatGreenFacts(inventory: Inventory): string[] {
    const lines = [
        '',
        '## Green IT facts (computed by code and given to the Green IT agent only: leads to check in the code, not findings)',
        '',
        `### Heavy assets (≥ ${formatBytes(HEAVY_ASSET_BYTES)})`
    ];
    const heavy = findHeavyAssets(inventory);
    lines.push(
        ...(heavy.length === 0
            ? ['None.']
            : heavy.map(
                  (file) =>
                      `- ${file.path} — ${formatBytes(file.bytes)}${file.image ? `, ${file.image.width}×${file.image.height} px` : ''}`
              ))
    );

    lines.push(
        '',
        '### Dependency usage (import sites, and uses of the imported name in that file; "uses not counted": named or side-effect import, count them in the file)'
    );
    const usages = findDependencyUsage(inventory);
    if (usages.length === 0) {
        lines.push('No declared dependency.');
    }
    for (const usage of usages) {
        const scope = usage.isDev ? ' (dev)' : '';
        if (usage.imports.length === 0) {
            const note = HEAVY_PACKAGES[usage.name] ? ` [${HEAVY_PACKAGES[usage.name]}]` : '';
            lines.push(
                `- ${usage.name}${scope}: never imported in the code (may still be used indirectly: view engine, CLI, config, plugin, script tag — check before reporting)${note}`
            );
            continue;
        }
        const sites = usage.imports.map(
            (site) =>
                `${site.file}:${site.line} (${site.uses === null ? 'uses not counted' : `${site.uses} use${site.uses === 1 ? '' : 's'}`})`
        );
        const note = HEAVY_PACKAGES[usage.name] ? ` [${HEAVY_PACKAGES[usage.name]}]` : '';
        lines.push(`- ${usage.name}${scope}: imported at ${sites.join(', ')}${note}`);
    }

    lines.push('', '### Third-party resources loaded by pages and style sheets');
    const thirdParty = findThirdPartyResources(inventory);
    lines.push(...(thirdParty.length === 0 ? ['None.'] : formatFacts(thirdParty)));

    lines.push('', '### Server delivery');
    const delivery = findExpressDelivery(inventory);
    lines.push(
        ...(delivery.length === 0 ? ['No Express server detected.'] : delivery.map((note) => `- ${note}`))
    );

    const patterns = findCostlyPatterns(inventory);
    for (const [kind, title] of Object.entries(PATTERN_TITLES)) {
        const ofKind = patterns.filter((fact) => fact.kind === kind);
        if (ofKind.length > 0) {
            lines.push('', `### ${title}`, ...formatFacts(ofKind));
        }
    }

    lines.push(...formatPageFacts(inventory));

    return lines;
}
