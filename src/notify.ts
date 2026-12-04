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
import {readFile} from 'node:fs/promises';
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
    /** Page of the run in the Audit Studio dashboard. */
    dashboardUrl: string;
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
    /** Address of the Audit Studio (STUDIO_URL); default: the address `npm run studio` serves. */
    studioUrl?: string;
}

// Webhook hosts accepted for each channel: a mistyped variable cannot send the summary to another site.
const DISCORD_WEBHOOK = /^https:\/\/(?:(?:canary|ptb)\.)?discord(?:app)?\.com\/api\/webhooks\//;
const SLACK_WEBHOOK = /^https:\/\/hooks\.slack\.com\//;
const REQUEST_TIMEOUT_MS = 10_000;
// Discord limits: 1024 characters per field value, 4096 for the description.
const MAX_FIELD_LENGTH = 1024;

const DEFAULT_STUDIO_URL = 'http://127.0.0.1:4173';

/** Link to the page of a run in the Studio (its #/project/<repository>/<run> route). */
export function dashboardLink(studioUrl: string | undefined, repository: string, runId: string): string {
    const base =
        studioUrl && /^https?:\/\/\S+$/.test(studioUrl.trim()) ? studioUrl.trim() : DEFAULT_STUDIO_URL;

    return `${base.replace(/\/+$/, '')}/#/project/${encodeURIComponent(repository)}/${encodeURIComponent(runId)}`;
}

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
    const graded = qualityGate(
        Object.fromEntries(AXES.map((axis) => [axis, {...axes[axis], penalty: 0}])) as Parameters<
            typeof qualityGate
        >[0]
    );
    // A failed axis has no finding, hence grade A: the gate must not pass on a report that is incomplete.
    const gate: Gate =
        input.failedAxes.length > 0
            ? {
                  passed: false,
                  reasons: [
                      `${input.failedAxes.map((axis) => AXIS_LABELS[axis]).join(', ')} failed: the report is incomplete`,
                      ...graded.reasons
                  ]
              }
            : graded;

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
        // Written by the model, like the report: a secret it quotes is masked as in REPORT.html.
        priorities: (input.summary?.priorities ?? []).map(maskSecrets),
        // Relative: an absolute path would show the home directory of the machine in the channel.
        reportPath: path.isAbsolute(input.reportPath)
            ? path.relative(process.cwd(), input.reportPath)
            : input.reportPath,
        runId: path.basename(path.dirname(input.reportPath)),
        dashboardUrl: dashboardLink(
            input.studioUrl,
            input.repository,
            path.basename(path.dirname(input.reportPath))
        )
    };
}

// The look of the Audit Studio (studio/index.html): its pass and fail colors, its check and cross icons and its
// three-bar logo, and its grade colors.
const BRAND = 'Audit Studio';
const GATE_COLORS = {passed: 0x146c43, failed: 0xb42318};
// Grade colors of the Studio, as the closest emoji squares: chat messages cannot color text.
const GRADE_EMOJI: Record<string, {discord: string; slack: string}> = {
    A: {discord: '🟩', slack: ':large_green_square:'},
    B: {discord: '🟩', slack: ':large_green_square:'},
    C: {discord: '🟨', slack: ':large_yellow_square:'},
    D: {discord: '🟧', slack: ':large_orange_square:'},
    E: {discord: '🟥', slack: ':large_red_square:'}
};
const GATE_EMOJI = {
    discord: {passed: '✅', failed: '❌'},
    slack: {passed: ':white_check_mark:', failed: ':x:'}
};
const LOGO_FILE = new URL('../assets/notification-logo.png', import.meta.url);
const LOGO_NAME = 'audit-studio.png';

type Flavor = 'discord' | 'slack';

function countsText(counts: Counts): string {
    return SEVERITIES.map((severity) => `${counts[severity]} ${severity}`).join(' · ');
}

function gradeText(notification: Notification, axis: Axis, flavor: Flavor): string {
    if (notification.failedAxes.includes(axis)) {
        return `${GATE_EMOJI[flavor].failed} Failed`;
    }
    const {grade} = notification.axes[axis];

    return `${GRADE_EMOJI[grade]?.[flavor] ?? ''} Grade ${grade}`.trim();
}

function axisCounts(notification: Notification, axis: Axis): string {
    return notification.failedAxes.includes(axis)
        ? 'The agent failed: no result for this axis'
        : countsText(notification.axes[axis].counts);
}

function truncate(text: string, length: number): string {
    return text.length <= length ? text : `${text.slice(0, length - 1)}…`;
}

function gateState(notification: Notification): 'passed' | 'failed' {
    return notification.gate.passed ? 'passed' : 'failed';
}

function title(notification: Notification, flavor: Flavor): string {
    const state = gateState(notification);

    return `${GATE_EMOJI[flavor][state]} ${notification.repository}: quality gate ${state}`;
}

function footer(notification: Notification): string {
    const commit = notification.commit ? `commit ${notification.commit.slice(0, 7)} · ` : '';
    const duration =
        notification.durationMs === null ? '' : `${Math.round(notification.durationMs / 60_000)} min · `;

    return `${commit}${notification.model} · ${duration}${notification.retained} findings retained, ${notification.rejected} rejected`;
}

function warnings(notification: Notification): string[] {
    return notification.gate.reasons;
}

/**
 * Slack reads <!channel>, <!here>, <@user> and links in angle brackets: escaping &, < and > keeps text written by the
 * model or named after the repository from pinging the channel.
 */
export function slackEscape(text: string): string {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function numbered(priorities: string[]): string {
    return priorities.map((priority, index) => `${index + 1}. ${priority}`).join('\n');
}

export function discordPayload(notification: Notification, withLogo = false): Record<string, unknown> {
    const priorities = numbered(notification.priorities);
    const reasons = warnings(notification);

    return {
        username: BRAND,
        // No ping, whatever the text: @everyone, @here or a <@id> written in a priority stays plain text.
        allowed_mentions: {parse: []},
        embeds: [
            {
                author: {name: BRAND, ...(withLogo ? {icon_url: `attachment://${LOGO_NAME}`} : {})},
                title: truncate(title(notification, 'discord'), 256),
                url: notification.dashboardUrl,
                description: truncate(
                    [
                        reasons.map((reason) => `⚠️ ${reason}`).join('\n'),
                        `📊 [Open in Audit Studio](${notification.dashboardUrl})`,
                        `📄 Report: \`${notification.reportPath}\``
                    ]
                        .filter(Boolean)
                        .join('\n\n'),
                    4096
                ),
                color: GATE_COLORS[gateState(notification)],
                fields: [
                    {name: 'Project', value: notification.repository, inline: true},
                    {name: 'Run', value: `\`${notification.runId}\``, inline: true},
                    {name: '\u200b', value: '\u200b', inline: true},
                    ...AXES.map((axis) => ({
                        name: `${AXIS_LABELS[axis]} · ${gradeText(notification, axis, 'discord')}`,
                        value: axisCounts(notification, axis),
                        inline: false
                    })),
                    ...(priorities
                        ? [
                              {
                                  name: '🔧 Where to start',
                                  value: truncate(priorities, MAX_FIELD_LENGTH),
                                  inline: false
                              }
                          ]
                        : [])
                ],
                footer: {
                    text: truncate(footer(notification), 2048),
                    ...(withLogo ? {icon_url: `attachment://${LOGO_NAME}`} : {})
                },
                timestamp: new Date().toISOString()
            }
        ]
    };
}

export function slackPayload(notification: Notification): Record<string, unknown> {
    const priorities = numbered(notification.priorities.map(slackEscape));
    const reasons = warnings(notification);
    const repository = slackEscape(notification.repository);

    return {
        // Shown in the notification of the phone and when blocks cannot be displayed.
        text: `${BRAND}: ${repository}, quality gate ${gateState(notification)}`,
        // An attachment gives the colored side bar of the Discord embed.
        attachments: [
            {
                color: `#${GATE_COLORS[gateState(notification)].toString(16).padStart(6, '0')}`,
                blocks: [
                    {
                        type: 'context',
                        elements: [{type: 'mrkdwn', text: `*${BRAND}*`}]
                    },
                    {
                        type: 'header',
                        text: {
                            type: 'plain_text',
                            text: truncate(title(notification, 'slack'), 150),
                            emoji: true
                        }
                    },
                    {
                        type: 'section',
                        fields: [
                            {type: 'mrkdwn', text: `*Project*\n${repository}`},
                            {type: 'mrkdwn', text: `*Run*\n\`${notification.runId}\``}
                        ]
                    },
                    {
                        type: 'actions',
                        elements: [
                            {
                                type: 'button',
                                text: {type: 'plain_text', text: 'Open in Audit Studio'},
                                url: notification.dashboardUrl,
                                style: 'primary'
                            }
                        ]
                    },
                    {type: 'divider'},
                    ...AXES.map((axis) => ({
                        type: 'section',
                        text: {
                            type: 'mrkdwn',
                            text: `*${AXIS_LABELS[axis]}* · ${gradeText(notification, axis, 'slack')}\n${axisCounts(notification, axis)}`
                        }
                    })),
                    ...(reasons.length > 0
                        ? [
                              {type: 'divider'},
                              {
                                  type: 'section',
                                  text: {
                                      type: 'mrkdwn',
                                      text: truncate(
                                          reasons.map((reason) => `:warning: ${reason}`).join('\n'),
                                          3000
                                      )
                                  }
                              }
                          ]
                        : []),
                    ...(priorities
                        ? [
                              {
                                  type: 'section',
                                  text: {
                                      type: 'mrkdwn',
                                      text: truncate(`:wrench: *Where to start*\n${priorities}`, 3000)
                                  }
                              }
                          ]
                        : []),
                    {
                        type: 'context',
                        elements: [
                            {
                                type: 'mrkdwn',
                                text: truncate(
                                    `${footer(notification)}\n:page_facing_up: report: \`${notification.reportPath}\``,
                                    3000
                                )
                            }
                        ]
                    }
                ]
            }
        ]
    };
}

/** The request body of a channel: Discord gets the logo as an attachment, which the embed shows by its name. */
async function requestBody(
    channel: Channel,
    notification: Notification
): Promise<{body: BodyInit; headers: Record<string, string>}> {
    if (channel.name === 'Discord') {
        const logo = await readFile(LOGO_FILE).catch(() => null);
        if (logo) {
            const form = new FormData();
            form.append('payload_json', JSON.stringify(discordPayload(notification, true)));
            form.append('files[0]', new Blob([logo], {type: 'image/png'}), LOGO_NAME);
            return {body: form, headers: {}};
        }
    }

    return {
        body: JSON.stringify(channel.payload(notification)),
        headers: {'content-type': 'application/json'}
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

export interface SendResult {
    ok: boolean;
    /** "<channel> notification sent", or the reason of the failure, with secrets masked. */
    message: string;
}

/** Posts the notification to every configured channel. Never throws: returns one result per channel. */
export async function sendNotifications(
    notification: Notification,
    channels: Channel[],
    fetchImpl: typeof fetch = fetch
): Promise<SendResult[]> {
    const results = await Promise.all(
        channels.map(async (channel) => {
            const {name, url} = channel;
            try {
                const {body, headers} = await requestBody(channel, notification);
                const response = await fetchImpl(url, {
                    method: 'POST',
                    headers,
                    body,
                    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
                });
                if (!response.ok) {
                    const body = await response.text().catch(() => '');
                    return {
                        ok: false,
                        message: `${name} notification failed: HTTP ${response.status} ${truncate(body, 200)}`
                    };
                }
                return {ok: true, message: `${name} notification sent`};
            } catch (error) {
                return {ok: false, message: `${name} notification failed: ${(error as Error).message}`};
            }
        })
    );

    return results.map(({ok, message}) => ({ok, message: maskSecrets(message)}));
}
