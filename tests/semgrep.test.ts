import assert from 'node:assert/strict';
import {test} from 'node:test';
import {formatSemgrepSection, parseSemgrepReport} from '../src/semgrep.ts';

const match = (path: string, line: number, checkId: string, extra: Record<string, unknown> = {}) => ({
    check_id: checkId,
    path,
    start: {line},
    extra: {severity: 'WARNING', message: 'Risky  code.\nRead it.', metadata: {}, ...extra}
});

test('semgrep: a match keeps its file, line, short rule name and references', () => {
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
            cwe: 'CWE-95',
            message: 'Risky code. Read it.'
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
    assert.match(parseSemgrepReport({results: [], errors: [{}, {}]}).note ?? '', /2 error\(s\)/);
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
        '- views/trajet.ejs:22 — template-explicit-unescape (WARNING; OWASP A03:2021 - Injection, CWE-79) — Risky code. Read it.'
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
