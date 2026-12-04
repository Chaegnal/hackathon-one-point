/**
 * Offline tests of the Discord / Slack notifications: no network, fetch is replaced.
 */
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {
    buildNotification,
    configuredChannels,
    discordPayload,
    sendNotifications,
    slackPayload
} from '../src/notify.ts';
import type {Finding} from '../src/types.ts';

const DISCORD = 'https://discord.com/api/webhooks/123/abcdefghijklmnopqrstuvwxyz';
const SLACK = 'https://hooks.slack.com/services/T000/B000/abcdefghijklmnopqrstuvwx';

function finding(axis: Finding['axis'], severity: Finding['severity'], extract = 'const x = 1;'): Finding {
    return {
        axis,
        severity,
        extract,
        title: 't',
        description: 'd',
        file: 'a.js',
        line: 1
    } as unknown as Finding;
}

const notification = buildNotification({
    repository: 'audit-finale',
    commit: 'abcdef1234567',
    model: 'claude-opus-5-5',
    durationMs: 9 * 60_000,
    retained: [
        finding('security', 'critical', 'API_KEY = "sk_live_should_never_leave"'),
        finding('accessibility', 'major'),
        finding('accessibility', 'minor'),
        finding('green-it', 'minor')
    ],
    rejected: [],
    summary: {
        summary: 'State of the repository.',
        priorities: ['Remove the key (SEC-01)', 'Add labels (A11Y-02)']
    },
    failedAxes: [],
    reportPath: '/tmp/reports/audit-finale/2026-12-04_14-28-45Z/REPORT.html'
});

test('the notification gives grades, counts, the quality gate and the priorities', () => {
    assert.equal(notification.axes.accessibility.grade, 'B', 'major 4 + minor 1 = 5');
    assert.deepEqual(notification.axes.security.counts, {critical: 1, major: 0, minor: 0});
    assert.equal(notification.gate.passed, false, 'a critical finding fails the gate');
    assert.equal(notification.retained, 4);
    assert.equal(notification.runId, '2026-12-04_14-28-45Z');
});

test('Discord and Slack payloads carry the summary but never an extract', () => {
    for (const payload of [discordPayload(notification), slackPayload(notification)]) {
        const text = JSON.stringify(payload);
        assert.ok(text.includes('audit-finale') && text.includes('quality gate failed'));
        assert.ok(text.includes('Remove the key (SEC-01)'));
        assert.match(text, /Accessibility\*? · (🟩|:large_green_square:) Grade B/);
        assert.match(text, /1 critical · 0 major · 0 minor/);
        assert.ok(text.includes('2026-12-04_14-28-45Z'), 'the run id identifies the report');
        assert.ok(
            text.includes('http://127.0.0.1:4173/#/project/audit-finale/2026-12-04_14-28-45Z'),
            'a link opens the run in the Studio'
        );
        assert.ok(!text.includes('sk_live_should_never_leave'), 'extracts can quote secrets');
    }
    const embed = (discordPayload(notification).embeds as Array<{color: number; fields: unknown[]}>)[0];
    assert.equal(embed.color, 0xb42318, 'the fail color of the Studio');
    assert.equal(embed.fields.length, 7, 'project, run, spacer, three axes and the priorities');
});

test('channels come from the environment and only accept their own webhook hosts', () => {
    assert.deepEqual(configuredChannels({}).channels, []);
    const both = configuredChannels({DISCORD_WEBHOOK_URL: DISCORD, SLACK_WEBHOOK_URL: SLACK});
    assert.deepEqual(
        both.channels.map((channel) => channel.name),
        ['Discord', 'Slack']
    );
    const wrong = configuredChannels({DISCORD_WEBHOOK_URL: 'https://evil.example/api/webhooks/1/x'});
    assert.deepEqual(wrong.channels, []);
    assert.match(wrong.warnings[0], /not a Discord webhook URL/);
});

test('sending posts JSON to each webhook, and a failure is reported without throwing or leaking the URL', async () => {
    const calls: Array<{url: string; body: RequestInit['body']}> = [];
    const fakeFetch = (async (url: string, init: RequestInit) => {
        calls.push({url, body: init.body});
        return url.startsWith('https://discord.com')
            ? new Response(null, {status: 204})
            : new Response(`bad webhook ${SLACK}, nothing sent`, {status: 404});
    }) as typeof fetch;
    const {channels} = configuredChannels({DISCORD_WEBHOOK_URL: DISCORD, SLACK_WEBHOOK_URL: SLACK});
    const lines = await sendNotifications(notification, channels, fakeFetch);
    assert.equal(calls.length, 2);
    const discord = calls.find((call) => call.url === DISCORD)?.body as FormData;
    const embed = JSON.parse(String(discord.get('payload_json'))).embeds[0];
    assert.equal(embed.author.icon_url, 'attachment://audit-studio.png', 'Discord shows the Studio logo');
    assert.equal((discord.get('files[0]') as File).type, 'image/png');
    assert.ok(
        JSON.parse(String(calls.find((call) => call.url === SLACK)?.body)).attachments[0].blocks,
        'Slack gets blocks in a colored attachment'
    );
    assert.deepEqual(lines[0], {ok: true, message: 'Discord notification sent'});
    assert.equal(lines[1].ok, false, 'an error body ending in "sent" is still a failure');
    assert.match(lines[1].message, /^Slack notification failed: HTTP 404/);
    assert.ok(!lines[1].message.includes('abcdefghijklmnopqrstuvwx'), 'the webhook URL is masked');

    const offline = (async () => {
        throw new Error('getaddrinfo ENOTFOUND');
    }) as typeof fetch;
    assert.match(
        (await sendNotifications(notification, channels, offline))[0].message,
        /failed: getaddrinfo/
    );
});

test('a run notified again reads its priorities from REPORT.md', async () => {
    const {readPriorities} = await import('../src/notify-run.ts');
    const report = [
        'The summary.',
        '',
        '**Where to start:**',
        '',
        '1. Fix A (SEC-01).',
        '2. Fix B (A11Y-02).',
        '',
        '**List of findings:**'
    ].join('\n');
    assert.deepEqual(readPriorities(report), ['Fix A (SEC-01).', 'Fix B (A11Y-02).']);
    assert.deepEqual(readPriorities('no summary'), []);
});

test('the Slack message respects the Block Kit limits, even with long priorities', () => {
    const long = buildNotification({
        repository: 'audit-finale',
        commit: null,
        model: 'claude-opus-5-5',
        durationMs: null,
        retained: [],
        rejected: [],
        summary: {
            summary: '',
            priorities: Array.from({length: 40}, (_, i) => `Priority ${i} ${'x'.repeat(200)}`)
        },
        failedAxes: ['security'],
        reportPath: '/tmp/reports/audit-finale/2026-12-04_14-28-45Z/REPORT.html'
    });
    const payload = slackPayload(long) as {
        text: string;
        attachments: Array<{color: string; blocks: Array<Record<string, any>>}>;
    };
    const [attachment] = payload.attachments;
    assert.equal(attachment.color, '#b42318', 'a failed axis fails the gate, even with no finding');
    assert.match(JSON.stringify(payload), /quality gate failed/);
    assert.match(JSON.stringify(payload), /\*Security\* · :x: Failed/);
    assert.ok(attachment.blocks.length <= 50);
    for (const block of attachment.blocks) {
        if (block.type === 'header') {
            assert.ok(block.text.text.length <= 150);
        }
        if (block.type === 'section') {
            assert.ok((block.text?.text ?? '').length <= 3000);
            assert.ok((block.fields ?? []).length <= 10);
        }
    }
    assert.match(JSON.stringify(payload), /Security failed: the report is incomplete/);
});

test('the dashboard link follows STUDIO_URL and ignores a value that is not a web address', async () => {
    const {dashboardLink} = await import('../src/notify.ts');
    assert.equal(
        dashboardLink('https://studio.example.com/', 'my repo', 'run-1'),
        'https://studio.example.com/#/project/my%20repo/run-1'
    );
    assert.equal(dashboardLink('javascript:alert(1)', 'r', 'x'), 'http://127.0.0.1:4173/#/project/r/x');
});

test('a registered secret quoted in a priority is masked in both messages', async () => {
    const {registerKnownSecrets} = await import('../src/secrets.ts');
    registerKnownSecrets(['ghp_priorityLeak0123456789abcdefABCDEF']);
    const leaky = buildNotification({
        repository: 'audit-finale',
        commit: null,
        model: 'claude-opus-5-5',
        durationMs: null,
        retained: [],
        rejected: [],
        summary: {summary: '', priorities: ['Revoke ghp_priorityLeak0123456789abcdefABCDEF now (SEC-01)']},
        failedAxes: [],
        reportPath: 'reports/audit-finale/run/REPORT.html'
    });
    for (const payload of [discordPayload(leaky), slackPayload(leaky)]) {
        const text = JSON.stringify(payload);
        assert.ok(text.includes('SEC-01'));
        assert.ok(!text.includes('ghp_priorityLeak0123456789abcdefABCDEF'));
    }
});

test('mentions written in a priority ping nobody', async () => {
    const {slackEscape} = await import('../src/notify.ts');
    const pinging = buildNotification({
        repository: 'audit-finale',
        commit: null,
        model: 'claude-opus-5-5',
        durationMs: null,
        retained: [],
        rejected: [],
        summary: {summary: '', priorities: ['@everyone <!channel> fix this']},
        failedAxes: [],
        reportPath: 'reports/audit-finale/run/REPORT.html'
    });
    assert.deepEqual(discordPayload(pinging).allowed_mentions, {parse: []});
    const slack = JSON.stringify(slackPayload(pinging));
    assert.ok(!slack.includes('<!channel>'));
    assert.ok(slack.includes('&lt;!channel&gt;'));
    assert.equal(slackEscape('a & <b>'), 'a &amp; &lt;b&gt;');
});

test('a run notified again keeps its failed axes, and the report path is never absolute', async () => {
    const fs = await import('node:fs');
    const os = await import('node:os');
    const path = await import('node:path');
    const {readFailedAxes} = await import('../src/notify-run.ts');
    const run = fs.mkdtempSync(path.join(os.tmpdir(), 'notify-run-'));
    fs.mkdirSync(path.join(run, 'traces'));
    fs.writeFileSync(path.join(run, 'traces', 'axis-security.json'), JSON.stringify({stopReason: 'error'}));
    fs.writeFileSync(
        path.join(run, 'traces', 'axis-green-it.json'),
        JSON.stringify({stopReason: 'end_turn'})
    );
    assert.deepEqual(readFailedAxes(run), ['security']);

    const absolute = buildNotification({
        repository: 'r',
        commit: null,
        model: 'm',
        durationMs: null,
        retained: [],
        rejected: [],
        summary: null,
        failedAxes: [],
        reportPath: path.join(process.cwd(), 'reports', 'r', 'run', 'REPORT.html')
    });
    assert.equal(absolute.reportPath, path.join('reports', 'r', 'run', 'REPORT.html'));
});

test('the channel of --dry-run can come before or after the run directory', async () => {
    const {parseNotifyArgs} = await import('../src/notify-run.ts');
    const expected = {directory: 'reports/r/run', dryRun: true, only: 'slack'};
    assert.deepEqual(parseNotifyArgs(['--dry-run', 'slack', 'reports/r/run']), expected);
    assert.deepEqual(parseNotifyArgs(['reports/r/run', '--dry-run', 'slack']), expected);
    assert.deepEqual(parseNotifyArgs(['reports/r/run']), {
        directory: 'reports/r/run',
        dryRun: false,
        only: undefined
    });
    assert.equal(
        parseNotifyArgs(['reports/r/run', 'slack']),
        null,
        'a channel name only makes sense with --dry-run'
    );
    assert.equal(parseNotifyArgs([]), null);
});
