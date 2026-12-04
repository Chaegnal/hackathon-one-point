/**
 * Scores the Green IT findings of one or more audit runs against the expected
 * problems of eval/green-it.expected.json.
 *
 * Usage: npx tsx eval/score-green-it.ts <run directory>...
 * A run directory is the output of `npm run audit` (it holds findings.json).
 *
 * For each run: recall (expected problems found), severity agreement, false
 * positives (forbidden findings) and the findings that match no expected
 * problem, to be read by hand (new true problem, or noise).
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

interface Expected {
    id: string;
    severity: 'critical' | 'major' | 'minor';
    file: string;
    match: string;
}
interface Forbidden {
    id: string;
    match: string;
}
interface Finding {
    axis: string;
    severity: string;
    title: string;
    file: string | null;
    description: string;
    extract: string | null;
}

const here = path.dirname(fileURLToPath(import.meta.url));
const expectations: Record<string, {expected: Expected[]; forbidden: Forbidden[]}> = JSON.parse(
    fs.readFileSync(path.join(here, 'green-it.expected.json'), 'utf8')
);

function text(finding: Finding): string {
    return [finding.title, finding.description, finding.file ?? '', finding.extract ?? ''].join('\n');
}

function score(runDirectory: string): void {
    const data = JSON.parse(fs.readFileSync(path.join(runDirectory, 'findings.json'), 'utf8'));
    const repository: string = data.repository;
    const expectation = expectations[repository];
    if (!expectation) {
        console.log(`${runDirectory}: no expectation for ${repository}`);
        return;
    }
    const findings: Finding[] = (data.retained as Finding[]).filter((finding) => finding.axis === 'green-it');
    const used = new Set<Finding>();
    const lines: string[] = [];
    let found = 0;
    let sameSeverity = 0;
    for (const item of expectation.expected) {
        // One finding answers one expected problem. The title is tried first: descriptions often
        // mention neighbouring problems.
        const candidates = findings.filter(
            (finding) => !used.has(finding) && new RegExp(item.file, 'i').test(finding.file ?? '')
        );
        const pattern = new RegExp(item.match, 'i');
        const match =
            candidates.find((finding) => pattern.test(finding.title)) ??
            candidates.find((finding) => pattern.test(text(finding)));
        if (!match) {
            lines.push(`  ✗ ${item.id} (${item.severity})`);
            continue;
        }
        used.add(match);
        found++;
        const isSameSeverity = match.severity === item.severity;
        sameSeverity += isSameSeverity ? 1 : 0;
        lines.push(
            `  ✓ ${item.id} (${item.severity}${isSameSeverity ? '' : ` ≠ ${match.severity}`}) — ${match.title}`
        );
    }
    const falsePositives = findings.filter((finding) =>
        expectation.forbidden.some((item) => new RegExp(item.match, 'i').test(text(finding)))
    );
    const unmatched = findings.filter((finding) => !used.has(finding) && !falsePositives.includes(finding));

    const total = expectation.expected.length;
    console.log(
        `\n${repository} — ${path.basename(runDirectory)}: recall ${found}/${total}, severity ${sameSeverity}/${found}, ` +
            `false positives ${falsePositives.length}, other findings ${unmatched.length}, total ${findings.length}`
    );
    console.log(lines.join('\n'));
    for (const finding of falsePositives) {
        console.log(`  ⚠ false positive (${finding.severity}) — ${finding.title}`);
    }
    for (const finding of unmatched) {
        console.log(`  · other (${finding.severity}) — ${finding.title} [${finding.file ?? 'repository'}]`);
    }
}

const directories = process.argv.slice(2);
if (directories.length === 0) {
    console.error('Usage: npx tsx eval/score-green-it.ts <run directory>...');
    process.exit(1);
}
directories.forEach(score);
