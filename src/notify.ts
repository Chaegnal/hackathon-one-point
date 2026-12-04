/**
 * Notifications at the end of an audit: a short summary posted to a Discord
 * and/or a Slack channel through their incoming webhooks.
 *
 * Code sends, the model does not: the text comes from the report data (grades,
 * counts, the priorities already written by the summary), never from a tool
 * given to an agent that reads untrusted repositories. Extracts and
 * descriptions of findings are never sent: security findings can quote a
 * secret of the audited repository.
 *
 * A channel is enabled by its variable (DISCORD_WEBHOOK_URL, SLACK_WEBHOOK_URL),
 * in the environment or in the .env file of the project. A failed notification
 * is a warning: it never fails the audit.
 */
import path from 'node:path';
import {grade, qualityGate, type Counts, type Gate} from './studio/runs.ts';
import {maskSecrets, registerKnownSecrets} from './secrets.ts';
import {AXES, AXIS_LABELS, SEVERITIES, type Axis, type Finding, type Summary} from './types.ts';

export interface Notification {
    repository: string;
    commit: string | null;
    model: string;
    /** Null when unknown (a run notified again afterwards). */
    durationMs: number | null;
    axes: Record<Axis, {counts: Counts; grade: string}>;
    gate: Gate;
    /** Axes whose agent failed: the report is incomplete. */
    failedAxes: Axis[];
    retained: number;
    rejected: number;
    priorities: string[];
    reportPath: string;
    /** Name of the report directory (reports/<repository>/<run>), which identifies the run. */
    runId: string;
}

export interface NotificationInput {
    repository: string;
    commit: string | null;
    model: string;
    durationMs: number | null;
    retained: Finding[];
    rejected: Finding[];
    summary: Summary | null;
    failedAxes: Axis[];
    reportPath: string;
}

// Webhook hosts accepted for each channel: a mistyped variable cannot send the summary to another site.
const DISCORD_WEBHOOK = /^https:\/\/(?:(?:canary|ptb)\.)?discord(?:app)?\.com\/api\/webhooks\//;
const SLACK_WEBHOOK = /^https:\/\/hooks\.slack\.com\//;
const REQUEST_TIMEOUT_MS = 10_000;
const GATE_COLORS = {passed: 0x2e7d32, failed: 0xc62828};
// Discord limits: 1024 characters per field value, 4096 for the description.
const MAX_FIELD_LENGTH = 1024;

export function buildNotification(input: NotificationInput): Notification {
    const axes = {} as Notification['axes'];
    for (const axis of AXES) {
        const counts: Counts = {critical: 0, major: 0, minor: 0};
        for (const finding of input.retained) {
            if (finding.axis === axis) {
                counts[finding.severity]++;
            }
        }
        axes[axis] = {counts, grade: grade(counts).grade};
    }
    const gate = qualityGate(
        Object.fromEntries(AXES.map((axis) => [axis, {...axes[axis], penalty: 0}])) as Parameters<
            typeof qualityGate
        >[0]
    );

    return {
        repository: input.repository,
        commit: input.commit,
        model: input.model,
        durationMs: input.durationMs,
        axes,
        gate,
        failedAxes: input.failedAxes,
        retained: input.retained.length,
        rejected: input.rejected.length,
        priorities: input.summary?.priorities ?? [],
        reportPath: input.reportPath,
        runId: path.basename(path.dirname(input.reportPath))
    };
}

function countsText(counts: Counts): string {
    return SEVERITIES.map((severity) => `${counts[severity]} ${severity}`).join(', ');
}

function truncate(text: string, length: number): string {
    return text.length <= length ? text : `${text.slice(0, length - 1)}…`;
}

function title(notification: Notification): string {
    return `Audit of ${notification.repository}: quality gate ${notification.gate.passed ? 'passed' : 'failed'}`;
}

function footer(notification: Notification): string {
    const commit = notification.commit ? `commit ${notification.commit.slice(0, 7)} · ` : '';
    const duration =
        notification.durationMs === null ? '' : `${Math.round(notification.durationMs / 60_000)} min · `;

    return `${commit}${notification.model} · ${duration}${notification.retained} findings retained, ${notification.rejected} rejected`;
}

function warnings(notification: Notification): string[] {
    return [
        ...notification.gate.reasons,
        ...(notification.failedAxes.length > 0
            ? [
                  `${notification.failedAxes.map((axis) => AXIS_LABELS[axis]).join(', ')} failed: the report is incomplete`
              ]
            : [])
    ];
}

export function discordPayload(notification: Notification): Record<string, unknown> {
    const priorities = notification.priorities
        .map((priority, index) => `${index + 1}. ${priority}`)
        .join('\n');
    const reasons = warnings(notification);

    return {
        username: 'Code audit',
        embeds: [
            {
                title: truncate(title(notification), 256),
                description: truncate(
                    [
                        reasons.map((reason) => `⚠️ ${reason}`).join('\n'),
                        `Report: \`${notification.reportPath}\``
                    ]
                        .filter(Boolean)
                        .join('\n\n'),
                    4096
                ),
                color: notification.gate.passed ? GATE_COLORS.passed : GATE_COLORS.failed,
                fields: [
                    {name: 'Project', value: notification.repository, inline: true},
                    {name: 'Run', value: `\`${notification.runId}\``, inline: true},
                    {name: '\u200b', value: '\u200b', inline: true},
                    ...AXES.map((axis) => ({
                        name: `${AXIS_LABELS[axis]}: ${notification.axes[axis].grade}`,
                        value: countsText(notification.axes[axis].counts),
                        inline: true
                    })),
                    ...(priorities
                        ? [{name: 'Priorities', value: truncate(priorities, MAX_FIELD_LENGTH), inline: false}]
                        : [])
                ],
                footer: {text: truncate(footer(notification), 2048)}
            }
        ]
    };
}

export function slackPayload(notification: Notification): Record<string, unknown> {
    const priorities = notification.priorities
        .map((priority, index) => `${index + 1}. ${priority}`)
        .join('\n');
    const reasons = warnings(notification);

    return {
        // Shown in the notification of the phone and when blocks cannot be displayed.
        text: title(notification),
        blocks: [
            {type: 'header', text: {type: 'plain_text', text: truncate(title(notification), 150)}},
            {
                type: 'section',
                fields: [
                    {type: 'mrkdwn', text: `*Project*\n${notification.repository}`},
                    {type: 'mrkdwn', text: `*Run*\n\`${notification.runId}\``}
                ]
            },
            {
                type: 'section',
                fields: AXES.map((axis) => ({
                    type: 'mrkdwn',
                    text: `*${AXIS_LABELS[axis]}: ${notification.axes[axis].grade}*\n${countsText(notification.axes[axis].counts)}`
                }))
            },
            ...(reasons.length > 0
                ? [
                      {
                          type: 'section',
                          text: {
                              type: 'mrkdwn',
                              text: truncate(reasons.map((reason) => `:warning: ${reason}`).join('\n'), 3000)
                          }
                      }
                  ]
                : []),
            ...(priorities
                ? [
                      {
                          type: 'section',
                          text: {type: 'mrkdwn', text: truncate(`*Priorities*\n${priorities}`, 3000)}
                      }
                  ]
                : []),
            {
                type: 'context',
                elements: [
                    {
                        type: 'mrkdwn',
                        text: truncate(
                            `${footer(notification)} · report: \`${notification.reportPath}\``,
                            3000
                        )
                    }
                ]
            }
        ]
    };
}

interface Channel {
    name: string;
    url: string;
    payload: (notification: Notification) => Record<string, unknown>;
}

/** Channels enabled by the environment, and the warnings about invalid values. */
export function configuredChannels(env: NodeJS.ProcessEnv): {channels: Channel[]; warnings: string[]} {
    const channels: Channel[] = [];
    const problems: string[] = [];
    const candidates = [
        {name: 'Discord', variable: 'DISCORD_WEBHOOK_URL', pattern: DISCORD_WEBHOOK, payload: discordPayload},
        {name: 'Slack', variable: 'SLACK_WEBHOOK_URL', pattern: SLACK_WEBHOOK, payload: slackPayload}
    ];
    for (const {name, variable, pattern, payload} of candidates) {
        const url = env[variable]?.trim();
        if (!url) {
            continue;
        }
        // The webhook URL is a secret: whoever has it can post in the channel.
        registerKnownSecrets([url]);
        if (!pattern.test(url)) {
            problems.push(`${variable} is not a ${name} webhook URL: no ${name} notification`);
            continue;
        }
        channels.push({name, url, payload});
    }

    return {channels, warnings: problems};
}

/**
 * Posts the notification to every configured channel. Never throws: returns one line per channel (sent, or the
 * reason of the failure), with secrets masked.
 */
export async function sendNotifications(
    notification: Notification,
    channels: Channel[],
    fetchImpl: typeof fetch = fetch
): Promise<string[]> {
    const results = await Promise.all(
        channels.map(async ({name, url, payload}) => {
            try {
                const response = await fetchImpl(url, {
                    method: 'POST',
                    headers: {'content-type': 'application/json'},
                    body: JSON.stringify(payload(notification)),
                    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
                });
                if (!response.ok) {
                    const body = await response.text().catch(() => '');
                    return `${name} notification failed: HTTP ${response.status} ${truncate(body, 200)}`;
                }
                return `${name} notification sent`;
            } catch (error) {
                return `${name} notification failed: ${(error as Error).message}`;
            }
        })
    );

    return results.map(maskSecrets);
}
