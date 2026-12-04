/**
 * Scores the accessibility findings of one or more audit runs against the expected
 * problems of eval/accessibility.expected.json, and adds up the totals.
 *
 * Usage: npx tsx eval/score-accessibility.ts <run directory>...
 * A run directory is the output of `npm run audit` (it holds findings.json).
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {scoreRun, type Score} from './score.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const expectations = JSON.parse(fs.readFileSync(path.join(here, 'accessibility.expected.json'), 'utf8'));

const directories = process.argv.slice(2);
if (directories.length === 0) {
    console.error('Usage: npx tsx eval/score-accessibility.ts <run directory>...');
    process.exit(1);
}
const scores = directories
    .map((directory) => scoreRun('accessibility', expectations, directory))
    .filter((score): score is Score => score !== null);
if (scores.length > 1) {
    const sum = (key: keyof Omit<Score, 'repository'>) =>
        scores.reduce((total, score) => total + score[key], 0);
    const found = sum('found');
    const total = sum('total');
    console.log(
        `\nTotal over ${scores.length} runs: recall ${found}/${total} (${Math.round((found / total) * 100)} %), ` +
            `severity ${sum('sameSeverity')}/${found} (${Math.round((sum('sameSeverity') / found) * 100)} %), ` +
            `false positives ${sum('falsePositives')}`
    );
}
