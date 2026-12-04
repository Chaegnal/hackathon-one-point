/** Offline tests of the baseline: a temporary git repository, no model call. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {test} from 'node:test';
import {
    buildBaselineInstruction,
    carryOverFindings,
    dropBaselineDuplicates,
    loadBaseline
} from '../src/baseline.ts';
import type {Finding} from '../src/types.ts';

function finding(file: string | null, axis: Finding['axis'] = 'security'): Finding {
    return {
        id: 'SEC-01',
        axis,
        severity: 'major',
        title: `Problem in ${file}`,
        file,
        line: 3,
        extract: 'x',
        rule: 'OWASP A03:2021',
        description: 'd',
        fix_code: null,
        fix_note: null,
        new_dependency: null,
        status: 'confirmed',
        isExtractFound: true,
        justification: 'Seen.'
    };
}

test('only findings in unchanged files are carried over, and changed files are listed', () => {
    const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'baseline-')));
    const git = (...args: string[]): string =>
        execFileSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@t', ...args], {
            encoding: 'utf8'
        });
    git('init', '-q');
    fs.writeFileSync(path.join(root, 'a.js'), '1\n');
    fs.writeFileSync(path.join(root, 'b.js'), '1\n');
    git('add', '.');
    git('commit', '-qm', 'one');
    const commit = git('rev-parse', '--short', 'HEAD').trim();
    fs.writeFileSync(path.join(root, 'b.js'), '2\n');
    fs.writeFileSync(path.join(root, 'c.js'), '3\n');

    const report = path.join(root, '..', `report-${path.basename(root)}`);
    fs.mkdirSync(report);
    const retained = [finding('a.js'), finding('b.js'), finding(null), finding('a.js', 'green-it')];
    fs.writeFileSync(path.join(report, 'findings.json'), JSON.stringify({commit, retained, rejected: []}));

    const baseline = loadBaseline(report, root);
    assert.deepEqual([...baseline.changedFiles].sort(), ['b.js', 'c.js']);

    const carried = carryOverFindings(baseline, ['security']);
    assert.equal(carried.length, 1);
    assert.equal(carried[0]!.file, 'a.js');
    assert.equal(carried[0]!.id, '');
    assert.match(carried[0]!.justification!, /Carried over/);

    const instruction = buildBaselineInstruction(baseline, 'security');
    assert.match(instruction, /b\.js\nc\.js/);
    assert.match(instruction, /b\.js:3 Problem in b\.js/);
    assert.doesNotMatch(instruction, /a\.js:3/);
});

test('a carried-over finding keeps its status, and its note is not stacked', () => {
    const baseline = {
        commit: 'abc1234',
        date: null,
        retained: [finding('a.js'), {...finding('b.js'), status: 'unverified' as const, justification: null}],
        rejected: [],
        changedFiles: new Set<string>()
    };
    const [confirmed, unverified] = carryOverFindings(baseline, ['security']);
    assert.equal(confirmed!.status, 'confirmed');
    assert.equal(unverified!.status, 'unverified');
    assert.equal(unverified!.justification, null);

    const [again] = carryOverFindings({...baseline, retained: [confirmed!]}, ['security']);
    assert.equal(again!.justification!.match(/Carried over/g)!.length, 1);
});

test('an agent finding that repeats a carried-over one is dropped', () => {
    const carried = [finding('a.js')];
    const repeated = {...finding('a.js'), status: 'unverified' as const, line: 4};
    const other = {
        ...finding('a.js'),
        status: 'unverified' as const,
        title: 'Missing rate limit',
        rule: 'x',
        line: 40,
        extract: 'y'
    };
    const elsewhere = {...finding('b.js'), status: 'unverified' as const};

    const kept = dropBaselineDuplicates(carried, [...carried, repeated, other, elsewhere]);
    assert.deepEqual(kept, [carried[0], other, elsewhere]);
});

test('a baseline whose commit is not a hash is refused', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'baseline-'));
    fs.writeFileSync(
        path.join(dir, 'findings.json'),
        JSON.stringify({commit: '--output=x', retained: [], rejected: []})
    );
    assert.throws(() => loadBaseline(dir, dir), /not a commit hash/);
});

test('a baseline without commit is refused', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'baseline-'));
    fs.writeFileSync(
        path.join(dir, 'findings.json'),
        JSON.stringify({commit: null, retained: [], rejected: []})
    );
    assert.throws(() => loadBaseline(dir, dir), /no commit recorded/);
});
