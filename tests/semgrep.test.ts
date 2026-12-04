import assert from 'node:assert/strict';
import {test} from 'node:test';
import {
    describeSemgrepFailure,
    formatSemgrepSection,
    parseSemgrepReport,
    SEMGREP_ARGUMENTS
} from '../src/semgrep.ts';

const match = (path: string, line: number, checkId: string, extra: Record<string, unknown> = {}) => ({
    check_id: checkId,
    path,
    start: {line},
    extra: {severity: 'WARNING', message: 'Risky  code.\nRead it.', metadata: {}, ...extra}
});

test('semgrep: a match keeps its file, line, short rule name and references, not the message', () => {
    const {isAvailable, note, results} = parseSemgrepReport({
        errors: [],
        results: [
            match('routes/trajets.js', 23, 'javascript.lang.security.detect-eval.eval-detected', {
                severity: 'ERROR',
                metadata: {
                    confidence: 'LOW',
                    owasp: ['A03:2021 - Injection', 'A05:2025 - Injection'],
                    cwe: ['CWE-95: Improper Neutralization of Directives in Dynamically Evaluated Code']
                }
            })
        ]
    });

    assert.equal(isAvailable, true);
    assert.equal(note, null);
    assert.deepEqual(results, [
        {
            file: 'routes/trajets.js',
            line: 23,
            rule: 'eval-detected',
            severity: 'ERROR',
            confidence: 'LOW',
            owasp: 'A03:2021 - Injection',
            cwe: 'CWE-95'
        }
    ]);
});

test('semgrep: matches outside the audited files are dropped and the rest is sorted', () => {
    const {results} = parseSemgrepReport({
        results: [
            match('server.js', 13, 'a.b.no-secure'),
            match('node_modules/x/index.js', 1, 'a.b.eval'),
            match('../other/app.js', 1, 'a.b.eval'),
            match('/etc/passwd', 1, 'a.b.eval'),
            match('src/../../app.js', 1, 'a.b.eval'),
            match('.git/hooks/pre-commit.js', 1, 'a.b.eval'),
            {...match('server.js', 1, 'a.b.eval'), start: {}},
            match('./server.js', 8, 'a.b.csurf'),
            match('server.js', 13, 'a.b.no-httponly')
        ]
    });

    assert.deepEqual(
        results.map((result) => `${result.file}:${result.line} ${result.rule}`),
        ['server.js:8 csurf', 'server.js:13 no-httponly', 'server.js:13 no-secure']
    );
});

test('semgrep: errors of the scan are reported in a note, a report without results is a failure', () => {
    assert.equal(
        parseSemgrepReport({results: [], errors: [{path: './views/a.ejs'}, {path: 'views/a.ejs'}, {}]}).note,
        'semgrep reported 3 error(s), its scan may be incomplete (views/a.ejs)'
    );
    assert.equal(parseSemgrepReport({}).isAvailable, false);
});

test('semgrep: the inventory section presents matches as leads and says when the tool did not run', () => {
    const section = formatSemgrepSection(
        parseSemgrepReport({
            results: [
                match('views/trajet.ejs', 22, 'x.template-explicit-unescape', {
                    metadata: {owasp: 'A03:2021 - Injection', cwe: 'CWE-79: XSS'}
                })
            ]
        })
    );

    assert.match(section[0], /Leads to check/);
    assert.equal(
        section[1],
        '- views/trajet.ejs:22 — template-explicit-unescape (WARNING; OWASP A03:2021 - Injection, CWE-79)'
    );
    assert.match(formatSemgrepSection(parseSemgrepReport({results: []}))[0], /No rule matched/);
    assert.deepEqual(
        formatSemgrepSection({
            isAvailable: false,
            note: 'semgrep is not installed on this machine',
            results: []
        }),
        ['Not run: semgrep is not installed on this machine.']
    );
});

test('semgrep: the note of a partial scan is printed before the matches', () => {
    const section = formatSemgrepSection(
        parseSemgrepReport({results: [match('server.js', 8, 'a.b.csurf')], errors: [{path: 'big.js'}]})
    );

    assert.equal(section[0], 'Note: semgrep reported 1 error(s), its scan may be incomplete (big.js).');
});

test('semgrep: nothing in the audited repository can hide code from the scan', () => {
    for (const flag of [
        '--disable-nosem',
        '--no-git-ignore',
        '--x-ignore-semgrepignore-files',
        '--metrics=off'
    ]) {
        assert.ok(SEMGREP_ARGUMENTS.includes(flag), flag);
    }
    const excluded = SEMGREP_ARGUMENTS.flatMap((argument, index) =>
        argument === '--exclude' ? [SEMGREP_ARGUMENTS[index + 1]] : []
    );
    assert.deepEqual(excluded, ['node_modules', '.git']);
    assert.equal(SEMGREP_ARGUMENTS[SEMGREP_ARGUMENTS.indexOf('--max-target-bytes') + 1], '5000000');
});

test('semgrep: each kind of failure has its own note', () => {
    const failure = (fields: Record<string, unknown>) => Object.assign(new Error('boom'), fields);

    assert.match(describeSemgrepFailure(failure({code: 'ENOENT'})), /not installed/);
    assert.match(describeSemgrepFailure(failure({code: 'ETIMEDOUT'})), /timeout/);
    assert.match(describeSemgrepFailure(failure({code: 'ENOBUFS'})), /too large/);
    assert.match(describeSemgrepFailure(new SyntaxError('Unexpected token')), /not valid JSON/);
    assert.match(describeSemgrepFailure(failure({status: 2})), /exit code 2/);
    assert.equal(describeSemgrepFailure(failure({})), 'semgrep failed: boom');
});
