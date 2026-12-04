/**
 * Read tools given to the agents. They are read-only and limited to the files
 * of the inventory: a path provided by the model is never resolved on disk, it
 * is only used as a key in the list of known files.
 */
import vm from 'node:vm';
import {betaZodTool} from '@anthropic-ai/sdk/helpers/beta/zod';
import {z} from 'zod';
import {describeFile, findFile, formatBytes, readLines} from './inventory.ts';
import type {AgentTool, Inventory, Journal} from './types.ts';

const MAX_LINES_PER_READ = 400;
const MAX_CHARACTERS_PER_LINE = 400;
const MAX_LISTED_FILES = 500;
const MAX_SEARCH_RESULTS = 80;
const MAX_SEARCHED_FILE_BYTES = 2 * 1024 * 1024;
/** Time budget of one search: the pattern comes from the model and may backtrack catastrophically. */
const SEARCH_TIMEOUT_MS = 2000;

function truncateLine(line: string): string {
    if (line.length <= MAX_CHARACTERS_PER_LINE) {
        return line;
    }

    return `${line.slice(0, MAX_CHARACTERS_PER_LINE)}…[line cut: ${line.length} characters in total]`;
}

function globToRegex(glob: string): RegExp {
    const source = glob
        .replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replace(/\*\*\/?/g, '\u0000')
        .replace(/\*/g, '[^/]*')
        .replace(/\?/g, '[^/]')
        .replace(/\u0000/g, '.*');

    return new RegExp(`^${source}$`);
}

/**
 * Tests a model-provided pattern against lines inside a VM context, which is
 * the only way to interrupt a regular expression that never finishes.
 */
function matchLines(pattern: RegExp, lines: string[]): boolean[] {
    return vm.runInNewContext(
        'lines.map((line) => pattern.test(line))',
        {pattern, lines},
        {timeout: SEARCH_TIMEOUT_MS}
    );
}

export function createReadTools(inventory: Inventory, journal: Journal): AgentTool[] {
    const trace = (tool: string, input: unknown, result: string): string => {
        journal({type: 'tool', tool, input, characters: result.length});

        return result;
    };

    const listFiles = betaZodTool({
        name: 'list_files',
        description:
            'Lists the files of the repository with their size and nature (text, binary, generated). Useful to detail a directory that is summarized in the inventory.',
        inputSchema: z.object({
            prefix: z
                .string()
                .optional()
                .describe('Only list the paths starting with this prefix, e.g. "dist/".')
        }),
        run: async (input) => {
            const files = inventory.files.filter(
                (file) => !input.prefix || file.path.startsWith(input.prefix)
            );
            const lines = files.slice(0, MAX_LISTED_FILES).map(describeFile);
            if (files.length > MAX_LISTED_FILES) {
                lines.push(`… ${files.length - MAX_LISTED_FILES} more files: give a prefix.`);
            }

            return trace('list_files', input, lines.join('\n') || 'No file for this prefix.');
        }
    });

    const readFile = betaZodTool({
        name: 'read_file',
        description: `Reads a text file of the repository. Each line is prefixed with its number and a tab. At most ${MAX_LINES_PER_READ} lines per call: for a longer file, call the tool again with "start".`,
        inputSchema: z.object({
            path: z.string().describe('Relative path, as it appears in the inventory.'),
            start: z.number().int().min(1).optional().describe('First line to read (1 by default).'),
            end: z.number().int().min(1).optional().describe('Last line to read, included.')
        }),
        run: async (input) => {
            const file = findFile(inventory, input.path);
            if (!file) {
                return trace('read_file', input, `Error: "${input.path}" does not exist in the inventory.`);
            }
            if (file.isBinary) {
                const image = file.image ? `, image ${file.image.width}×${file.image.height} px` : '';

                return trace(
                    'read_file',
                    input,
                    `Binary file, not readable: ${formatBytes(file.bytes)}${image}.`
                );
            }
            const lines = readLines(inventory, file.path) ?? [];
            const start = input.start ?? 1;
            if (start > lines.length) {
                return trace('read_file', input, `Error: the file only has ${lines.length} lines.`);
            }
            const end = Math.min(input.end ?? lines.length, start + MAX_LINES_PER_READ - 1, lines.length);
            const body = lines
                .slice(start - 1, end)
                .map((line, index) => `${start + index}\t${truncateLine(line)}`)
                .join('\n');
            const continuation =
                end < lines.length
                    ? `\n[lines ${start} to ${end} of ${lines.length} — call again with start=${end + 1} for the rest]`
                    : '';

            return trace('read_file', input, body + continuation);
        }
    });

    const search = betaZodTool({
        name: 'search',
        description:
            'Searches a regular expression (JavaScript syntax, case-insensitive) in the text files of the repository. Returns "path:line: text". Handy to find every occurrence of a pattern (e.g. "<img", "innerHTML", "SELECT .* \\+").',
        inputSchema: z.object({
            pattern: z.string().describe('JavaScript regular expression.'),
            glob: z.string().optional().describe('Filter on the paths, e.g. "**/*.html" or "src/**".'),
            include_generated: z
                .boolean()
                .optional()
                .describe('Also search in generated files (not by default).')
        }),
        run: async (input) => {
            let pattern: RegExp;
            try {
                pattern = new RegExp(input.pattern, 'i');
            } catch (error) {
                return trace(
                    'search',
                    input,
                    `Error: invalid regular expression (${(error as Error).message}).`
                );
            }
            const pathFilter = input.glob ? globToRegex(input.glob) : null;
            const results: string[] = [];
            let matchCount = 0;
            try {
                for (const file of inventory.files) {
                    const isSkipped =
                        file.isBinary ||
                        file.bytes > MAX_SEARCHED_FILE_BYTES ||
                        (file.isGenerated && !input.include_generated) ||
                        (pathFilter !== null && !pathFilter.test(file.path));
                    if (isSkipped) {
                        continue;
                    }
                    const lines = readLines(inventory, file.path) ?? [];
                    matchLines(pattern, lines).forEach((isMatch, index) => {
                        if (!isMatch) {
                            return;
                        }
                        matchCount++;
                        if (results.length < MAX_SEARCH_RESULTS) {
                            results.push(
                                `${file.path}:${index + 1}: ${truncateLine((lines[index] ?? '').trim())}`
                            );
                        }
                    });
                }
            } catch {
                return trace(
                    'search',
                    input,
                    `Error: the search was interrupted after ${SEARCH_TIMEOUT_MS} ms on one file. Simplify the pattern (avoid nested quantifiers).`
                );
            }
            if (matchCount > results.length) {
                results.push(
                    `… ${matchCount - results.length} more occurrences: refine the pattern or the glob.`
                );
            }

            return trace('search', input, results.join('\n') || 'No occurrence.');
        }
    });

    return [listFiles, readFile, search];
}
