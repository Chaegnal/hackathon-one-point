/**
 * Step 1 — Deterministic inventory (no model call).
 *
 * Walks the repository, measures the files, spots generated code, reads the
 * npm manifests and runs the specialized tools (gitleaks, npm audit). Agents
 * receive this result as their starting point: these are facts, not guesses.
 *
 * The inventory text is written in French because it is given to the agents
 * and appended to the report.
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type {Inventory, PackageManifest, RepoFile, SecretLeak, ToolResult, Vulnerability} from './types.ts';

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
                lockfile: lockfile ?? null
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
        // `Secret` and `Match` are dropped on purpose: the report must not copy the secrets.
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
                ? "gitleaks n'est pas installé sur cette machine"
                : `échec de gitleaks : ${(error as Error).message}`,
            results: []
        };
    } finally {
        fs.rmSync(temporaryDirectory, {recursive: true, force: true});
    }
}

function describeAdvisoryFix(fixAvailable: unknown): string {
    if (fixAvailable === true) {
        return 'correctif disponible (npm audit fix)';
    }
    if (!fixAvailable) {
        return 'aucun correctif publié';
    }
    const fix = fixAvailable as {name: string; version: string; isSemVerMajor?: boolean};

    return `correctif : ${fix.name}@${fix.version}${fix.isSemVerMajor ? ' (montée de version majeure)' : ''}`;
}

/**
 * `npm audit` needs a lockfile. It runs in a temporary copy of the manifest and
 * never executes a script of the audited repository (--ignore-scripts,
 * --package-lock-only: nothing is installed).
 */
function runNpmAudit(root: string, manifests: PackageManifest[]): ToolResult<Vulnerability> {
    const results: Vulnerability[] = [];
    const failures: string[] = [];
    let auditedManifests = 0;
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
                    isDirect: Boolean(advisory.isDirect)
                });
            }
            auditedManifests++;
        } catch (error) {
            failures.push(`${manifest.path} : ${(error as Error).message.split('\n')[0]}`);
        } finally {
            fs.rmSync(temporaryDirectory, {recursive: true, force: true});
        }
    }
    let note: string | null = null;
    if (failures.length > 0) {
        note = `npm audit a échoué pour ${failures.join(' ; ')}`;
    } else if (auditedManifests === 0) {
        note = 'aucun package.json avec des dépendances : npm audit sans objet';
    }

    return {isAvailable: auditedManifests > 0, note, results};
}

export function buildInventory(root: string, options: {isNpmAuditEnabled: boolean}): Inventory {
    const files = walk(root);
    const manifests = readManifests(root, files);

    return {
        root,
        name: path.basename(root),
        commit: runGit(root, ['rev-parse', '--short', 'HEAD'])?.trim() ?? null,
        files,
        manifests,
        gitleaks: runGitleaks(root),
        npmAudit: options.isNpmAuditEnabled
            ? runNpmAudit(root, manifests)
            : {isAvailable: false, note: 'npm audit désactivé (--no-npm-audit)', results: []}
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
        return `${bytes} o`;
    }
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} Ko`;
    }

    return `${(bytes / 1024 / 1024).toFixed(2)} Mo`;
}

/** One-line description of a file, shared by the inventory text and the `list_files` tool. */
export function describeFile(file: RepoFile): string {
    const notes: string[] = [formatBytes(file.bytes)];
    if (file.lineCount !== null) {
        notes.push(`${file.lineCount} lignes`);
    }
    if (file.isBinary) {
        notes.push('binaire');
    }
    if (file.image) {
        notes.push(`image ${file.image.width}×${file.image.height} px`);
    }
    if (file.isGenerated) {
        notes.push('GÉNÉRÉ');
    }
    if (file.isGitTracked === false) {
        notes.push('non suivi par git');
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
            `- ${directory}/ — ${group.length} fichiers GÉNÉRÉS, ${formatBytes(totalBytes)} ; les plus lourds : ${heaviest
                .map((member) => `${member.path} (${formatBytes(member.bytes)})`)
                .join(', ')}. Détail via l'outil list_files.`
        );
    }

    return lines;
}

function formatDependencies(dependencies: Record<string, string>): string {
    const entries = Object.entries(dependencies).map(([name, version]) => `${name}@${version}`);

    return entries.join(', ') || 'aucune';
}

function formatNpmAuditSection(npmAudit: ToolResult<Vulnerability>): string[] {
    const lines: string[] = [];
    if (npmAudit.note) {
        lines.push(`Note : ${npmAudit.note}.`);
    }
    if (npmAudit.isAvailable && npmAudit.results.length === 0) {
        lines.push('Aucune vulnérabilité connue.');
    }
    const direct = npmAudit.results.filter((vulnerability) => vulnerability.isDirect);
    const transitive = npmAudit.results.filter((vulnerability) => !vulnerability.isDirect);
    if (direct.length > 0) {
        lines.push('Dépendances directes (déclarées dans le package.json) :');
    }
    for (const vulnerability of direct) {
        lines.push(
            `- ${vulnerability.packageName} ${vulnerability.range} — ${vulnerability.severity} — ${
                vulnerability.titles.join(' ; ') || '—'
            } — ${vulnerability.fix} [${vulnerability.manifest}]`
        );
    }
    if (transitive.length > 0) {
        lines.push(
            `Dépendances transitives vulnérables (tirées par les précédentes) : ${transitive
                .map((vulnerability) => `${vulnerability.packageName} (${vulnerability.severity})`)
                .join(', ')}.`
        );
    }

    return lines;
}

/** Inventory text, as given to the agents and appended to the report. */
export function formatInventory(inventory: Inventory): string {
    const totalBytes = inventory.files.reduce((sum, file) => sum + file.bytes, 0);
    const lines: string[] = [
        `Dépôt : ${inventory.name}${inventory.commit ? ` (commit ${inventory.commit})` : ''}`,
        `${inventory.files.length} fichiers, ${formatBytes(totalBytes)} au total (hors .git et node_modules).`,
        '',
        '## Fichiers',
        ...formatFileSection(inventory),
        '',
        '## Manifestes npm'
    ];
    if (inventory.manifests.length === 0) {
        lines.push('Aucun package.json.');
    }
    for (const manifest of inventory.manifests) {
        lines.push(
            `- ${manifest.path} (${manifest.name ?? 'sans nom'}) — lockfile ${manifest.lockfile ? `présent (${manifest.lockfile})` : 'ABSENT'}`,
            `  - dependencies : ${formatDependencies(manifest.dependencies)}`,
            `  - devDependencies : ${formatDependencies(manifest.devDependencies)}`
        );
    }

    lines.push('', '## gitleaks (détection de secrets)');
    if (!inventory.gitleaks.isAvailable) {
        lines.push(`Non exécuté : ${inventory.gitleaks.note}.`);
    } else if (inventory.gitleaks.results.length === 0) {
        lines.push("Aucun secret détecté par gitleaks (ce qui ne prouve pas qu'il n'y en a pas).");
    }
    for (const leak of inventory.gitleaks.results) {
        lines.push(`- ${leak.file}:${leak.line} — ${leak.rule} — ${leak.description}`);
    }

    lines.push(
        '',
        '## npm audit (vulnérabilités connues des dépendances)',
        ...formatNpmAuditSection(inventory.npmAudit)
    );

    return lines.join('\n');
}
