/**
 * Secrets of the git history: `gitleaks git` finds a secret committed then deleted, the inventory keeps
 * only those that are no longer committed anywhere in the repository, and each one becomes a Security
 * finding: graded, gated and verified like the others.
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {after, test} from 'node:test';
import {createHistoryTools, historyLeakFindings, shellQuote} from '../src/history.ts';
import {renderHtmlReport} from '../src/html.ts';
import {
    buildInventory,
    createCommittedSecretTest,
    formatInventory,
    selectHistoryLeaks
} from '../src/inventory.ts';
import {numberFindings, renderReport, type ReportData} from '../src/report.ts';
import {maskSecrets} from '../src/secrets.ts';
import {grade, qualityGate} from '../src/studio/runs.ts';
import {emptyUsage, type Finding, type Inventory} from '../src/types.ts';
import {checkExtracts} from '../src/verification.ts';

// Built at run time so that this file does not hold a secret that a scanner of this repository would flag.
const REMOVED_SECRET = ['AKIA', 'Z3MSJV4WWNKWW5FG'].join('');
const CURRENT_SECRET = ['AKIA', 'QYLPMN5HHHFPZAM2'].join('');

const isGitleaksInstalled = (() => {
    try {
        execFileSync('gitleaks', ['version'], {stdio: 'ignore'});

        return true;
    } catch {
        return false;
    }
})();

const temporaryDirectories: string[] = [];

function makeDirectory(): string {
    const directory = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'audit-history-test-')));
    temporaryDirectories.push(directory);

    return directory;
}

function git(root: string, ...args: string[]): string {
    return execFileSync(
        'git',
        ['-C', root, '-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args],
        {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}
    );
}

function commitAll(root: string, message: string, date: string): string {
    git(root, 'add', '-A');
    execFileSync(
        'git',
        [
            '-C',
            root,
            '-c',
            'user.name=test',
            '-c',
            'user.email=test@example.com',
            'commit',
            '-q',
            '-m',
            message
        ],
        {
            stdio: 'ignore',
            env: {...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date}
        }
    );

    return git(root, 'rev-parse', 'HEAD').trim();
}

function reportData(inventory: Inventory, retained: Finding[] = []): ReportData {
    return {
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
        rejected: [],
        summary: null,
        axisTraces: [],
        verificationTraces: [],
        summaryUsage: emptyUsage(),
        date: new Date('2026-12-04T10:00:00.000Z'),
        durationMs: 1000
    };
}

after(() => {
    for (const directory of temporaryDirectories) {
        fs.rmSync(directory, {recursive: true, force: true});
    }
});

test('a secret still in the files is not reported again from the history', () => {
    const leaks = selectHistoryLeaks(
        [
            {
                Secret: 'still-here',
                File: 'config.js',
                StartLine: 1,
                RuleID: 'r',
                Description: 'd',
                Commit: 'a'.repeat(40),
                Date: '2026-01-01T00:00:00Z'
            },
            {
                Secret: 'removed',
                File: 'old.js',
                StartLine: 3,
                RuleID: 'r',
                Description: 'd',
                Commit: 'b'.repeat(40),
                Date: '2026-01-02T00:00:00Z'
            }
        ],
        {root: '/repo', gitTopLevel: '/repo', isStillCommitted: (secret) => secret === 'still-here'}
    );
    assert.deepEqual(leaks, [
        {
            file: 'old.js',
            line: 3,
            rule: 'r',
            description: 'd',
            commit: 'b'.repeat(40),
            date: '2026-01-02',
            gitPath: 'old.js'
        }
    ]);
});

test('a secret added in several commits is reported once, at its oldest commit', () => {
    const entry = {Secret: 's', File: 'a.js', StartLine: 1, RuleID: 'r', Description: 'd'};
    const leaks = selectHistoryLeaks(
        [
            {...entry, Commit: 'c'.repeat(40), Date: '2026-03-01T00:00:00Z'},
            {...entry, Commit: 'a'.repeat(40), Date: '2026-01-01T00:00:00Z'},
            {...entry, RuleID: 'other-rule', Commit: 'b'.repeat(40), Date: '2026-02-01T00:00:00Z'}
        ],
        {root: '/repo', gitTopLevel: '/repo', isStillCommitted: () => false}
    );
    assert.deepEqual(
        leaks.map((leak) => [leak.rule, leak.commit, leak.date]),
        [
            ['r', 'a'.repeat(40), '2026-01-01'],
            ['other-rule', 'b'.repeat(40), '2026-02-01']
        ]
    );
});

test('history paths are made relative to an audited sub-directory, others and node_modules are dropped', () => {
    const entry = {
        Secret: 's',
        StartLine: 1,
        RuleID: 'r',
        Description: 'd',
        Commit: 'a'.repeat(40),
        Date: '2026-01-01T00:00:00Z'
    };
    const leaks = selectHistoryLeaks(
        [
            {...entry, File: 'app/src/key.js'},
            {...entry, File: 'other-app/key.js'},
            {...entry, File: 'app/node_modules/lib/key.js'}
        ],
        {root: '/repo/app', gitTopLevel: '/repo', isStillCommitted: () => false}
    );
    assert.deepEqual(
        leaks.map((leak) => [leak.file, leak.gitPath]),
        [['src/key.js', 'app/src/key.js']]
    );
});

test('without a commit, the history is not scanned and the report says so', () => {
    const root = makeDirectory();
    fs.writeFileSync(path.join(root, 'index.js'), 'console.log(1);\n');
    git(root, 'init', '-q');
    const inventory = buildInventory(root, {isNpmAuditEnabled: false, isSemgrepEnabled: false});
    assert.equal(inventory.gitleaksHistory.isAvailable, false);
    assert.equal(inventory.gitleaksHistory.note, 'no git history: the history was not scanned');
    assert.match(formatInventory(inventory), /## gitleaks on the git history[^\n]*\nNot run: no git history/);
    assert.match(renderReport(reportData(inventory)), /- gitleaks on the git history: no git history/);
});

test('outside a git repository, the history is not scanned', () => {
    const root = makeDirectory();
    fs.writeFileSync(path.join(root, 'index.js'), 'console.log(1);\n');
    const inventory = buildInventory(root, {isNpmAuditEnabled: false, isSemgrepEnabled: false});
    assert.equal(inventory.gitleaksHistory.isAvailable, false);
    assert.deepEqual(inventory.gitleaksHistory.results, []);
});

test('a history without removed secret gives no finding', () => {
    const root = makeDirectory();
    fs.writeFileSync(path.join(root, 'index.js'), 'console.log(1);\n');
    git(root, 'init', '-q');
    commitAll(root, 'init', '2026-01-01T00:00:00Z');
    const inventory = buildInventory(root, {isNpmAuditEnabled: false, isSemgrepEnabled: false});
    assert.deepEqual(historyLeakFindings(inventory), []);
});

test(
    'a secret committed then deleted becomes a Security finding of the history',
    {skip: !isGitleaksInstalled && 'gitleaks is not installed'},
    async () => {
        const root = makeDirectory();
        git(root, 'init', '-q');
        fs.writeFileSync(path.join(root, 'old-config.js'), `const awsKey = "${REMOVED_SECRET}";\n`);
        fs.writeFileSync(path.join(root, 'config.js'), `const awsKey = "${CURRENT_SECRET}";\n`);
        const addingCommit = commitAll(root, 'add config', '2026-01-15T10:00:00Z');
        fs.rmSync(path.join(root, 'old-config.js'));
        commitAll(root, 'remove the key', '2026-02-01T10:00:00Z');
        const inventory = buildInventory(root, {isNpmAuditEnabled: false, isSemgrepEnabled: false});

        // The secret still in the files comes from the scan of the files only.
        assert.deepEqual(
            inventory.gitleaks.results.map((leak) => leak.file),
            ['config.js']
        );
        assert.equal(inventory.gitleaksHistory.isAvailable, true);
        assert.deepEqual(
            inventory.gitleaksHistory.results.map(({file, line, commit, date}) => ({
                file,
                line,
                commit,
                date
            })),
            [{file: 'old-config.js', line: 1, commit: addingCommit, date: '2026-01-15'}]
        );

        // The removed value is masked like the others: the report must not publish it again.
        assert.doesNotMatch(maskSecrets(`leaked: ${REMOVED_SECRET}`), new RegExp(REMOVED_SECRET));

        assert.match(
            formatInventory(inventory),
            new RegExp(
                `- old-config\\.js:1 — aws-access-token — added in commit ${addingCommit.slice(0, 7)} \\(2026-01-15\\), no longer in the committed files`
            )
        );

        // A finding of the Security axis, that the extract check does not reject although its file is gone.
        const findings = historyLeakFindings(inventory);
        findings.forEach((finding, index) => (finding.id = `C${index + 1}`));
        checkExtracts(inventory, findings);
        assert.equal(findings.length, 1);
        const [finding] = findings;
        assert.equal(finding?.axis, 'security');
        assert.equal(finding?.severity, 'critical');
        assert.equal(finding?.status, 'unverified');
        assert.equal(finding?.file, 'old-config.js');
        assert.equal(finding?.line, 1);
        assert.deepEqual(finding?.history, {
            commit: addingCommit,
            date: '2026-01-15',
            gitPath: 'old-config.js'
        });
        assert.match(finding?.fix_code ?? '', /git filter-repo --invert-paths --path old-config\.js/);

        // The verifier reads the deleted file as it was, with the secret masked.
        const tool = createHistoryTools(inventory, findings, () => {}).find(
            (candidate) => candidate.name === 'read_history_file'
        );
        const read = String(await tool?.run({id: 'C1'}, undefined as never));
        assert.match(read, new RegExp(`^old-config\\.js in commit ${addingCommit.slice(0, 7)}`));
        assert.match(read, /1\tconst awsKey = "AKI\*+";/);
        assert.doesNotMatch(read, new RegExp(REMOVED_SECRET));
        assert.match(
            String(await tool?.run({id: 'C9'}, undefined as never)),
            /^Error: "C9" is not a finding of the git history\. Valid identifiers: C1\./
        );

        // In the report, it is a numbered Security finding, without a link to a file that no longer exists.
        const {retained} = numberFindings(findings);
        const data = reportData(inventory, retained);
        const markdown = renderReport(data);
        assert.match(markdown, /### SEC-01 · 🔴 Critical · Secret removed from the files but still readable/);
        assert.match(markdown, /- \*\*Where:\*\* `old-config\.js:1`\n/);
        assert.doesNotMatch(markdown, new RegExp(`${REMOVED_SECRET}|${CURRENT_SECRET}`));
        assert.doesNotMatch(renderHtmlReport(data), new RegExp(`${REMOVED_SECRET}|${CURRENT_SECRET}`));
    }
);

test('a secret of the history lowers the Security grade and fails the quality gate', () => {
    const inventory = {
        gitleaksHistory: {
            isAvailable: true,
            note: null,
            results: [
                {
                    file: 'old.js',
                    line: 2,
                    rule: 'aws-access-token',
                    description: 'AWS key',
                    commit: 'abcdef1',
                    date: '2026-01-15',
                    gitPath: 'old.js'
                }
            ]
        }
    } as Inventory;
    const counts = {critical: 0, major: 0, minor: 0};
    for (const finding of historyLeakFindings(inventory)) {
        counts[finding.severity]++;
    }
    const security = {counts, ...grade(counts)};
    const clean = {counts: {critical: 0, major: 0, minor: 0}, ...grade({critical: 0, major: 0, minor: 0})};
    assert.notEqual(security.grade, 'A');
    assert.equal(
        qualityGate({accessibility: clean, security, 'green-it': clean}).passed,
        false,
        'a repository with a secret in its history does not pass the gate'
    );
});

test('two commits of the same day are ordered by their full timestamp', () => {
    const entry = {Secret: 's', File: 'a.js', StartLine: 1, RuleID: 'r', Description: 'd'};
    const leaks = selectHistoryLeaks(
        [
            {...entry, Commit: 'b'.repeat(40), Date: '2026-01-01T18:00:00Z'},
            {...entry, Commit: 'a'.repeat(40), Date: '2026-01-01T09:00:00Z'}
        ],
        {root: '/repo', gitTopLevel: '/repo', isStillCommitted: () => false}
    );
    assert.deepEqual(
        leaks.map((leak) => leak.commit),
        ['a'.repeat(40)]
    );
});

test(
    'a .env taken out of git but kept on disk is still reported from the history',
    {skip: !isGitleaksInstalled && 'gitleaks is not installed'},
    () => {
        const root = makeDirectory();
        git(root, 'init', '-q');
        fs.writeFileSync(path.join(root, '.env'), `AWS_KEY=${REMOVED_SECRET}\n`);
        const addingCommit = commitAll(root, 'add env', '2026-01-15T10:00:00Z');
        git(root, 'rm', '-q', '--cached', '.env');
        fs.writeFileSync(path.join(root, '.gitignore'), '.env\n');
        commitAll(root, 'untrack env', '2026-02-01T10:00:00Z');
        const inventory = buildInventory(root, {isNpmAuditEnabled: false, isSemgrepEnabled: false});

        // The local copy is still reported as a current file...
        assert.deepEqual(
            inventory.gitleaks.results.map((leak) => leak.file),
            ['.env']
        );
        // ...and the committed one as a leak of the history.
        assert.deepEqual(
            inventory.gitleaksHistory.results.map(({file, commit}) => ({file, commit})),
            [{file: '.env', commit: addingCommit}]
        );
    }
);

test(
    'only the history of the audited commit is read, not other branches nor the stash',
    {skip: !isGitleaksInstalled && 'gitleaks is not installed'},
    () => {
        const root = makeDirectory();
        git(root, 'init', '-q', '-b', 'main');
        fs.writeFileSync(path.join(root, 'index.js'), 'console.log(1);\n');
        commitAll(root, 'init', '2026-01-01T10:00:00Z');
        git(root, 'checkout', '-q', '-b', 'side');
        fs.writeFileSync(path.join(root, 'side.js'), `const awsKey = "${REMOVED_SECRET}";\n`);
        commitAll(root, 'side work', '2026-01-02T10:00:00Z');
        git(root, 'checkout', '-q', 'main');
        fs.writeFileSync(path.join(root, 'wip.js'), `const awsKey = "${CURRENT_SECRET}";\n`);
        git(root, 'add', 'wip.js');
        git(root, 'stash', '-q');
        const inventory = buildInventory(root, {isNpmAuditEnabled: false, isSemgrepEnabled: false});
        assert.equal(inventory.gitleaksHistory.isAvailable, true);
        assert.deepEqual(inventory.gitleaksHistory.results, []);
    }
);

test(
    'a secret moved to another folder of the repository is not reported as removed',
    {skip: !isGitleaksInstalled && 'gitleaks is not installed'},
    () => {
        const top = makeDirectory();
        git(top, 'init', '-q');
        fs.mkdirSync(path.join(top, 'app'));
        fs.mkdirSync(path.join(top, 'shared'));
        fs.writeFileSync(path.join(top, 'app', 'config.js'), `const awsKey = "${REMOVED_SECRET}";\n`);
        commitAll(top, 'add key', '2026-01-15T10:00:00Z');
        git(top, 'mv', 'app/config.js', 'shared/config.js');
        fs.writeFileSync(path.join(top, 'app', 'index.js'), 'console.log(1);\n');
        commitAll(top, 'move the key out of app', '2026-02-01T10:00:00Z');

        // Audit of app/ only: the key is still committed in shared/, it was not removed.
        const inventory = buildInventory(path.join(top, 'app'), {
            isNpmAuditEnabled: false,
            isSemgrepEnabled: false
        });
        assert.equal(inventory.gitleaksHistory.isAvailable, true);
        assert.deepEqual(inventory.gitleaksHistory.results, []);
    }
);

test('a multi-line secret is not matched by another key sharing its first line', () => {
    const root = makeDirectory();
    git(root, 'init', '-q');
    const key = (body: string): string =>
        `-----BEGIN RSA PRIVATE KEY-----\n${body}\n-----END RSA PRIVATE KEY-----\n`;
    fs.writeFileSync(path.join(root, 'deploy.pem'), key('deployBodyLine1234567890'));
    fs.writeFileSync(path.join(root, 'fixture.pem'), key('fixtureBodyLine1234567890'));
    commitAll(root, 'keys', '2026-01-01T00:00:00Z');
    fs.rmSync(path.join(root, 'deploy.pem'));
    commitAll(root, 'remove deploy key', '2026-01-02T00:00:00Z');

    const {isCommitted} = createCommittedSecretTest(root);
    assert.equal(
        isCommitted(key('deployBodyLine1234567890').trim()),
        false,
        'the deleted key is not committed'
    );
    assert.equal(isCommitted(key('fixtureBodyLine1234567890').trim()), true, 'the other key still is');
});

test('a removed secret too short to be checked is counted, not dropped silently', () => {
    const test = createCommittedSecretTest(makeDirectory());
    assert.equal(test.isCommitted('short'), true);
    assert.deepEqual([...test.skipped], ['short']);
});

test('a path is quoted in the git filter-repo command', () => {
    assert.equal(shellQuote('src/key.js'), 'src/key.js');
    assert.equal(shellQuote('my key; rm -rf ~.pem'), "'my key; rm -rf ~.pem'");
    assert.equal(shellQuote("it's.pem"), `'it'\\''s.pem'`);
});
