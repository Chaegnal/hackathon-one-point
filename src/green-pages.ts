/**
 * Green IT facts that need to cross files: what each page really loads, the
 * size at which an image is displayed compared with its real size, elements
 * hidden in CSS but still initialised by scripts, scripts that nothing uses,
 * and the delivery chain (Docker, web server, CI, build output).
 *
 * Like the facts of green.ts, these are leads for the agent, not findings.
 */
import fs from 'node:fs';
import path from 'node:path';
import {formatBytes, readLines} from './inventory.ts';
import type {Inventory, RepoFile} from './types.ts';

const MARKUP_PAGE = /\.(html?|ejs|hbs|handlebars|njk|twig|php|pug)$/;
/** Templates included by every page (a folder or a file name): what they load is loaded everywhere. */
export const SHARED_TEMPLATE =
    /(^|\/)(partials?|layouts?|includes?|_?head|_?header|entete|en-tete|_?footer|pied|_?base|_app|_document)(\/|\.[\w.]+$)/i;
export const CODE_FILE = /\.(c|m)?(j|t)sx?$/;
export const STYLE_FILE = /\.(css|scss|sass|less)$/;
const IMAGE_FILE = /\.(png|jpe?g|gif|webp|avif|svg)$/i;
const MEDIA_REFERENCE =
    /["'`(]((?:\.{0,2}\/)?[\w@./-]*\.(?:png|jpe?g|gif|webp|avif|svg|mp4|webm|woff2?|ttf))["'`)]/gi;
/** An image is reported when it is at least this many times larger than its display size. */
const OVERSIZE_RATIO = 2;

/** Packages that are heavy for what they are usually used for, or deprecated, with the native alternative. */
export const HEAVY_PACKAGES: Record<string, string> = {
    moment: 'heavy (about 70 kB min+gz with locales), in maintenance mode: Intl.DateTimeFormat or a light library',
    lodash: 'full library (about 70 kB min) usually used for a few functions: native Array/Object methods',
    underscore: 'utility library usually replaceable by native Array/Object methods',
    jquery: 'about 87 kB min for DOM helpers: querySelector, classList, fetch',
    axios: 'HTTP client: fetch is native in browsers and in Node.js 18+',
    request: 'deprecated since 2020: fetch',
    'node-fetch': 'fetch is native in Node.js 18+',
    'body-parser': 'built into Express 4.16+ (express.json(), express.urlencoded())',
    bootstrap: 'full CSS and JS framework: import only the components used',
    'chart.js': 'large charting library: register only the components used',
    '@fortawesome/fontawesome-free': 'every icon font and style sheet: inline SVG for the few icons used',
    'node-sass': 'deprecated: sass',
    'core-js': 'polyfills: target modern browsers'
};
const DEV_TOOLS = new Set([
    'nodemon',
    'eslint',
    'prettier',
    'jest',
    'mocha',
    'vitest',
    'webpack',
    'vite',
    'typescript',
    'ts-node',
    'babel-cli',
    '@babel/core',
    'parcel',
    'rollup'
]);
const TRACKER_HOST =
    /googletagmanager|google-analytics|hotjar|facebook\.net|connect\.facebook|doubleclick|segment\.(io|com)|mixpanel|matomo|clarity\.ms|tiktok/i;
const CDN_HOST = /cdnjs|unpkg|jsdelivr|cdn\./i;

function textFiles(inventory: Inventory, pattern: RegExp, includeGenerated = false): RepoFile[] {
    return inventory.files.filter(
        (file) => !file.isBinary && (includeGenerated || !file.isGenerated) && pattern.test(file.path)
    );
}

function shorten(line: string): string {
    const trimmed = line.trim();

    return trimmed.length > 140 ? `${trimmed.slice(0, 137)}…` : trimmed;
}

// ---------------------------------------------------------------------------
// Image dimensions (the inventory reads only PNG headers)

function readHeader(absolutePath: string, length: number): Buffer {
    const descriptor = fs.openSync(absolutePath, 'r');
    try {
        const buffer = Buffer.alloc(length);
        const read = fs.readSync(descriptor, buffer, 0, length, 0);

        return buffer.subarray(0, read);
    } finally {
        fs.closeSync(descriptor);
    }
}

function jpegSize(buffer: Buffer): {width: number; height: number} | undefined {
    let offset = 2;
    while (offset + 9 < buffer.length) {
        if (buffer[offset] !== 0xff) {
            return undefined;
        }
        const marker = buffer[offset + 1] ?? 0;
        const length = buffer.readUInt16BE(offset + 2);
        // SOF0..SOF15 except DHT (C4), JPG (C8) and DAC (CC) carry the dimensions.
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
            return {height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7)};
        }
        offset += 2 + length;
    }

    return undefined;
}

/** Pixel dimensions of a PNG, JPEG, GIF or WebP file, from its header. */
export function imageSize(inventory: Inventory, file: RepoFile): {width: number; height: number} | undefined {
    if (file.image) {
        return file.image;
    }
    if (!/\.(jpe?g|gif|webp)$/i.test(file.path)) {
        return undefined;
    }
    try {
        const buffer = readHeader(path.join(inventory.root, file.path), 64 * 1024);
        if (buffer.toString('ascii', 0, 3) === 'GIF') {
            return {width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8)};
        }
        if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
            const chunk = buffer.toString('ascii', 12, 16);
            if (chunk === 'VP8X') {
                return {width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3)};
            }
            if (chunk === 'VP8L') {
                const bits = buffer.readUInt32LE(21);
                return {width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1};
            }
            if (chunk === 'VP8 ') {
                return {width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff};
            }
        }
        if (buffer[0] === 0xff && buffer[1] === 0xd8) {
            return jpegSize(buffer);
        }
    } catch {
        // Unreadable header: no dimensions.
    }

    return undefined;
}

// ---------------------------------------------------------------------------
// Resolution of the local files referenced by a page

const TEMPLATE_MARK = /<%|\{\{|\$\{|\{[\w.]+\}?$/;

/**
 * Files of the repository that a URL written in a page can designate. A
 * templated URL (`/img/avatars/<%= x %>`) designates every file of its folder.
 */
export function resolveLocalFiles(inventory: Inventory, url: string, fromFile: string): RepoFile[] {
    if (/^(https?:)?\/\/|^data:|^mailto:|^tel:|^#/i.test(url)) {
        return [];
    }
    const templateAt = url.search(TEMPLATE_MARK);
    const clean = (templateAt >= 0 ? url.slice(0, templateAt) : url).split(/[?#]/)[0] ?? '';
    const relative = clean.replace(/^\.?\//, '');
    if (templateAt >= 0) {
        const folder = relative.slice(0, relative.lastIndexOf('/') + 1);
        if (!folder) {
            return [];
        }
        return inventory.files.filter(
            (file) => (file.path.startsWith(folder) || file.path.includes(`/${folder}`)) && !file.isGenerated
        );
    }
    if (!relative) {
        return [];
    }
    const fromFolder = path.posix.dirname(fromFile);
    const fromPage = path.posix.normalize(path.posix.join(fromFolder, clean));
    const exact = inventory.files.find((file) => file.path === relative || file.path === fromPage);
    if (exact) {
        return [exact];
    }
    // Served from a static folder (public/, static/, assets/…): the URL is a suffix of the path.
    const suffix = inventory.files.filter((file) => file.path.endsWith(`/${relative}`) && !file.isGenerated);

    return suffix.slice(0, 1);
}

interface PageReference {
    url: string;
    line: number;
    tag: string;
}

/** Line number (from 1) of each offset of a text, counted once. */
function lineCounter(text: string): (offset: number) => number {
    const starts = [0];
    for (let index = text.indexOf('\n'); index >= 0; index = text.indexOf('\n', index + 1)) {
        starts.push(index + 1);
    }

    return (offset) => {
        let low = 0;
        let high = starts.length - 1;
        while (low < high) {
            const middle = (low + high + 1) >> 1;
            if ((starts[middle] ?? 0) <= offset) {
                low = middle;
            } else {
                high = middle - 1;
            }
        }
        return low + 1;
    };
}

const CSS_URL = /url\(\s*["']?([^"')\s]+)["']?\s*\)/gi;

/**
 * URLs loaded by a page: src/href/poster of loading tags (also when a tag spans several lines), and url() in
 * style attributes and <style> blocks. Background images of the style sheets it loads are added by measurePages.
 */
function pageReferences(lines: string[]): PageReference[] {
    const references: PageReference[] = [];
    const text = lines.join('\n');
    const lineAt = lineCounter(text);
    for (const match of text.matchAll(
        /<(img|script|link|source|video|audio|iframe|input)\b(?:<%[\s\S]*?%>|[^>])*>/gi
    )) {
        const tag = match[0];
        const name = (match[1] ?? '').toLowerCase();
        if (name === 'link' && !/rel\s*=\s*["'](stylesheet|preload|icon|modulepreload)/i.test(tag)) {
            continue;
        }
        for (const attribute of tag.matchAll(/\b(src|href|poster)\s*=\s*["']([^"']+)["']/gi)) {
            references.push({url: attribute[2] ?? '', line: lineAt(match.index ?? 0), tag: name});
        }
    }
    for (const match of text.matchAll(
        /style\s*=\s*"[^"]*"|style\s*=\s*'[^']*'|<style\b[\s\S]*?<\/style>/gi
    )) {
        for (const url of match[0].matchAll(CSS_URL)) {
            references.push({url: url[1] ?? '', line: lineAt(match.index ?? 0), tag: 'style'});
        }
    }

    return references;
}

/**
 * Files referenced by url() in a style sheet (background images, fonts). Of the formats listed by one
 * @font-face `src:` (woff2, woff, ttf), the browser downloads one: only the first is counted.
 */
function styleSheetFiles(inventory: Inventory, sheet: RepoFile): RepoFile[] {
    const urls: string[] = [];
    const text = (readLines(inventory, sheet.path) ?? [])
        .join('\n')
        .replace(/\bsrc\s*:([^;}]*)/g, (_declaration, value: string) => {
            const first = [...value.matchAll(CSS_URL)][0]?.[1];
            if (first) {
                urls.push(first);
            }
            return '';
        });
    urls.push(...[...text.matchAll(CSS_URL)].map((match) => match[1] ?? ''));

    return urls.flatMap((url) => resolveLocalFiles(inventory, url, sheet.path));
}

/** Templates included by a page (EJS, Handlebars, Nunjucks/Twig, PHP). */
function includedTemplates(inventory: Inventory, page: RepoFile, lines: string[]): RepoFile[] {
    const included: RepoFile[] = [];
    const folder = path.posix.dirname(page.path);
    for (const line of lines) {
        for (const match of line.matchAll(
            /include\s*\(?\s*["']([^"']+)["']|\{\{>\s*([\w/.-]+)|\{%\s*(?:include|extends)\s+["']([^"']+)["']/g
        )) {
            const name = match[1] ?? match[2] ?? match[3] ?? '';
            const candidates = [
                name,
                `${name}.ejs`,
                `${name}.hbs`,
                `${name}.html`,
                `${name}.njk`,
                `${name}.php`
            ];
            const file = inventory.files.find((candidate) =>
                candidates.some(
                    (option) =>
                        candidate.path === path.posix.normalize(path.posix.join(folder, option)) ||
                        candidate.path.endsWith(`/${option}`)
                )
            );
            if (file && !included.includes(file)) {
                included.push(file);
            }
        }
    }

    return included;
}

export interface PageWeight {
    page: string;
    localBytes: number;
    heaviest: {path: string; bytes: number; isTemplated: boolean}[];
    thirdParty: string[];
    includes: string[];
}

/**
 * What one visit of each page downloads from the repository (images, scripts,
 * style sheets, including those of the templates it includes), and the
 * third-party resources it loads. A templated image counts its heaviest file.
 */
export function measurePages(inventory: Inventory): PageWeight[] {
    const pages = textFiles(inventory, MARKUP_PAGE).filter(
        (file) => !SHARED_TEMPLATE.test(file.path) || /(^|\/)index\.html?$/.test(file.path)
    );
    const weights: PageWeight[] = [];
    for (const page of pages) {
        const pageLines = readLines(inventory, page.path) ?? [];
        const includes = includedTemplates(inventory, page, pageLines);
        const counted = new Map<string, {path: string; bytes: number; isTemplated: boolean}>();
        const thirdParty: string[] = [];
        for (const source of [page, ...includes]) {
            const lines = readLines(inventory, source.path) ?? [];
            for (const reference of pageReferences(lines)) {
                if (/^(https?:)?\/\//i.test(reference.url)) {
                    thirdParty.push(reference.url);
                    continue;
                }
                const files = resolveLocalFiles(inventory, reference.url, source.path);
                const heaviest = [...files].sort((a, b) => b.bytes - a.bytes)[0];
                if (heaviest) {
                    counted.set(heaviest.path, {
                        path: heaviest.path,
                        bytes: heaviest.bytes,
                        isTemplated: files.length > 1
                    });
                    if (files.length === 1 && STYLE_FILE.test(heaviest.path)) {
                        for (const asset of styleSheetFiles(inventory, heaviest)) {
                            counted.set(asset.path, {
                                path: asset.path,
                                bytes: asset.bytes,
                                isTemplated: false
                            });
                        }
                    }
                }
            }
        }
        const assets = [...counted.values()];
        weights.push({
            page: page.path,
            localBytes: assets.reduce((sum, asset) => sum + asset.bytes, 0),
            heaviest: assets.sort((a, b) => b.bytes - a.bytes).slice(0, 4),
            thirdParty: [...new Set(thirdParty)],
            includes: includes.map((file) => file.path)
        });
    }

    return weights.sort((a, b) => b.localBytes - a.localBytes);
}

// ---------------------------------------------------------------------------
// CSS: rules, display sizes, hidden elements, infinite animations

export interface CssRule {
    file: string;
    line: number;
    selector: string;
    body: string;
    isInMedia: boolean;
}

const parsedCss = new WeakMap<Inventory, CssRule[]>();

/** Rules of every style sheet, with whether they sit inside an @media/@supports block (parsed once per inventory). */
export function parseCss(inventory: Inventory): CssRule[] {
    const cached = parsedCss.get(inventory);
    if (cached) {
        return cached;
    }
    const rules: CssRule[] = [];
    for (const file of textFiles(inventory, STYLE_FILE)) {
        const text = (readLines(inventory, file.path) ?? [])
            .join('\n')
            .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
        const stack: boolean[] = [];
        let start = 0;
        let line = 1;
        let counted = 0;
        for (let index = 0; index < text.length; index++) {
            const character = text[index];
            if (character === '{') {
                for (; counted < index; counted++) {
                    if (text[counted] === '\n') {
                        line++;
                    }
                }
                const prelude = text.slice(start, index).trim();
                const isAtRule = prelude.startsWith('@');
                if (isAtRule) {
                    stack.push(true);
                    start = index + 1;
                    continue;
                }
                const end = text.indexOf('}', index);
                if (end < 0) {
                    break;
                }
                rules.push({
                    file: file.path,
                    line,
                    selector: prelude,
                    body: text.slice(index + 1, end),
                    isInMedia: stack.length > 0
                });
                index = end;
                start = end + 1;
            } else if (character === '}') {
                stack.pop();
                start = index + 1;
            }
        }
    }
    parsedCss.set(inventory, rules);

    return rules;
}

/** Classes a selector applies to: those of its last compound (`.card h2` styles the h2, not .card). */
function targetClasses(selector: string): Set<string> {
    const classes = new Set<string>();
    for (const part of selector.split(',')) {
        const last =
            part
                .trim()
                .split(/\s*[\s>+~]\s*/)
                .pop() ?? '';
        for (const match of last.matchAll(/\.([\w-]+)/g)) {
            classes.add(match[1] ?? '');
        }
    }

    return classes;
}

function pixels(body: string, property: 'width' | 'height'): number | undefined {
    const match = new RegExp(`(?:^|;|\\s)(?:max-)?${property}\\s*:\\s*([\\d.]+)(px|rem|em)\\b`).exec(body);
    if (!match) {
        return undefined;
    }
    const value = Number(match[1]);

    return match[2] === 'px' ? value : value * 16;
}

export interface OversizedImage {
    file: string;
    line: number;
    image: string;
    bytes: number;
    intrinsic: {width: number; height: number};
    displayed: string;
    ratio: number;
    rule: string;
    key: string;
    /** Other places that display the same image the same way. */
    otherPages: number;
}

/**
 * Images whose real size is much larger than the size given to them by the
 * CSS (a 700 px avatar displayed at 48 px), or by their width/height attributes.
 */
export function findOversizedImages(inventory: Inventory): OversizedImage[] {
    const rules = parseCss(inventory).filter((rule) => !rule.isInMedia);
    const results: OversizedImage[] = [];
    const sources = textFiles(inventory, new RegExp(`${MARKUP_PAGE.source}|\\.(jsx|tsx|vue|svelte)$`));
    for (const source of sources) {
        const lines = readLines(inventory, source.path) ?? [];
        // The whole text, so that an <img> written on several lines is checked too.
        const text = lines.join('\n');
        const lineAt = lineCounter(text);
        for (const match of text.matchAll(/<img\b(?:<%[\s\S]*?%>|[^>])*>/gi)) {
            const tag = match[0];
            const url = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
            if (!url) {
                continue;
            }
            const files = resolveLocalFiles(inventory, url, source.path).filter(
                (file) => IMAGE_FILE.test(file.path) && !/\.svg$/i.test(file.path)
            );
            const measured = files
                .map((file) => ({file, size: imageSize(inventory, file)}))
                .filter((entry) => entry.size)
                .sort((a, b) => b.file.bytes - a.file.bytes)[0];
            if (!measured?.size) {
                continue;
            }
            // Templated class names (`{{#if a}}active{{/if}}`) are not class names: keep plain ones only.
            const classes = (/\bclass(?:Name)?\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1] ?? '')
                .split(/\s+/)
                .filter((name) => /^[\w-]+$/.test(name));
            // A percentage or a templated value is not a pixel size.
            const attribute = (name: string) =>
                Number(
                    new RegExp(`\\b${name}\\s*=\\s*(["']?)(\\d+)(?:px)?\\1(?=[\\s/>])`, 'i').exec(tag)?.[2]
                ) || undefined;
            let width = attribute('width');
            let height = attribute('height');
            let ruleText = width || height ? 'width/height attributes' : '';
            for (const rule of rules) {
                const targets = targetClasses(rule.selector);
                if (!classes.some((name) => targets.has(name))) {
                    continue;
                }
                const ruleWidth = pixels(rule.body, 'width');
                const ruleHeight = pixels(rule.body, 'height');
                if (ruleWidth || ruleHeight) {
                    width = ruleWidth ?? width;
                    height = ruleHeight ?? height;
                    ruleText = `${rule.selector} in ${rule.file}:${rule.line}`;
                }
            }
            const ratio = Math.max(
                width ? measured.size.width / width : 0,
                height ? measured.size.height / height : 0
            );
            // One entry per image: the same logo in every page is one problem.
            const key = measured.file.path;
            const previous = results.find((result) => result.key === key);
            if (ratio >= OVERSIZE_RATIO && previous) {
                previous.otherPages++;
            } else if (ratio >= OVERSIZE_RATIO) {
                results.push({
                    file: source.path,
                    line: lineAt(match.index ?? 0),
                    image:
                        files.length > 1
                            ? `${measured.file.path} (and ${files.length - 1} other files of its folder)`
                            : measured.file.path,
                    bytes: measured.file.bytes,
                    intrinsic: measured.size,
                    displayed: [width ? `${width}px wide` : '', height ? `${height}px high` : '']
                        .filter(Boolean)
                        .join(', '),
                    ratio: Math.round(ratio * 10) / 10,
                    rule: ruleText,
                    key,
                    otherPages: 0
                });
            }
        }
    }

    return results.sort((a, b) => b.bytes - a.bytes);
}

export interface HiddenElement {
    name: string;
    rule: string;
    usages: string[];
}

/**
 * Elements hidden by a top-level CSS rule (display: none) that a script still
 * looks up or initialises: what is built inside them is downloaded for nothing,
 * unless a script shows them later.
 */
export function findHiddenButInitialised(inventory: Inventory): HiddenElement[] {
    const hidden = parseCss(inventory).filter(
        (rule) =>
            !rule.isInMedia &&
            /^[#.][\w-]+$/.test(rule.selector) &&
            /(^|;|\s)display\s*:\s*none/.test(rule.body)
    );
    const scripts = textFiles(inventory, CODE_FILE);
    const results: HiddenElement[] = [];
    for (const rule of hidden) {
        const name = rule.selector.slice(1);
        const literal = new RegExp(`["'\`][#.]?${name.replace(/-/g, '\\-')}["'\`]`);
        const toggle = /classList|style\.display|\.show\(|\.toggle\(|hidden\s*=/;
        const usages: string[] = [];
        let isToggled = false;
        for (const script of scripts) {
            const lines = readLines(inventory, script.path) ?? [];
            // Variables that hold the element: `const modal = document.getElementById("modal")`.
            const holders = new Set<string>();
            lines.forEach((line, index) => {
                if (literal.test(line)) {
                    usages.push(`${script.path}:${index + 1} ${shorten(line)}`);
                    const holder = /(?:const|let|var)\s+(\w+)\s*=|(\w+)\s*=(?!=)/.exec(line);
                    if (holder) {
                        holders.add(holder[1] ?? holder[2] ?? '');
                    }
                    if (toggle.test(line)) {
                        isToggled = true;
                    }
                }
            });
            if (
                holders.size > 0 &&
                lines.some((line) =>
                    [...holders].some((holder) => holder && line.includes(`${holder}.`) && toggle.test(line))
                )
            ) {
                isToggled = true;
            }
        }
        if (usages.length > 0 && !isToggled) {
            results.push({
                name: rule.selector,
                rule: `${rule.file}:${rule.line}`,
                usages: usages.slice(0, 3)
            });
        }
    }

    return results;
}

export function findInfiniteAnimations(inventory: Inventory): CssRule[] {
    return parseCss(inventory).filter((rule) =>
        /animation[^;]*\binfinite\b|animation-iteration-count\s*:\s*infinite/.test(rule.body)
    );
}

// ---------------------------------------------------------------------------
// Scripts loaded by a page that nothing uses

/**
 * Local scripts loaded by a page whose top-level names are used nowhere else
 * and which run nothing at load time: probably dead code that is still
 * downloaded on every visit.
 */
export function findUnusedScripts(
    inventory: Inventory
): {script: string; loadedBy: string[]; names: string[]}[] {
    const pages = textFiles(inventory, MARKUP_PAGE);
    const loaders = new Map<string, string[]>();
    for (const page of pages) {
        const lines = readLines(inventory, page.path) ?? [];
        for (const reference of pageReferences(lines)) {
            if (reference.tag !== 'script') {
                continue;
            }
            for (const file of resolveLocalFiles(inventory, reference.url, page.path)) {
                loaders.set(file.path, [...(loaders.get(file.path) ?? []), `${page.path}:${reference.line}`]);
            }
        }
    }
    const everything = textFiles(inventory, new RegExp(`${CODE_FILE.source}|${MARKUP_PAGE.source}`));
    const results: {script: string; loadedBy: string[]; names: string[]}[] = [];
    for (const [script, loadedBy] of loaders) {
        const lines = readLines(inventory, script) ?? [];
        const names: string[] = [];
        let runsCode = false;
        for (const line of lines) {
            if (!line || /^\s/.test(line) || /^(\/\/|\/\*|\*|[})\]]|["']use strict)/.test(line)) {
                continue;
            }
            const declaration = /^(?:var|let|const|function|class|async function)\s+(\w+)/.exec(line);
            if (declaration?.[1]) {
                names.push(declaration[1]);
            } else {
                runsCode = true;
            }
        }
        if (runsCode || names.length === 0) {
            continue;
        }
        const isUsed = names.some((name) =>
            everything.some(
                (file) =>
                    file.path !== script &&
                    (readLines(inventory, file.path) ?? []).some((line) =>
                        new RegExp(`\\b${name}\\b`).test(line)
                    )
            )
        );
        if (!isUsed) {
            results.push({script, loadedBy, names});
        }
    }

    return results;
}

// ---------------------------------------------------------------------------
// React effects without a dependency array

/** useEffect calls without a dependency array that fetch data: they run again after every render. */
export function findEffectsWithoutDependencies(
    inventory: Inventory
): {file: string; line: number; text: string}[] {
    const results: {file: string; line: number; text: string}[] = [];
    for (const file of textFiles(inventory, /\.(jsx|tsx|js|ts)$/)) {
        const lines = readLines(inventory, file.path) ?? [];
        lines.forEach((line, index) => {
            if (!/\buseEffect\s*\(/.test(line)) {
                return;
            }
            const indent = /^\s*/.exec(line)?.[0].length ?? 0;
            for (let next = index + 1; next < Math.min(lines.length, index + 40); next++) {
                const candidate = lines[next] ?? '';
                const candidateIndent = /^\s*/.exec(candidate)?.[0].length ?? 0;
                if (candidateIndent === indent && /^\s*\}/.test(candidate)) {
                    const body = lines.slice(index, next + 1).join('\n');
                    if (
                        !/\}\s*,\s*\[/.test(candidate) &&
                        /fetch\(|axios|api\.|\.get\(|set[A-Z]\w*\(/.test(body)
                    ) {
                        results.push({file: file.path, line: index + 1, text: shorten(line)});
                    }
                    break;
                }
            }
        });
    }

    return results;
}

// ---------------------------------------------------------------------------
// Delivery chain: Docker, web server, CI, build output, fonts, dependencies

export function findDeliveryFacts(inventory: Inventory): string[] {
    const notes: string[] = [];
    const tracked = (file: RepoFile) => file.isGitTracked !== false;

    for (const file of inventory.files.filter((candidate) => /(^|\/)Dockerfile[^/]*$/.test(candidate.path))) {
        const lines = readLines(inventory, file.path) ?? [];
        const froms = lines
            .map((line, index) => ({line, index}))
            .filter(({line}) => /^\s*FROM\s/i.test(line));
        const stages = new Set<string>();
        for (const {line, index} of froms) {
            const words = line
                .trim()
                .split(/\s+/)
                .slice(1)
                .filter((word) => !word.startsWith('--'));
            const image = words[0] ?? '';
            const stage = /\bAS\s+([\w.-]+)/i.exec(line)?.[1];
            if (stage) {
                stages.add(stage.toLowerCase());
            }
            // `FROM base AS runner` reuses an earlier stage, and scratch is empty: neither is an image to pin.
            const isEarlierStage =
                stages.has(image.toLowerCase()) && image.toLowerCase() !== stage?.toLowerCase();
            if (isEarlierStage || image === 'scratch' || image.includes('$')) {
                continue;
            }
            const problems = [
                /:latest$|^[^:]+$/.test(image) ? 'unpinned tag (latest)' : '',
                /node|python|ruby|php|java|golang/.test(image) && !/slim|alpine|distroless/.test(image)
                    ? 'full base image (not slim/alpine/distroless)'
                    : ''
            ].filter(Boolean);
            if (problems.length > 0) {
                notes.push(`${file.path}:${index + 1} — ${problems.join(', ')}: ${shorten(line)}`);
            }
        }
        if (froms.length === 1) {
            notes.push(`${file.path} — single stage build: build tools and sources end up in the image`);
        }
        lines.forEach((line, index) => {
            if (/npm (install|i)\b/.test(line) && !/--(omit=dev|production|only=prod)/.test(line)) {
                notes.push(
                    `${file.path}:${index + 1} — devDependencies installed in the image: ${shorten(line)}`
                );
            }
            if (/^\s*CMD\b.*\b(dev|nodemon|watch)\b/.test(line)) {
                notes.push(
                    `${file.path}:${index + 1} — the container runs a development server: ${shorten(line)}`
                );
            }
        });
        if (!inventory.files.some((candidate) => candidate.path.endsWith('.dockerignore'))) {
            notes.push(`${file.path} — no .dockerignore: COPY . . sends the whole repository to the build`);
        }
    }

    for (const file of textFiles(inventory, /(nginx[^/]*\.conf|\.conf)$/)) {
        const lines = readLines(inventory, file.path) ?? [];
        if (!lines.some((line) => /\bserver\s*\{|\blocation\b/.test(line))) {
            continue;
        }
        const gzip = lines.findIndex((line) => /^\s*gzip\s+on/.test(line));
        lines.forEach((line, index) => {
            if (/^\s*gzip\s+off/.test(line)) {
                notes.push(`${file.path}:${index + 1} — compression disabled: ${shorten(line)}`);
            }
            // no-cache on the HTML entry (revalidate, hashed assets cached) is the recommended setup: only
            // no-store, or a cache disabled in a location of static files, is reported.
            const location = lines
                .slice(0, index + 1)
                .reverse()
                .find((candidate) => /^\s*location\b/.test(candidate));
            const isStaticLocation = Boolean(
                location && /\\\.\(|\.(js|css|png|jpe?g|svg|webp|woff2?)\b|assets|static/.test(location)
            );
            if (
                /no-store/.test(line) ||
                (isStaticLocation && /no-cache|max-age=0|expires\s+(off|-1|0)/.test(line))
            ) {
                notes.push(`${file.path}:${index + 1} — HTTP cache disabled: ${shorten(line)}`);
            }
        });
        if (gzip < 0 && !lines.some((line) => /^\s*gzip\s+off/.test(line))) {
            notes.push(`${file.path} — no gzip/brotli directive`);
        }
        if (!lines.some((line) => /\bexpires\b|Cache-Control|max-age/.test(line))) {
            notes.push(`${file.path} — no expires/Cache-Control for static files`);
        }
    }

    for (const file of textFiles(inventory, /(\.github\/workflows\/[^/]+\.ya?ml|\.gitlab-ci\.ya?ml)$/)) {
        const lines = readLines(inventory, file.path) ?? [];
        const text = lines.join('\n');
        if (/npm (install|i)\b/.test(text) && !/cache:|actions\/cache/.test(text)) {
            notes.push(`${file.path} — dependencies installed without a cache on every run`);
        }
        const install = lines.findIndex((line) => /npm (install|i)\b/.test(line));
        if (install >= 0) {
            notes.push(
                `${file.path}:${install + 1} — npm install instead of npm ci: ${shorten(lines[install] ?? '')}`
            );
        }
    }

    const buildOutput = inventory.files.filter(
        (file) => tracked(file) && /^(dist|build|out|public\/build)\//.test(file.path)
    );
    if (buildOutput.length > 0) {
        const bytes = buildOutput.reduce((sum, file) => sum + file.bytes, 0);
        const maps = buildOutput.filter((file) => file.path.endsWith('.map'));
        const mapBytes = maps.reduce((sum, file) => sum + file.bytes, 0);
        notes.push(
            `Build output committed: ${buildOutput.length} files, ${formatBytes(bytes)}${maps.length ? `, including ${maps.length} source map(s) of ${formatBytes(mapBytes)}` : ''}`
        );
    }
    for (const file of textFiles(
        inventory,
        /(vite|webpack|rollup)\.config\.[cm]?[jt]s$|next\.config\.[cm]?js$/
    )) {
        (readLines(inventory, file.path) ?? []).forEach((line, index) => {
            if (/sourcemap\s*:\s*true|devtool\s*:\s*["'](source-map|eval)/.test(line)) {
                notes.push(
                    `${file.path}:${index + 1} — source maps generated for production: ${shorten(line)}`
                );
            }
            if (/chunkSizeWarningLimit|performance\s*:\s*\{?\s*hints\s*:\s*false/.test(line)) {
                notes.push(
                    `${file.path}:${index + 1} — bundle size warning raised or disabled: ${shorten(line)}`
                );
            }
        });
    }

    for (const manifest of inventory.manifests) {
        for (const name of Object.keys(manifest.dependencies)) {
            if (DEV_TOOLS.has(name)) {
                notes.push(
                    `${manifest.path} — ${name} is a development tool declared in dependencies (installed in production)`
                );
            }
        }
    }

    for (const file of textFiles(inventory, CODE_FILE)) {
        (readLines(inventory, file.path) ?? []).forEach((line, index) => {
            if (/resave\s*:\s*true|saveUninitialized\s*:\s*true/.test(line)) {
                notes.push(
                    `${file.path}:${index + 1} — session written on every request or for every visitor: ${shorten(line)}`
                );
            }
            const limit = /limit\s*:\s*["'](\d+)\s*mb["']/i.exec(line);
            if (limit && Number(limit[1]) >= 10) {
                notes.push(
                    `${file.path}:${index + 1} — request body limit of ${limit[1]} MB: ${shorten(line)}`
                );
            }
        });
    }

    return notes;
}

/** A templated or badly encoded URL (`family=<%= font %>`, `%ZZ`) is kept as written instead of throwing. */
function safeDecode(text: string): string {
    try {
        return decodeURIComponent(text);
    } catch {
        return text;
    }
}

/** Families and weights of Google Fonts URLs, and annotations of third-party URLs. */
export function describeThirdPartyUrl(url: string): string {
    const notes: string[] = [];
    if (/fonts\.googleapis\.com/.test(url)) {
        // css2: family=Roboto:ital,wght@0,400;0,700 (one family per parameter); v1: family=Roboto:400,700|Open+Sans.
        const specs = [...url.matchAll(/family=([^&]+)/g)].flatMap((match) =>
            safeDecode(match[1] ?? '').split('|')
        );
        const families = specs.map((spec) => {
            const [rawName = '', axis = ''] = spec.split(':');
            const name = rawName.replace(/\+/g, ' ');
            const range = /(\d+)\.\.(\d+)/.exec(axis);
            const values = axis.includes('@')
                ? axis.slice(axis.indexOf('@') + 1).split(';')
                : axis.split(',');
            const styles = values.filter(Boolean).length;
            const weights = range
                ? `${range[1]}–${range[2]} (variable range)`
                : styles > 1
                  ? `${styles} ${axis.includes('ital') ? 'styles (weight × italic)' : 'weights'}`
                  : axis
                    ? `weight ${values[0]?.split(',').pop() ?? axis}`
                    : 'one weight';
            return `${name}: ${weights}`;
        });
        notes.push(`web fonts — ${families.length} families (${families.join('; ')})`);
    }
    if (TRACKER_HOST.test(url)) {
        notes.push('tracker/analytics');
    }
    const file = url.split(/[?#]/)[0] ?? '';
    if (CDN_HOST.test(url) && /\.(js|css)$/.test(file) && !/\.min\.(js|css)$/.test(file)) {
        notes.push('not minified');
    }
    if (/font-?awesome[^]*\/all(\.min)?\.css/.test(url)) {
        notes.push('every Font Awesome icon');
    }

    return notes.length > 0 ? ` [${notes.join(', ')}]` : '';
}

/**
 * Local media referenced by string literals in scripts and components (a React
 * banner listing its images): they are loaded by the page that runs the code.
 */
export function findMediaInCode(inventory: Inventory): {file: string; bytes: number; media: RepoFile[]}[] {
    const results: {file: string; bytes: number; media: RepoFile[]}[] = [];
    for (const file of textFiles(inventory, /\.(jsx|tsx|vue|svelte|[cm]?[jt]s)$/)) {
        const media = new Map<string, RepoFile>();
        for (const line of readLines(inventory, file.path) ?? []) {
            for (const match of line.matchAll(MEDIA_REFERENCE)) {
                for (const resolved of resolveLocalFiles(inventory, match[1] ?? '', file.path)) {
                    media.set(resolved.path, resolved);
                }
            }
        }
        const list = [...media.values()];
        const bytes = list.reduce((sum, item) => sum + item.bytes, 0);
        if (bytes >= 100 * 1024) {
            results.push({file: file.path, bytes, media: list.sort((a, b) => b.bytes - a.bytes)});
        }
    }

    return results.sort((a, b) => b.bytes - a.bytes);
}

// ---------------------------------------------------------------------------
// Markdown

export function formatPageFacts(inventory: Inventory): string[] {
    const lines: string[] = [
        '',
        '### Weight of each page (at most: local files loaded by one visit, includes followed, every background of the style sheets it loads counted)'
    ];
    const pages = measurePages(inventory);
    if (pages.length === 0) {
        lines.push('No HTML page or server template.');
    }
    for (const page of pages.slice(0, 10)) {
        const heaviest = page.heaviest
            .filter((asset) => asset.bytes >= 50 * 1024)
            .map(
                (asset) =>
                    `${asset.path} ${formatBytes(asset.bytes)}${asset.isTemplated ? ' per item of a list' : ''}`
            )
            .join(', ');
        lines.push(
            `- ${page.page} — ${formatBytes(page.localBytes)} of local files${heaviest ? ` (heaviest: ${heaviest})` : ''}, ${page.thirdParty.length} third-party resource(s)${page.includes.length ? `, includes ${page.includes.join(', ')}` : ''}`
        );
    }

    const mediaInCode = findMediaInCode(inventory);
    if (mediaInCode.length > 0) {
        lines.push('', '### Scripts and components that load heavy local media');
        for (const item of mediaInCode.slice(0, 8)) {
            lines.push(
                `- ${item.file} — ${formatBytes(item.bytes)}: ${item.media
                    .slice(0, 5)
                    .map((media) => `${media.path} ${formatBytes(media.bytes)}`)
                    .join(', ')}`
            );
        }
    }

    const oversized = findOversizedImages(inventory);
    if (oversized.length > 0) {
        lines.push('', '### Images much larger than their display size');
        for (const item of oversized.slice(0, 12)) {
            lines.push(
                `- ${item.file}:${item.line} — ${item.image}: ${item.intrinsic.width}×${item.intrinsic.height} px, ${formatBytes(item.bytes)}, displayed ${item.displayed} (${item.rule}) → about ${item.ratio}× too large${item.otherPages ? ` (same in ${item.otherPages} other place(s))` : ''}`
            );
        }
    }

    const hidden = findHiddenButInitialised(inventory);
    if (hidden.length > 0) {
        lines.push('', '### Elements hidden in CSS (display: none) but used by scripts');
        for (const item of hidden) {
            lines.push(`- ${item.name} hidden at ${item.rule}, used at: ${item.usages.join(' | ')}`);
        }
    }

    const unused = findUnusedScripts(inventory);
    if (unused.length > 0) {
        lines.push('', '### Scripts loaded by pages whose names are used nowhere (probably dead code)');
        for (const item of unused) {
            lines.push(
                `- ${item.script} (declares ${item.names.join(', ')}) loaded at ${item.loadedBy.join(', ')}`
            );
        }
    }

    const effects = findEffectsWithoutDependencies(inventory);
    if (effects.length > 0) {
        lines.push('', '### React effects without a dependency array (run again after every render)');
        lines.push(...effects.map((effect) => `- ${effect.file}:${effect.line} — ${effect.text}`));
    }

    const animations = findInfiniteAnimations(inventory);
    if (animations.length > 0) {
        lines.push('', '### Infinite CSS animations');
        lines.push(
            ...animations.map(
                (rule) =>
                    `- ${rule.file}:${rule.line} — ${rule.selector}: ${shorten(rule.body.replace(/\s+/g, ' '))}`
            )
        );
    }

    const delivery = findDeliveryFacts(inventory);
    lines.push('', '### Delivery chain (Docker, web server, CI, build output, sessions)');
    lines.push(...(delivery.length === 0 ? ['Nothing detected.'] : delivery.map((note) => `- ${note}`)));

    return lines;
}
