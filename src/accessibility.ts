/**
 * Step 1 bis — Accessibility pre-scan (no model call).
 *
 * Parses the markup and the style sheets to give the accessibility agent
 * measured facts to start from, as gitleaks does for the security agent:
 * - each page assembled with its template includes (EJS), and its outline:
 *   lang, title, landmarks, headings, skip link;
 * - elements that miss an accessible name (images, form fields, links,
 *   buttons, frames) and other markup patterns (clickable div, positive
 *   tabindex, blocked zoom, duplicated ids);
 * - text/background contrast ratios computed from the declared CSS colors,
 *   which a model gets wrong when it computes them itself;
 * - focus indicators removed in CSS.
 *
 * It is a static scan: JavaScript is not run and the page is not rendered.
 * Every fact must still be checked in the file by the agent.
 */
import fs from 'node:fs';
import path from 'node:path';
import type {RepoFile} from './types.ts';

export interface AccessibilityFact {
    file: string;
    line: number;
    check: string;
    detail: string;
}

export interface PageOutline {
    /** The page file and the templates it includes, in order. */
    files: string[];
    lang: string | null;
    /** Location of the <html> tag, or null when the page has none. */
    htmlTag: string | null;
    title: string | null;
    /** Location of the <title> tag, or null when the page has none. */
    titleTag: string | null;
    landmarks: string[];
    h1Count: number;
    headings: Array<{level: number; location: string}>;
    hasSkipLink: boolean;
}

export interface ContrastFact {
    file: string;
    line: number;
    selector: string;
    color: string;
    background: string;
    /** Where the background comes from: the same rule, or assumed from the page. */
    backgroundSource: 'rule' | 'page' | 'browser default' | `ancestor ${string}`;
    ratio: number;
    required: number;
}

export interface AccessibilityScan {
    pages: PageOutline[];
    facts: AccessibilityFact[];
    contrasts: ContrastFact[];
    /** Number of color/background pairs computed, failing or not. */
    checkedContrasts: number;
}

const MARKUP_FILES = /\.(html?|ejs|hbs|handlebars|njk|twig|php|vue|jsx|tsx|svelte|erb|liquid)$/i;
const PAGE_FILES = /\.(html?|ejs|hbs|handlebars|njk|twig|php|erb|liquid)$/i;
const STYLE_FILES = /\.css$/i;
const SCRIPT_FILES = /\.(js|mjs|cjs|ts|jsx|tsx|vue|svelte)$/i;
// Text that warns that a link opens a new window or tab (French and English).
const NEW_WINDOW_WARNING =
    /nouvelle\s+fen[eê]tre|nouvel\s+onglet|new\s+(window|tab)|external\s+(link|site)|lien\s+externe|\bouvre\s+(dans\s+)?une?\s+(nouvelle|autre)\b/i;
// Ways a single-page app sets the title of each view (a <title> tag only counts in a component file).
const TITLE_SETTERS =
    /\bdocument\s*\.\s*title\s*=|\b(Helmet|useHead|useSeoMeta|useTitle|useDocumentTitle|useMeta)\b|\bmeta\s*:\s*\{[^{}]*\btitle\s*:/;
// Error pages shipped next to the entry page of a single-page app (404.html…).
const ERROR_PAGE = /(^|\/)(404|500|50x|error|erreur|not-?found|offline)\.[a-z]+$/i;
// Click handlers in JSX, HTML, Vue (with modifiers: @click.prevent) and Svelte (on:click|preventDefault).
const CLICK_HANDLER = /(?:^|[\s"'}])(?:on[Cc]lick|(?:@|v-on:)click(?:\.[\w.]+)?|on:click(?:\|[\w|]+)?)\s*=/;
// Attributes whose value can switch the look of a control: icon, class, image.
const TOGGLED_ATTRIBUTE =
    /(?:^|[\s"'}])(icon|icone|className|class|src|:class|v-bind:class|:src)\s*=\s*([{"'])/g;
// Svelte class directive that sets a class from a condition: class:active={selected}.
const CLASS_DIRECTIVE = /(?:^|[\s"'}])class:([\w-]+)\s*=/g;
const STATE_ATTRIBUTE = /(?:^|[\s"'}:])aria-(pressed|checked|expanded|selected|current)\s*=/;
// Class or icon words that name a state, not a size or a loading step.
const STATE_WORD =
    /^(active|actif|actifs|selected|selectionne|current|courant|on|off|open|opened|ouvert|closed|ferme|checked|pressed|toggled|expanded|collapsed|fav|favori|favorite|favourite|liked|solid|regular|fill|filled|plein|vide|empty|play|pause|playing|paused|muted|unmuted|o)$/;
// Personal data fields and the autocomplete value they need (WCAG 1.3.5).
const PERSONAL_DATA: Array<[RegExp, string]> = [
    [/^(e-?mail|mail|courriel)$/, 'email'],
    [/^(tel|telephone|phone|mobile|portable)$/, 'tel'],
    [/^(prenom|first-?name|given-?name)$/, 'given-name'],
    [/^(nom|last-?name|family-?name|surname)$/, 'family-name'],
    [/^(name|full-?name|nom-?complet|auteur|author)$/, 'name'],
    [/^(adresse|address|street|rue)$/, 'street-address'],
    [/^(code-?postal|cp|postal-?code|zip)$/, 'postal-code'],
    [/^(naissance|date-?de-?naissance|birth-?date|birthday|bday|dob)$/, 'bday'],
    [/^(user-?name|login|identifiant|pseudo)$/, 'username'],
    [/^(password|mot-?de-?passe|mdp|pass)$/, 'current-password']
];
// "name" and "nom" also name things (company_name, file-name): after another word, only these keep them personal.
const PERSON_WORDS =
    /^(contact|user|utilisateur|client|customer|member|membre|billing|shipping|facturation|livraison|passager|passenger|conducteur|driver|input|field|form|your|votre)$/;
const PERSON_NAME_PURPOSES = ['name', 'family-name'];
const FORM_FIELDS = ['input', 'textarea', 'select'];
// A password that is being chosen, not the one already known: its field, or the page it is on.
const NEW_PASSWORD_FIELD = /new|nouveau|confirm|repeat|retype|verif/i;
const KNOWN_PASSWORD_FIELD = /old|current|ancien|actuel/i;
const SIGN_UP_FILE = /sign-?up|regist|inscription|create-?account/i;
const COMPONENT_FILES = /\.(jsx|tsx|vue|svelte)$/i;
/** At or below this period, a timer that changes the page is reported as auto-updating content (WCAG 2.2.2). */
const AUTO_UPDATE_MAX_MS = 10_000;
// react-chartjs-2 components: each one renders a <canvas> and passes its other props to it.
// The lookbehind leaves out type arguments (useRef<Line>).
const CHARTJS_COMPONENTS = /(?<![\w$.)\]])<(Bar|Line|Pie|Doughnut|Radar|PolarArea|Bubble|Scatter|Chart)\b/g;
// Recharts containers: each one renders an <svg>. Their children (<Bar>, <Line>…) are series, not charts.
const RECHARTS_CONTAINERS =
    /(?<![\w$.)\]])<(BarChart|LineChart|PieChart|AreaChart|RadarChart|ScatterChart|ComposedChart|RadialBarChart|FunnelChart|Treemap)\b/g;
const RECHARTS_SERIES = /(?<![\w$.)\]])<(?:Bar|Line|Area|Pie|Radar|Scatter|RadialBar|Funnel|Cell)\b/g;
const CHARTJS_SERIES_COLORS = /\b(?:backgroundColor|borderColor)\s*:\s*(\[[^\]]*\]|['"][^'"]+['"])/g;
const COLOR_TOKEN = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi;
// How far the end of a tag or of a call is looked for.
const MAX_TAG_LENGTH = 5000;
const LIVE_ROLES = /^(status|alert|log|timer|marquee|progressbar)$/;
// An opening or closing tag, letting EJS expressions contain ">".
const MARKUP_TAG = /<(\/?)([a-z][\w-]*)\b((?:<%[\s\S]*?%>|[^<>])*)>/gi;
const VOID_ELEMENTS = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
const STYLE_ATTRIBUTE = /\sstyle\s*=\s*(?:"([^"<>]*)"|'([^'<>]*)')/i;
const BGCOLOR_ATTRIBUTE = /\sbgcolor\s*=\s*(?:"([^"<>]*)"|'([^'<>]*)'|([^\s"'<>]+))/i;
/** Text at or below this size (0.75rem) is reported as hard to read. */
const SMALL_TEXT_PX = 12;
// A script that writes into an element found by its id: getElementById / querySelector('#id') / jQuery('#id').
const ELEMENT_ALIAS =
    /(?:var|let|const)\s+(\w+)\s*=\s*document\s*\.\s*(?:getElementById\(\s*['"]([\w-]+)['"]|querySelector\(\s*['"]#([\w-]+)['"])\s*\)/g;
// What changes an element once it is held in a variable: a property assignment (not a comparison) or a class change.
const ELEMENT_WRITE =
    '(?:(?:textContent|innerHTML|innerText|outerHTML|className)\\s*\\+?=(?!=)|classList\\s*\\.\\s*(?:add|remove|toggle|replace)\\s*\\()';
const CHILD_LOOKUP = '(?:querySelectorAll|querySelector|children|getElementsBy\\w+)\\b';
// How far a write may be from the lookup it follows, inside the same statement.
const MAX_STATEMENT_LENGTH = 300;
const DYNAMIC_WRITES = [
    /getElementById\(\s*['"]([\w-]+)['"]\s*\)\s*\.\s*(textContent|innerHTML|innerText|outerHTML)\s*\+?=/g,
    /querySelector\(\s*['"]#([\w-]+)['"]\s*\)\s*\.\s*(textContent|innerHTML|innerText|outerHTML)\s*\+?=/g,
    /\$\(\s*['"]#([\w-]+)['"]\s*\)\s*\.\s*(text|html|append|prepend)\s*\(\s*(?!\))/g
];
const MAX_INCLUDE_DEPTH = 6;

// A tag, letting template expressions (<%= %>, {{ }}, JSX { }) contain ">".
const TAG = /<([a-zA-Z][a-zA-Z0-9-]*)\b((?:<%[\s\S]*?%>|\{\{[\s\S]*?\}\}|\{[^{}]*\}|[^<>])*)>/g;
const EJS_INCLUDE = /<%[-=_]?\s*include\s*\(?\s*['"]?([^'")\s%]+)['"]?/g;
const COMMENT = /<!--[\s\S]*?-->/g;
const TEMPLATE_EXPRESSION = /<%|\{\{|\{[^}]*\}/;
// Whole template expressions, to tell them from the text around them.
const TEMPLATE_EXPRESSIONS = /<%[\s\S]*?%>|\{\{[\s\S]*?\}\}|\{[^}]*\}/g;
const INTERACTIVE_ROLES = /^(button|link|checkbox|menuitem|tab|switch|option|radio)$/;

// ---------------------------------------------------------------------------
// Markup helpers
// ---------------------------------------------------------------------------

/** Value of an attribute: '' when present without a value, null when absent. */
export function getAttribute(attributes: string, name: string): string | null {
    const match = new RegExp(
        `(?:^|[\\s"'}])${name}(?:\\s*=\\s*(?:"([^"]*)"|'([^']*)'|\\{([^}]*)\\}|([^\\s>]+)))?(?=[\\s/>]|$)`,
        'i'
    ).exec(attributes);
    if (!match) {
        return null;
    }

    return match[1] ?? match[2] ?? match[3] ?? match[4] ?? '';
}

/** A URL quoted in a fact, without its query string: it may carry an API key. */
function shortenUrl(url: string | null): string {
    if (url === null) {
        return '?';
    }
    const index = url.search(/[?#]/);

    return index > 0 ? `${url.slice(0, index)}?…` : url;
}

function blankOut(text: string): string {
    return text.replace(/[^\n]/g, ' ');
}

function lineAt(text: string, offset: number): number {
    let line = 1;
    for (let index = 0; index < offset; index++) {
        if (text.charCodeAt(index) === 10) {
            line++;
        }
    }

    return line;
}

function hasAccessibleNameAttribute(attributes: string): boolean {
    return ['aria-label', 'aria-labelledby', 'title'].some((name) =>
        Boolean(getAttribute(attributes, name)?.trim())
    );
}

interface Tag {
    name: string;
    attributes: string;
    offset: number;
    end: number;
}

function parseTags(text: string): Tag[] {
    return [...text.matchAll(TAG)].map((match) => ({
        name: match[1].toLowerCase(),
        attributes: match[2],
        offset: match.index,
        end: match.index + match[0].length
    }));
}

// ---------------------------------------------------------------------------
// Element checks, file by file
// ---------------------------------------------------------------------------

function fieldName(attributes: string): string {
    const name = getAttribute(attributes, 'name') ?? getAttribute(attributes, 'id');

    return name ? `name="${name}"` : `type="${getAttribute(attributes, 'type') ?? 'text'}"`;
}

/** The personal data a field asks for, as an autocomplete value, from its type, name or id. */
function personalDataPurpose(attributes: string): string | null {
    const type = (getAttribute(attributes, 'type') ?? 'text').toLowerCase();
    if (type === 'email') {
        return 'email';
    }
    if (type === 'tel') {
        return 'tel';
    }
    if (type === 'password') {
        return 'current-password';
    }
    if (!['text', ''].includes(type)) {
        return null;
    }
    for (const value of [getAttribute(attributes, 'name'), getAttribute(attributes, 'id')]) {
        // contact-nom, user_email, inputEmail: the last word gives the purpose.
        const words = (value ?? '')
            .replace(/([a-z])([A-Z])/g, '$1-$2')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[̀-ͯ]/g, '')
            .split(/[-_\s]+/);
        const whole = PERSONAL_DATA.find(([pattern]) => pattern.test(words.join('-')));
        if (whole) {
            return whole[1];
        }
        const last = PERSONAL_DATA.find(([pattern]) => pattern.test(words[words.length - 1]));
        if (
            last &&
            (!PERSON_NAME_PURPOSES.includes(last[1]) ||
                words.slice(0, -1).every((word) => PERSON_WORDS.test(word)))
        ) {
            return last[1];
        }
    }

    return null;
}

/** What the page tells about a purpose: "nom" next to a "prenom" field, a password that is being chosen. */
interface FormContext {
    hasFirstNameField: boolean;
    passwordFieldCount: number;
    isSignUpFile: boolean;
}

/** The autocomplete value a personal data field needs, null when the field asks for none. */
function autocompleteValue(attributes: string, context: FormContext): string | null {
    const purpose = personalDataPurpose(attributes);
    if (purpose === 'family-name' && !context.hasFirstNameField) {
        // "nom" alone usually holds the full name; next to a "prenom" field, it is the family name.
        return 'name';
    }
    if (purpose === 'current-password') {
        const field = `${getAttribute(attributes, 'name') ?? ''} ${getAttribute(attributes, 'id') ?? ''}`;
        if (KNOWN_PASSWORD_FIELD.test(field)) {
            return purpose;
        }
        if (NEW_PASSWORD_FIELD.test(field) || context.passwordFieldCount > 1 || context.isSignUpFile) {
            return 'new-password';
        }
    }

    return purpose;
}

function scanMarkupFile(file: string, source: string): AccessibilityFact[] {
    const text = source.replace(COMMENT, blankOut);
    const facts: AccessibilityFact[] = [];
    const add = (offset: number, check: string, detail: string) =>
        facts.push({file, line: lineAt(text, offset), check, detail});
    const tags = parseTags(text);
    const labelTargets = new Set(
        tags
            .filter((tag) => tag.name === 'label')
            .flatMap((tag) => [getAttribute(tag.attributes, 'for'), getAttribute(tag.attributes, 'htmlFor')])
            .filter((value): value is string => Boolean(value))
    );
    const ids = new Map<string, number[]>();

    const isComponentFile = COMPONENT_FILES.test(file);
    const fieldPurposes = tags
        .filter((tag) => FORM_FIELDS.includes(tag.name))
        .map((tag) => personalDataPurpose(tag.attributes));
    const formContext: FormContext = {
        hasFirstNameField: fieldPurposes.includes('given-name'),
        passwordFieldCount: fieldPurposes.filter((purpose) => purpose === 'current-password').length,
        isSignUpFile: SIGN_UP_FILE.test(file)
    };
    for (const tag of tags) {
        const {name, attributes, offset} = tag;
        // <BoutonIcone onClick> is a component, not an element: what it renders is checked in its own file.
        if (isComponentFile && /[A-Z]/.test(text[offset + 1])) {
            continue;
        }
        const role = getAttribute(attributes, 'role');
        const id = getAttribute(attributes, 'id');
        if (id && !TEMPLATE_EXPRESSION.test(id)) {
            ids.set(id, [...(ids.get(id) ?? []), offset]);
        }

        if (
            name === 'img' &&
            getAttribute(attributes, 'alt') === null &&
            !hasAccessibleNameAttribute(attributes)
        ) {
            if (
                role !== 'presentation' &&
                role !== 'none' &&
                getAttribute(attributes, 'aria-hidden') !== 'true'
            ) {
                add(
                    offset,
                    'img without alt',
                    `<img src="${shortenUrl(getAttribute(attributes, 'src'))}"> has no alt attribute`
                );
            }
        }
        if (name === 'input' && (getAttribute(attributes, 'type') ?? '').toLowerCase() === 'image') {
            if (!getAttribute(attributes, 'alt')?.trim()) {
                add(offset, 'image button without alt', '<input type="image"> has no text alternative');
            }
        }
        if (name === 'input' || name === 'select' || name === 'textarea') {
            const type = (getAttribute(attributes, 'type') ?? 'text').toLowerCase();
            const isLabelable = !['hidden', 'submit', 'button', 'reset', 'image'].includes(type);
            const before = text.slice(0, offset);
            const isWrapped = before.lastIndexOf('<label') > before.lastIndexOf('</label');
            const isLabelled =
                (id !== null && labelTargets.has(id)) || hasAccessibleNameAttribute(attributes);
            if (isLabelable && !isWrapped && !isLabelled) {
                const placeholder = getAttribute(attributes, 'placeholder');
                add(
                    offset,
                    'form field without label',
                    `<${name}${name === 'input' ? ` type="${type}"` : ''} name="${getAttribute(attributes, 'name') ?? '?'}"> has no <label for>, wrapping label, aria-label or aria-labelledby` +
                        (placeholder !== null ? ` (only a placeholder: "${placeholder}")` : '')
                );
            }
        }
        if (FORM_FIELDS.includes(name)) {
            const purpose = autocompleteValue(attributes, formContext);
            if (purpose && getAttribute(attributes, 'autocomplete') === null) {
                add(
                    offset,
                    'personal data field without autocomplete',
                    `<${name} ${fieldName(attributes)}> asks for personal data but has no autocomplete attribute: add autocomplete="${purpose}" so that it can be filled in automatically`
                );
            }
        }
        // target="_blank", and target={"_blank"} in JSX.
        const target = (getAttribute(attributes, 'target') ?? '').replace(/["'`\s]/g, '').toLowerCase();
        if (name === 'a' && target === '_blank') {
            const rest = text.slice(tag.end, tag.end + MAX_TAG_LENGTH);
            const close = rest.search(/<\/a\s*>/i);
            const content = close >= 0 ? rest.slice(0, close) : '';
            const warning = [
                content,
                getAttribute(attributes, 'aria-label') ?? '',
                getAttribute(attributes, 'title') ?? ''
            ].join(' ');
            if (!NEW_WINDOW_WARNING.test(warning)) {
                add(
                    offset,
                    'new window not announced',
                    `<a href="${shortenUrl(getAttribute(attributes, 'href'))}" target="_blank"> opens a new window or tab without saying so in its text, aria-label or title`
                );
            }
        }
        if (name === 'iframe' && !getAttribute(attributes, 'title')?.trim()) {
            add(
                offset,
                'iframe without title',
                `<iframe src="${shortenUrl(getAttribute(attributes, 'src'))}"> has no title`
            );
        }
        if (
            getAttribute(attributes, 'onclick') !== null &&
            !['a', 'button', 'input', 'select', 'summary', 'label', 'option'].includes(name)
        ) {
            const isFocusable = getAttribute(attributes, 'tabindex') !== null;
            if (!role || !INTERACTIVE_ROLES.test(role) || !isFocusable) {
                add(
                    offset,
                    'clickable non-interactive element',
                    `<${name} onclick> without ${[!role ? 'role' : '', !isFocusable ? 'tabindex' : ''].filter(Boolean).join(' and ') || 'an interactive role'}: not reachable or usable with the keyboard`
                );
            }
        }
        if (name === 'a' && getAttribute(attributes, 'onclick') !== null) {
            const href = (getAttribute(attributes, 'href') ?? '').trim();
            if (href === '' || href === '#' || href.startsWith('javascript:')) {
                add(
                    offset,
                    'link used as a button',
                    `<a href="${href}" onclick>: an action exposed as a link`
                );
            }
        }
        const tabindex = Number(getAttribute(attributes, 'tabindex'));
        if (Number.isFinite(tabindex) && tabindex > 0) {
            add(offset, 'positive tabindex', `tabindex="${tabindex}" changes the natural focus order`);
        }
        if (name === 'meta' && (getAttribute(attributes, 'name') ?? '').toLowerCase() === 'viewport') {
            const content = (getAttribute(attributes, 'content') ?? '').replace(/\s/g, '').toLowerCase();
            if (
                /user-scalable=(no|0)/.test(content) ||
                /maximum-scale=(1(\.0+)?|0?\.\d+)(,|$)/.test(content)
            ) {
                add(
                    offset,
                    'zoom blocked',
                    `viewport content="${getAttribute(attributes, 'content')}" prevents zooming`
                );
            }
        }
        if ((name === 'video' || name === 'audio') && getAttribute(attributes, 'autoplay') !== null) {
            add(
                offset,
                'media autoplay',
                `<${name} autoplay>${getAttribute(attributes, 'controls') === null ? ' without controls' : ''}`
            );
        }
        if (
            name === 'video' &&
            !/<track\b[^>]*kind\s*=\s*["']?(captions|subtitles)/i.test(
                text.slice(tag.end, text.indexOf('</video', tag.end))
            )
        ) {
            add(offset, 'video without captions', '<video> has no <track kind="captions">');
        }
        if (
            getAttribute(attributes, 'aria-hidden') === 'true' &&
            (['a', 'button', 'input', 'select', 'textarea'].includes(name) ||
                getAttribute(attributes, 'tabindex') !== null)
        ) {
            add(
                offset,
                'aria-hidden on a focusable element',
                `<${name} aria-hidden="true"> can still receive focus`
            );
        }
    }

    for (const [id, offsets] of ids) {
        if (offsets.length > 1) {
            add(
                offsets[1],
                'duplicated id',
                `id="${id}" is used ${offsets.length} times in this file (lines ${offsets.map((offset) => lineAt(text, offset)).join(', ')})`
            );
        }
    }

    // Links and buttons whose content gives no accessible name (icon only, empty).
    for (const match of text.matchAll(/<(a|button)\b((?:<%[\s\S]*?%>|[^<>])*)>([\s\S]*?)<\/\1\s*>/gi)) {
        const [, name, attributes, content] = match;
        if (hasAccessibleNameAttribute(attributes)) {
            continue;
        }
        const imageAlts = [...content.matchAll(/<img\b[^>]*>/gi)].map(
            (image) => getAttribute(image[0], 'alt') ?? ''
        );
        const svgTitle = /<title>[^<]*\S[^<]*<\/title>/i.test(content);
        const visibleText = content.replace(/<(?!%)[^>]*>/g, '').trim();
        if (!visibleText && !imageAlts.some((alt) => alt.trim()) && !svgTitle) {
            const icon = /<(i|svg|span)\b[^>]*class\s*=\s*["']([^"']*)/i.exec(content);
            add(
                match.index,
                `${name.toLowerCase()} without accessible name`,
                `<${name.toLowerCase()}> has no text, no image alt and no aria-label` +
                    (icon ? ` (icon only: ${icon[2]})` : '')
            );
        } else if (
            /^(click here|here|read more|more|cliquez ici|ici|en savoir plus|lire la suite|voir|plus)$/i.test(
                visibleText
            )
        ) {
            add(
                match.index,
                'unclear link text',
                `<${name.toLowerCase()}> text "${visibleText}" does not make sense out of context`
            );
        }
    }

    return facts;
}

// ---------------------------------------------------------------------------
// Page outlines: each page assembled with its includes
// ---------------------------------------------------------------------------

interface PageEvent {
    tag: Tag;
    file: string;
    line: number;
    text: string;
}

function resolveInclude(fromFile: string, target: string, known: Set<string>): string | null {
    const base = path.posix.join(path.posix.dirname(fromFile), target);
    const candidates = [base, `${base}.ejs`, `${base}.html`];
    // EJS also resolves includes against the views directory.
    const viewsRoot = fromFile.match(/^(.*?\bviews)\//)?.[1];
    if (viewsRoot) {
        const fromViews = path.posix.join(viewsRoot, target);
        candidates.push(fromViews, `${fromViews}.ejs`);
    }

    return candidates.find((candidate) => known.has(candidate)) ?? null;
}

function collectEvents(
    file: string,
    read: (file: string) => string | null,
    known: Set<string>,
    included: string[],
    depth: number
): PageEvent[] {
    const source = read(file);
    if (source === null || depth > MAX_INCLUDE_DEPTH) {
        return [];
    }
    included.push(file);
    const text = source.replace(COMMENT, blankOut);
    const items: Array<{offset: number; events: PageEvent[]}> = parseTags(text).map((tag) => ({
        offset: tag.offset,
        events: [{tag, file, line: lineAt(text, tag.offset), text}]
    }));
    for (const match of text.matchAll(EJS_INCLUDE)) {
        const target = resolveInclude(file, match[1], known);
        if (target && !included.includes(target)) {
            items.push({
                offset: match.index,
                events: collectEvents(target, read, known, included, depth + 1)
            });
        }
    }

    return items.sort((a, b) => a.offset - b.offset).flatMap((item) => item.events);
}

function buildOutline(
    page: string,
    read: (file: string) => string | null,
    known: Set<string>
): PageOutline | null {
    const files: string[] = [];
    const events = collectEvents(page, read, known, files, 0);
    const find = (name: string) => events.find((event) => event.tag.name === name);
    const location = (event: PageEvent) => `${event.file}:${event.line}`;
    const html = find('html');
    const titleEvent = find('title');
    const isPage = Boolean(html || find('body') || find('main') || find('h1'));
    if (!isPage) {
        return null;
    }
    let title: string | null = null;
    if (titleEvent) {
        const end = titleEvent.text.indexOf('</title', titleEvent.tag.end);
        title = end >= 0 ? titleEvent.text.slice(titleEvent.tag.end, end).trim() : '';
    }
    const landmarkNames = ['header', 'nav', 'main', 'footer', 'aside'];
    const landmarks = landmarkNames.filter((name) => find(name));
    for (const event of events) {
        const role = getAttribute(event.tag.attributes, 'role');
        if (
            role &&
            ['banner', 'navigation', 'main', 'contentinfo', 'search'].includes(role) &&
            !landmarks.includes(`role=${role}`)
        ) {
            landmarks.push(`role=${role}`);
        }
    }
    const headings = events
        .filter((event) => /^h[1-6]$/.test(event.tag.name))
        .map((event) => ({level: Number(event.tag.name[1]), location: location(event)}));
    const firstLink = events.find((event) => event.tag.name === 'a');
    const firstHref = firstLink ? (getAttribute(firstLink.tag.attributes, 'href') ?? '') : '';

    return {
        files,
        lang: html ? getAttribute(html.tag.attributes, 'lang') : null,
        htmlTag: html ? location(html) : null,
        title,
        titleTag: titleEvent ? location(titleEvent) : null,
        landmarks,
        h1Count: headings.filter((heading) => heading.level === 1).length,
        headings,
        hasSkipLink: firstHref.startsWith('#') && firstHref.length > 1
    };
}

// ---------------------------------------------------------------------------
// CSS: contrast and focus
// ---------------------------------------------------------------------------

const NAMED_COLORS: Record<string, string> = {
    black: '#000000',
    white: '#ffffff',
    red: '#ff0000',
    green: '#008000',
    blue: '#0000ff',
    yellow: '#ffff00',
    orange: '#ffa500',
    gray: '#808080',
    grey: '#808080',
    silver: '#c0c0c0',
    lightgray: '#d3d3d3',
    lightgrey: '#d3d3d3',
    darkgray: '#a9a9a9',
    darkgrey: '#a9a9a9',
    gainsboro: '#dcdcdc',
    whitesmoke: '#f5f5f5',
    navy: '#000080',
    purple: '#800080',
    pink: '#ffc0cb',
    beige: '#f5f5dc',
    ivory: '#fffff0',
    lightyellow: '#ffffe0',
    gold: '#ffd700',
    khaki: '#f0e68c'
};

type Rgb = [number, number, number];

/** Parses a solid CSS color. Returns null for transparent, gradients or unknown values. */
export function parseColor(value: string): Rgb | null {
    const color = value
        .trim()
        .toLowerCase()
        .replace(/\s*!important$/, '');
    const named = NAMED_COLORS[color];
    if (named) {
        return parseColor(named);
    }
    const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(color);
    if (hex) {
        let digits = hex[1];
        if (digits.length <= 4) {
            digits = [...digits].map((digit) => digit + digit).join('');
        }
        if (digits.length === 8 && parseInt(digits.slice(6, 8), 16) < 250) {
            return null;
        }

        return [0, 2, 4].map((index) => parseInt(digits.slice(index, index + 2), 16)) as Rgb;
    }
    const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:[\s,/]+([\d.]+%?))?\s*\)$/.exec(color);
    if (rgb) {
        const alpha =
            rgb[4] === undefined ? 1 : rgb[4].endsWith('%') ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);

        return alpha >= 0.98 ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : null;
    }

    return null;
}

function relativeLuminance([red, green, blue]: Rgb): number {
    const channel = (value: number) => {
        const ratio = value / 255;

        return ratio <= 0.03928 ? ratio / 12.92 : ((ratio + 0.055) / 1.055) ** 2.4;
    };

    return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
}

/** WCAG contrast ratio between two colors, from 1 to 21. */
export function contrastRatio(first: Rgb, second: Rgb): number {
    const [lighter, darker] = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a);

    return (lighter + 0.05) / (darker + 0.05);
}

function toHex(color: Rgb): string {
    return `#${color.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

interface CssRule {
    selector: string;
    /** Offset of the first character after the "{" of the rule. */
    bodyOffset: number;
    declarations: Map<string, {value: string; offset: number}>;
}

/** A background set by an enclosing element, with the selector it is reported under. */
interface InheritedBackground {
    selector: string;
    value: string;
}

/** A style sheet, or a markup file masked down to its <style> blocks and inline style attributes. */
interface StyleSource {
    file: string;
    source: string;
    /** For inline style attributes: the background of the closest styled ancestor, by rule body offset. */
    inlineBackgrounds?: Map<number, InheritedBackground>;
}

function parseCss(source: string): {rules: CssRule[]; text: string} {
    const text = source.replace(/\/\*[\s\S]*?\*\//g, blankOut);
    const rules: CssRule[] = [];
    for (const match of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        const declarations = new Map<string, {value: string; offset: number}>();
        const bodyOffset = match.index + match[0].indexOf('{') + 1;
        for (const declaration of match[2].matchAll(/([\w-]+)\s*:\s*([^;]+)/g)) {
            declarations.set(declaration[1].toLowerCase(), {
                value: declaration[2].trim(),
                offset: bodyOffset + declaration.index
            });
        }
        rules.push({selector: match[1].trim().replace(/\s+/g, ' '), bodyOffset, declarations});
    }

    return {rules, text};
}

function resolveVariables(value: string, variables: Map<string, string>, depth = 0): string {
    if (depth > 5) {
        return value;
    }

    return value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)/g, (_, name: string, fallback?: string) =>
        resolveVariables(variables.get(name) ?? fallback ?? '', variables, depth + 1)
    );
}

/** First solid color found in a background / background-color value. */
function backgroundColor(value: string): Rgb | null {
    // Text over a gradient has no single background color: no reliable pair.
    if (/gradient/i.test(value)) {
        return null;
    }
    const tokens =
        value.replace(/url\([^)]*\)/g, '').match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|\b[a-z]+\b/gi) ?? [];

    return tokens.map(parseColor).find((color): color is Rgb => color !== null) ?? null;
}

/** Size in pixels of a font-size or font value, with a 16px base for rem, em and %. */
function fontSizeInPixels(value: string): number | null {
    const match = /(?:^|\s)([\d.]+)(px|rem|em|pt|%)(?=$|\s|\/)/.exec(value.replace(/!important/, '').trim());
    if (!match) {
        return null;
    }
    const units: Record<string, number> = {px: 1, pt: 4 / 3, rem: 16, em: 16, '%': 0.16};

    return parseFloat(match[1]) * units[match[2]];
}

function isLargeText(declarations: CssRule['declarations']): boolean {
    const size = declarations.get('font-size')?.value ?? '';
    const pixels = /^[\d.]+(px|rem|em|pt)$/.test(size) ? fontSizeInPixels(size) : null;
    if (pixels === null) {
        return false;
    }
    const weight = declarations.get('font-weight')?.value ?? '';
    const isBold = weight === 'bold' || weight === 'bolder' || Number(weight) >= 700;

    return pixels >= 24 || (isBold && pixels >= 18.66);
}

const PAGE_SELECTOR = /(^|,)\s*(html|body|:root)\s*(,|$)/;

function scanCss(files: StyleSource[]): {
    contrasts: ContrastFact[];
    facts: AccessibilityFact[];
    checked: number;
} {
    const parsed = files.map(({file, source, inlineBackgrounds}) => ({
        file,
        inlineBackgrounds,
        ...parseCss(source)
    }));
    const variables = new Map<string, string>();
    for (const {rules} of parsed) {
        for (const rule of rules) {
            for (const [name, {value}] of rule.declarations) {
                if (name.startsWith('--')) {
                    variables.set(name, value);
                }
            }
        }
    }
    let pageBackground: Rgb | null = null;
    for (const {rules} of parsed) {
        for (const rule of rules.filter((candidate) => PAGE_SELECTOR.test(candidate.selector))) {
            const declaration =
                rule.declarations.get('background-color') ?? rule.declarations.get('background');
            const color = declaration
                ? backgroundColor(resolveVariables(declaration.value, variables))
                : null;
            pageBackground = color ?? pageBackground;
        }
    }

    // Background of every selector (null when it is a gradient or an image), to find the background of an
    // ancestor: for ".header nav a" without a background, ".header nav" then ".header" are looked up.
    const backgrounds = new Map<string, Rgb | null>();
    for (const {rules} of parsed) {
        for (const rule of rules) {
            const declaration =
                rule.declarations.get('background-color') ?? rule.declarations.get('background');
            if (declaration) {
                for (const selector of rule.selector.split(',')) {
                    backgrounds.set(
                        selector.trim(),
                        backgroundColor(resolveVariables(declaration.value, variables))
                    );
                }
            }
        }
    }
    const ancestorBackground = (selector: string): {selector: string; color: Rgb | null} | null => {
        const compounds = selector
            .split(',')[0]
            .trim()
            .split(/\s*>\s*|\s+/);
        for (let length = compounds.length - 1; length >= 1; length--) {
            for (const candidate of [compounds.slice(0, length).join(' '), compounds[length - 1]]) {
                if (backgrounds.has(candidate) && !PAGE_SELECTOR.test(candidate)) {
                    return {selector: candidate, color: backgrounds.get(candidate)!};
                }
            }
        }

        return null;
    };

    const contrasts: ContrastFact[] = [];
    const facts: AccessibilityFact[] = [];
    let checked = 0;
    for (const {file, rules, text, inlineBackgrounds} of parsed) {
        for (const rule of rules) {
            const colorDeclaration = rule.declarations.get('color');
            const backgroundDeclaration =
                rule.declarations.get('background-color') ?? rule.declarations.get('background');
            const color = colorDeclaration
                ? parseColor(resolveVariables(colorDeclaration.value, variables))
                : null;
            if (color && !rule.selector.startsWith('@')) {
                const ownBackground = backgroundDeclaration
                    ? backgroundColor(resolveVariables(backgroundDeclaration.value, variables))
                    : null;
                const isPageRule = PAGE_SELECTOR.test(rule.selector);
                // An inline style attribute takes the background of the element that encloses it in the markup.
                const inherited = inlineBackgrounds?.get(rule.bodyOffset);
                const ancestor =
                    ownBackground || backgroundDeclaration
                        ? null
                        : inherited
                          ? {
                                selector: inherited.selector,
                                color: backgroundColor(resolveVariables(inherited.value, variables))
                            }
                          : ancestorBackground(rule.selector);
                // A background declared but not readable (gradient, image): no reliable pair.
                const hasUnreadableBackground =
                    (Boolean(backgroundDeclaration) && !ownBackground) ||
                    (ancestor !== null && !ancestor.color);
                const background = ownBackground ??
                    ancestor?.color ??
                    (isPageRule ? null : pageBackground) ?? [255, 255, 255];
                const source: ContrastFact['backgroundSource'] = ownBackground
                    ? 'rule'
                    : ancestor
                      ? `ancestor ${ancestor.selector}`
                      : pageBackground && !isPageRule
                        ? 'page'
                        : 'browser default';
                if (!hasUnreadableBackground) {
                    checked++;
                    const ratio = contrastRatio(color, background as Rgb);
                    const required = isLargeText(rule.declarations) ? 3 : 4.5;
                    if (ratio < required) {
                        contrasts.push({
                            file,
                            line: lineAt(text, colorDeclaration!.offset),
                            selector: rule.selector,
                            color: toHex(color),
                            background: toHex(background as Rgb),
                            backgroundSource: source,
                            ratio: Math.round(ratio * 100) / 100,
                            required
                        });
                    }
                }
            }
            const size = rule.declarations.get('font-size') ?? rule.declarations.get('font');
            const pixels = size ? fontSizeInPixels(size.value) : null;
            if (size && pixels !== null && pixels > 0 && pixels <= SMALL_TEXT_PX) {
                facts.push({
                    file,
                    line: lineAt(text, size.offset),
                    check: 'small text',
                    detail: `"${rule.selector}" sets a font size of ${size.value}${/(^|\s)[\d.]+px\b/.test(size.value) ? '' : ` (${Math.round(pixels * 10) / 10}px with a 16px base)`}: text this small is hard to read for people with low vision, use at least 0.875rem (14px)`
                });
            }
            for (const property of ['outline', 'outline-style', 'outline-width']) {
                const declaration = rule.declarations.get(property);
                if (declaration && /^(none|0(px)?)(\s*!important)?$/.test(declaration.value)) {
                    const hasReplacement = [
                        'box-shadow',
                        'border',
                        'border-color',
                        'text-decoration',
                        'background',
                        'background-color'
                    ].some((name) => rule.declarations.has(name));
                    facts.push({
                        file,
                        line: lineAt(text, declaration.offset),
                        check: 'focus indicator removed',
                        detail: `"${rule.selector}" sets ${property}: ${declaration.value}${hasReplacement ? ' (the same rule declares another style: check it is a visible replacement)' : ' with no replacement style in the same rule'}`
                    });
                }
            }
        }
    }

    return {contrasts, facts, checked};
}

// ---------------------------------------------------------------------------
// Dynamic content and motion
// ---------------------------------------------------------------------------

/**
 * First write through a variable that holds an element: `zone.textContent = …`, `zone.classList.add(…)`, or a
 * write on its children, either chained in the same statement (`zone.querySelectorAll(…).forEach(… className = …)`)
 * or through a second variable (`var points = zone.querySelectorAll(…)` then `points.forEach(… className = …)`).
 * Reads (`zone.classList.contains(…)`, `zone.className === …`) are not writes. Returns the offset, or null.
 */
function findWriteThroughVariable(code: string, name: string): number | null {
    const statement = `[^;]{0,${MAX_STATEMENT_LENGTH}}?`;
    const direct = new RegExp(
        `\\b${name}\\s*\\.\\s*(?:${ELEMENT_WRITE}|${CHILD_LOOKUP}${statement}\\.\\s*${ELEMENT_WRITE})`
    ).exec(code);
    const offsets: number[] = direct ? [direct.index] : [];
    const children = new RegExp(
        `(?:var|let|const)\\s+(\\w+)\\s*=\\s*${name}\\s*\\.\\s*${CHILD_LOOKUP}[^;\\n]*`,
        'g'
    );
    for (const child of code.matchAll(children)) {
        const after = child.index + child[0].length;
        const write = new RegExp(`\\b${child[1]}\\b${statement}\\.\\s*${ELEMENT_WRITE}`).exec(
            code.slice(after)
        );
        if (write) {
            offsets.push(after + write.index);
        }
    }

    return offsets.length > 0 ? Math.min(...offsets) : null;
}

/** Ids of the elements a script writes into, with the location of each write. */
function collectDynamicWrites(scripts: Array<{file: string; source: string}>): Map<string, string[]> {
    const writes = new Map<string, string[]>();
    const record = (id: string, file: string, source: string, offset: number) => {
        const location = `${file}:${lineAt(source, offset)}`;
        writes.set(id, [...(writes.get(id) ?? []), location]);
    };
    for (const {file, source} of scripts) {
        for (const pattern of DYNAMIC_WRITES) {
            for (const match of source.matchAll(pattern)) {
                record(match[1], file, source, match.index);
            }
        }
        // The same writes through a variable: `var zone = document.getElementById("x")` then `zone.textContent = …`.
        for (const alias of source.matchAll(ELEMENT_ALIAS)) {
            const name = alias[1];
            const id = alias[2] ?? alias[3];
            const start = alias.index + alias[0].length;
            // The variable holds this element until its name is declared again (another function, another element).
            const next = new RegExp(`\\b(?:var|let|const)\\s+${name}\\s*=`).exec(source.slice(start));
            const scope = source.slice(start, next ? start + next.index : undefined);
            const offset = findWriteThroughVariable(scope, name);
            if (offset !== null) {
                record(id, file, source, start + offset);
            }
        }
    }

    return writes;
}

/**
 * Elements whose content a script replaces, without aria-live or a live role: a screen reader is not told
 * that the content changed (search results, form messages, live scores, carousels).
 */
function scanDynamicContent(
    markup: Array<{file: string; source: string}>,
    writes: Map<string, string[]>
): AccessibilityFact[] {
    const facts: AccessibilityFact[] = [];
    for (const {file, source} of markup) {
        const text = source.replace(COMMENT, blankOut);
        for (const tag of parseTags(text)) {
            const id = getAttribute(tag.attributes, 'id');
            const locations = id ? writes.get(id) : undefined;
            if (!id || !locations) {
                continue;
            }
            const live = getAttribute(tag.attributes, 'aria-live');
            const role = getAttribute(tag.attributes, 'role') ?? '';
            if ((live === null || live === 'off') && !LIVE_ROLES.test(role)) {
                facts.push({
                    file,
                    line: lineAt(text, tag.offset),
                    check: 'dynamic content not announced',
                    detail: `<${tag.name} id="${id}"> has its content or state changed by a script (${locations.join(', ')}) but has no aria-live or live role: screen reader users are not told it changed`
                });
            }
        }
    }

    return facts;
}

/**
 * Empty elements whose only content is a background color given by their classes (status dots, colored bars):
 * the information they carry is invisible to screen readers and to people who do not perceive the colors.
 */
function scanColorOnly(
    markup: Array<{file: string; source: string}>,
    styles: Array<{file: string; source: string}>,
    writes: Map<string, string[]>
): AccessibilityFact[] {
    // Class combinations (".place.libre") that set a solid background color.
    const colored: Array<{classes: string[]; selector: string; color: string; location: string}> = [];
    for (const {file, source} of styles) {
        const {rules, text} = parseCss(source);
        for (const rule of rules) {
            const declaration =
                rule.declarations.get('background-color') ?? rule.declarations.get('background');
            const color = declaration ? backgroundColor(declaration.value) : null;
            if (!declaration || !color) {
                continue;
            }
            for (const selector of rule.selector.split(',').map((part) => part.trim())) {
                if (/^(\.[\w-]+)+$/.test(selector)) {
                    colored.push({
                        classes: selector.slice(1).split('.'),
                        selector,
                        color: toHex(color),
                        location: `${file}:${lineAt(text, declaration.offset)}`
                    });
                }
            }
        }
    }
    const facts: AccessibilityFact[] = [];
    for (const {file, source} of markup) {
        const text = source.replace(COMMENT, blankOut);
        for (const match of text.matchAll(
            /<(span|div|p|i|li|td|em|b)\b((?:<%[\s\S]*?%>|[^<>])*)>\s*<\/\1\s*>/gi
        )) {
            const attributes = match[2];
            const classValue = getAttribute(attributes, 'class');
            const id = getAttribute(attributes, 'id');
            if (
                !classValue ||
                hasAccessibleNameAttribute(attributes) ||
                getAttribute(attributes, 'aria-hidden') === 'true' ||
                /^(presentation|none)$/.test(getAttribute(attributes, 'role') ?? '') ||
                // An empty element a script fills is a container, not a colored mark.
                (id !== null && writes.has(id))
            ) {
                continue;
            }
            // Class names are the words written outside a template expression, and the quoted words inside one.
            const expressions = classValue.match(TEMPLATE_EXPRESSIONS) ?? [];
            const quoted = expressions.flatMap((expression) =>
                [...expression.matchAll(/['"]([^'"]+)['"]/g)].map((quote) => quote[1])
            );
            const classes = new Set(
                [classValue.replace(TEMPLATE_EXPRESSIONS, ' '), ...quoted].flatMap((value) =>
                    value.trim().split(/\s+/)
                )
            );
            const matches = colored.filter((entry) => entry.classes.every((name) => classes.has(name)));
            if (matches.length > 0) {
                facts.push({
                    file,
                    line: lineAt(text, match.index),
                    check: 'information conveyed by color only',
                    detail: `empty <${match[1].toLowerCase()} class="${classValue.replace(/\s+/g, ' ').slice(0, 80)}"> whose only content is a background color (${matches
                        .map((entry) => `${entry.selector} ${entry.color} at ${entry.location}`)
                        .join(
                            '; '
                        )}): if it carries information (status, availability, error), it has no text alternative`
                });
            }
        }
    }

    return facts;
}

/**
 * Value in milliseconds of a timer delay: a number expression, or a constant / config key defined in the scripts.
 * The definitions of the file that starts the timer come first; a name with several values is not resolved.
 */
function resolveDelay(expression: string, source: string, scripts: Array<{source: string}>): number | null {
    const evaluate = (value: string): number | null =>
        /^[\d\s_*.]+$/.test(value) && /\d/.test(value)
            ? value
                  .replace(/_/g, '')
                  .split('*')
                  .reduce((product, factor) => product * parseFloat(factor), 1)
            : null;
    const direct = evaluate(expression.trim());
    if (direct !== null) {
        return direct;
    }
    const name = /([A-Za-z_$][\w$]*)\s*$/.exec(expression.trim())?.[1];
    if (!name) {
        return null;
    }
    const definition = new RegExp(
        `(?<![\\w$])${name.replace(/\$/g, '\\$')}\\s*(?::\\s*number\\s*=|[:=])\\s*([\\d\\s_*.]+)(?=[,;\\n}]|$)`,
        'g'
    );
    const valuesIn = (text: string): number[] => [
        ...new Set(
            [...text.matchAll(definition)]
                .map((match) => evaluate(match[1]))
                .filter((value): value is number => value !== null)
        )
    ];
    const local = valuesIn(source);
    const values =
        local.length > 0 ? local : [...new Set(scripts.flatMap((script) => valuesIn(script.source)))];

    return values.length === 1 ? values[0] : null;
}

/** Arguments of the call whose opening parenthesis is at `open`, split at the top level; none when it is not closed. */
function callArguments(source: string, open: number): string[] {
    const parts: string[] = [];
    let depth = 0;
    let start = open + 1;
    for (let index = open; index < source.length && index < open + MAX_TAG_LENGTH; index++) {
        const char = source[index];
        if ('([{'.includes(char)) {
            depth++;
        } else if (')]}'.includes(char)) {
            depth--;
            if (depth === 0) {
                parts.push(source.slice(start, index));
                return parts;
            }
        } else if (char === ',' && depth === 1) {
            parts.push(source.slice(start, index));
            start = index + 1;
        }
    }

    return [];
}

/** A script with its comments blanked out, at the same offsets: commented-out code does not run. */
function blankScriptComments(source: string): string {
    const text = source.replace(COMMENT, blankOut);
    const chars = text.split('');
    let quote = '';
    for (let index = 0; index < text.length; index++) {
        const char = text[index];
        if (quote) {
            if (char === '\\') {
                index++;
            } else if (char === quote || (char === '\n' && quote !== '`')) {
                quote = '';
            }
        } else if (char === '"' || char === "'" || char === '`') {
            quote = char;
        } else if (char === '/' && text[index + 1] === '/' && text[index - 1] !== ':') {
            for (; index < text.length && text[index] !== '\n'; index++) {
                chars[index] = ' ';
            }
        } else if (char === '/' && text[index + 1] === '*') {
            const close = text.indexOf('*/', index + 2);
            const stop = close === -1 ? text.length : close + 2;
            for (; index < stop; index++) {
                if (text[index] !== '\n') {
                    chars[index] = ' ';
                }
            }
            index--;
        }
    }

    return chars.join('');
}

/**
 * Timers that change the page on their own (carousels, live scores, refreshed lists): WCAG 2.2.2 asks for a way to
 * pause, stop or hide content that moves or updates automatically for more than 5 seconds.
 */
function scanAutoUpdate(scripts: Array<{file: string; source: string}>): AccessibilityFact[] {
    const facts: AccessibilityFact[] = [];
    const sources = scripts.map(({file, source}) => ({file, source: blankScriptComments(source)}));
    for (const {file, source} of sources) {
        // Only scripts that run in the page: server jobs also use setInterval.
        if (!/\b(document|window)\s*\.|\$\(|\buse(State|Effect)\b|\bsetState\b/.test(source)) {
            continue;
        }
        for (const match of source.matchAll(/\bsetInterval\s*\(/g)) {
            const parts = callArguments(source, match.index + match[0].length - 1);
            const expression = parts.length >= 2 ? parts[parts.length - 1].trim() : '';
            const delay = expression ? resolveDelay(expression, source, sources) : null;
            if (delay !== null && delay > AUTO_UPDATE_MAX_MS) {
                continue;
            }
            let period = `with the delay "${expression.slice(0, 40)}"`;
            if (delay !== null) {
                period = `every ${delay / 1000} s`;
            } else if (!expression) {
                period = parts.length === 1 ? 'with no delay' : 'with a delay the scan could not read';
            }
            facts.push({
                file,
                line: lineAt(source, match.index),
                check: 'content updated automatically',
                detail: `setInterval runs ${period}: if it moves or changes visible content (carousel, scores, list, status), users need a control to pause, stop or hide it (WCAG 2.2.2), and the changes must not steal focus; check such a control exists`
            });
        }
    }

    return facts;
}

/**
 * Attributes of the tag whose name ends at `start`, up to its closing ">" outside JSX braces and quotes.
 * Null when the tag is not closed.
 */
function tagAttributes(text: string, start: number): {attributes: string; end: number} | null {
    let depth = 0;
    let quote = '';
    for (let index = start; index < text.length && index < start + MAX_TAG_LENGTH; index++) {
        const char = text[index];
        if (quote) {
            if (char === quote) {
                quote = '';
            }
        } else if (char === '"' || char === "'" || char === '`') {
            quote = char;
        } else if (char === '{') {
            depth++;
        } else if (char === '}') {
            depth--;
        } else if (depth === 0 && char === '<') {
            return null;
        } else if (depth === 0 && char === '>') {
            return {attributes: text.slice(start, index), end: index + 1};
        }
    }

    return null;
}

/** A chart color as it shows on a white background: a translucent color is blended with white. */
function chartColorOnWhite(value: string): Rgb | null {
    const solid = parseColor(value);
    if (solid) {
        return solid;
    }
    const match = /^rgba\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)[\s,/]+([\d.]+)\s*\)$/i.exec(value.trim());
    if (!match) {
        return null;
    }
    const alpha = Math.min(1, parseFloat(match[4]));

    return [match[1], match[2], match[3]].map((channel) =>
        Math.round(Number(channel) * alpha + 255 * (1 - alpha))
    ) as Rgb;
}

/**
 * Charts drawn in a <canvas> (Chart.js, react-chartjs-2) or an <svg> (Recharts): a screen reader gets nothing from
 * them unless they have a text alternative, and pale series colors fail the 3:1 non-text contrast (WCAG 1.4.11).
 */
function scanCharts(markup: Array<{file: string; source: string}>): AccessibilityFact[] {
    const facts: AccessibilityFact[] = [];
    for (const {file, source} of markup) {
        const text = source.replace(COMMENT, blankOut);
        const charts: Array<{offset: number; name: string; attributes: string; surface: 'canvas' | 'svg'}> =
            [];
        const seriesColors: string[] = [];
        for (const match of text.matchAll(/<canvas\b/gi)) {
            const tag = tagAttributes(text, match.index + match[0].length);
            // Empty: self-closed (JSX) or closed right away, with no fallback content.
            if (
                tag &&
                (tag.attributes.trimEnd().endsWith('/') || /^\s*<\/canvas\s*>/i.test(text.slice(tag.end)))
            ) {
                charts.push({
                    offset: match.index,
                    name: 'canvas',
                    attributes: tag.attributes,
                    surface: 'canvas'
                });
            }
        }
        if (/from\s+['"]react-chartjs-2['"]/.test(text)) {
            for (const match of text.matchAll(CHARTJS_COMPONENTS)) {
                const tag = tagAttributes(text, match.index + match[0].length);
                if (tag && getAttribute(tag.attributes, 'fallbackContent') === null) {
                    charts.push({
                        offset: match.index,
                        name: match[1],
                        attributes: tag.attributes,
                        surface: 'canvas'
                    });
                }
            }
        }
        if (/from\s+['"]recharts['"]/.test(text)) {
            for (const match of text.matchAll(RECHARTS_CONTAINERS)) {
                const tag = tagAttributes(text, match.index + match[0].length);
                if (tag) {
                    charts.push({
                        offset: match.index,
                        name: match[1],
                        attributes: tag.attributes,
                        surface: 'svg'
                    });
                }
            }
            for (const match of text.matchAll(RECHARTS_SERIES)) {
                const attributes = tagAttributes(text, match.index + match[0].length)?.attributes ?? '';
                for (const name of ['fill', 'stroke']) {
                    seriesColors.push(getAttribute(attributes, name) ?? '');
                }
            }
        }
        if (charts.length === 0) {
            continue;
        }
        // Chart.js datasets, in the component or in an inline script of the page.
        for (const match of text.matchAll(CHARTJS_SERIES_COLORS)) {
            seriesColors.push(match[1]);
        }
        const white: Rgb = [255, 255, 255];
        const paleColors = [
            ...new Set(
                seriesColors
                    .flatMap((value) => value.match(COLOR_TOKEN) ?? [])
                    .filter((color) => {
                        const rgb = chartColorOnWhite(color);
                        return rgb !== null && contrastRatio(rgb, white) < 3;
                    })
            )
        ];
        for (const chart of charts) {
            // aria-hidden: a decorative canvas (confetti, background), hidden from screen readers on purpose.
            if (
                hasAccessibleNameAttribute(chart.attributes) ||
                /\brole\s*=\s*["']?img/.test(chart.attributes) ||
                ['true', ''].includes(getAttribute(chart.attributes, 'aria-hidden') ?? 'false')
            ) {
                continue;
            }
            const colors =
                paleColors.length > 0
                    ? `; its series colors ${paleColors.join(', ')} are below 3:1 against white (WCAG 1.4.11)`
                    : '';
            const missing =
                chart.surface === 'canvas'
                    ? 'a canvas with no aria-label, no role="img" and no fallback content'
                    : 'an SVG with no aria-label, no title and no role="img"';
            facts.push({
                file,
                line: lineAt(text, chart.offset),
                check: 'chart without text alternative',
                detail: `<${chart.name}> draws a chart in ${missing}: screen reader users get none of its data, add a summary or a data table${colors}`
            });
        }
    }

    return facts;
}

/** Static <title> shared by several pages, or a single-page app that never changes it: every view has the same title. */
function scanTitles(
    pages: PageOutline[],
    scripts: Array<{file: string; source: string}>,
    hasComponents: boolean
): AccessibilityFact[] {
    const facts: AccessibilityFact[] = [];
    const at = (location: string) => {
        const separator = location.lastIndexOf(':');
        return {file: location.slice(0, separator), line: Number(location.slice(separator + 1))};
    };
    const byTitle = new Map<string, PageOutline[]>();
    for (const page of pages) {
        if (page.title && page.titleTag && !TEMPLATE_EXPRESSION.test(page.title)) {
            byTitle.set(page.title, [...(byTitle.get(page.title) ?? []), page]);
        }
    }
    for (const [title, shared] of byTitle) {
        if (shared.length >= 2) {
            facts.push({
                ...at(shared[0].titleTag!),
                check: 'same title on several pages',
                detail: `<title>${title}</title> is the same on ${shared.length} pages (${shared.map((page) => page.files[0]).join(', ')}): the title does not tell users of a screen reader or of tabs which page they are on`
            });
        }
    }
    const setsTitle = scripts.some(({file, source}) => {
        const code = source.replace(/<svg\b[\s\S]*?<\/svg\s*>/gi, '');
        // In a page, <title> is the static title itself; in a component, it is a title set per view.
        return TITLE_SETTERS.test(code) || (COMPONENT_FILES.test(file) && /<title\b/.test(code));
    });
    const entries = pages.filter((page) => !ERROR_PAGE.test(page.files[0]));
    if (hasComponents && !setsTitle && entries.length === 1 && entries[0].titleTag) {
        facts.push({
            ...at(entries[0].titleTag),
            check: 'same title on several pages',
            detail: `single-page app: its <title> "${entries[0].title ?? ''}" is never changed by the scripts (no document.title, Helmet, useHead or route meta title), so every view has the same title`
        });
    }

    return facts;
}

/** Value of an attribute that starts at `open` ({…} with nested braces, or a quoted string). */
function attributeValue(text: string, open: number): string {
    const quote = text[open];
    if (quote !== '{') {
        const close = text.indexOf(quote, open + 1);
        return close >= 0 ? text.slice(open + 1, close) : '';
    }
    let depth = 0;
    for (let index = open; index < text.length && index < open + MAX_TAG_LENGTH; index++) {
        if (text[index] === '{') {
            depth++;
        } else if (text[index] === '}' && --depth === 0) {
            return text.slice(open + 1, index);
        }
    }

    return '';
}

/** End of the string literal that starts at `start` (after its closing quote). */
function skipString(text: string, start: number): number {
    const quote = text[start];
    for (let index = start + 1; index < text.length; index++) {
        if (text[index] === '\\') {
            index++;
        } else if (text[index] === quote) {
            return index + 1;
        }
    }

    return text.length;
}

/**
 * Branches of the conditional operators of an expression (`a ? b : c`), including those inside the ${…} of a template
 * literal; the condition itself is left out.
 */
function ternaryBranches(expression: string): string[] {
    const branches: string[] = [];
    const segments = [expression];
    for (const template of expression.matchAll(/`[^`]*`/g)) {
        for (const part of template[0].matchAll(/\$\{([^}]*)\}/g)) {
            segments.push(part[1]);
        }
    }
    for (const segment of segments) {
        // Depth of each character (strings skipped), so that a condition nested in a call, parentheses or an array
        // (clsx("tab", active ? "on" : ""), [liked ? 'on' : 'off', 'btn']) is read at its own depth.
        const depths: number[] = [];
        const isCode: boolean[] = [];
        let depth = 0;
        for (let index = 0; index < segment.length; index++) {
            const char = segment[index];
            if (char === '"' || char === "'" || char === '`') {
                const end = skipString(segment, index);
                for (; index < end; index++) {
                    depths.push(depth);
                    isCode.push(false);
                }
                index--;
                continue;
            }
            if (')]}'.includes(char)) {
                depth--;
            }
            depths.push(depth);
            isCode.push(true);
            if ('([{'.includes(char)) {
                depth++;
            }
        }
        for (let question = 0; question < segment.length; question++) {
            const isTernary =
                isCode[question] &&
                segment[question] === '?' &&
                !/[.?]/.test(segment[question + 1] ?? '') &&
                segment[question - 1] !== '?';
            if (!isTernary) {
                continue;
            }
            const level = depths[question];
            let colon = -1;
            let end = segment.length;
            for (let index = question + 1; index < segment.length; index++) {
                if (!isCode[index]) {
                    continue;
                }
                // The expression ends at a closing bracket of its level, or at a comma of its level (call, array).
                if (
                    depths[index] < level ||
                    (colon >= 0 && depths[index] === level && segment[index] === ',')
                ) {
                    end = index;
                    break;
                }
                if (colon < 0 && depths[index] === level && segment[index] === ':') {
                    colon = index;
                }
            }
            if (colon > question) {
                branches.push(segment.slice(question + 1, colon), segment.slice(colon + 1, end));
            }
        }
    }

    return branches;
}

/** Words of a branch: its strings and the parts of its identifiers (styles.active -> styles, active). */
function branchWords(branch: string): string[] {
    return branch
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter(Boolean);
}

/** Keys of an object of conditional classes: {active: isActive} in Vue :class, clsx() or classnames(). */
function conditionalClassKeys(expression: string): string[] {
    return [...expression.matchAll(/[{,]\s*['"]?([\w-]+)['"]?\s*:(?!:)/g)].map((key) => key[1].toLowerCase());
}

/**
 * Start tag that begins at `start`, read with braces and quotes balanced: an arrow function in an attribute
 * (`onClick={() => { toggle(); }}`) does not end the tag.
 */
function readStartTag(text: string, start: number): {name: string; attributes: string; end: number} | null {
    const name = /^<([A-Za-z][\w.:-]*)/.exec(text.slice(start, start + 100))?.[1];
    if (!name) {
        return null;
    }
    let depth = 0;
    for (
        let index = start + name.length + 1;
        index < text.length && index < start + MAX_TAG_LENGTH;
        index++
    ) {
        const char = text[index];
        if (char === '"' || char === "'" || (char === '`' && depth > 0)) {
            index = skipString(text, index) - 1;
        } else if (char === '{') {
            depth++;
        } else if (char === '}') {
            depth--;
        } else if (char === '<' && depth === 0) {
            return null;
        } else if (char === '>' && depth === 0) {
            return {name, attributes: text.slice(start + name.length + 1, index), end: index + 1};
        }
    }

    return null;
}

/** A real conditional operator: `a ? b : c`, not `?.` nor `??`. */
function hasTernary(value: string): boolean {
    return /(?<!\?)\?(?![.?])[^:]*:/.test(value);
}

/**
 * A control whose icon or class switches between two states (favorite, active tab, play/pause) without aria-pressed,
 * aria-current or aria-selected and without a text that changes: the state is only visual.
 */
function scanIconToggles(markup: Array<{file: string; source: string}>): AccessibilityFact[] {
    const facts: AccessibilityFact[] = [];
    for (const {file, source} of markup) {
        const text = source.replace(COMMENT, blankOut);
        for (const opening of text.matchAll(/<[A-Za-z]/g)) {
            const tag = readStartTag(text, opening.index);
            if (!tag) {
                continue;
            }
            const {attributes} = tag;
            if (!CLICK_HANDLER.test(attributes) || STATE_ATTRIBUTE.test(attributes)) {
                continue;
            }
            // The class or icon switches between words that name a state: only the two branches are read, not the
            // condition (size === "on" ? "btn-sm" : "btn-lg" is a size, not a state).
            let toggled: {name: string; value: string} | null = null;
            for (const attribute of attributes.matchAll(TOGGLED_ATTRIBUTE)) {
                const value = attributeValue(attributes, attribute.index + attribute[0].length - 1);
                const words = [
                    ...ternaryBranches(value).flatMap(branchWords),
                    ...(/^(class|className|:class|v-bind:class)$/.test(attribute[1])
                        ? conditionalClassKeys(value)
                        : [])
                ];
                if (words.some((word) => STATE_WORD.test(word))) {
                    toggled = {name: attribute[1], value};
                    break;
                }
            }
            for (const directive of attributes.matchAll(CLASS_DIRECTIVE)) {
                if (
                    !toggled &&
                    directive[1]
                        .toLowerCase()
                        .split(/[-_]+/)
                        .some((word) => STATE_WORD.test(word))
                ) {
                    toggled = {name: `class:${directive[1]}`, value: directive[0].trim()};
                }
            }
            if (!toggled) {
                continue;
            }
            // A label or a visible text that changes with the same condition already tells the state.
            const label = [
                getAttribute(attributes, 'aria-label') ?? '',
                getAttribute(attributes, 'title') ?? '',
                /:aria-label\s*=\s*"([^"]*)"/.exec(attributes)?.[1] ?? ''
            ].join(' ');
            const isSelfClosing = /\/\s*$/.test(attributes);
            const close = text.indexOf(`</${tag.name}`, tag.end);
            const content = !isSelfClosing && close >= 0 ? text.slice(tag.end, close) : '';
            if (hasTernary(label) || hasTernary(content)) {
                continue;
            }
            facts.push({
                file,
                line: lineAt(text, opening.index),
                check: 'toggle state shown only visually',
                detail: `<${tag.name}> changes its ${toggled.name} with a condition (${toggled.value.trim().replace(/\s+/g, ' ').slice(0, 90)}) but no state attribute (aria-pressed for a toggle button, aria-current or aria-selected for the active tab or item, aria-checked or aria-expanded where they fit) and no label or text that changes: screen reader users cannot tell its state`
            });
        }
    }

    return facts;
}

/** Motion (CSS transitions and animations, style changes on scroll) with no prefers-reduced-motion anywhere. */
function scanMotion(
    styles: Array<{file: string; source: string}>,
    scripts: Array<{file: string; source: string}>
): AccessibilityFact[] {
    const all = [...styles, ...scripts];
    if (all.some(({source}) => /prefers-reduced-motion/.test(source))) {
        return [];
    }
    const facts: AccessibilityFact[] = [];
    const cssMotion = styles.flatMap(({file, source}) =>
        [...source.matchAll(/(?:^|[;{\s])(transition|animation)\s*:/g)].map(
            (match) => `${file}:${lineAt(source, match.index + match[0].indexOf(match[1]))}`
        )
    );
    if (cssMotion.length > 0) {
        const [first] = cssMotion;
        facts.push({
            file: first.slice(0, first.lastIndexOf(':')),
            line: Number(first.slice(first.lastIndexOf(':') + 1)),
            check: 'motion without prefers-reduced-motion',
            detail: `${cssMotion.length} CSS transition/animation declaration(s) (${cssMotion.slice(0, 5).join(', ')}) and no @media (prefers-reduced-motion) in the project`
        });
    }
    for (const {file, source} of scripts) {
        for (const match of source.matchAll(/addEventListener\(\s*['"]scroll['"]/g)) {
            const body = source.slice(match.index, match.index + 600);
            if (/\.style\.|classList|animate\(/.test(body)) {
                facts.push({
                    file,
                    line: lineAt(source, match.index),
                    check: 'motion without prefers-reduced-motion',
                    detail: 'a scroll listener changes styles (animation on scroll) and no prefers-reduced-motion check exists in the project'
                });
            }
        }
    }

    return facts;
}

// ---------------------------------------------------------------------------
// Entry point and text rendering
// ---------------------------------------------------------------------------

interface InlineStyle {
    tag: string;
    tagOffset: number;
    value: string;
    valueOffset: number;
    /** Background set by the attributes of the element itself (bgcolor), or of the closest one around it. */
    inherited: InheritedBackground | null;
}

/**
 * Inline style="…" attributes of a markup source (comments already blanked out). The tags are followed as
 * they open and close, so that text colored inside `<td style="background:#222">` or `<td bgcolor="#222">`
 * is compared with that background and not with the page.
 */
function inlineStyles(text: string): InlineStyle[] {
    const styles: InlineStyle[] = [];
    const open: Array<{name: string; background: InheritedBackground | null}> = [];
    for (const match of text.matchAll(MARKUP_TAG)) {
        const name = match[2].toLowerCase();
        if (match[1]) {
            const index = open.map((element) => element.name).lastIndexOf(name);
            if (index >= 0) {
                open.length = index;
            }
            continue;
        }
        const attributes = match[3];
        const style = STYLE_ATTRIBUTE.exec(attributes);
        const value = style ? (style[1] ?? style[2]) : null;
        const declared =
            value === null
                ? []
                : [...value.matchAll(/(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/gi)].map((found) =>
                      found[1].trim()
                  );
        const bgcolor = BGCOLOR_ATTRIBUTE.exec(attributes);
        const background: InheritedBackground | null =
            declared.length > 0
                ? {selector: `${name}[style]`, value: declared[declared.length - 1]}
                : bgcolor
                  ? {selector: `${name}[bgcolor]`, value: bgcolor[1] ?? bgcolor[2] ?? bgcolor[3]}
                  : null;
        if (style && value !== null) {
            const attributesOffset = match.index + 1 + match[1].length + match[2].length;
            styles.push({
                tag: name,
                tagOffset: match.index,
                value,
                valueOffset: attributesOffset + style.index + style[0].length - value.length - 1,
                inherited:
                    background ??
                    [...open].reverse().find((element) => element.background)?.background ??
                    null
            });
        }
        if (!VOID_ELEMENTS.test(name) && !attributes.trimEnd().endsWith('/')) {
            open.push({name, background});
        }
    }

    return styles;
}

export function scanAccessibility(root: string, files: RepoFile[]): AccessibilityScan {
    const candidates = files.filter((file) => !file.isBinary && !file.isGenerated && file.lineCount !== null);
    const known = new Set(candidates.map((file) => file.path));
    const cache = new Map<string, string>();
    const read = (file: string): string | null => {
        if (!known.has(file)) {
            return null;
        }
        if (!cache.has(file)) {
            cache.set(file, fs.readFileSync(path.join(root, file), 'utf8'));
        }

        return cache.get(file)!;
    };

    const markup = candidates.filter((file) => MARKUP_FILES.test(file.path));
    const facts = markup.flatMap((file) => scanMarkupFile(file.path, read(file.path)!));

    // A page is a page-like template that no other template includes.
    const includedFiles = new Set<string>();
    for (const file of markup) {
        for (const match of read(file.path)!.matchAll(EJS_INCLUDE)) {
            const target = resolveInclude(file.path, match[1], known);
            if (target) {
                includedFiles.add(target);
            }
        }
    }
    const pages = markup
        .filter((file) => PAGE_FILES.test(file.path) && !includedFiles.has(file.path))
        .map((file) => buildOutline(file.path, read, known))
        .filter((outline): outline is PageOutline => outline !== null);

    // Style sheets and <style> blocks of the markup (kept at their position to preserve line numbers).
    const styles: StyleSource[] = candidates
        .filter((file) => STYLE_FILES.test(file.path))
        .map((file) => ({file: file.path, source: read(file.path)!}));
    for (const file of markup) {
        const source = read(file.path)!;
        const blocks = [...source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)];
        const inline = inlineStyles(source.replace(COMMENT, blankOut));
        if (blocks.length > 0 || inline.length > 0) {
            let masked = blankOut(source);
            const write = (offset: number, value: string) =>
                (masked = masked.slice(0, offset) + value + masked.slice(offset + value.length));
            for (const block of blocks) {
                write(block.index + block[0].indexOf('>') + 1, block[1]);
            }
            // An inline style becomes a rule "tag[style] { … }" written over its tag, at the same offsets.
            const inlineBackgrounds = new Map<number, InheritedBackground>();
            for (const attribute of inline) {
                write(attribute.tagOffset, `${attribute.tag}[style]`);
                write(attribute.valueOffset - 1, `{${attribute.value.replace(/[{}]/g, ' ')}}`);
                if (attribute.inherited) {
                    inlineBackgrounds.set(attribute.valueOffset, attribute.inherited);
                }
            }
            styles.push({file: file.path, source: masked, inlineBackgrounds});
        }
    }
    const css = scanCss(styles);
    const markupSources = markup.map((file) => ({file: file.path, source: read(file.path)!}));
    // External scripts and inline <script> blocks (kept at their position to preserve line numbers).
    const scripts = candidates
        .filter((file) => SCRIPT_FILES.test(file.path))
        .map((file) => ({file: file.path, source: read(file.path)!}));
    for (const {file, source} of markupSources) {
        if (/<script\b[^>]*>[^<]/i.test(source)) {
            scripts.push({file, source});
        }
    }

    const writes = collectDynamicWrites(scripts);

    return {
        pages,
        facts: [
            ...facts,
            ...css.facts,
            ...scanDynamicContent(markupSources, writes),
            ...scanColorOnly(markupSources, styles, writes),
            ...scanMotion(styles, scripts),
            ...scanTitles(
                pages,
                scripts,
                candidates.some((file) => COMPONENT_FILES.test(file.path))
            ),
            ...scanIconToggles(markupSources),
            ...scanAutoUpdate(scripts),
            ...scanCharts(markupSources)
        ].sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line),
        contrasts: css.contrasts,
        checkedContrasts: css.checked
    };
}

function formatOutline(page: PageOutline): string[] {
    const [main, ...includes] = page.files;
    const headingSkips: string[] = [];
    for (let index = 1; index < page.headings.length; index++) {
        const previous = page.headings[index - 1];
        const current = page.headings[index];
        if (current.level > previous.level + 1) {
            headingSkips.push(`h${previous.level} → h${current.level} at ${current.location}`);
        }
    }
    const sequence = page.headings.map((heading) => `h${heading.level}`).join(' → ') || 'none';
    const lines = [
        `- ${main}${includes.length > 0 ? ` (assembled with ${includes.join(', ')})` : ''}`,
        `  - <html lang>: ${page.htmlTag === null ? 'no <html> tag found' : page.lang ? `"${page.lang}" (${page.htmlTag})` : `MISSING (${page.htmlTag})`}`,
        `  - <title>: ${page.title === null ? 'MISSING' : page.title === '' ? 'EMPTY' : `"${page.title}"`}`,
        `  - landmarks: ${page.landmarks.join(', ') || 'none'}${page.landmarks.includes('main') || page.landmarks.includes('role=main') ? '' : ' (no <main>)'}`,
        `  - headings: ${sequence}; ${page.h1Count} h1${headingSkips.length > 0 ? `; skipped levels: ${headingSkips.join('; ')}` : ''}`,
        `  - skip link as first link: ${page.hasSkipLink ? 'yes' : 'no'}`
    ];

    return lines;
}

/** Text of the pre-scan, as appended to the inventory. */
export function formatAccessibilityScan(scan: AccessibilityScan): string[] {
    const lines = [
        'Static pre-scan computed by code, for the accessibility agent. These are starting points: check each one in the file before reporting it, and look for what a static scan cannot see. Headings inside a template loop are counted once.'
    ];
    lines.push('', '### Pages (templates assembled with their includes)');
    if (scan.pages.length === 0) {
        lines.push('No HTML page or page template found.');
    }
    for (const page of scan.pages) {
        lines.push(...formatOutline(page));
    }

    lines.push('', '### Elements and focus');
    if (scan.facts.length === 0) {
        lines.push('Nothing detected.');
    }
    for (const fact of scan.facts) {
        lines.push(`- ${fact.file}:${fact.line} — ${fact.check} — ${fact.detail}`);
    }

    lines.push(
        '',
        `### Contrast (WCAG 1.4.3, computed from the declared CSS colors: ${scan.checkedContrasts} text/background pair(s) checked)`
    );
    const isKnown = (contrast: ContrastFact) =>
        contrast.backgroundSource === 'rule' || contrast.backgroundSource.startsWith('ancestor ');
    const known = scan.contrasts.filter(isKnown);
    const assumed = scan.contrasts.filter((contrast) => !isKnown(contrast));
    const formatContrast = (contrast: ContrastFact) => {
        const source =
            contrast.backgroundSource === 'rule'
                ? 'background of the same rule'
                : contrast.backgroundSource.startsWith('ancestor ')
                  ? `background of the ancestor rule "${contrast.backgroundSource.slice('ancestor '.length)}"`
                  : contrast.backgroundSource === 'page'
                    ? 'page background'
                    : 'no background declared, browser white';

        return `- ${contrast.file}:${contrast.line} — "${contrast.selector}" — text ${contrast.color} on ${contrast.background} (${source}) — ${contrast.ratio.toFixed(2)}:1, required ${contrast.required}:1`;
    };
    if (scan.contrasts.length === 0) {
        lines.push('No pair below the required ratio.');
    }
    if (known.length > 0) {
        lines.push('Failing, background declared in the CSS (reliable):', ...known.map(formatContrast));
    }
    if (assumed.length > 0) {
        lines.push(
            'Failing if the background is the assumed one: the element has no background of its own, so find in the markup the element it sits on (parent with a background color or an image) before reporting:',
            ...assumed.map(formatContrast)
        );
    }

    return lines;
}
