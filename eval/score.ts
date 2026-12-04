/**
 * Scores the findings of one axis in audit runs against a list of expected problems
 * (eval/<axis>.expected.json), shared by the scripts of each axis.
 *
 * For each run: recall (expected problems found), severity agreement, false positives
 * (forbidden findings) and the findings that match no expected problem, to be read by hand
 * (new true problem, or noise).
 */
import fs from 'node:fs';
import path from 'node:path';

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

function text(finding: Finding): string {
    return [finding.title, finding.description, finding.file ?? '', finding.extract ?? ''].join('\n');
}

type Expectations = Record<string, {expected: Expected[]; forbidden: Forbidden[]}>;

export interface Score {
    repository: string;
    found: number;
    total: number;
    sameSeverity: number;
    falsePositives: number;
}

export function scoreRun(axis: string, expectations: Expectations, runDirectory: string): Score | null {
    const data = JSON.parse(fs.readFileSync(path.join(runDirectory, 'findings.json'), 'utf8'));
    const repository: string = data.repository;
    const expectation = expectations[repository];
    if (!expectation) {
        console.log(`${runDirectory}: no expectation for ${repository}`);
        return null;
    }
    const findings: Finding[] = (data.retained as Finding[]).filter((finding) => finding.axis === axis);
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

    return {repository, found, total, sameSeverity, falsePositives: falsePositives.length};
}
