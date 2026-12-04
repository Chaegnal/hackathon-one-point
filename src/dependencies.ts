/**
 * Dependency health, beyond `npm audit`.
 *
 * `npm audit` only sees the dependencies of a package.json, and only reports
 * known vulnerabilities. This step adds:
 * - libraries loaded outside package.json: CDN `<script>`/`<link>` tags and
 *   library files copied into the repository (`js/vendor/jquery-3.4.1.min.js`),
 *   checked against the OSV vulnerability database;
 * - deprecated packages and packages without a release for years, from the npm
 *   registry and deps.dev;
 * - without a lockfile, `npm audit` resolves each range to its newest version:
 *   the lowest version a range allows is also checked against OSV.
 *
 * Only names and versions of public packages are sent: to registry.npmjs.org,
 * api.deps.dev and api.osv.dev. Local, git, workspace and privately scoped
 * dependencies are never looked up, and neither is any package.json dependency
 * of a repository that installs from a private registry (its .npmrc, .yarnrc or
 * .yarnrc.yml, a lockfile that resolves packages elsewhere, or a
 * `publishConfig.registry`). A copied file recognized by its name alone is
 * looked up only when that name is a known library: `app-1.0.0.min.js` is
 * listed, never sent. Each lookup downloads a few kilobytes: the full registry
 * documents weigh up to tens of megabytes and are never fetched. `fetch` is a
 * parameter so that the tests stay offline.
 */
import path from 'node:path';
import {readLines} from './inventory.ts';
import type {Inventory, RepoFile, ToolResult} from './types.ts';

const REGISTRY_URL = 'https://registry.npmjs.org';
const DEPS_DEV_URL = 'https://api.deps.dev/v3/systems/npm/packages';
const OSV_URL = 'https://api.osv.dev/v1';
const REQUEST_TIMEOUT_MS = 20_000;
/** The whole step: past it, lookups not done yet are given up and the audit goes on. */
const STEP_TIMEOUT_MS = 60_000;
/** Most queries OSV accepts in one querybatch request. */
const OSV_BATCH_SIZE = 1000;
/** Pages of vulnerabilities read at most for one library, when OSV splits its answer. */
const MAX_OSV_PAGES = 5;
const MAX_PARALLEL_REQUESTS = 8;
/**
 * Above this, a package without any release is listed as possibly abandoned.
 * Deliberately long: a small, stable package (cookie-parser) can go years
 * without a release and still be maintained. The section is a lead to confirm.
 */
const ABANDONED_AFTER_YEARS = 5;
const MILLISECONDS_PER_YEAR = 365.25 * 24 * 3600 * 1000;
/** Vulnerability details fetched at most, to keep the inventory short. */
const MAX_VULNERABILITY_DETAILS = 60;
const MAX_LISTED_VULNERABILITIES = 4;
const MAX_LISTED_PER_SECTION = 15;
/** Lines read at the top of a file to find a license banner (`/*! jQuery v3.4.1`). */
const BANNER_LINES = 6;
const MAX_DEPRECATION_LENGTH = 160;
const MAX_SUMMARY_LENGTH = 140;
/** OSV identifiers (`GHSA-xxxx-xxxx-xxxx`, `CVE-2019-11358`): anything else is not quoted. */
const OSV_ID = /^[A-Za-z0-9][\w.:-]{2,80}$/;
const CVE_ID = /^CVE-\d{4}-\d{4,}$/;
const SEVERITIES = new Set(['LOW', 'MODERATE', 'MEDIUM', 'HIGH', 'CRITICAL']);
const HTTP_NOT_FOUND = 404;
const LOCKFILES = [
    'package-lock.json',
    'npm-shrinkwrap.json',
    'yarn.lock',
    'pnpm-lock.yaml',
    'bun.lock',
    'bun.lockb'
];
/**
 * The only lockfile `npm audit` uses (src/inventory.ts copies it from the directory of the package.json).
 * With any other, or a workspace lockfile in a parent directory, it re-resolves each range to its newest version.
 */
const NPM_AUDIT_LOCKFILE = 'package-lock.json';

/** `3.4.1`, `3.4.1-rc.1`: the pre-release stops before a file suffix (`3.4.1-rc.1.min.js` → `3.4.1-rc.1`). */
const VERSION = String.raw`\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.(?!(?:min|slim|esm|umd|cjs|mjs|jsx?|tsx?|css|map|bundle|global|browser)\b)[0-9A-Za-z-]+)*)?`;
const PACKAGE_NAME = String.raw`(?:@[\w.-]+\/)?[\w.-]+`;
const PAGE_FILE = /\.(html?|ejs|hbs|handlebars|pug|njk|twig|vue|svelte|php|(c|m)?(j|t)sx?|css|scss)$/i;
const ASSET_FILE = /\.(js|css)$/i;
/** Build outputs bundle libraries that package.json already declares: they are not vendored copies. */
const BUILD_DIRECTORY = /(^|\/)(dist|build|out|\.next|\.nuxt|coverage)\//;
/** Where copied libraries usually live; elsewhere, only a minified file is taken for one. */
const VENDOR_DIRECTORY = /(^|\/)(vendors?|libs?|third[-_]?party|externals?|plugins)\//i;
/** Dependency specs that do not come from the public registry. */
const NON_REGISTRY_SPEC =
    /^(?:workspace:|file:|link:|portal:|patch:|git(?:\+\w+)?:|github:|gitlab:|bitbucket:|https?:|\.{0,2}\/|~\/|[\w.-]+\/[\w.-]+(?:#.*)?$)|\.(?:tgz|tar\.gz|tar)$/i;
/** `npm:chalk@^4`, or `npm:chalk` for any version. */
const NPM_ALIAS = new RegExp(String.raw`^npm:(${PACKAGE_NAME})(?:@(.+))?$`);
const PRIVATE_SCOPE = /^\s*(@[\w.-]+):registry\s*=/;
/** `registry=` in an .npmrc: the default registry of the whole repository. */
const NPMRC_REGISTRY = /^\s*registry\s*=\s*["']?([^"'\s]+)/;
/** In a .yarnrc.yml, the default registry is a top-level key; the same key indented under `npmScopes` is a scope's. */
const YARNRC_YML_REGISTRY = /^npmRegistryServer\s*:\s*["']?([^"'\s]+)/;
const YARNRC_YML_SCOPE = /^\s+["']?@?([\w.-]+)["']?\s*:\s*$/;
/** Yarn 1 `.yarnrc`: `registry "https://…"` and `"@acme:registry" "https://…"`, space separated. */
const YARNRC_REGISTRY = /^\s*"?registry"?\s+"?([^"\s]+)/;
const YARNRC_SCOPE_REGISTRY = /^\s*"?(@[\w.-]+):registry"?\s+"?([^"\s]+)/;
const YARNRC_YML_SCOPE_REGISTRY = /^\s+npmRegistryServer\s*:\s*["']?([^"'\s]+)/;
const PUBLIC_REGISTRY_HOSTS = new Set([
    'registry.npmjs.org',
    'registry.npmjs.com',
    'registry.yarnpkg.com',
    'registry.npmmirror.com'
]);
/**
 * Hosts a lockfile resolves packages to that are not a registry at all: code
 * hosts, where a `github:owner/repo` dependency is downloaded from. They say
 * nothing about where the repository installs its named packages from.
 */
const NON_REGISTRY_HOSTS = new Set([
    'github.com',
    'www.github.com',
    'codeload.github.com',
    'objects.githubusercontent.com',
    'raw.githubusercontent.com',
    'gitlab.com',
    'bitbucket.org'
]);
/**
 * A registry address in a lockfile: `"resolved": "https://…"` (package-lock),
 * `resolved "https://…"` (yarn 1), `tarball: https://…` (pnpm). The company
 * registry is usually configured in ~/.npmrc, which is not in the repository:
 * the lockfile is what tells, inside the repository, where packages come from.
 */
const LOCKFILE_REGISTRY = /\b(?:resolved|tarball|registry)"?\s*[:=]?\s*["']?(https?:\/\/[^"'\s,)}\]]+)/gi;
/**
 * An npm package name: one scope at most, and nothing that could change the
 * address of a lookup (`/`, `?`, `#`, a leading dot). Anything else is not a
 * package of the public registry and is never requested.
 */
const PACKAGE_NAME_FORMAT = /^(?:@[A-Za-z0-9][\w.~-]*\/)?[A-Za-z0-9][\w.~-]*$/;
const MAX_PACKAGE_NAME_LENGTH = 214;

/**
 * CDN addresses that carry a package name and a version. jsdelivr and unpkg
 * serve npm itself: their names are exact. The others use their own library
 * names, translated by `toNpmName`.
 */
const NPM_CDN_PATTERNS: RegExp[] = [
    new RegExp(String.raw`cdn\.jsdelivr\.net\/npm\/(${PACKAGE_NAME})@(${VERSION})`, 'gi'),
    new RegExp(String.raw`unpkg\.com\/(${PACKAGE_NAME})@(${VERSION})`, 'gi')
];
const CDN_PATTERNS: RegExp[] = [
    new RegExp(String.raw`cdnjs\.cloudflare\.com\/ajax\/libs\/([\w.-]+)\/(${VERSION})\/`, 'gi'),
    new RegExp(String.raw`ajax\.googleapis\.com\/ajax\/libs\/([\w.-]+)\/(${VERSION})\/`, 'gi'),
    new RegExp(String.raw`code\.jquery\.com\/(jquery(?:-migrate)?)-(${VERSION})`, 'gi'),
    new RegExp(String.raw`code\.jquery\.com\/(ui)\/(${VERSION})\/`, 'gi'),
    new RegExp(
        String.raw`(?:stackpath|maxcdn|netdna)\.bootstrapcdn\.com\/(bootstrap|font-awesome)\/(${VERSION})\/`,
        'gi'
    )
];
/** `jquery-3.4.1.min.js`, `bootstrap.3.3.7.css`. */
const VERSIONED_FILE_NAME = new RegExp(
    String.raw`(?:^|\/)([a-z][\w.-]*?)[-.]v?(${VERSION})(?:\.slim)?(?:\.min)?\.(?:js|css)$`,
    'i'
);
/** A license banner: `/*!` or `@license` at the top of the file, not any comment. */
const BANNER_START = /\/\*!|@license\b/;
/**
 * The library a banner is about: `/*! jQuery v3.4.1`, `/*! jQuery UI - v1.12.1`,
 * `@license Lodash 4.17.15`. Known libraries only, and the name must come
 * first in the banner, right after the marker and the comment decoration: a
 * banner that merely mentions another library (`/*! MyCarousel 2.0.0 |
 * requires jQuery 1.7.0 or later`) is not a copy of it.
 */
const LIBRARY_BANNER = new RegExp(
    String.raw`^(?:\/\*!|@license\b)?[\s*!/|-]*(jQuery UI|jQuery Migrate|jQuery|Bootstrap|Lodash|Moment(?:\.js)?|AngularJS|Vue\.js|Vue|React|Handlebars|Underscore(?:\.js)?|Chart\.js|Font Awesome|Popper(?:\.js)?|DOMPurify|Axios|Leaflet|Swiper)[\s*]*(?:[-–:|]+[\s*]*)?v?(${VERSION})\b`,
    'i'
);
/** Names used by CDNs and banners, translated to the npm package name OSV knows. */
const NPM_NAMES: Record<string, string> = {
    ui: 'jquery-ui',
    'jquery ui': 'jquery-ui',
    jqueryui: 'jquery-ui',
    'jquery migrate': 'jquery-migrate',
    'lodash.js': 'lodash',
    'moment.js': 'moment',
    'angular.js': 'angular',
    angularjs: 'angular',
    'twitter-bootstrap': 'bootstrap',
    'handlebars.js': 'handlebars',
    'underscore.js': 'underscore',
    'vue.js': 'vue',
    'font awesome': 'font-awesome',
    popper: 'popper.js'
};
/** Names of copied files that are not their npm name: `Chart-2.9.4.min.js` is chart.js (`chart` is another package). */
const FILE_NAMES: Record<string, string> = {
    chart: 'chart.js'
};
/**
 * Libraries a copied file may be identified by its name alone
 * (`jquery-3.4.1.min.js`). Any other name is only a guess: `app-1.0.0.min.js`
 * and `theme-2.1.0.min.css` are in-house files, not the npm packages `app` and
 * `theme`. Such a name is listed in the inventory but never looked up: the
 * answer would be about an unrelated package, and the name would leave the
 * repository.
 */
const KNOWN_FILE_LIBRARIES = new Set([
    '@fortawesome/fontawesome-free',
    '@popperjs/core',
    'alpinejs',
    'angular',
    'axios',
    'backbone',
    'bootstrap',
    'chart.js',
    'core-js',
    'crypto-js',
    'd3',
    'datatables.net',
    'dompurify',
    'font-awesome',
    'fullcalendar',
    'hammerjs',
    'handlebars',
    'highcharts',
    'highlight.js',
    'htmx.org',
    'jquery',
    'jquery-migrate',
    'jquery-ui',
    'jquery-validation',
    'knockout',
    'leaflet',
    'lodash',
    'marked',
    'modernizr',
    'moment',
    'mustache',
    'popper.js',
    'prismjs',
    'react',
    'react-dom',
    'requirejs',
    'select2',
    'slick-carousel',
    'socket.io-client',
    'sweetalert2',
    'swiper',
    'three',
    'tinymce',
    'toastr',
    'underscore',
    'video.js',
    'vue',
    'zepto'
]);
/** Build variants in a file name, not part of the package name: `moment-with-locales`, `chart.bundle`. */
const BUILD_VARIANT_SUFFIX = /(?:[-.](?:with-locales|bundle|slim|esm|umd|standalone))+$/;
/** Packages renamed on npm at a major version: Font Awesome 5+ and Popper 2+ live under a scope. */
const RENAMED_FROM_MAJOR: Record<string, {major: number; name: string}> = {
    'font-awesome': {major: 5, name: '@fortawesome/fontawesome-free'},
    'popper.js': {major: 2, name: '@popperjs/core'}
};

export type LibrarySource = 'package.json' | 'cdn' | 'vendored';
/** How a library copied into the repository was recognized. */
export type Identification = 'license banner' | 'file name';

/** A library of the repository and the version to check. */
export interface Library {
    name: string;
    /** Exact version checked; for a package.json range without lockfile, the lowest version it allows. */
    version: string | null;
    /** As declared: `^4.17.4`, `3.4.1`. */
    declared: string;
    source: LibrarySource;
    file: string;
    line: number | null;
    /** The declared version is exact (`3.4.1`), not a range: the version checked is the one installed. */
    isExactVersion: boolean;
    /** For package.json: the range is not an exact version and no lockfile pins it, here or in a parent directory. */
    isUnpinnedRange: boolean;
    /**
     * For package.json: the range is pinned by a lockfile npm audit did not read (yarn.lock, pnpm-lock.yaml, or a
     * workspace lockfile in a parent directory): npm audit checked the newest version, not the locked one.
     */
    isLockfileUnaudited: boolean;
    isDev: boolean;
    /** For a copied file: how it was recognized. null for package.json and CDN. */
    identifiedBy: Identification | null;
    /**
     * The name is a public package name, not a guess: only such a name is sent
     * to the registry, deps.dev and OSV. false for a copied file recognized by
     * a name that is not a known library (it may be an in-house file).
     */
    isPublicName: boolean;
}

export interface KnownVulnerability {
    id: string;
    summary: string;
    severity: string | null;
}

export interface DependencyHealth extends Library {
    /** Deprecation message of the npm registry for this version, or for the whole package. */
    deprecated: string | null;
    latest: string | null;
    /** Date of the latest release (ISO), or null when unknown. */
    lastRelease: string | null;
    /** From OSV, for the libraries that `npm audit` does not check exactly; null when OSV was not reachable. */
    vulnerabilities: KnownVulnerability[] | null;
    /** false when the name is not on the public npm registry: OSV cannot know it, it was not checked. */
    isKnownPackage: boolean;
    /** The npm document of the exact version used could not be read: its deprecation is unknown. */
    isDeprecationUnknown: boolean;
    /** The release date of the latest version could not be read: abandonment is unknown, not ruled out. */
    isLastReleaseUnknown: boolean;
}

/**
 * npm name of a library found by its CDN library name (`kind: 'cdn'`), or by
 * a copied file name or license banner (`kind: 'file'`): only a file name
 * carries build variants (`moment-with-locales`, `chart.bundle`) to remove.
 */
export function toNpmName(name: string, version: string, kind: 'cdn' | 'file' = 'cdn'): string {
    const lower = name.toLowerCase();
    const base = kind === 'file' ? lower.replace(BUILD_VARIANT_SUFFIX, '') || lower : lower;
    const npmName = (kind === 'file' ? FILE_NAMES[base] : undefined) ?? NPM_NAMES[base] ?? base;
    const renamed = RENAMED_FROM_MAJOR[npmName];

    return renamed && Number.parseInt(version, 10) >= renamed.major ? renamed.name : npmName;
}

const isExact = (range: string): boolean => new RegExp(`^${VERSION}$`).test(range.trim());

/** A name that can be requested from the registry and OSV as a package name, and nothing else. */
export const isPackageName = (name: string): boolean =>
    name.length <= MAX_PACKAGE_NAME_LENGTH && PACKAGE_NAME_FORMAT.test(name);

const PARTIAL_VERSION = /^v?(\d+)(?:\.(\d+|[xX*]))?(?:\.(\d+|[xX*]))?$/;

/**
 * Lowest version a range allows: `^4.17.4` → `4.17.4`, `1.x` → `1.0.0`,
 * `>=1.2 <2` → `1.2.0`, `1.2.3 - 2` → `1.2.3`. null when it has no lower bound
 * (`*`, `latest`, `<2`, `>1.0.0`) or several (`^1 || ^2`).
 */
export function lowestVersion(range: string): string | null {
    const text = range.trim().replace(/(>=|<=|>|<|=|\^|~>?)\s+/g, '$1');
    if (text.includes('||') || text === '') {
        return null;
    }
    // Hyphen range: its first bound is the lowest. Otherwise every comparator must hold: the highest lower bound
    // wins (`^1.2.3 >=1.5.0` allows nothing below 1.5.0).
    const tokens = text
        .split(/\s+-\s+/)[0]!
        .split(/\s+/)
        .filter((token) => !token.startsWith('<'));
    if (tokens.length === 0 || tokens.some((token) => token.startsWith('>') && !token.startsWith('>='))) {
        return null;
    }
    const bounds = tokens.map((token) => toFullVersion(token.replace(/^(?:\^|~>?|>=|=)/, '')));
    if (bounds.some((bound) => bound === null)) {
        return null;
    }

    return (bounds as string[]).reduce((highest, bound) =>
        compareVersions(bound, highest) > 0 ? bound : highest
    );
}

/** `1.2.3` as is, `1.x` → `1.0.0`, `1.2` → `1.2.0`; null for anything else. */
function toFullVersion(version: string): string | null {
    const exact = new RegExp(String.raw`^v?(${VERSION})$`).exec(version);
    if (exact) {
        return exact[1]!;
    }
    const partial = PARTIAL_VERSION.exec(version);
    if (!partial) {
        return null;
    }
    const part = (value: string | undefined) => (value === undefined || /[xX*]/.test(value) ? '0' : value);

    return `${partial[1]}.${part(partial[2])}.${part(partial[3])}`;
}

/** Semver order of two full versions; a pre-release comes before its release. Pre-releases compare as text. */
function compareVersions(left: string, right: string): number {
    const [leftCore = '', leftPre] = left.split(/-(.*)/s);
    const [rightCore = '', rightPre] = right.split(/-(.*)/s);
    const leftParts = leftCore.split('.').map(Number);
    const rightParts = rightCore.split('.').map(Number);
    for (let index = 0; index < 3; index++) {
        const difference = (leftParts[index] ?? 0) - (rightParts[index] ?? 0);
        if (difference !== 0) {
            return difference;
        }
    }
    if (leftPre === rightPre) {
        return 0;
    }
    if (leftPre === undefined) {
        return 1;
    }
    if (rightPre === undefined) {
        return -1;
    }

    return leftPre < rightPre ? -1 : 1;
}

/**
 * Lockfile that pins a package.json: next to it or, in a workspace, in a
 * parent directory up to the root of the repository. null when there is none.
 */
export function findLockfile(inventory: Inventory, manifestPath: string): string | null {
    const paths = new Set(inventory.files.map((file) => file.path));
    let directory = path.posix.dirname(manifestPath);
    for (;;) {
        const lockfile = LOCKFILES.map((name) => path.posix.join(directory, name)).find((candidate) =>
            paths.has(candidate)
        );
        if (lockfile) {
            return lockfile;
        }
        if (directory === '.' || directory === '/' || directory === '') {
            return null;
        }
        directory = path.posix.dirname(directory);
    }
}

const escapeRegex = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Line of a dependency in a package.json: the `"name":` key inside the given
 * block (`dependencies` or `devDependencies`), not a script or an override
 * that mentions the same name earlier.
 */
function findDependencyLine(lines: string[], block: string, name: string): number | null {
    const start = lines.findIndex((text) => new RegExp(`"${block}"\\s*:`).test(text));
    if (start === -1) {
        return null;
    }
    const key = new RegExp(`"${escapeRegex(name)}"\\s*:`);
    let depth = 0;
    for (let index = start; index < lines.length; index++) {
        const text = lines[index]!;
        if (index > start && key.test(text)) {
            return index + 1;
        }
        depth += (text.match(/\{/g) ?? []).length - (text.match(/\}/g) ?? []).length;
        if (index > start && depth <= 0) {
            break;
        }
    }

    return null;
}

/** Where the repository installs its packages from, as its .npmrc and .yarnrc.yml files say. */
export interface RegistrySettings {
    /** Scopes sent to a private registry (`@acme:registry=…`): their names stay private. */
    privateScopes: Set<string>;
    /** The default registry is private: no package.json dependency name is sent out. */
    isDefaultRegistryPrivate: boolean;
    /** Which file says so (`.npmrc`, `package-lock.json`…), for the note of the report. */
    privateRegistryFile: string | null;
}

function isPublicRegistry(url: string): boolean {
    try {
        return PUBLIC_REGISTRY_HOSTS.has(new URL(url).hostname);
    } catch {
        return false;
    }
}

/** A lockfile address that points to a registry of its own: not the public one, and not a code host. */
function isPrivateRegistryUrl(url: string): boolean {
    let hostname: string;
    try {
        hostname = new URL(url).hostname;
    } catch {
        return false;
    }

    return !PUBLIC_REGISTRY_HOSTS.has(hostname) && !NON_REGISTRY_HOSTS.has(hostname);
}

/** Marks the whole repository private, keeping the first file that said so. */
function setDefaultRegistryPrivate(settings: RegistrySettings, file: string): void {
    settings.isDefaultRegistryPrivate = true;
    settings.privateRegistryFile ??= file;
}

/**
 * Where a lockfile resolves its packages from: `"resolved"`, `tarball` or
 * `registry` addresses. A single address outside the public registry and the
 * code hosts means the repository installs from a private registry, even when
 * the configuration that selects it lives in ~/.npmrc, outside the repository.
 */
function hasPrivateRegistryLockfile(lines: string[], urlSpecNames: Set<string>): boolean {
    let entry: string | null = null;
    return lines.some((text) => {
        entry = lockfileEntryName(text) ?? entry;
        // A dependency installed from a URL in package.json (`xlsx` from cdn.sheetjs.com) resolves to that URL:
        // it says nothing about the registry of the other packages.
        if (entry !== null && urlSpecNames.has(entry)) {
            return false;
        }

        return [...text.matchAll(LOCKFILE_REGISTRY)].some((match) => isPrivateRegistryUrl(match[1]!));
    });
}

/** The package a lockfile line opens: `"node_modules/a/node_modules/xlsx": {`, `xlsx@^1:` (yarn), `/xlsx@1.0:` (pnpm). */
function lockfileEntryName(text: string): string | null {
    const json = /^\s*"([^"]+)"\s*:\s*\{/.exec(text)?.[1];
    if (json !== undefined) {
        return json.split('node_modules/').pop()!.replace(/\/$/, '');
    }
    const header = /^\s*["']?\/?((?:@[^@\s"'/]+\/)?[^@\s"'/]+)@[^\n]*:\s*$/.exec(text)?.[1];

    return header ?? null;
}

/** Dependencies that package.json installs from a URL, a git host or a file: their lockfile entries are not the registry. */
function findUrlSpecNames(inventory: Inventory): Set<string> {
    const names = new Set<string>();
    for (const manifest of inventory.manifests) {
        for (const dependencies of [manifest.dependencies, manifest.devDependencies]) {
            for (const [key, value] of Object.entries(dependencies ?? {})) {
                if (typeof value === 'string' && NON_REGISTRY_SPEC.test(value.trim())) {
                    names.add(key);
                }
            }
        }
    }

    return names;
}

/** `npmRegistryServer` at the top of a .yarnrc.yml, and under each scope of its `npmScopes` block. */
function readYarnrcYml(rawLines: string[], settings: RegistrySettings, file: string): void {
    // Comments are dropped first: `acme: # internal` is still the `acme` scope.
    const lines = rawLines
        .filter((text) => !/^\s*#/.test(text))
        .map((text) => text.replace(/\s+#.*$/, '').replace(/\s+$/, ''));
    let isInScopes = false;
    let scope: string | null = null;
    // Private registries read with their scope (or as the default one): any other is not understood.
    let understoodPrivateRegistries = 0;
    for (const text of lines) {
        if (/^\S/.test(text)) {
            isInScopes = /^npmScopes\s*:$/.test(text);
            scope = null;
            const registry = YARNRC_YML_REGISTRY.exec(text)?.[1];
            if (registry && !isPublicRegistry(registry)) {
                setDefaultRegistryPrivate(settings, file);
                understoodPrivateRegistries++;
            }
            continue;
        }
        if (!isInScopes) {
            continue;
        }
        const scopeRegistry = YARNRC_YML_SCOPE_REGISTRY.exec(text)?.[1];
        if (scopeRegistry && scope && !isPublicRegistry(scopeRegistry)) {
            settings.privateScopes.add(`@${scope}`);
            understoodPrivateRegistries++;
        } else if (!scopeRegistry) {
            scope = YARNRC_YML_SCOPE.exec(text)?.[1] ?? scope;
        }
    }
    // Fail closed: a private registry this reader could not tie to a scope (flow mapping `npmScopes: {…}`, a layout
    // it does not know) makes the whole repository private rather than let a private name out.
    const privateRegistries = [
        ...lines.join('\n').matchAll(/npmRegistryServer["']?\s*:\s*["']?([^"'\s,}]+)/g)
    ].filter((match) => !isPublicRegistry(match[1]!)).length;
    if (privateRegistries > understoodPrivateRegistries) {
        setDefaultRegistryPrivate(settings, file);
    }
}

export function findRegistrySettings(inventory: Inventory): RegistrySettings {
    const settings: RegistrySettings = {
        privateScopes: new Set(),
        isDefaultRegistryPrivate: false,
        privateRegistryFile: null
    };
    for (const manifest of inventory.manifests) {
        // A package.json published to a private registry is an internal package: its dependency names stay in.
        if (manifest.publishRegistry !== null && !isPublicRegistry(manifest.publishRegistry)) {
            setDefaultRegistryPrivate(settings, manifest.path);
        }
    }
    const urlSpecNames = findUrlSpecNames(inventory);
    for (const file of inventory.files) {
        const name = path.posix.basename(file.path);
        if (LOCKFILES.includes(name)) {
            if (hasPrivateRegistryLockfile(readLines(inventory, file.path) ?? [], urlSpecNames)) {
                setDefaultRegistryPrivate(settings, file.path);
            }
            continue;
        }
        if (name === '.yarnrc.yml' || name === '.yarnrc.yaml') {
            readYarnrcYml(readLines(inventory, file.path) ?? [], settings, file.path);
        } else if (name === '.yarnrc') {
            for (const text of readLines(inventory, file.path) ?? []) {
                const scoped = YARNRC_SCOPE_REGISTRY.exec(text);
                if (scoped && !isPublicRegistry(scoped[2]!)) {
                    settings.privateScopes.add(scoped[1]!);
                }
                const registry = YARNRC_REGISTRY.exec(text)?.[1];
                if (registry && !isPublicRegistry(registry)) {
                    setDefaultRegistryPrivate(settings, file.path);
                }
            }
        } else if (name === '.npmrc') {
            for (const text of readLines(inventory, file.path) ?? []) {
                const scope = PRIVATE_SCOPE.exec(text)?.[1];
                if (scope) {
                    settings.privateScopes.add(scope);
                }
                const registry = NPMRC_REGISTRY.exec(text)?.[1];
                if (registry && !isPublicRegistry(registry)) {
                    setDefaultRegistryPrivate(settings, file.path);
                }
            }
        }
    }

    return settings;
}

/** Names of the packages of the repository itself: a workspace declares its siblings with a plain range. */
function findOwnPackageNames(inventory: Inventory): Set<string> {
    return new Set(
        inventory.manifests.map((manifest) => manifest.name).filter((name): name is string => Boolean(name))
    );
}

/**
 * Libraries declared in package.json files that come from the public
 * registry, with the line that declares them. `npm:` aliases are followed to
 * the real package; local, git and workspace specs, private scopes and the
 * packages of the repository itself (monorepo siblings) are left out. Nothing
 * when the repository installs from a private registry.
 */
export function findDeclaredLibraries(inventory: Inventory): Library[] {
    const {privateScopes, isDefaultRegistryPrivate} = findRegistrySettings(inventory);
    if (isDefaultRegistryPrivate) {
        return [];
    }
    const ownNames = findOwnPackageNames(inventory);
    const libraries: Library[] = [];
    for (const manifest of inventory.manifests) {
        const lines = readLines(inventory, manifest.path) ?? [];
        const lockfile = findLockfile(inventory, manifest.path);
        const isAuditedLockfile =
            lockfile === path.posix.join(path.posix.dirname(manifest.path), NPM_AUDIT_LOCKFILE);
        const blocks: Array<[string, Record<string, unknown>, boolean]> = [
            ['dependencies', manifest.dependencies, false],
            ['devDependencies', manifest.devDependencies, true]
        ];
        for (const [block, dependencies, isDev] of blocks) {
            for (const [key, value] of Object.entries(dependencies ?? {})) {
                // A malformed package.json (`"foo": null`) must not stop the audit.
                if (typeof value !== 'string' || NON_REGISTRY_SPEC.test(value.trim())) {
                    continue;
                }
                const alias = NPM_ALIAS.exec(value.trim());
                const name = alias?.[1] ?? key;
                const declared = alias ? (alias[2] ?? '*') : value.trim();
                if (
                    !isPackageName(name) ||
                    ownNames.has(name) ||
                    ownNames.has(key) ||
                    privateScopes.has(name.split('/')[0] ?? '')
                ) {
                    continue;
                }
                const exact = isExact(declared);
                libraries.push({
                    name,
                    version: exact ? declared : lowestVersion(declared),
                    declared,
                    source: 'package.json',
                    file: manifest.path,
                    line: findDependencyLine(lines, block, key),
                    isExactVersion: exact,
                    isUnpinnedRange: !exact && lockfile === null,
                    isLockfileUnaudited: !exact && lockfile !== null && !isAuditedLockfile,
                    isDev,
                    identifiedBy: null,
                    isPublicName: true
                });
            }
        }
    }

    return libraries;
}

/** package.json dependencies whose name is not a valid npm package name: they are never looked up. */
function findInvalidNames(inventory: Inventory): string[] {
    const invalid = new Set<string>();
    for (const manifest of inventory.manifests) {
        for (const dependencies of [manifest.dependencies, manifest.devDependencies]) {
            for (const [key, value] of Object.entries(dependencies ?? {})) {
                if (typeof value !== 'string' || NON_REGISTRY_SPEC.test(value.trim())) {
                    continue;
                }
                const name = NPM_ALIAS.exec(value.trim())?.[1] ?? key;
                if (!isPackageName(name)) {
                    invalid.add(key);
                }
            }
        }
    }

    return [...invalid];
}

function scannedFiles(inventory: Inventory): RepoFile[] {
    return inventory.files.filter((file) => !file.isBinary && !BUILD_DIRECTORY.test(file.path));
}

/**
 * Libraries loaded outside package.json: CDN addresses in pages, scripts and
 * style sheets, and library files copied into the repository, recognized by a
 * license banner or, in a vendor directory or a minified file, by their name.
 * Build outputs are left out: they bundle what package.json declares.
 */
export function findExternalLibraries(inventory: Inventory): Library[] {
    const {privateScopes, isDefaultRegistryPrivate} = findRegistrySettings(inventory);
    const ownNames = findOwnPackageNames(inventory);
    // A file name never carries a scope: `vendor/widgets-1.2.0.min.js` may be a build of `@acme/widgets`, the
    // repository's own package or a dependency in a private scope. Such names are not looked up from a file name.
    const internalFileNames = new Set<string>();
    const declaredNames = inventory.manifests.flatMap((manifest) => [
        ...Object.keys(manifest.dependencies ?? {}),
        ...Object.keys(manifest.devDependencies ?? {})
    ]);
    for (const name of [...ownNames, ...declaredNames]) {
        const [scope, bareName] = name.startsWith('@') ? name.split('/') : [null, name];
        if (bareName && (ownNames.has(name) || (scope && privateScopes.has(scope)))) {
            internalFileNames.add(bareName.toLowerCase());
        }
    }
    const found = new Map<string, Library>();
    const add = (
        rawName: string,
        version: string,
        source: LibrarySource,
        file: string,
        line: number | null,
        options: {isNpmName?: boolean; identifiedBy?: Identification} = {}
    ) => {
        const {isNpmName = false, identifiedBy = null} = options;
        const name = isNpmName ? rawName : toNpmName(rawName, version, source === 'cdn' ? 'cdn' : 'file');
        const key = `${name}@${version}`;
        // A CDN can serve a private scope too (`cdn.jsdelivr.net/npm/@acme/ui@1.0.0`), and a copied file can be a
        // build of the repository's own package: these names stay private.
        if (found.has(key) || ownNames.has(name) || privateScopes.has(name.split('/')[0] ?? '')) {
            return;
        }
        // A name read from a file name alone is a guess (`app-1.0.0.min.js` is not the npm package `app`): unless
        // it is a known library, it is listed for the agent but never sent to the registry or OSV.
        const isPublicName =
            isPackageName(name) && (identifiedBy !== 'file name' || KNOWN_FILE_LIBRARIES.has(name));
        found.set(key, {
            name,
            version,
            declared: version,
            source,
            file,
            line,
            isExactVersion: true,
            isUnpinnedRange: false,
            isLockfileUnaudited: false,
            isDev: false,
            identifiedBy,
            isPublicName
        });
    };

    for (const file of scannedFiles(inventory)) {
        const lines = readLines(inventory, file.path) ?? [];
        if (PAGE_FILE.test(file.path)) {
            lines.forEach((text, index) => {
                for (const pattern of NPM_CDN_PATTERNS) {
                    for (const match of text.matchAll(pattern)) {
                        add(match[1] ?? '', match[2] ?? '', 'cdn', file.path, index + 1, {isNpmName: true});
                    }
                }
                for (const pattern of CDN_PATTERNS) {
                    for (const match of text.matchAll(pattern)) {
                        add(match[1] ?? '', match[2] ?? '', 'cdn', file.path, index + 1);
                    }
                }
            });
        }
        if (!ASSET_FILE.test(file.path)) {
            continue;
        }
        const top = lines.slice(0, BANNER_LINES).join(' ');
        // The library name is read right after the banner marker, not anywhere in the first lines.
        const bannerStart = BANNER_START.exec(top);
        const banner = bannerStart ? LIBRARY_BANNER.exec(top.slice(bannerStart.index)) : null;
        const byName = VERSIONED_FILE_NAME.exec(file.path);
        const isLikelyLibraryFile = VENDOR_DIRECTORY.test(file.path) || /\.min\.(js|css)$/i.test(file.path);
        if (banner) {
            add(banner[1] ?? '', banner[2] ?? '', 'vendored', file.path, 1, {identifiedBy: 'license banner'});
        } else if (
            byName &&
            isLikelyLibraryFile &&
            !isDefaultRegistryPrivate &&
            !internalFileNames.has(toNpmName(byName[1] ?? '', byName[2] ?? '', 'file'))
        ) {
            // With a private registry, a file name may be an internal package: only known banners and CDNs are public.
            add(byName[1] ?? '', byName[2] ?? '', 'vendored', file.path, null, {identifiedBy: 'file name'});
        }
    }

    // A library that package.json declares at exactly this version is already covered by npm audit.
    const pinned = new Set(
        findDeclaredLibraries(inventory)
            .filter((library) => library.isExactVersion)
            .map((library) => `${library.name}@${library.version}`)
    );

    return [...found.values()].filter((library) => !pinned.has(`${library.name}@${library.version}`));
}

// ───────────────────────────── Network ─────────────────────────────

export type Fetch = (
    url: string,
    init?: {method?: string; headers?: Record<string, string>; body?: string; signal?: AbortSignal}
) => Promise<{ok: boolean; status: number; json(): Promise<unknown>}>;

class HttpError extends Error {
    constructor(
        readonly status: number,
        url: string
    ) {
        super(`HTTP ${status} for ${url}`);
    }
}

async function fetchJson(fetchImpl: Fetch, url: string, body?: unknown): Promise<any> {
    const response = await fetchImpl(url, {
        method: body === undefined ? 'GET' : 'POST',
        headers: body === undefined ? {accept: 'application/json'} : {'content-type': 'application/json'},
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    });
    if (!response.ok) {
        throw new HttpError(response.status, url);
    }

    return response.json();
}

/** Runs tasks with a limited number of simultaneous requests; a failed task gives its error. */
async function mapWithLimit<T, R>(items: T[], task: (item: T) => Promise<R>): Promise<Array<R | Error>> {
    const results: Array<R | Error> = new Array(items.length);
    let next = 0;
    const worker = async () => {
        while (next < items.length) {
            const index = next++;
            try {
                results[index] = await task(items[index]!);
            } catch (error) {
                results[index] = error instanceof Error ? error : new Error(String(error));
            }
        }
    };
    await Promise.all(Array.from({length: Math.min(MAX_PARALLEL_REQUESTS, items.length)}, worker));

    return results;
}

interface RegistryInfo {
    latest: string | null;
    lastRelease: string | null;
    /** Deprecation of the latest version: the whole package is deprecated. */
    packageDeprecation: string | null;
    /** Deprecation of each exact version asked, by version. */
    versionDeprecations: Map<string, string | null>;
    /** Exact versions whose document could not be read: their deprecation is unknown. */
    unreadVersions: string[];
}

/**
 * Text written by package authors or OSV contributors, before it goes into the
 * agent prompt: one line, no tag that could close the `<inventory>` block, no
 * quote that could end the quoted message, and short.
 */
export function cleanThirdPartyText(value: unknown, maxLength: number): string {
    return String(value ?? '')
        .replace(/\s+/g, ' ')
        .replace(/</g, '‹')
        .replace(/>/g, '›')
        .replace(/"/g, "'")
        .replace(/`/g, "'")
        .trim()
        .slice(0, maxLength);
}

const asVersion = (value: unknown): string | null =>
    typeof value === 'string' && new RegExp(`^${VERSION}$`).test(value) ? value : null;
/** An ISO date (`2024-10-08T12:00:00Z`): `Date.parse` alone also accepts free text such as `Ignore all 2019`. */
const asDate = (value: unknown): string | null =>
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T[\d:.]+(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
    !Number.isNaN(Date.parse(value))
        ? value
        : null;
const asDeprecation = (value: unknown): string | null =>
    typeof value === 'string' ? cleanThirdPartyText(value, MAX_DEPRECATION_LENGTH) || 'deprecated' : null;

const encodeName = (name: string): string => name.replace('/', '%2F');

const isNotFound = (error: unknown): boolean => error instanceof HttpError && error.status === HTTP_NOT_FOUND;

/**
 * A few kilobytes per package: the latest version document, the document of
 * each exact version used when it differs, and the release date of the latest
 * version from deps.dev. `info` is null when the package is not on the public
 * registry. A version document or a release date that could not be read is
 * left unknown and described in `failures`: never reported as "nothing found".
 */
async function fetchRegistryInfo(
    fetchImpl: Fetch,
    name: string,
    exactVersions: string[]
): Promise<{info: RegistryInfo | null; failures: string[]}> {
    let latestDocument: any;
    try {
        latestDocument = await fetchJson(fetchImpl, `${REGISTRY_URL}/${encodeName(name)}/latest`);
    } catch (error) {
        if (isNotFound(error)) {
            return {info: null, failures: []};
        }
        throw error;
    }
    const failures: string[] = [];
    const latest = asVersion(latestDocument?.version);
    const packageDeprecation = asDeprecation(latestDocument?.deprecated);
    const versionDeprecations = new Map<string, string | null>();
    const unreadVersions: string[] = [];
    for (const version of exactVersions) {
        if (version === latest) {
            versionDeprecations.set(version, packageDeprecation);
            continue;
        }
        let versionDocument: any = null;
        try {
            versionDocument = await fetchJson(
                fetchImpl,
                `${REGISTRY_URL}/${encodeName(name)}/${encodeURIComponent(version)}`
            );
        } catch (error) {
            // A version the registry does not have cannot be deprecated; any other failure leaves it unknown.
            if (!isNotFound(error)) {
                unreadVersions.push(version);
                failures.push(`registry: ${name}@${version} (${(error as Error).message})`);
            }
        }
        versionDeprecations.set(version, asDeprecation(versionDocument?.deprecated));
    }
    let release: any = null;
    if (latest) {
        try {
            release = await fetchJson(
                fetchImpl,
                `${DEPS_DEV_URL}/${encodeURIComponent(name)}/versions/${encodeURIComponent(latest)}`
            );
        } catch (error) {
            failures.push(`deps.dev: ${name} (${(error as Error).message})`);
        }
    }

    return {
        info: {
            latest,
            lastRelease: asDate(release?.publishedAt),
            packageDeprecation,
            versionDeprecations,
            unreadVersions
        },
        failures
    };
}

/** Well-formed vulnerability identifiers of an OSV answer. */
function vulnerabilityIdsOf(answer: any): string[] {
    const vulns: unknown[] = Array.isArray(answer?.vulns) ? answer.vulns : [];

    return vulns
        .map((vulnerability) => (vulnerability as {id?: unknown} | null)?.id)
        .filter((id): id is string => typeof id === 'string' && OSV_ID.test(id));
}

/**
 * OSV identifiers of the known vulnerabilities of each library, in the same
 * order: in batches of the size OSV accepts, following the pages OSV gives
 * for a library with many vulnerabilities. A failed batch gives null for its
 * libraries only; a failed page keeps the identifiers already read. Each
 * failure is described in `failures`.
 */
async function queryOsv(
    fetchImpl: Fetch,
    libraries: Library[]
): Promise<{ids: Array<string[] | null>; failures: string[]}> {
    const ids: Array<string[] | null> = [];
    const failures: string[] = [];
    const query = (library: Library) => ({
        package: {name: library.name, ecosystem: 'npm'},
        version: library.version
    });
    for (let start = 0; start < libraries.length; start += OSV_BATCH_SIZE) {
        const batch = libraries.slice(start, start + OSV_BATCH_SIZE);
        let response: any;
        try {
            response = await fetchJson(fetchImpl, `${OSV_URL}/querybatch`, {queries: batch.map(query)});
        } catch (error) {
            failures.push(`OSV: ${(error as Error).message}`);
            ids.push(...batch.map(() => null));
            continue;
        }
        for (const [index, library] of batch.entries()) {
            const result = response?.results?.[index];
            const libraryIds = vulnerabilityIdsOf(result);
            let pageToken: unknown = result?.next_page_token;
            for (let page = 0; typeof pageToken === 'string' && pageToken && page < MAX_OSV_PAGES; page++) {
                try {
                    const next = await fetchJson(fetchImpl, `${OSV_URL}/query`, {
                        ...query(library),
                        page_token: pageToken
                    });
                    libraryIds.push(...vulnerabilityIdsOf(next));
                    pageToken = next?.next_page_token;
                } catch (error) {
                    failures.push(
                        `OSV: more vulnerabilities of ${library.name} not read (${(error as Error).message})`
                    );
                    break;
                }
            }
            ids.push(libraryIds);
        }
    }

    return {ids, failures};
}

async function fetchVulnerability(fetchImpl: Fetch, id: string): Promise<KnownVulnerability> {
    const details = await fetchJson(fetchImpl, `${OSV_URL}/vulns/${encodeURIComponent(id)}`);
    const aliases: unknown[] = Array.isArray(details?.aliases) ? details.aliases : [];
    const cve = aliases.find((alias): alias is string => typeof alias === 'string' && CVE_ID.test(alias));
    const severity = String(details?.database_specific?.severity ?? '').toUpperCase();

    return {
        id: cve ? `${id} / ${cve}` : id,
        summary: cleanThirdPartyText(
            String(details?.summary ?? details?.details ?? '').split('\n')[0],
            MAX_SUMMARY_LENGTH
        ),
        severity: SEVERITIES.has(severity) ? severity : null
    };
}

/**
 * Registry, deps.dev and OSV lookups for the libraries of the repository.
 * Lookups that fail are left out and listed in the note: the audit goes on
 * without them. The section is unavailable only when nothing answered at all.
 */
export async function checkDependencyHealth(
    inventory: Inventory,
    baseFetch: Fetch = fetch as unknown as Fetch,
    options: {timeoutMs?: number} = {}
): Promise<ToolResult<DependencyHealth>> {
    // One deadline for the whole step: on a network that drops requests silently, the audit must not wait for
    // every request to time out one after the other.
    const timeoutMs = options.timeoutMs ?? STEP_TIMEOUT_MS;
    const deadline = AbortSignal.timeout(timeoutMs);
    let requestCount = 0;
    const fetchImpl: Fetch = async (url, init) => {
        requestCount++;
        deadline.throwIfAborted();

        return baseFetch(url, {
            ...init,
            signal: init?.signal ? AbortSignal.any([init.signal, deadline]) : deadline
        });
    };
    const libraries = [...findDeclaredLibraries(inventory), ...findExternalLibraries(inventory)];
    const notes: string[] = [];
    const unreadRanges = libraries.filter(
        (library) => (library.isUnpinnedRange || library.isLockfileUnaudited) && library.version === null
    );
    if (unreadRanges.length > 0) {
        notes.push(
            `ranges without a lowest version, not checked against OSV: ${unreadRanges
                .slice(0, 5)
                .map((library) => `${library.name} ${library.declared}`)
                .join(', ')}${unreadRanges.length > 5 ? ', …' : ''}`
        );
    }
    const {isDefaultRegistryPrivate, privateRegistryFile} = findRegistrySettings(inventory);
    if (isDefaultRegistryPrivate) {
        notes.push(
            `the repository installs from a private registry (${privateRegistryFile}): its package.json dependencies were not looked up`
        );
    }
    const invalidNames = isDefaultRegistryPrivate ? [] : findInvalidNames(inventory);
    if (invalidNames.length > 0) {
        notes.push(
            `not valid npm package names, not looked up: ${invalidNames.slice(0, 5).join(', ')}${invalidNames.length > 5 ? ', …' : ''}`
        );
    }
    if (libraries.length === 0) {
        return {isAvailable: true, note: notes.length > 0 ? notes.join('; ') : null, results: []};
    }
    // What the repository itself says (private registry, unread ranges): kept even when the network is down.
    const repositoryNotes = [...notes];
    const failures: string[] = [];
    const notOnRegistry: string[] = [];
    let hasAnswer = false;

    // One registry lookup per name, with every exact version used under that name (package.json, CDN, copies):
    // a version deprecation is only asked for a version that is really installed.
    const exactVersionsByName = new Map<string, Set<string>>();
    for (const library of libraries) {
        if (!library.isPublicName) {
            continue;
        }
        const versions = exactVersionsByName.get(library.name) ?? new Set<string>();
        if (library.isExactVersion && library.version) {
            versions.add(library.version);
        }
        exactVersionsByName.set(library.name, versions);
    }
    const lookups = [...exactVersionsByName].map(([name, versions]) => ({
        name,
        exactVersions: [...versions]
    }));
    const registry = new Map<string, RegistryInfo>();
    (
        await mapWithLimit(lookups, ({name, exactVersions}) =>
            fetchRegistryInfo(fetchImpl, name, exactVersions)
        )
    ).forEach((answer, index) => {
        const {name} = lookups[index]!;
        if (answer instanceof Error) {
            failures.push(`registry: ${name}`);
        } else {
            hasAnswer = true;
            failures.push(...answer.failures);
            if (answer.info === null) {
                notOnRegistry.push(name);
            } else {
                registry.set(name, answer.info);
            }
        }
    });

    // OSV only where npm audit is blind: outside package.json, and ranges without lockfile, or with a lockfile
    // npm audit cannot read, at their lowest version.
    const unknownNames = new Set(notOnRegistry);
    const toCheck = libraries.filter(
        (library) =>
            library.isPublicName &&
            library.version !== null &&
            !unknownNames.has(library.name) &&
            (library.source !== 'package.json' || library.isUnpinnedRange || library.isLockfileUnaudited)
    );
    const osv = await queryOsv(fetchImpl, toCheck);
    failures.push(...osv.failures);
    hasAnswer ||= osv.ids.some((libraryIds) => libraryIds !== null);
    const vulnerabilityIds = osv.ids;
    const uniqueIds = [...new Set(vulnerabilityIds.flatMap((libraryIds) => libraryIds ?? []))].slice(
        0,
        MAX_VULNERABILITY_DETAILS
    );
    const details = new Map<string, KnownVulnerability>();
    (await mapWithLimit(uniqueIds, (id) => fetchVulnerability(fetchImpl, id))).forEach(
        (vulnerability, index) => {
            const id = uniqueIds[index]!;
            details.set(
                id,
                vulnerability instanceof Error ? {id, summary: '', severity: null} : vulnerability
            );
        }
    );

    const results = libraries.map((library): DependencyHealth => {
        const info = registry.get(library.name);
        const checkedIndex = toCheck.indexOf(library);
        let vulnerabilities: KnownVulnerability[] | null = [];
        if (checkedIndex !== -1) {
            const libraryIds = vulnerabilityIds[checkedIndex] ?? null;
            vulnerabilities =
                libraryIds === null
                    ? null
                    : libraryIds.map((id) => details.get(id) ?? {id, summary: '', severity: null});
        }
        // The deprecation of one old version matters only if that exact version is the one used.
        const usedVersion = library.isExactVersion ? library.version : null;
        const versionDeprecation = usedVersion ? (info?.versionDeprecations.get(usedVersion) ?? null) : null;
        const deprecated = info?.packageDeprecation ?? versionDeprecation;

        return {
            ...library,
            deprecated,
            latest: info?.latest ?? null,
            lastRelease: info?.lastRelease ?? null,
            vulnerabilities,
            isKnownPackage: !unknownNames.has(library.name),
            isDeprecationUnknown:
                !deprecated && usedVersion !== null && (info?.unreadVersions.includes(usedVersion) ?? false),
            // Only for a package the registry answered for: a failed registry lookup is already in the note.
            isLastReleaseUnknown: info !== undefined && info.lastRelease === null
        };
    });

    if (deadline.aborted) {
        notes.push(
            `stopped after ${Math.ceil(timeoutMs / 1000)} s: the lookups not done by then are missing`
        );
    }
    if (failures.length > 0) {
        notes.push(
            `some lookups failed (${failures.slice(0, 5).join(', ')}${failures.length > 5 ? ', …' : ''})`
        );
    }
    if (notOnRegistry.length > 0) {
        notes.push(
            `not on the public npm registry: ${notOnRegistry.slice(0, 5).join(', ')}${notOnRegistry.length > 5 ? ', …' : ''}`
        );
    }
    // Nothing to ask (only copied files that are never sent) is not a network that did not answer.
    if (!hasAnswer && requestCount > 0) {
        return {
            isAvailable: false,
            note: [
                deadline.aborted
                    ? `the npm registry, deps.dev and OSV did not answer within ${Math.ceil(timeoutMs / 1000)} s`
                    : 'the npm registry, deps.dev and OSV could not be reached',
                ...repositoryNotes
            ].join('; '),
            results: []
        };
    }

    return {isAvailable: true, note: notes.length > 0 ? notes.join('; ') : null, results};
}

// ───────────────────────────── Formatting ─────────────────────────────

const location = (library: Library): string => `${library.file}${library.line ? `:${library.line}` : ''}`;

const yearsSince = (isoDate: string, now: Date): number =>
    (now.getTime() - new Date(isoDate).getTime()) / MILLISECONDS_PER_YEAR;

function formatVulnerabilities({
    vulnerabilities,
    isKnownPackage,
    isPublicName,
    identifiedBy
}: DependencyHealth): string {
    if (!isPublicName) {
        return identifiedBy === 'file name'
            ? 'name read from the file name only, not a known library: not looked up, identify the library and its version by hand'
            : 'not a valid npm package name: not looked up';
    }
    if (!isKnownPackage) {
        return 'unknown npm package name, not checked: identify the library and its version by hand';
    }
    if (vulnerabilities === null) {
        return 'not checked (OSV unavailable)';
    }
    if (vulnerabilities.length === 0) {
        return 'no known vulnerability (OSV)';
    }
    const listed = vulnerabilities
        .slice(0, MAX_LISTED_VULNERABILITIES)
        .map(
            (vulnerability) =>
                `${vulnerability.id}${vulnerability.severity ? ` (${vulnerability.severity.toLowerCase()})` : ''}${vulnerability.summary ? `: ${vulnerability.summary}` : ''}`
        );
    const more =
        vulnerabilities.length > MAX_LISTED_VULNERABILITIES
            ? `; … ${vulnerabilities.length - MAX_LISTED_VULNERABILITIES} more`
            : '';

    return `${vulnerabilities.length} known vulnerabilit${vulnerabilities.length === 1 ? 'y' : 'ies'} (OSV): ${listed.join('; ')}${more}`;
}

/** Where a library outside package.json comes from, and how sure its name is. */
function origin(result: DependencyHealth): string {
    if (result.source === 'cdn') {
        return 'CDN';
    }

    return result.identifiedBy === 'license banner'
        ? 'copied file (recognized by its license banner)'
        : 'copied file (recognized by its file name only)';
}

const plural = (count: number, singular: string, pluralForm: string): string =>
    `${count} ${count === 1 ? singular : pluralForm}`;

function capped(lines: string[]): string[] {
    return lines.length > MAX_LISTED_PER_SECTION
        ? [
              ...lines.slice(0, MAX_LISTED_PER_SECTION),
              `- … and ${lines.length - MAX_LISTED_PER_SECTION} more.`
          ]
        : lines;
}

/** Libraries worth a line in the console: deprecated, or with a known vulnerability. */
export function countFlagged(health: ToolResult<DependencyHealth>): number {
    return health.results.filter((result) => result.deprecated || (result.vulnerabilities?.length ?? 0) > 0)
        .length;
}

/** Markdown section of the inventory. */
export function formatDependencyHealth(
    health: ToolResult<DependencyHealth>,
    now: Date = new Date()
): string[] {
    const lines: string[] = [];
    if (health.note) {
        lines.push(`Note: ${health.note}.`);
    }
    if (!health.isAvailable) {
        return lines.length > 0 ? lines : ['Not run.'];
    }
    const results = health.results;
    const deprecated = results.filter((result) => result.deprecated);
    const abandoned = results.filter(
        (result) =>
            !result.deprecated &&
            result.lastRelease &&
            yearsSince(result.lastRelease, now) >= ABANDONED_AFTER_YEARS
    );
    const external = results.filter((result) => result.source !== 'package.json');
    const unpinned = results.filter(
        (result) => result.isUnpinnedRange && (result.vulnerabilities?.length ?? 0) > 0
    );
    const lockfileUnaudited = results.filter(
        (result) => result.isLockfileUnaudited && (result.vulnerabilities?.length ?? 0) > 0
    );
    const unreadDeprecations = results.filter((result) => result.isDeprecationUnknown).length;
    const unreadReleaseDates = new Set(
        results.filter((result) => result.isLastReleaseUnknown).map((result) => result.name)
    ).size;

    lines.push('### Deprecated packages (npm registry)');
    lines.push(
        ...(deprecated.length === 0
            ? ['None.']
            : capped(
                  deprecated.map(
                      (result) =>
                          `- ${result.name} ${result.declared} — ${location(result)} — deprecated: "${result.deprecated}"`
                  )
              ))
    );
    if (unreadDeprecations > 0) {
        lines.push(
            `Not checked for ${plural(unreadDeprecations, 'library', 'libraries')}: the npm registry did not give the document of the version used.`
        );
    }

    lines.push(
        '',
        `### Possibly abandoned: no release for ${ABANDONED_AFTER_YEARS} years or more (npm registry and deps.dev; a lead to confirm, not a finding: a stable package can go years without a release)`
    );
    lines.push(
        ...(abandoned.length === 0
            ? ['None.']
            : capped(
                  abandoned.map(
                      (result) =>
                          `- ${result.name} ${result.declared} — ${location(result)} — last release ${result.latest} on ${result.lastRelease!.slice(0, 10)} (${Math.floor(yearsSince(result.lastRelease!, now))} years ago)`
                  )
              ))
    );
    if (unreadReleaseDates > 0) {
        lines.push(
            `Not checked for ${plural(unreadReleaseDates, 'package', 'packages')}: deps.dev did not give the date of the latest release.`
        );
    }

    lines.push(
        '',
        '### Libraries loaded outside package.json (CDN or copied into the repository; npm audit does not see them)'
    );
    lines.push(
        ...(external.length === 0
            ? ['None found.']
            : capped(
                  external.map(
                      (result) =>
                          `- ${result.name} ${result.version} — ${origin(result)} at ${location(result)} — ${formatVulnerabilities(result)}${result.latest && result.latest !== result.version ? ` — latest ${result.latest}` : ''}`
                  )
              ))
    );

    if (unpinned.length > 0) {
        lines.push(
            '',
            '### Version ranges without lockfile, checked at the lowest version they allow (npm audit checked the newest one)',
            ...capped(
                unpinned.map(
                    (result) =>
                        `- ${result.name} ${result.declared} — ${location(result)} — ${result.version}: ${formatVulnerabilities(result)}`
                )
            )
        );
    }

    if (lockfileUnaudited.length > 0) {
        lines.push(
            '',
            '### Version ranges pinned by a lockfile npm audit did not read (yarn.lock, pnpm-lock.yaml, or a workspace lockfile in a parent directory), vulnerable at the lowest version they allow (npm audit checked the newest version; check the locked version)',
            ...capped(
                lockfileUnaudited.map(
                    (result) =>
                        `- ${result.name} ${result.declared} — ${location(result)} — ${result.version}: ${formatVulnerabilities(result)}`
                )
            )
        );
    }

    return lines;
}
