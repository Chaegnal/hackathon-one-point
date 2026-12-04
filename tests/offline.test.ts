/**
 * Offline tests: everything that does not call the model (inventory, read
 * tools, extract check, secret masking, report rendering).
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {after, before, test} from 'node:test';
import Anthropic from '@anthropic-ai/sdk';
import {isTransientError, retryAxisAgent, stripToolResidue} from '../src/agents.ts';
import {renderHtmlReport, renderRichText} from '../src/html.ts';
import {
    buildFileUrlBase,
    buildInventory,
    findDirectDependents,
    formatInventory,
    formatNpmAuditSection
} from '../src/inventory.ts';
import {buildAxisSystemPrompt, VERIFIER_SYSTEM_PROMPT} from '../src/prompts.ts';
import {
    buildFileUrl,
    buildRunDirectoryName,
    formatFixCode,
    numberFindings,
    renderReport
} from '../src/report.ts';
import {collectSecretValues, maskSecrets, maskSecretsDeep, registerKnownSecrets} from '../src/secrets.ts';
import {createReadTools} from '../src/tools.ts';
import {emptyUsage, type Finding, type Inventory, type Vulnerability} from '../src/types.ts';
import {checkExtracts, checkNewDependencies, describeNpmAuditFacts} from '../src/verification.ts';

let root: string;
let inventory: Inventory;

const INDEX_HTML = [
    '<html>',
    '<body>',
    '<div class="hero"><img src="a.png"></div>',
    '<p>Hello</p>',
    '</div>',
    '</body>'
];

function makeFinding(overrides: Partial<Finding>): Finding {
    return {
        id: 'C1',
        axis: 'security',
        status: 'unverified',
        isExtractFound: null,
        justification: null,
        title: 'Title',
        severity: 'major',
        file: 'index.html',
        line: 1,
        extract: null,
        rule: 'OWASP A03:2021',
        description: 'Description.',
        fix_code: null,
        fix_note: 'Fix.',
        new_dependency: null,
        ...overrides
    };
}

async function callTool(name: string, input: unknown): Promise<string> {
    const tool = createReadTools(inventory, () => {}).find((candidate) => candidate.name === name);
    assert.ok(tool, `tool ${name} exists`);

    return String(await tool.run(input, undefined as never));
}

before(() => {
    root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'audit-test-')));
    fs.mkdirSync(path.join(root, 'img'));
    fs.writeFileSync(path.join(root, 'index.html'), INDEX_HTML.join('\n'));
    fs.writeFileSync(path.join(root, 'img', 'équipe.txt'), 'photo');
    fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({name: 'fixture', dependencies: {}}));
    fs.writeFileSync(path.join(root, 'yarn.lock'), '');
    const git = (...args: string[]) => execFileSync('git', ['-C', root, ...args], {stdio: 'ignore'});
    git('init', '-q');
    git('add', '-A');
    inventory = buildInventory(root, {isNpmAuditEnabled: false, isSemgrepEnabled: false});
});

after(() => {
    fs.rmSync(root, {recursive: true, force: true});
});

test('a file with a non-ASCII name is seen as tracked by git', () => {
    const file = inventory.files.find((candidate) => candidate.path === 'img/équipe.txt');
    assert.equal(file?.isGitTracked, true);
});

test('a yarn lockfile is detected', () => {
    assert.equal(inventory.manifests[0]?.lockfile, 'yarn.lock');
    assert.match(formatInventory(inventory), /lockfile present \(yarn\.lock\)/);
});

test('read tools refuse a path outside the inventory', async () => {
    assert.match(await callTool('read_file', {path: '../../../../etc/passwd'}), /^Error: .* does not exist/);
    assert.match(await callTool('read_file', {path: 'index.html', end: 2}), /^1\t<html>\n2\t<body>/);
});

test('a search with catastrophic backtracking is interrupted', async () => {
    fs.writeFileSync(path.join(root, 'long.txt'), `${'a'.repeat(40)}!`);
    const withLongFile = buildInventory(root, {isNpmAuditEnabled: false, isSemgrepEnabled: false});
    const tool = createReadTools(withLongFile, () => {}).find((candidate) => candidate.name === 'search');
    const result = String(await tool?.run({pattern: '^(a+)+$'}, undefined as never));
    assert.match(result, /^Error: the search was interrupted/);
});

test('the extract check realigns the line of an exact extract', () => {
    const finding = makeFinding({line: 6, extract: '  <div class="hero"><img src="a.png"></div>'});
    checkExtracts(inventory, [finding]);
    assert.equal(finding.isExtractFound, true);
    assert.equal(finding.line, 3);
});

test('an invented extract that merely contains a short line is not found', () => {
    const finding = makeFinding({line: 4, extract: '<section><img src="invented.png"></div>'});
    checkExtracts(inventory, [finding]);
    assert.equal(finding.isExtractFound, false);
    assert.equal(finding.line, 4);
});

test('a finding on a missing file is rejected automatically', () => {
    const finding = makeFinding({file: 'nope.js'});
    checkExtracts(inventory, [finding]);
    assert.equal(finding.status, 'rejected');
});

test('secrets are masked in every usual form', () => {
    assert.equal(
        maskSecrets('const SECRET = process.env.JWT_SECRET || "supersecret123";'),
        'const SECRET = process.env.JWT_SECRET || "sup***********";'
    );
    assert.equal(maskSecrets('API_KEY=sk_live_abcdef123456'), 'API_KEY=sk_************');
    assert.equal(
        maskSecrets(JSON.stringify({extract: 'const API_KEY = "abcdef123456";'})),
        '{"extract":"const API_KEY = \\"abc*********\\";"}'
    );
    assert.equal(maskSecrets('const title = "Welcome to the club";'), 'const title = "Welcome to the club";');
    const masked = maskSecretsDeep({events: [{finding: {extract: "password: 'hunter2hunter2'"}}]});
    assert.equal(masked.events[0]?.finding.extract, "password: 'hun***********'");
});

test('the report keeps multi-line fixes inside their list item and masks secrets', () => {
    const confirmed = makeFinding({
        id: 'C1',
        status: 'confirmed',
        justification: 'Seen, duplicate of C2.',
        isFixRevised: true,
        extract: 'const SECRET = "supersecret123";',
        fix_code: 'const SECRET = process.env.SECRET;',
        fix_note: 'Set `SECRET` in the environment.'
    });
    const rejected = makeFinding({id: 'C2', status: 'rejected', justification: 'False positive.'});
    const {retained, rejected: rejectedFindings} = numberFindings([confirmed, rejected]);
    const report = renderReport({
        inventory,
        inventoryText: formatInventory(inventory),
        config: {
            model: 'm',
            effort: 'high',
            isVerificationEnabled: true,
            isNpmAuditEnabled: false,
            isSemgrepEnabled: false,
            maxIterations: 1
        },
        retained,
        rejected: rejectedFindings,
        summary: null,
        axisTraces: [],
        verificationTraces: [],
        summaryUsage: emptyUsage(),
        date: new Date('2026-12-04T10:00:00.000Z'),
        durationMs: 1000
    });
    assert.match(report, /### SEC-01 · 🟠 Major · Title/);
    assert.match(report, /duplicate of REJ-01/);
    assert.match(
        report,
        /\n  ```html\n  const SECRET = process\.env\.SECRET;\n  ```\n\n  Set `SECRET` in the environment\./
    );
    // Extract (with its location) comes first, then the finding, the fix, the rule and the review.
    assert.match(
        report,
        /- \*\*Extract\*\* · `index\.html:1`\n\n  ```html\n[^\n]+\n  ```\n- \*\*Finding:\*\*[^\n]+\n- \*\*Fix:\*\*/
    );
    assert.match(
        report,
        /\n- \*\*Rule:\*\* OWASP A03:2021\n- \*\*Fix corrected by the review\*\*\n- \*\*Why it holds:\*\* Seen, duplicate of /
    );
    // The list of findings links to the anchor written before each finding.
    assert.match(report, /\| \[SEC-01\]\(#SEC-01\) \| /);
    assert.match(report, /<a id="SEC-01"><\/a>\n\n### SEC-01 /);
    assert.doesNotMatch(report, /confirmed by review/i);
    assert.doesNotMatch(report, /supersecret123/);
    assert.match(report, /Generated on 2026-12-04 at 10:00 UTC/);
});

test('the review of a finding is shown only when it changed the finding', () => {
    const render = (finding: Finding): string =>
        renderReport({
            inventory,
            inventoryText: '',
            config: {
                model: 'm',
                effort: 'high',
                isVerificationEnabled: true,
                isNpmAuditEnabled: false,
                isSemgrepEnabled: false,
                maxIterations: 1
            },
            retained: numberFindings([finding]).retained,
            rejected: [],
            summary: null,
            axisTraces: [],
            verificationTraces: [],
            summaryUsage: emptyUsage(),
            date: new Date('2026-12-04T10:00:00.000Z'),
            durationMs: 1000
        });
    const justification = 'The value is used as is at line 1.';

    const asIs = render(makeFinding({id: 'C1', status: 'confirmed', justification}));
    assert.doesNotMatch(asIs, /Why it holds|revised|corrected by the review/);

    const revised = render(
        makeFinding({
            id: 'C1',
            status: 'confirmed',
            justification,
            severity: 'major',
            initialSeverity: 'minor'
        })
    );
    assert.match(
        revised,
        /- \*\*Severity revised by the review:\*\* 🟡 Minor → 🟠 Major\n- \*\*Why it holds:\*\* The value/
    );

    const unverified = render(makeFinding({id: 'C1', status: 'unverified', justification: null}));
    assert.match(unverified, /- \*\*Review:\*\* not verified/);
});

test('a run directory is named after the date, the time and the release', () => {
    const date = new Date('2026-12-04T10:32:05.123Z');
    assert.equal(buildRunDirectoryName(date, null), '2026-12-04_10-32-05Z');
    assert.equal(buildRunDirectoryName(date, 'release/v1.2.0'), '2026-12-04_10-32-05Z_release-v1.2.0');
});

test('the release of the audited repository is read from its git tags', () => {
    assert.equal(inventory.release, null);
    const git = (...args: string[]) => execFileSync('git', ['-C', root, ...args], {stdio: 'ignore'});
    git('-c', 'user.name=test', '-c', 'user.email=test@example.com', 'commit', '-q', '-m', 'init');
    git('tag', 'v1.2.0');
    const tagged = buildInventory(root, {isNpmAuditEnabled: false, isSemgrepEnabled: false});
    assert.equal(tagged.release, 'v1.2.0');
    assert.match(formatInventory(tagged), /^Repository: .* \(release v1\.2\.0, commit [0-9a-f]+\)/);
});

test('a secret reported by gitleaks is masked wherever it appears', () => {
    registerKnownSecrets(['AIzaFixtureSecret0123456789']);
    assert.equal(
        maskSecrets('The value AIzaFixtureSecret0123456789 is public.'),
        'The value AIz************ is public.'
    );
});

test('the HTML report escapes repository content, masks secrets and needs no script', () => {
    const finding = makeFinding({
        status: 'confirmed',
        title: 'Unescaped <script>alert(1)</script> output',
        extract: '<img src=x onerror="alert(1)">',
        description: 'The line const SECRET = "supersecret123"; is public.',
        fix_code: 'element.textContent = value;',
        fix_note: 'Keep `innerHTML` out.',
        new_dependency: 'dompurify'
    });
    const {retained, rejected} = numberFindings([finding]);
    const html = renderHtmlReport({
        inventory,
        inventoryText: formatInventory(inventory),
        config: {
            model: 'm',
            effort: 'high',
            isVerificationEnabled: true,
            isNpmAuditEnabled: false,
            isSemgrepEnabled: false,
            maxIterations: 1
        },
        retained,
        rejected,
        summary: {summary: 'State of the repository.', priorities: ['Fix the XSS (SEC-01)']},
        axisTraces: [],
        verificationTraces: [],
        summaryUsage: emptyUsage(),
        date: new Date('2026-12-04T10:00:00.000Z'),
        durationMs: 1000
    });
    assert.match(html, /^<!doctype html>\n<html lang="en">/);
    assert.match(
        html,
        /<article class="finding card" id="SEC-01" data-axis="security" data-severity="major">/
    );
    assert.match(html, /Unescaped &lt;script&gt;alert\(1\)&lt;\/script&gt; output/);
    assert.match(html, /&lt;img src=x onerror=&quot;alert\(1\)&quot;&gt;/);
    assert.doesNotMatch(html, /<script|<img|onerror="|supersecret123|https?:\/\//);
    assert.match(
        html,
        /How to fix<\/span><div class="rich"><p>Keep <code>innerHTML<\/code> out\.<\/p><\/div><div class="code"><div class="name">Suggested code for <code>[^<]+<\/code><\/div><pre[^>]*><code>element\.textContent = value;<\/code><\/pre>/
    );
    assert.match(html, /New dependency:<\/strong> this fix adds <code>dompurify<\/code>/);
    assert.match(html, /id="filter-axis-security" checked/);
    assert.match(html, /<input type="checkbox" id="theme-dark">/, 'light by default, dark on demand');
    assert.doesNotMatch(html, /prefers-color-scheme/);
    assert.match(html, /10 for a critical one, 4 for a major one, 1 for a minor one/);
    assert.match(
        html,
        /<td>0 to 2<\/td>.*<td>3 to 8<\/td>.*<td>9 to 20<\/td>.*<td>21 to 40<\/td>.*<td>more than 40<\/td>/,
        'the grade help states the scale that grade() applies'
    );
});

test('rich text keeps code blocks and inline code, and escapes the rest', () => {
    assert.equal(renderRichText('Use `<b>` here.'), '<p>Use <code>&lt;b&gt;</code> here.</p>');
    assert.equal(renderRichText('A\n\nB'), '<p>A</p><p>B</p>');
});

test('rich text shows unquoted HTML tags, calls and file names as code', () => {
    assert.equal(
        renderRichText('Give <div class="x"> a role, call init() in src/app.js.'),
        '<p>Give <code>&lt;div class=&quot;x&quot;&gt;</code> a role, call <code>init()</code> in <code>src/app.js</code>.</p>'
    );
});

test('the end of a tool call left in a text field is removed, quoted tags are kept', () => {
    assert.equal(
        stripToolResidue('Line 40 is a plain div.\n</justification>\n</invoke>'),
        'Line 40 is a plain div.'
    );
    assert.equal(
        stripToolResidue('Replace it with <button>Order</button>'),
        'Replace it with <button>Order</button>'
    );
    assert.equal(stripToolResidue('The list is closed by </ul>'), 'The list is closed by </ul>');
});

test('values assigned to a sensitive name are collected, plain words and markup are not', () => {
    const source = [
        'const SECRET = process.env.JWT_SECRET || "fixture-secret-01";',
        'motDePasseBenevoles: "Fixture93!",',
        'SMTP_PASSWORD=Fixture-Smtp-2023!',
        '<input type="password" class="form-control" name="motdepasse">',
        'const passwordLabel = "Password";',
        'TOKEN_URL=https://example.org/token'
    ].join('\n');
    assert.deepEqual(collectSecretValues(source).sort(), [
        'Fixture-Smtp-2023!',
        'Fixture93!',
        'fixture-secret-01'
    ]);
    registerKnownSecrets(collectSecretValues(source));
    assert.equal(
        maskSecrets('Line 9 holds the plain-text password "Fixture93!" for volunteers.'),
        'Line 9 holds the plain-text password "Fix*******" for volunteers.'
    );
});

test('a git remote becomes a link to the quoted line of the audited commit', () => {
    const base = 'https://github.com/owner/repo/blob/abc123';
    assert.equal(buildFileUrlBase('git@github.com:owner/repo.git', 'abc123'), base);
    assert.equal(buildFileUrlBase('https://user:token@github.com/owner/repo.git\n', 'abc123'), base);
    assert.equal(buildFileUrlBase('ssh://git@github.com/owner/repo', 'abc123'), base);
    assert.equal(
        buildFileUrlBase('git@gitlab.com:group/sub/repo.git', 'abc123'),
        'https://gitlab.com/group/sub/repo/-/blob/abc123'
    );
    assert.equal(
        buildFileUrlBase('https://gitlab.example.com:8443/group/repo.git', 'abc123'),
        'https://gitlab.example.com:8443/group/repo/-/blob/abc123'
    );
    assert.equal(
        buildFileUrlBase('ssh://git@gitlab.example.com:2222/group/repo.git', 'abc123'),
        'https://gitlab.example.com/group/repo/-/blob/abc123'
    );
    assert.equal(buildFileUrlBase('git@example.com:owner/repo.git', 'abc123'), null);
    assert.equal(buildFileUrlBase(null, 'abc123'), null);

    const linked = {...inventory, fileUrlBase: base};
    assert.equal(
        buildFileUrl(linked, makeFinding({file: 'img/équipe.txt', line: 4})),
        `${base}/img/%C3%A9quipe.txt#L4`
    );
    assert.equal(buildFileUrl(linked, makeFinding({file: null, line: null})), null);
    assert.equal(buildFileUrl(inventory, makeFinding({})), null);
});

test('a dependency the repository already declares is not flagged as new', () => {
    const withDependency = {
        ...inventory,
        manifests: [{...inventory.manifests[0]!, dependencies: {helmet: '^7.0.0'}}]
    };
    const findings = [
        makeFinding({new_dependency: 'Helmet@7'}),
        makeFinding({new_dependency: 'npm install helmet'}),
        makeFinding({new_dependency: 'helmet (npm)'}),
        makeFinding({new_dependency: 'dompurify (npm)'}),
        makeFinding({new_dependency: 'express-rate-limit and helmet'}),
        makeFinding({new_dependency: 'npm install -D @types/node@24'}),
        makeFinding({new_dependency: '  '})
    ];
    checkNewDependencies(withDependency, findings);
    assert.deepEqual(
        findings.map((finding) => finding.new_dependency),
        [null, null, null, 'dompurify (npm)', 'express-rate-limit', 'npm install -D @types/node@24', null]
    );
});

test('fix code loses the indentation copied from the file and its blank edge lines', () => {
    assert.equal(
        formatFixCode('\n    el.textContent =\n        "Bonjour " + prenom;  \n\n'),
        'el.textContent =\n    "Bonjour " + prenom;'
    );
    assert.equal(formatFixCode('\t<p>\n\t\t<b>x</b>\n\t</p>'), '<p>\n\t<b>x</b>\n</p>');
    // A tab is kept wherever it is: a Makefile recipe needs it, and so does a value it separates.
    assert.equal(formatFixCode('build:\n\ttsc -p .\n'), 'build:\n\ttsc -p .');
    assert.equal(formatFixCode('    x\ty'), 'x\ty');
    assert.equal(formatFixCode('  \n '), null);
    assert.equal(formatFixCode(null), null);
});

test('an axis agent that failed is flagged in the Markdown and HTML reports', () => {
    const failedTrace = {
        agent: 'axis-green-it',
        model: 'm',
        system: '',
        instruction: '',
        events: [
            {type: 'finding', finding: {}},
            {type: 'error', message: 'Connection error.'}
        ],
        stopReason: 'error',
        usage: emptyUsage(),
        durationMs: 0
    };
    const data = {
        inventory,
        inventoryText: formatInventory(inventory),
        config: {
            model: 'm',
            effort: 'high' as const,
            isVerificationEnabled: true,
            isNpmAuditEnabled: false,
            isSemgrepEnabled: false,
            maxIterations: 1
        },
        retained: [],
        rejected: [],
        summary: null,
        axisTraces: [failedTrace],
        verificationTraces: [],
        summaryUsage: emptyUsage(),
        date: new Date('2026-12-04T10:00:00.000Z'),
        durationMs: 1000
    };
    const markdown = renderReport(data);
    const failure =
        /The `axis-green-it` agent failed \(Connection error\.\) after recording 1 finding: this axis is incomplete/;
    const greenSection = markdown.slice(markdown.indexOf('## Green IT'));
    assert.match(greenSection.slice(0, greenSection.indexOf('\n## ', 5)), failure, 'in the axis section');
    assert.equal(markdown.match(new RegExp(failure.source, 'g'))?.length, 2, 'and in the method section');
    const html = renderHtmlReport(data);
    assert.match(html, /<section data-axis="green-it">[^]*?class="axis-failure"[^]*?<\/section>/);
    assert.match(html, /The axis-green-it agent failed \(Connection error\.\) after recording 1 finding/);
});

test('API errors are transient when the network or the API was unavailable, mid-stream included', () => {
    const headers = new Headers();
    assert.ok(isTransientError(new Anthropic.APIConnectionError({message: 'Connection error.'})));
    assert.ok(isTransientError(new Anthropic.APIError(529, {}, 'Overloaded', headers)));
    assert.ok(isTransientError(new Anthropic.APIError(429, {}, 'Rate limited', headers)));
    // Sent in the middle of a stream: no HTTP status, only the error type.
    assert.ok(
        isTransientError(new Anthropic.APIError(undefined, {}, 'Overloaded', headers, 'overloaded_error'))
    );
    assert.ok(
        !isTransientError(new Anthropic.APIError(undefined, {}, 'Bad', headers, 'invalid_request_error'))
    );
    assert.ok(!isTransientError(new Anthropic.APIError(401, {}, 'Unauthorized', headers)));
    // A connection cut in the middle of a stream: the SDK wraps the network error in a plain AnthropicError.
    const cutStream = new Anthropic.AnthropicError('terminated');
    cutStream.cause = new TypeError('terminated');
    assert.ok(isTransientError(cutStream));
    assert.ok(!isTransientError(new Anthropic.AnthropicError('Unable to parse tool parameter JSON')));
    assert.ok(!isTransientError(new Error('bug')));
});

function axisResult(findingCount: number, stopReason: string, inputTokens: number) {
    const usage = {...emptyUsage(), inputTokens, requests: 1};
    const events = stopReason === 'error' ? [{type: 'error', message: 'Overloaded'}] : [];

    return {
        findings: Array.from({length: findingCount}, (_, index) => makeFinding({id: `C${index + 1}`})),
        trace: {
            agent: 'axis-security',
            model: 'm',
            system: '',
            instruction: '',
            events,
            stopReason,
            usage,
            durationMs: 0
        }
    };
}

test('a failed axis agent is restarted, and its usage covers every attempt', async () => {
    const results = [axisResult(3, 'error', 100), axisResult(5, 'end_turn', 200)];
    const retries: string[] = [];
    const result = await retryAxisAgent(async () => results.shift()!, {
        attempts: 2,
        delayMs: 0,
        onRetry: (message) => retries.push(message)
    });
    assert.equal(result.findings.length, 5, 'the complete attempt is kept');
    assert.equal(result.trace.stopReason, 'end_turn');
    assert.equal(result.trace.usage.inputTokens, 300);
    assert.deepEqual(retries, ['Overloaded']);
});

test('when every attempt fails, the findings of the attempt that went furthest are kept', async () => {
    const results = [axisResult(4, 'error', 100), axisResult(1, 'error', 50)];
    const result = await retryAxisAgent(async () => results.shift()!, {attempts: 2, delayMs: 0});
    assert.equal(result.findings.length, 4);
    assert.equal(result.trace.stopReason, 'error');
    assert.equal(result.trace.usage.inputTokens, 150);
    assert.equal(result.trace.usage.requests, 2);
});

test('the accessibility severity guide goes to the accessibility agent and the verifier only', () => {
    const guide = 'Accessibility severity, by the impact on one user';
    assert.ok(buildAxisSystemPrompt('accessibility').includes(guide));
    assert.ok(!buildAxisSystemPrompt('security').includes(guide));
    assert.ok(!buildAxisSystemPrompt('green-it').includes(guide));
    assert.ok(VERIFIER_SYSTEM_PROMPT.includes(guide));
});

const AUDIT_LOCKFILE = {
    packages: {
        '': {dependencies: {bcrypt: '5.1.1', express: '4.21.2'}},
        'node_modules/bcrypt': {dependencies: {'@mapbox/node-pre-gyp': '^1.0.11'}},
        'node_modules/@mapbox/node-pre-gyp': {dependencies: {tar: '^6.1.11'}},
        'node_modules/tar': {},
        'node_modules/express': {dependencies: {'body-parser': '1.20.3', qs: '6.13.0'}},
        'node_modules/express/node_modules/body-parser': {dependencies: {qs: '6.13.0'}},
        'node_modules/qs': {}
    }
};

function makeVulnerability(overrides: Partial<Vulnerability>): Vulnerability {
    return {
        packageName: 'tar',
        severity: 'critical',
        range: '<=8.0.1',
        titles: [],
        fix: 'fix available (npm audit fix)',
        manifest: 'package.json',
        isDirect: false,
        pulledBy: [],
        ...overrides
    };
}

test('a vulnerable transitive package is traced to the declared dependency that pulls it', () => {
    const dependents = findDirectDependents(
        AUDIT_LOCKFILE,
        ['bcrypt', 'express'],
        new Set(['@mapbox/node-pre-gyp', 'tar', 'body-parser', 'qs', 'express'])
    );
    assert.deepEqual(dependents.get('tar'), ['bcrypt']);
    assert.deepEqual(dependents.get('@mapbox/node-pre-gyp'), ['bcrypt']);
    // Nested under express/node_modules: found through Node's lookup, not only at the top level.
    assert.deepEqual(dependents.get('body-parser'), ['express']);
    assert.deepEqual(dependents.get('qs'), ['express']);
    // A declared dependency is not its own dependent.
    assert.equal(dependents.has('express'), false);
    // Peer dependencies are installed by npm 7+, a workspace is a link to the folder holding its dependencies.
    const peerAndWorkspace = findDirectDependents(
        {
            packages: {
                '': {dependencies: {host: '1.0.0', ws: '1.0.0'}},
                'node_modules/host': {peerDependencies: {tar: '^6.0.0'}},
                'node_modules/tar': {},
                'node_modules/ws': {resolved: 'packages/ws', link: true},
                'packages/ws': {dependencies: {qs: '6.13.0'}},
                'node_modules/qs': {}
            }
        },
        ['host', 'ws'],
        new Set(['tar', 'qs'])
    );
    assert.deepEqual(peerAndWorkspace.get('tar'), ['host']);
    assert.deepEqual(peerAndWorkspace.get('qs'), ['ws']);
    // A version 1 lockfile has no packages map: nothing is traced, nothing breaks.
    assert.equal(findDirectDependents({dependencies: {}}, ['bcrypt'], new Set(['tar'])).size, 0);
});

test('the npm audit section names the declared dependency behind each transitive package', () => {
    const lines = formatNpmAuditSection({
        isAvailable: true,
        note: null,
        results: [
            makeVulnerability({packageName: 'express', severity: 'high', isDirect: true, range: '<=4.22.2'}),
            makeVulnerability({packageName: 'body-parser', severity: 'high', pulledBy: ['express']}),
            makeVulnerability({packageName: '@mapbox/node-pre-gyp', severity: 'high', pulledBy: ['bcrypt']}),
            makeVulnerability({packageName: 'tar', pulledBy: ['bcrypt']}),
            makeVulnerability({packageName: 'orphan', severity: 'low'})
        ]
    }).join('\n');
    assert.match(lines, /^- express: body-parser \(high\) \[package\.json\]$/m);
    assert.match(
        lines,
        /^- bcrypt \(not flagged by npm audit itself\): @mapbox\/node-pre-gyp \(high\), tar \(critical\) \[package\.json\]$/m
    );
    assert.match(lines, /^- declared dependency not identified: orphan \(low\)/m);
});

test('the verifier receives the npm audit results of a package.json, and only there', () => {
    const audited: Inventory = {
        ...inventory,
        npmAudit: {
            isAvailable: true,
            note: null,
            auditedManifests: ['package.json'],
            results: [
                makeVulnerability({packageName: 'express', severity: 'high', isDirect: true}),
                makeVulnerability({packageName: 'koa', isDirect: true, manifest: 'api/package.json'})
            ]
        }
    };
    const facts = describeNpmAuditFacts(audited, 'package.json');
    assert.match(facts, /<npm_audit>\n[\s\S]*- express .* high/);
    assert.doesNotMatch(facts, /koa/);
    assert.match(facts, /Do not reject a dependency finding because the advisory cannot be checked offline/);
    assert.match(describeNpmAuditFacts(audited, null), /koa/);
    assert.equal(describeNpmAuditFacts(audited, 'index.html'), '');
    // A manifest that was not audited is not presented as clean.
    assert.equal(describeNpmAuditFacts(audited, 'api/package.json'), '');
    assert.equal(describeNpmAuditFacts(inventory, 'package.json'), '');
});

test('no pause control and an update not announced are two accessibility findings for the agent and the verifier', () => {
    const rule = 'Distinct problems, never duplicates of each other';
    assert.ok(buildAxisSystemPrompt('accessibility').includes(rule));
    assert.ok(VERIFIER_SYSTEM_PROMPT.includes(rule));
    assert.ok(
        buildAxisSystemPrompt('accessibility').includes(
            '"content updated automatically" fact of the pre-scan gets its own finding'
        )
    );
});
