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
import {scoreRun} from './score.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const expectations = JSON.parse(fs.readFileSync(path.join(here, 'green-it.expected.json'), 'utf8'));

const directories = process.argv.slice(2);
if (directories.length === 0) {
    console.error('Usage: npx tsx eval/score-green-it.ts <run directory>...');
    process.exit(1);
}
directories.forEach((directory) => scoreRun('green-it', expectations, directory));
