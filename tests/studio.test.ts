/**
 * Offline tests of the Audit Studio run reading: grades, cost, comparison of
 * two runs and listing of a reports folder written in a temporary directory.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {after, test} from 'node:test';
import {
    compareFindings,
    estimateCost,
    grade,
    listRuns,
    qualityGate,
    readRun,
    readSourceExcerpt
} from '../src/studio/runs.ts';
import type {Finding} from '../src/types.ts';

function finding(overrides: Partial<Finding>): Finding {
    return {
        id: 'C1',
        axis: 'security',
        severity: 'major',
        title: 'SQL query built by string concatenation',
        rule: 'OWASP A03 Injection',
        file: 'src/db.js',
        line: 12,
        extract: 'db.query("SELECT * FROM users WHERE name = \'" + name + "\'")',
        description: '',
        fix: '',
        status: 'confirmed',
        isExtractFound: true,
        justification: null,
        ...overrides
    } as Finding;
}

test('grade: A for a clean axis, E for several critical findings', () => {
    assert.deepEqual(grade({critical: 0, major: 0, minor: 2}), {grade: 'A', penalty: 2});
    assert.equal(grade({critical: 0, major: 2, minor: 0}).grade, 'B');
    assert.equal(grade({critical: 1, major: 2, minor: 2}).grade, 'C');
    assert.equal(grade({critical: 5, major: 0, minor: 0}).grade, 'E');
});

test('estimateCost: priced by model family, null for an unknown model', () => {
    const usage = {
        requests: 1,
        inputTokens: 1_000_000,
        outputTokens: 100_000,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        durationMs: 0
    };
    assert.equal(estimateCost('claude-opus-5-5', usage), 6);
    assert.equal(estimateCost('some-local-model', usage), null);
});

test('compareFindings: same problem reworded and moved by a line persists', () => {
    const before = [
        finding({}),
        finding({
            id: 'C2',
            axis: 'green-it',
            title: 'Polling every 2 seconds',
            file: 'app.js',
            line: 40,
            extract: 'setInterval(load, 2000)'
        })
    ];
    const after = [
        finding({title: 'String-concatenated SQL query allows injection', line: 13}),
        finding({
            id: 'C3',
            axis: 'accessibility',
            title: 'Image without alternative text',
            file: 'index.html',
            line: 3,
            extract: '<img src="a.png">'
        })
    ];
    const result = compareFindings(before, after);
    assert.equal(result.persisting.length, 1);
    assert.equal(result.fixed[0]?.title, 'Polling every 2 seconds');
    assert.equal(result.added[0]?.title, 'Image without alternative text');
});

const reportsRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-'));
after(() => fs.rmSync(reportsRoot, {recursive: true, force: true}));

test('listRuns and readRun: read findings.json and traces, refuse unsafe names', () => {
    const runDirectory = path.join(reportsRoot, 'demo', '2026-12-04_10-00-00Z');
    fs.mkdirSync(path.join(runDirectory, 'traces'), {recursive: true});
    fs.writeFileSync(
        path.join(runDirectory, 'findings.json'),
        JSON.stringify({
            repository: 'demo',
            commit: 'abc',
            release: null,
            date: '2026-12-04T10:00:00Z',
            model: 'claude-haiku-5-5',
            retained: [finding({severity: 'critical'})],
            rejected: [finding({id: 'C9'})]
        })
    );
    fs.writeFileSync(
        path.join(runDirectory, 'traces', 'axis-security.json'),
        JSON.stringify({durationMs: 5000, usage: {requests: 2, inputTokens: 1000, outputTokens: 100}})
    );
    fs.writeFileSync(
        path.join(runDirectory, 'traces', 'verify-security.json'),
        JSON.stringify({durationMs: 2000, usage: {requests: 1, inputTokens: 500, outputTokens: 50}})
    );
    fs.mkdirSync(path.join(reportsRoot, 'demo', 'not-a-run'));

    const runs = listRuns(reportsRoot);
    assert.equal(runs.length, 1);
    assert.equal(runs[0]?.axes.security.counts.critical, 1);
    assert.equal(runs[0]?.axes.accessibility.grade, 'A');
    assert.equal(runs[0]?.rejected, 1);
    assert.equal(runs[0]?.usage.requests, 3);
    assert.equal(runs[0]?.usage.durationMs, 7000);
    assert.equal(readRun(reportsRoot, 'demo', '2026-12-04_10-00-00Z')?.findings.length, 1);
    assert.equal(readRun(reportsRoot, '..', 'demo'), null);
});

test('qualityGate: fails on a critical finding or an axis below C', () => {
    const axis = (critical: number, major: number) => ({
        counts: {critical, major, minor: 0},
        ...grade({critical, major, minor: 0})
    });
    assert.deepEqual(qualityGate({accessibility: axis(0, 1), security: axis(0, 2), 'green-it': axis(0, 0)}), {
        passed: true,
        reasons: []
    });
    const failed = qualityGate({accessibility: axis(0, 6), security: axis(1, 0), 'green-it': axis(0, 0)});
    assert.equal(failed.passed, false);
    assert.equal(failed.reasons.length, 2);
});

test('readSourceExcerpt: lines around the finding, never outside the repository', () => {
    const repository = path.join(reportsRoot, 'repo');
    fs.mkdirSync(repository);
    fs.writeFileSync(
        path.join(repository, 'app.js'),
        Array.from({length: 30}, (_, i) => `line ${i + 1}`).join('\n')
    );
    const excerpt = readSourceExcerpt(repository, 'app.js', 20);
    assert.equal(excerpt?.start, 14);
    assert.equal(excerpt?.lines[6], 'line 20');
    assert.equal(readSourceExcerpt(repository, '../demo/2026-12-04_10-00-00Z/findings.json', 1), null);
    assert.equal(readSourceExcerpt(repository, '/etc/hostname', 1), null);
    fs.symlinkSync(path.join(reportsRoot, 'demo'), path.join(repository, 'outside'));
    assert.equal(readSourceExcerpt(repository, 'outside/2026-12-04_10-00-00Z/findings.json', 1), null);
});
