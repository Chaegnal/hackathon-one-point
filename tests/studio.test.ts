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
import {advancePipeline, createPipeline, endPipeline} from '../src/studio/pipeline.ts';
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

test('advancePipeline: the CLI output becomes the four phases of the workflow', () => {
    const pipeline = createPipeline(['accessibility', 'security', 'green-it'], 0);
    const statuses = () => pipeline.steps.map((step) => `${step.key}:${step.status}`).join(' ');
    const step = (key: string) => pipeline.steps.find((candidate) => candidate.key === key)!;
    assert.deepEqual(
        pipeline.steps.map((candidate) => `${candidate.phase}/${candidate.kind}`),
        [
            'facts/code',
            'explore/agent',
            'explore/agent',
            'explore/agent',
            'verify/code',
            'verify/agent',
            'report/agent',
            'report/code'
        ]
    );
    assert.equal(statuses().split(' ')[0], 'inventory:running');
    const changed = [
        '▶ Inventory of /home/me/repos/site',
        '  9 files, 0 gitleaks secret(s) + 0 removed but still in the git history, 0 vulnerable dependencies',
        '▶ Axis agents (claude-haiku-5-5, effort high)',
        '  Security: 4 findings in 3 turns (32 s, stop: end_turn)',
        '  Green IT: API error (Overloaded), restarting the agent in 10 s',
        '  Green IT: 1 finding in 3 turns (69 s, stop: end_turn)'
    ].map((line, index) => advancePipeline(pipeline, line, (index + 1) * 1000));
    assert.deepEqual(changed, [false, false, true, true, false, true], 'only real changes are reported');
    assert.equal(
        statuses(),
        'inventory:done accessibility:running security:done green-it:done extracts:pending verification:pending summary:pending report:pending'
    );
    assert.equal(step('inventory').detail, '9 files');
    assert.equal(step('green-it').detail, '1 finding');
    assert.equal(step('inventory').endedAt, 3000);

    for (const line of [
        '  Accessibility: 13 findings in 3 turns (76 s, stop: end_turn)',
        '▶ Extract check: 1 extract(s) not found out of 18 findings',
        '▶ Verification',
        '  style.css: 3/3 confirmed',
        '  (repository): verification failed (Overloaded)',
        '  script.js: 4/5 confirmed',
        '▶ Summary: 16 findings retained, 2 rejected'
    ]) {
        advancePipeline(pipeline, line, 10_000);
    }
    assert.equal(step('extracts').detail, '1 of 18 extracts not found');
    assert.deepEqual(
        step('verification').jobs.map((job) => `${job.name} ${job.status} ${job.detail}`),
        [
            'style.css done 3/3 confirmed',
            '(repository) failed verification failed',
            'script.js done 4/5 confirmed'
        ]
    );
    assert.equal(step('verification').detail, '7/8 confirmed · 3 files');
    assert.equal(step('summary').status, 'running');
    assert.equal(step('summary').detail, '16 findings retained, 2 rejected');
    advancePipeline(pipeline, '✔ Report written: reports/site/2026-12-04_14-41-13Z/REPORT.md', 12_000);
    endPipeline(pipeline, true, 12_000);
    assert.ok(pipeline.steps.every((candidate) => candidate.status === 'done'));
});

test('advancePipeline: a failed audit fails its running steps and keeps the error', () => {
    const pipeline = createPipeline(['security'], 0);
    advancePipeline(pipeline, '▶ Axis agents (claude-haiku-5-5, effort high)', 1000);
    advancePipeline(pipeline, '✖ Claude API rate limit reached. Try again in a moment.', 2000);
    endPipeline(pipeline, false, 2000);
    assert.deepEqual(
        pipeline.steps.map((step) => step.status),
        ['done', 'failed', 'skipped', 'skipped', 'skipped', 'skipped']
    );
    assert.equal(pipeline.error, 'Claude API rate limit reached. Try again in a moment.');

    const partial = createPipeline(['accessibility', 'security'], 0);
    for (const line of [
        '▶ Axis agents (m, effort high)',
        '  Accessibility: 3 findings in 3 turns (30 s, stop: end_turn)',
        '  Security: 0 findings in 2 turns (12 s, stop: error)',
        '▶ Extract check: 0 extract(s) not found out of 3 findings',
        '▶ Summary: 3 findings retained, 0 rejected',
        '✔ Report written: reports/site/2026-12-04_14-41-13Z/REPORT.md',
        '✖ security failed: the report is incomplete, run the audit again.'
    ]) {
        advancePipeline(partial, line, 1);
    }
    endPipeline(partial, false, 2);
    assert.deepEqual(
        partial.steps.map((step) => `${step.key}:${step.status}`),
        [
            'inventory:done',
            'accessibility:done',
            'security:failed',
            'extracts:done',
            'verification:skipped',
            'summary:done',
            'report:done'
        ],
        'an axis that ends on an error is failed, the rest of the partial report is done'
    );

    const unverified = createPipeline(['security'], 0);
    advancePipeline(unverified, '▶ Axis agents (m, effort high)', 1);
    advancePipeline(unverified, '▶ Extract check: 0 extract(s) not found out of 0 findings', 2);
    advancePipeline(unverified, '▶ Summary: 0 findings retained, 0 rejected', 3);
    assert.equal(unverified.steps[3]!.status, 'skipped', 'no finding: nothing to verify');
});
