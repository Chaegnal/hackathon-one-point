/**
 * Step 1 — Deterministic inventory (no model call).
 *
 * Walks the repository, measures the files, spots generated code, reads the
 * npm manifests and runs the specialized tools (gitleaks, npm audit). Agents
 * receive this result as their starting point: these are facts, not guesses.
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {formatAccessibilityScan, scanAccessibility} from './accessibility.ts';
import {formatDependencyHealth} from './dependencies.ts';
import {collectSecretValues, registerKnownSecrets} from './secrets.ts';
import type {
    Inventory,
    NpmAuditResult,
    PackageManifest,
    RepoFile,
    SecretLeak,
    ToolResult,
    Vulnerability
} from './types.ts';

const MAX_SECRET_SCAN_BYTES = 2 * 1024 * 1024;
const IGNORED_DIRECTORIES = new Set(['.git', 'node_modules']);
const GENERATED_DIRECTORIES = new Set([
    'dist',
    'build',
    'out',
    '.next',
    '.nuxt',
    'coverage',
    'vendor',
    '.cache'
]);
const LOCKFILES = ['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml'];
const GENERATED_FILES = /(\.min\.(js|css)|\.map|package-lock\.json|yarn\.lock|pnpm-lock\.yaml)$/;
const BINARY_EXTENSIONS =
    /\.(png|jpe?g|gif|webp|avif|ico|bmp|tiff?|woff2?|ttf|otf|eot|pdf|zip|gz|tgz|mp[34]|webm|mov|wav|ogg|sqlite|db|bin|exe|dll|so|dylib)$/i;
const MAX_TEXT_FILE_BYTES = 5 * 1024 * 1024;
const BINARY_SNIFF_BYTES = 8192;
const PNG_HEADER_BYTES = 24;
const PNG_SIGNATURE = 0x89504e47;
const EXTERNAL_TOOL_TIMEOUT_MS = 120_000;
/** Above this number of files, a generated directory is summarized in the inventory text. */
const GENERATED_DIRECTORY_SUMMARY_THRESHOLD = 25;
const MAX_ADVISORY_TITLES = 4;

const linesCache = new WeakMap<Inventory, Map<string, string[]>>();

function isGeneratedPath(filePath: string): boolean {
    const segments = filePath.split('/');

    return (
        segments.slice(0, -1).some((segment) => GENERATED_DIRECTORIES.has(segment)) ||
        GENERATED_FILES.test(filePath)
    );
}

function readHeader(absolutePath: string, length: number): Buffer {
    const buffer = Buffer.alloc(length);
    const descriptor = fs.openSync(absolutePath, 'r');
    try {
        const bytesRead = fs.readSync(descriptor, buffer, 0, length, 0);

        return buffer.subarray(0, bytesRead);
    } finally {
        fs.closeSync(descriptor);
    }
}

function isBinaryFile(absolutePath: string, filePath: string, bytes: number): boolean {
    if (BINARY_EXTENSIONS.test(filePath)) {
        return true;
    }
    if (bytes === 0) {
        return false;
    }

    return readHeader(absolutePath, Math.min(bytes, BINARY_SNIFF_BYTES)).includes(0);
}

function readPngDimensions(absolutePath: string): {width: number; height: number} | undefined {
    const header = readHeader(absolutePath, PNG_HEADER_BYTES);
    if (header.length < PNG_HEADER_BYTES || header.readUInt32BE(0) !== PNG_SIGNATURE) {
        return undefined;
    }

    return {width: header.readUInt32BE(16), height: header.readUInt32BE(20)};
}

function runGit(root: string, args: string[]): string | null {
    try {
        return execFileSync('git', ['-C', root, ...args], {
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'ignore']
        });
    } catch {
        return null;
    }
}

function walk(root: string): RepoFile[] {
    // `-z` keeps the paths raw: without it, git quotes and escapes non-ASCII file names.
    const trackedOutput = runGit(root, ['ls-files', '-z']);
    const trackedPaths = trackedOutput === null ? null : new Set(trackedOutput.split('\0').filter(Boolean));
    const files: RepoFile[] = [];

    const visit = (directory: string) => {
        for (const entry of fs.readdirSync(directory, {withFileTypes: true})) {
            const absolutePath = path.join(directory, entry.name);
            // Never follow a symbolic link: it may point outside the repository.
            if (entry.isSymbolicLink()) {
                continue;
            }
            if (entry.isDirectory()) {
                if (!IGNORED_DIRECTORIES.has(entry.name)) {
                    visit(absolutePath);
                }
                continue;
            }
            if (!entry.isFile()) {
                continue;
            }
            const filePath = path.relative(root, absolutePath).split(path.sep).join('/');
            const bytes = fs.statSync(absolutePath).size;
            const isBinary = isBinaryFile(absolutePath, filePath, bytes);
            const file: RepoFile = {
                path: filePath,
                bytes,
                isBinary,
                lineCount: null,
                isGenerated: isGeneratedPath(filePath),
                isGitTracked: trackedPaths === null ? null : trackedPaths.has(filePath)
            };
            if (!isBinary && bytes <= MAX_TEXT_FILE_BYTES) {
                file.lineCount = fs.readFileSync(absolutePath, 'utf8').split('\n').length;
            }
            if (/\.png$/i.test(filePath)) {
                file.image = readPngDimensions(absolutePath);
            }
            files.push(file);
        }
    };
    visit(root);

    return files.sort((a, b) => a.path.localeCompare(b.path));
}

function readManifests(root: string, files: RepoFile[]): PackageManifest[] {
    const manifests: PackageManifest[] = [];
    for (const file of files) {
        if (path.posix.basename(file.path) !== 'package.json' || file.isGenerated) {
            continue;
        }
        try {
            const json = JSON.parse(fs.readFileSync(path.join(root, file.path), 'utf8'));
            const directory = path.posix.dirname(file.path);
            const lockfile = LOCKFILES.find((name) =>
                files.some((candidate) => candidate.path === path.posix.join(directory, name))
            );
            manifests.push({
                path: file.path,
                name: typeof json.name === 'string' ? json.name : null,
                dependencies: json.dependencies ?? {},
                devDependencies: json.devDependencies ?? {},
                scripts: json.scripts ?? {},
                lockfile: lockfile ?? null,
                publishRegistry:
                    typeof json.publishConfig?.registry === 'string' ? json.publishConfig.registry : null
            });
        } catch {
            // Unreadable package.json: the agents will see it when they read the file.
        }
    }

    return manifests;
}

function runGitleaks(root: string): ToolResult<SecretLeak> {
    const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-gitleaks-'));
    const reportPath = path.join(temporaryDirectory, 'report.json');
    try {
        execFileSync(
            'gitleaks',
            [
                'dir',
                root,
                '--report-format',
                'json',
                '--report-path',
                reportPath,
                '--exit-code',
                '0',
                '--no-banner'
            ],
            {stdio: 'ignore', timeout: EXTERNAL_TOOL_TIMEOUT_MS}
        );
        const rawLeaks = JSON.parse(fs.readFileSync(reportPath, 'utf8')) as Array<Record<string, unknown>>;
        // `Secret` is only kept in memory, to mask it in everything the audit writes: the report must not
        // copy the secrets.
        registerKnownSecrets(rawLeaks.map((leak) => String(leak.Secret ?? '')));
        const results = rawLeaks
            .map((leak) => ({
                file: path.relative(root, String(leak.File)).split(path.sep).join('/'),
                line: Number(leak.StartLine),
                rule: String(leak.RuleID),
                description: String(leak.Description)
            }))
            .filter(
                (leak) =>
                    !leak.file.startsWith('..') &&
                    !leak.file.split('/').some((segment) => IGNORED_DIRECTORIES.has(segment))
            );

        return {isAvailable: true, note: null, results};
    } catch (error) {
        const isMissing = (error as NodeJS.ErrnoException).code === 'ENOENT';

        return {
            isAvailable: false,
            note: isMissing
                ? 'gitleaks is not installed on this machine'
                : `gitleaks failed: ${(error as Error).message}`,
            results: []
        };
    } finally {
        fs.rmSync(temporaryDirectory, {recursive: true, force: true});
    }
}

function describeAdvisoryFix(fixAvailable: unknown): string {
    if (fixAvailable === true) {
        return 'fix available (npm audit fix)';
    }
    if (!fixAvailable) {
        return 'no fix published';
    }
    const fix = fixAvailable as {name: string; version: string; isSemVerMajor?: boolean};

    return `fix: ${fix.name}@${fix.version}${fix.isSemVerMajor ? ' (major version bump)' : ''}`;
}

/**
 * An entry of the `packages` map of an npm lockfile (version 2 or 3), keyed by its install location. A
 * workspace is a `link` entry whose `resolved` is the key of the entry that holds its dependencies.
 */
interface LockfilePackage {
    dependencies?: Record<string, string>;
    optionalDependencies?: Record<string, string>;
    peerDependencies?: Record<string, string>;
    link?: boolean;
    resolved?: string;
}

/**
 * Where npm installed `name` as seen from the package at `from` ('' for the project itself): Node's lookup,
 * from the nearest node_modules folder up to the top one.
 */
function resolveLockfilePath(
    packages: Record<string, LockfilePackage>,
    from: string,
    name: string
): string | null {
    let base = from;
    for (;;) {
        const candidate = base ? `${base}/node_modules/${name}` : `node_modules/${name}`;
        if (candidate in packages) {
            return candidate;
        }
        if (!base) {
            return null;
        }
        const index = base.lastIndexOf('/node_modules/');
        base = index === -1 ? '' : base.slice(0, index);
    }
}

/** The package name of a lockfile install location: `node_modules/a/node_modules/@b/c` → `@b/c`. */
const packageNameOf = (lockfilePath: string): string =>
    lockfilePath.slice(lockfilePath.lastIndexOf('node_modules/') + 'node_modules/'.length);

/**
 * For each package of `targetNames`, the dependencies of `directNames` whose dependency tree contains it,
 * read from the `packages` map of an npm lockfile (version 2 or 3).
 */
export function findDirectDependents(
    lockfile: unknown,
    directNames: string[],
    targetNames: Set<string>
): Map<string, string[]> {
    const packages = (lockfile as {packages?: Record<string, LockfilePackage>} | null)?.packages ?? {};
    const dependents = new Map<string, string[]>();
    for (const direct of directNames) {
        const start = resolveLockfilePath(packages, '', direct);
        if (!start) {
            continue;
        }
        const seen = new Set([start]);
        const queue = [start];
        while (queue.length > 0) {
            const current = queue.shift()!;
            const name = packageNameOf(current);
            if (current !== start && targetNames.has(name) && !dependents.get(name)?.includes(direct)) {
                dependents.set(name, [...(dependents.get(name) ?? []), direct]);
            }
            // A workspace is installed as a link: its dependencies are under the folder it points to, and
            // Node looks them up from there.
            const linked = packages[current];
            const location =
                linked?.link && linked.resolved && linked.resolved in packages ? linked.resolved : current;
            const entry = packages[location] ?? {};
            // npm 7+ installs peer dependencies, so they are part of the tree.
            const dependencyNames = Object.keys({
                ...entry.dependencies,
                ...entry.optionalDependencies,
                ...entry.peerDependencies
            });
            for (const dependency of dependencyNames) {
                const next = resolveLockfilePath(packages, location, dependency);
                if (next && !seen.has(next)) {
                    seen.add(next);
                    queue.push(next);
                }
            }
        }
    }

    return dependents;
}

/**
 * `npm audit` needs a lockfile. It runs in a temporary copy of the manifest and
 * never executes a script of the audited repository (--ignore-scripts,
 * --package-lock-only: nothing is installed).
 */
function runNpmAudit(root: string, manifests: PackageManifest[]): NpmAuditResult {
    const results: Vulnerability[] = [];
    const failures: string[] = [];
    const auditedManifests: string[] = [];
    for (const manifest of manifests) {
        const dependencyCount =
            Object.keys(manifest.dependencies).length + Object.keys(manifest.devDependencies).length;
        if (dependencyCount === 0) {
            continue;
        }
        const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-npm-'));
        try {
            const directory = path.join(root, path.dirname(manifest.path));
            const hasNpmLockfile = manifest.lockfile === 'package-lock.json';
            fs.copyFileSync(
                path.join(directory, 'package.json'),
                path.join(temporaryDirectory, 'package.json')
            );
            if (hasNpmLockfile) {
                fs.copyFileSync(
                    path.join(directory, 'package-lock.json'),
                    path.join(temporaryDirectory, 'package-lock.json')
                );
            }
            const options = {
                cwd: temporaryDirectory,
                encoding: 'utf8' as const,
                timeout: EXTERNAL_TOOL_TIMEOUT_MS,
                stdio: ['ignore', 'pipe', 'pipe'] as ['ignore', 'pipe', 'pipe']
            };
            if (!hasNpmLockfile) {
                execFileSync(
                    'npm',
                    ['install', '--package-lock-only', '--ignore-scripts', '--no-audit', '--no-fund'],
                    options
                );
            }
            let output: string;
            try {
                output = execFileSync('npm', ['audit', '--json'], options);
            } catch (error) {
                // npm audit exits with code 1 as soon as it finds a vulnerability: its output is still valid.
                output = String((error as {stdout?: string}).stdout ?? '');
                if (!output) {
                    throw error;
                }
            }
            const report = JSON.parse(output) as {vulnerabilities?: Record<string, any>};
            // The lockfile npm audit ran on: the committed one, or the one generated above. Only `pulledBy`
            // depends on it, so the npm audit results are kept when it cannot be read.
            let lockfile: unknown = null;
            try {
                lockfile = JSON.parse(
                    fs.readFileSync(path.join(temporaryDirectory, 'package-lock.json'), 'utf8')
                ) as unknown;
            } catch {
                lockfile = null;
            }
            const dependents = findDirectDependents(
                lockfile,
                [...Object.keys(manifest.dependencies), ...Object.keys(manifest.devDependencies)],
                new Set(Object.keys(report.vulnerabilities ?? {}))
            );
            for (const [packageName, advisory] of Object.entries(report.vulnerabilities ?? {})) {
                const titles = (advisory.via as unknown[])
                    .map((via) =>
                        typeof via === 'string' ? `via ${via}` : String((via as {title?: string}).title ?? '')
                    )
                    .filter(Boolean);
                results.push({
                    packageName,
                    severity: String(advisory.severity),
                    range: String(advisory.range),
                    titles: [...new Set(titles)].slice(0, MAX_ADVISORY_TITLES),
                    fix: describeAdvisoryFix(advisory.fixAvailable),
                    manifest: manifest.path,
                    isDirect: Boolean(advisory.isDirect),
                    pulledBy: advisory.isDirect ? [] : (dependents.get(packageName) ?? [])
                });
            }
            auditedManifests.push(manifest.path);
        } catch (error) {
            failures.push(`${manifest.path}: ${(error as Error).message.split('\n')[0]}`);
        } finally {
            fs.rmSync(temporaryDirectory, {recursive: true, force: true});
        }
    }
    let note: string | null = null;
    if (failures.length > 0) {
        note = `npm audit failed for ${failures.join('; ')}`;
    } else if (auditedManifests.length === 0) {
        note = 'no package.json with dependencies: npm audit not applicable';
    }

    return {isAvailable: auditedManifests.length > 0, note, results, auditedManifests};
}

/**
 * Turns a git remote into the web address of the files of one commit, for GitHub and GitLab:
 * `git@github.com:owner/repo.git` → `https://github.com/owner/repo/blob/<commit>`. Credentials that an
 * https remote may carry are left out: the address is written in reports that are committed.
 */
export function buildFileUrlBase(remote: string | null, commit: string | null): string | null {
    if (!remote || !commit) {
        return null;
    }
    // An http(s) remote keeps its port: the web server listens on it. The port of an ssh remote is not the
    // one of the web server, so it is dropped.
    const scheme = /^(https?):\/\//i.exec(remote.trim())?.[1]?.toLowerCase() ?? null;
    // Drop the scheme and the user part: `https://token@host/…`, `ssh://git@host/…`, `git@host:…`.
    const address = remote
        .trim()
        .replace(/^[a-z+]+:\/\//, '')
        .replace(/^[^@/]+@/, '');
    const match = /^([^/:]+)(?::(\d+)\/|[:/])(.+)$/.exec(address);
    if (!match) {
        return null;
    }
    const host = match[1];
    const port = scheme && match[2] ? `:${match[2]}` : '';
    const repositoryPath = match[3]?.replace(/\/$/, '').replace(/\.git$/, '');
    if (host === 'github.com') {
        return `https://${host}/${repositoryPath}/blob/${commit}`;
    }
    if (host?.includes('gitlab')) {
        return `${scheme ?? 'https'}://${host}${port}/${repositoryPath}/-/blob/${commit}`;
    }

    return null;
}

/**
 * The commit whose files the report can link to: HEAD, only when a remote branch contains it and the tracked
 * files have no local change. Otherwise a link would lead to a 404 or to shifted line numbers.
 */
function findPublishedCommit(root: string): string | null {
    const commit = runGit(root, ['rev-parse', 'HEAD'])?.trim() || null;
    const remoteBranches = runGit(root, ['branch', '--remotes', '--contains', 'HEAD'])?.trim();
    const localChanges = runGit(root, ['status', '--porcelain', '--untracked-files=no']);
    if (!commit || !remoteBranches || localChanges === null || localChanges.trim()) {
        return null;
    }

    return commit;
}

export function buildInventory(root: string, options: {isNpmAuditEnabled: boolean}): Inventory {
    const files = walk(root);
    const manifests = readManifests(root, files);
    // Secrets written in the audited files are registered before anything is written to disk.
    for (const file of files) {
        if (!file.isBinary && !file.isGenerated && file.bytes <= MAX_SECRET_SCAN_BYTES) {
            registerKnownSecrets(collectSecretValues(fs.readFileSync(path.join(root, file.path), 'utf8')));
        }
    }

    return {
        root,
        name: path.basename(root),
        commit: runGit(root, ['rev-parse', '--short', 'HEAD'])?.trim() ?? null,
        release: runGit(root, ['describe', '--tags'])?.trim() || null,
        fileUrlBase: buildFileUrlBase(
            runGit(root, ['remote', 'get-url', 'origin']),
            findPublishedCommit(root)
        ),
        files,
        manifests,
        gitleaks: runGitleaks(root),
        npmAudit: options.isNpmAuditEnabled
            ? runNpmAudit(root, manifests)
            : {
                  isAvailable: false,
                  note: 'npm audit disabled (--no-npm-audit)',
                  results: [],
                  auditedManifests: []
              },
        // Network lookups: filled by `checkDependencyHealth` once the inventory is built.
        dependencyHealth: {
            isAvailable: false,
            note: options.isNpmAuditEnabled
                ? 'dependency health not checked'
                : 'npm registry, deps.dev and OSV lookups disabled (--no-npm-audit)',
            results: []
        },
        accessibility: scanAccessibility(root, files)
    };
}

export function findFile(inventory: Inventory, filePath: string): RepoFile | undefined {
    const normalizedPath = filePath.replace(/^\.\//, '');

    return inventory.files.find((file) => file.path === normalizedPath);
}

/**
 * Lines of a text file of the inventory, or null if it is missing or binary.
 * Files are read once and kept in memory: agents read and search them many times.
 */
export function readLines(inventory: Inventory, filePath: string): string[] | null {
    const file = findFile(inventory, filePath);
    if (!file || file.isBinary) {
        return null;
    }
    let cache = linesCache.get(inventory);
    if (!cache) {
        cache = new Map<string, string[]>();
        linesCache.set(inventory, cache);
    }
    let lines = cache.get(file.path);
    if (!lines) {
        lines = fs.readFileSync(path.join(inventory.root, file.path), 'utf8').split('\n');
        cache.set(file.path, lines);
    }

    return lines;
}

export function formatBytes(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} kB`;
    }

    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

/** One-line description of a file, shared by the inventory text and the `list_files` tool. */
export function describeFile(file: RepoFile): string {
    const notes: string[] = [formatBytes(file.bytes)];
    if (file.lineCount !== null) {
        notes.push(`${file.lineCount} lines`);
    }
    if (file.isBinary) {
        notes.push('binary');
    }
    if (file.image) {
        notes.push(`image ${file.image.width}×${file.image.height} px`);
    }
    if (file.isGenerated) {
        notes.push('GENERATED');
    }
    if (file.isGitTracked === false) {
        notes.push('not tracked by git');
    }

    return `${file.path} — ${notes.join(', ')}`;
}

function formatFileSection(inventory: Inventory): string[] {
    const lines: string[] = [];
    // A large generated directory is summarized: no need to drown the agent in a bundle.
    const generatedGroups = new Map<string, RepoFile[]>();
    for (const file of inventory.files.filter((candidate) => candidate.isGenerated)) {
        const segments = file.path.split('/');
        const index = segments.findIndex((segment) => GENERATED_DIRECTORIES.has(segment));
        if (index >= 0 && index < segments.length - 1) {
            const directory = segments.slice(0, index + 1).join('/');
            generatedGroups.set(directory, [...(generatedGroups.get(directory) ?? []), file]);
        }
    }
    const summarizedDirectories = new Set<string>();
    for (const file of inventory.files) {
        const directory = [...generatedGroups.keys()].find((candidate) =>
            file.path.startsWith(`${candidate}/`)
        );
        const group = directory ? generatedGroups.get(directory) : undefined;
        if (!directory || !group || group.length <= GENERATED_DIRECTORY_SUMMARY_THRESHOLD) {
            lines.push(`- ${describeFile(file)}`);
            continue;
        }
        if (summarizedDirectories.has(directory)) {
            continue;
        }
        summarizedDirectories.add(directory);
        const totalBytes = group.reduce((sum, member) => sum + member.bytes, 0);
        const heaviest = [...group].sort((a, b) => b.bytes - a.bytes).slice(0, 5);
        lines.push(
            `- ${directory}/ — ${group.length} GENERATED files, ${formatBytes(totalBytes)}; the heaviest: ${heaviest
                .map((member) => `${member.path} (${formatBytes(member.bytes)})`)
                .join(', ')}. Details with the list_files tool.`
        );
    }

    return lines;
}

function formatDependencies(dependencies: Record<string, string>): string {
    const entries = Object.entries(dependencies).map(([name, version]) => `${name}@${version}`);

    return entries.join(', ') || 'none';
}

/**
 * Vulnerable transitive packages, grouped by manifest and by the declared dependency that pulls them, so
 * the agent can report each one on a line of the package.json. A declared dependency that npm audit does
 * not flag itself (bcrypt pulling tar) is marked as such.
 */
function formatTransitiveVulnerabilities(direct: Vulnerability[], transitive: Vulnerability[]): string[] {
    if (transitive.length === 0) {
        return [];
    }
    const lines = ['Vulnerable transitive dependencies, by the declared dependency that pulls them:'];
    // Grouped by manifest and declared dependency, in the order of the first package each one pulls.
    const groups = new Map<string, {manifest: string; parent: string | null; packages: string[]}>();
    for (const vulnerability of transitive) {
        const parents = vulnerability.pulledBy.length > 0 ? vulnerability.pulledBy : [null];
        for (const parent of parents) {
            const key = `${vulnerability.manifest}\u0000${parent ?? ''}`;
            const group = groups.get(key) ?? {manifest: vulnerability.manifest, parent, packages: []};
            group.packages.push(`${vulnerability.packageName} (${vulnerability.severity})`);
            groups.set(key, group);
        }
    }
    const flaggedDirect = new Set(
        direct.map((vulnerability) => `${vulnerability.manifest}\u0000${vulnerability.packageName}`)
    );
    for (const {manifest, parent, packages} of groups.values()) {
        let label = 'declared dependency not identified';
        if (parent !== null) {
            label = flaggedDirect.has(`${manifest}\u0000${parent}`)
                ? parent
                : `${parent} (not flagged by npm audit itself)`;
        }
        lines.push(`- ${label}: ${packages.join(', ')} [${manifest}]`);
    }

    return lines;
}

export function formatNpmAuditSection(npmAudit: ToolResult<Vulnerability>): string[] {
    const lines: string[] = [];
    if (npmAudit.note) {
        lines.push(`Note: ${npmAudit.note}.`);
    }
    if (npmAudit.isAvailable && npmAudit.results.length === 0) {
        lines.push('No known vulnerability.');
    }
    const direct = npmAudit.results.filter((vulnerability) => vulnerability.isDirect);
    const transitive = npmAudit.results.filter((vulnerability) => !vulnerability.isDirect);
    if (direct.length > 0) {
        lines.push('Direct dependencies (declared in the package.json):');
    }
    for (const vulnerability of direct) {
        lines.push(
            `- ${vulnerability.packageName} ${vulnerability.range} — ${vulnerability.severity} — ${
                vulnerability.titles.join('; ') || '—'
            } — ${vulnerability.fix} [${vulnerability.manifest}]`
        );
    }
    lines.push(...formatTransitiveVulnerabilities(direct, transitive));

    return lines;
}

/** Release and commit of the audited repository, e.g. ` (release v1.2.0, commit abc1234)`. */
export function describeRevision(inventory: Inventory, quote: string): string {
    const parts: string[] = [];
    if (inventory.release) {
        parts.push(`release ${quote}${inventory.release}${quote}`);
    }
    if (inventory.commit) {
        parts.push(`commit ${quote}${inventory.commit}${quote}`);
    }

    return parts.length > 0 ? ` (${parts.join(', ')})` : '';
}

/** Inventory text, as given to the agents and appended to the report. */
export function formatInventory(inventory: Inventory): string {
    const totalBytes = inventory.files.reduce((sum, file) => sum + file.bytes, 0);
    const lines: string[] = [
        `Repository: ${inventory.name}${describeRevision(inventory, '')}`,
        `${inventory.files.length} files, ${formatBytes(totalBytes)} in total (excluding .git and node_modules).`,
        '',
        '## Files',
        ...formatFileSection(inventory),
        '',
        '## npm manifests'
    ];
    if (inventory.manifests.length === 0) {
        lines.push('No package.json.');
    }
    for (const manifest of inventory.manifests) {
        lines.push(
            `- ${manifest.path} (${manifest.name ?? 'unnamed'}) — lockfile ${manifest.lockfile ? `present (${manifest.lockfile})` : 'MISSING'}`,
            `  - dependencies: ${formatDependencies(manifest.dependencies)}`,
            `  - devDependencies: ${formatDependencies(manifest.devDependencies)}`
        );
    }

    lines.push('', '## gitleaks (secret detection)');
    if (!inventory.gitleaks.isAvailable) {
        lines.push(`Not run: ${inventory.gitleaks.note}.`);
    } else if (inventory.gitleaks.results.length === 0) {
        lines.push('No secret detected by gitleaks (which does not prove there is none).');
    }
    for (const leak of inventory.gitleaks.results) {
        lines.push(`- ${leak.file}:${leak.line} — ${leak.rule} — ${leak.description}`);
    }

    lines.push(
        '',
        '## npm audit (known vulnerabilities of the dependencies)',
        ...formatNpmAuditSection(inventory.npmAudit),
        '',
        '## Dependency health (npm registry, deps.dev and OSV: deprecated, abandoned, and libraries outside package.json)',
        ...formatDependencyHealth(inventory.dependencyHealth)
    );

    lines.push('', '## Accessibility pre-scan', ...formatAccessibilityScan(inventory.accessibility));

    return lines.join('\n');
}
