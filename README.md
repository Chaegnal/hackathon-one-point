# hackathon-one-point

An agent that audits a code repository on three axes: **accessibility**, **security** and **green IT**.

Give it the path of a cloned repository. It explores the code on its own and writes a report in which every
bad practice is sorted by axis, with a severity, the file and line, the proof and a fix ready to paste.

The **[Audit Studio](#audit-studio-local-dashboard)**, a local dashboard, then shows every run: a quality
gate, a grade per axis, the findings next to their code, and what changed between two runs.

![The results of audit-finale in the Audit Studio: quality gate failed, grade E on the three axes, the list of problems, and one problem opened on its code](docs/studio-results.png)

Built for the Epitech × onepoint hackathon of December 4, 2026.

**On this page:** [Quick start](#quick-start) · [Usage](#usage) · [Audit Studio](#audit-studio-local-dashboard) ·
[Reports](#reports) · [How it works](#how-it-works) · [Prompts](#prompts) · [Design choices](#design-choices) ·
[Limits](#limits) · [What leaves the machine](#what-leaves-the-machine) · [Cost](#cost) ·
[Development](#development)

## Quick start

What you need:

| Tool                                                                                                   | Needed for                                                             | Without it                                                    |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------- |
| Node.js 20.3 or later (tested with version 24), with npm                                               | Everything; npm also runs `npm audit` on the audited repository        | The audit does not start                                      |
| Access to the Claude API                                                                               | The agents, the verifier and the summary                               | The audit stops before the inventory                          |
| git                                                                                                    | Tracked files, commit and release of the audited repository, history   | The audit runs; no release in the report, history not scanned |
| [gitleaks](https://github.com/gitleaks/gitleaks), [semgrep](https://semgrep.dev/docs/getting-started/) | Secrets in the files and in the history, risky code (`brew install …`) | The audit runs and the report says so                         |

Install the project, and clone a repository to audit next to it:

```bash
git clone https://github.com/Chaegnal/hackathon-one-point.git
cd hackathon-one-point
npm install
echo 'ANTHROPIC_API_KEY=...' > .env   # or: export ANTHROPIC_API_KEY=..., or: ant auth login
git clone https://github.com/RoxaneGall/audit-finale.git ../repos/audit-finale
```

Run an audit, then browse it:

```bash
npm run audit -- ../repos/audit-finale
npm run studio                        # browse the runs: http://127.0.0.1:4173
```

The report is written in `reports/audit-finale/<date>_<time>/`. Browse it in the Audit Studio, open
`REPORT.html` in a browser, or read `REPORT.md`.

This first run uses `claude-haiku-5-5`, the cheapest model, meant for testing. For a report to deliver, add
`--model claude-opus-5-5` (see [Which model](#which-model)).

The audited repository can be anywhere on disk: the path is the only argument. The examples of this page, the
evaluation and the Audit Studio assume the hackathon repositories (`audit-00-echauffement` to `audit-finale`)
are cloned next to this project, in `../repos/`.

### What a finding looks like

One of the 6 critical Security findings of the
[Opus report on `audit-finale`](reports/audit-finale/2026-12-04_15-12-22Z/REPORT.md), as written in `REPORT.md`:

> **SEC-04 · 🔴 Critical · eval() on a query-string parameter: remote code execution**
>
> - **Extract** · `routes/trajets.js:23`
>
>     ```js
>     liste = lignes.filter(function (trajet) {
>         return eval(req.query.filtre);
>     });
>     ```
>
> - **Finding:** Any anonymous visitor can send ?filtre=require('child_process').execSync(...) and run
>   arbitrary code on the server. The select options in the form are only a client-side suggestion.
> - **Fix:**
>
>     ```js
>     const FILTRES = {
>         'prix-max-3': function (trajet) {
>             return trajet.prix <= 3;
>         },
>         'places-min-2': function (trajet) {
>             return trajet.places >= 2;
>         }
>     };
>     if (req.query.filtre && FILTRES[req.query.filtre]) {
>         liste = lignes.filter(FILTRES[req.query.filtre]);
>     }
>     ```
>
>     Replaces lines 22-24. Change the option values in views/index.ejs to "prix-max-3" and "places-min-2".
>
> - **Rule:** OWASP A03:2021 – Injection
> - **Why it holds:** Line 23 runs eval(req.query.filtre) on an unauthenticated GET route. The values in
>   views/index.ejs are only client-side suggestions, so anyone can run code on the server.

The extract is the proof, checked against the file. "Why it holds" is the answer of the contradicting agent.

## Usage

```bash
npm run audit -- <path of the repository> [options]
```

| Option                 | Effect                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------- |
| `--output <directory>` | Report directory (default: `reports/<repository-name>/<date>_<time>[_<release>]`)                       |
| `--model <id>`         | Claude model (default: `claude-haiku-5-5`, or `AUDIT_MODEL` variable)                                   |
| `--effort <level>`     | `low`, `medium`, `high` (default), `xhigh` or `max`                                                     |
| `--no-verification`    | Do not run the verifier agent                                                                           |
| `--baseline <path>`    | Past report directory (or its `findings.json`): only audit the files changed since that run (see below) |
| `--no-npm-audit`       | Do not run `npm audit` nor query the npm registry, deps.dev and OSV (useful offline)                    |
| `--no-semgrep`         | Do not run semgrep, which downloads its rules (useful offline)                                          |
| `--axes <list>`        | Only run these axes, comma-separated (default: all three); for evaluation runs, see `eval/`             |

With `--baseline`, only the files changed since that run are audited and verified. The other findings are
carried over, which saves tokens.

The audit reads the `.env` file at the root of this project when there is one; it is ignored by git. A
variable already set in the environment wins over the file.

**Exit code.** `0` when the report is complete. `1` when the audit could not run (wrong argument, credentials,
unknown model, API error) or when an axis agent failed after its retry: the report is still written, it names
the incomplete axis, and the audit should be run again.

### Which model

The default model, `claude-haiku-5-5`, is the cheapest one and is meant for testing and for iterating on
the checklists. Generate the reports that are delivered with `claude-opus-5-5`:

```bash
npm run audit -- ../repos/audit-finale --model claude-opus-5-5
```

Why Opus for the delivered reports, from the runs on `audit-finale` kept in [reports/](reports/):

- **Where we can measure, the two models are close.** Scored against our [evaluation sets](eval/README.md),
  the last Haiku run and the Opus run both find 13 of the 14 expected Green IT problems and the 18 expected
  accessibility problems, with no false positive.
- **The difference is on the Security axis, which has no evaluation set.** Two of the three Haiku runs miss
  the comment route open without authentication, which Opus reports. In one Haiku run the verifier rejected
  six findings, some of them right.
- **The price is small for a deliverable**: about $4 for the two reports, against $0.20 with Haiku (see
  [Cost](#cost)).

The Haiku runs were made on earlier versions of the checklists, so this is a comparison of runs, not a
controlled test.

### Effort and iteration cap

- The effort is `high` by default. The agents must read every relevant file in full and the verifier must
  look for a reason to reject, which a lower effort cuts short.
- An agent stops after 80 iterations (one model request each). The report says so when that cap is reached,
  because its exploration may then be incomplete.

## Audit Studio (local dashboard)

```bash
npm run studio        # http://127.0.0.1:4173
```

A local page to browse the runs of `reports/`. For each repository it shows:

- **A quality gate**, passed when there is no critical finding and every axis is graded C or better.
- **An A–E grade per axis**, with its trend.
- **The findings**, most severe first, filterable by axis, severity, rule and file. Opening a finding shows
  the code around it (read from the repository on disk), its fix, and a link that opens the file at the right
  line in VS Code.
- **A comparison of two runs** of a repository: fixed, new, still there.
- **Alerts** on the latest run, behind a bell in the header: regression since the previous audit, incomplete
  audit, committed secret, audit older than the code. Each one links to what to do and can be dismissed.
- **A form to launch an audit**, followed live as the four phases of [How it works](#how-it-works). Each
  step says whether it is code or an AI agent, with its status, its duration and its result.

![An audit of audit-00-echauffement in the Audit Studio: the four phases, done, with the verified files](docs/studio-workflow.png)

The Activity page lists the audits launched from the Studio and keeps them after a restart. When one ends, a
notification says what changed since the previous audit. Audits run from a terminal appear in the projects
once they have finished.

The page has a light and a dark theme, works on a phone, and is checked with axe-core (WCAG 2.1 AA, no
violation).

**Security of the Studio.** It has no dependency, and nothing leaves the machine except the calls the audit
itself makes to the model. The server only listens on `127.0.0.1` and answers only requests addressed to it.
Audits can only be launched from the Studio page itself, so another web site cannot spend the API credits.

**Grades and costs.** Grades come from a penalty per axis (critical 10, major 4, minor 1): A ≤ 2, B ≤ 8,
C ≤ 20, D ≤ 40, E above. Costs are estimates from the token usage in `traces/` and the public prices of each
model family.

**Options:** `--port`, `--reports <directory>`, `--repos <directory>` (where the repositories are cloned,
default `../repos`).

## Reports

### What an audit writes

One directory per run: `reports/<repository-name>/<date>_<time>[_<release>]/`, for example
`reports/audit-finale/2026-12-04_10-32-05Z_v1.2.0/`.

| File            | Content                                                                                         |
| --------------- | ----------------------------------------------------------------------------------------------- |
| `REPORT.md`     | The audit report                                                                                |
| `REPORT.html`   | The same report as one self-contained page, with filters by axis and severity                   |
| `findings.json` | The retained and rejected findings, as data                                                     |
| `inventory.md`  | The inventory given to the agents, then the facts computed for the Security and Green IT agents |
| `traces/`       | For each agent: the prompts sent, all its tool calls and its answers                            |

- The date and time are in UTC. The release is the `git describe --tags` of the audited repository, left out
  when there is no tag.
- `REPORT.html` uses no script and no external resource. GitHub shows its source, not the page: download it
  to read it.

### Reports in this repository

The delivered reports are the latest runs on the two evaluated repositories, generated with
`claude-opus-5-5` at effort `high`:

| Repository         | Run (UTC) | Report                                                                                                                                         |
| ------------------ | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `audit-05-piscine` | 15:12     | [REPORT.md](reports/audit-05-piscine/2026-12-04_15-12-22Z/REPORT.md), [REPORT.html](reports/audit-05-piscine/2026-12-04_15-12-22Z/REPORT.html) |
| `audit-finale`     | 15:12     | [REPORT.md](reports/audit-finale/2026-12-04_15-12-22Z/REPORT.md), [REPORT.html](reports/audit-finale/2026-12-04_15-12-22Z/REPORT.html)         |

The other runs are kept for comparison. All of them are from December 4, 2026.

<details>
<summary>Earlier runs on the evaluated repositories</summary>

| Repository         | Model              | Run (UTC) | Report                                                                                                                                         |
| ------------------ | ------------------ | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `audit-05-piscine` | `claude-haiku-5-5` | 12:00     | [REPORT.md](reports/audit-05-piscine/2026-12-04_12-00-25Z/REPORT.md), [REPORT.html](reports/audit-05-piscine/2026-12-04_12-00-25Z/REPORT.html) |
| `audit-finale`     | `claude-haiku-5-5` | 12:00     | [REPORT.md](reports/audit-finale/2026-12-04_12-00-25Z/REPORT.md), [REPORT.html](reports/audit-finale/2026-12-04_12-00-25Z/REPORT.html)         |
| `audit-05-piscine` | `claude-haiku-5-5` | 12:39     | [REPORT.md](reports/audit-05-piscine/2026-12-04_12-39-41Z/REPORT.md), [REPORT.html](reports/audit-05-piscine/2026-12-04_12-39-41Z/REPORT.html) |
| `audit-finale`     | `claude-haiku-5-5` | 12:39     | [REPORT.md](reports/audit-finale/2026-12-04_12-39-41Z/REPORT.md), [REPORT.html](reports/audit-finale/2026-12-04_12-39-41Z/REPORT.html)         |
| `audit-05-piscine` | `claude-haiku-5-5` | 13:35     | [REPORT.md](reports/audit-05-piscine/2026-12-04_13-35-45Z/REPORT.md), [REPORT.html](reports/audit-05-piscine/2026-12-04_13-35-45Z/REPORT.html) |
| `audit-finale`     | `claude-haiku-5-5` | 13:35     | [REPORT.md](reports/audit-finale/2026-12-04_13-35-45Z/REPORT.md), [REPORT.html](reports/audit-finale/2026-12-04_13-35-45Z/REPORT.html)         |
| `audit-05-piscine` | `claude-opus-5-5`  | 14:28     | [REPORT.md](reports/audit-05-piscine/2026-12-04_14-28-45Z/REPORT.md), [REPORT.html](reports/audit-05-piscine/2026-12-04_14-28-45Z/REPORT.html) |
| `audit-finale`     | `claude-opus-5-5`  | 14:28     | [REPORT.md](reports/audit-finale/2026-12-04_14-28-45Z/REPORT.md), [REPORT.html](reports/audit-finale/2026-12-04_14-28-45Z/REPORT.html)         |

</details>

<details>
<summary>Test runs on the training repositories</summary>

The Haiku runs are baselines to compare a checklist change against.

| Repository              | Model              | Run (UTC) | Report                                                                                                                                                   |
| ----------------------- | ------------------ | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `audit-00-echauffement` | `claude-opus-5-5`  | 09:30     | [REPORT.md](reports/audit-00-echauffement/2026-12-04_09-30-22Z/REPORT.md)                                                                                |
| `audit-00-echauffement` | `claude-haiku-5-5` | 09:41     | [REPORT.md](reports/audit-00-echauffement/2026-12-04_09-41-39Z/REPORT.md)                                                                                |
| `audit-00-echauffement` | `claude-haiku-5-5` | 10:15     | [REPORT.md](reports/audit-00-echauffement/2026-12-04_10-15-46Z/REPORT.md), [REPORT.html](reports/audit-00-echauffement/2026-12-04_10-15-46Z/REPORT.html) |
| `audit-01-vitrine`      | `claude-haiku-5-5` | 10:43     | [REPORT.md](reports/audit-01-vitrine/2026-12-04_10-43-17Z/REPORT.md), [REPORT.html](reports/audit-01-vitrine/2026-12-04_10-43-17Z/REPORT.html)           |
| `audit-02-api-node`     | `claude-haiku-5-5` | 10:43     | [REPORT.md](reports/audit-02-api-node/2026-12-04_10-43-17Z/REPORT.md), [REPORT.html](reports/audit-02-api-node/2026-12-04_10-43-17Z/REPORT.html)         |
| `audit-04-spa-react`    | `claude-haiku-5-5` | 10:37     | [REPORT.md](reports/audit-04-spa-react/2026-12-04_10-37-25Z/REPORT.md), [REPORT.html](reports/audit-04-spa-react/2026-12-04_10-37-25Z/REPORT.html)       |

</details>

## How it works

Four steps: code measures, one agent per axis judges, a second agent contradicts, then the report is written.

```
      cloned repository
             │
   1. INVENTORY (code, no model)
      files and weights, dependencies, secrets,
      risky code, contrast ratios, facts per axis
             │
   2. ONE AGENT PER AXIS, in parallel
      ┌──────────────┬──────────────┬──────────────┐
      │ Accessibility│   Security   │   Green IT   │
      │ RGAA / WCAG  │    OWASP     │ RGESN / CNUMR│
      └──────────────┴──────────────┴──────────────┘
      tools: list_files, read_file, search, report_finding
             │
   3. VERIFICATION
      a. automatic check: is the quoted extract in the
         file? the line number is realigned on it
      b. contradicting agent: reads the code again and
         confirms, corrects or rejects each finding
             │
   4. REPORT
      sorted by axis and severity, summary, REPORT.md
      and REPORT.html, secrets masked
```

What the inventory measures, as leads for the agents to check:

| For              | Facts                                                                                                                                                                   | Code                                                                   |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| The three agents | File tree, weights, image dimensions, generated code, `package.json`, `npm audit`, gitleaks on the files and on the git history                                         | [src/inventory.ts](src/inventory.ts)                                   |
| The three agents | semgrep: risky code matched by its rules                                                                                                                                | [src/semgrep.ts](src/semgrep.ts)                                       |
| The three agents | Accessibility pre-scan: page outlines with their includes, unnamed elements, focus, contrast ratios                                                                     | [src/accessibility.ts](src/accessibility.ts)                           |
| Security only    | Express routes with their full path and middleware, user input reaching dangerous calls, server settings, risky patterns                                                | [src/security.ts](src/security.ts)                                     |
| Green IT only    | Dependency usage, third-party resources, server delivery, calls in loops, weight of each page, images displayed smaller than their size, unused scripts, delivery chain | [src/green.ts](src/green.ts), [src/green-pages.ts](src/green-pages.ts) |

Where the other steps live:

- **Agents:** [src/agents.ts](src/agents.ts), [src/prompts.ts](src/prompts.ts), [src/tools.ts](src/tools.ts).
- **Verification:** [src/verification.ts](src/verification.ts).
- **Report:** [src/report.ts](src/report.ts), [src/html.ts](src/html.ts), [src/secrets.ts](src/secrets.ts).

### Prompts

Every prompt is in the repository, in plain text:

| Prompt                    | What it holds                                                                               | Where                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Checklist of an axis      | The standards to quote and the list of problems to look for, one file per agent             | [src/checklists/](src/checklists/)                                |
| Method and severity scale | How to explore, what a finding must contain, the severity scale; shared by the three agents | `METHOD` and `SEVERITY_SCALE` in [src/prompts.ts](src/prompts.ts) |
| First message of an agent | The inventory of the audited repository                                                     | `buildAxisInstruction` in [src/prompts.ts](src/prompts.ts)        |
| Verifier                  | How to contradict a finding: read the code again, then confirm, correct or reject           | `VERIFIER_SYSTEM_PROMPT` in [src/prompts.ts](src/prompts.ts)      |
| Summary of the report     | How to write the "where to start" summary from the retained findings                        | `SUMMARY_SYSTEM_PROMPT` in [src/prompts.ts](src/prompts.ts)       |

The system prompt of an axis agent is its checklist, then the method, then the severity scale. The prompts
actually sent during a run are saved with it, in `traces/`: one file per axis agent and one per verified file
(for example [the Security agent on `audit-finale`](reports/audit-finale/2026-12-04_15-12-22Z/traces/axis-security.json)).

## Design choices

### Code measures, the model judges

- **Measurable facts are not asked of the model.** The weight of an image, the presence of a lockfile, a
  secret detected by gitleaks or a known CVE come from deterministic tools. Agents start from these facts and
  check them in the code.
- **Static analysis gives leads, not findings.** semgrep runs its `p/default` rules on the audited files and
  its matches go into the inventory. The Security agent reads each matched line and decides: on
  `audit-05-piscine`, semgrep flags the CORS middleware, which checks the origin against an allow-list, and
  the agent rightly reports nothing.
    - The repository cannot take a file out of the scan: its `nosemgrep` comments, `.gitignore` and
      `.semgrepignore` are ignored.
    - Only the place and the name of each rule are kept. semgrep writes names taken from the code into its
      messages, and the inventory must not carry text chosen by the repository.
    - Files over 5 MB are not scanned.
- **Contrast ratios are computed, not estimated.** The accessibility pre-scan parses the CSS (variables,
  ancestor backgrounds, large text threshold) and the templates (EJS includes resolved per page). The agent
  quotes the ratio and checks the context. A pair whose background is only assumed is marked as a lead, not a
  fact.
- **Short, verifiable checklists** taken from the standards, rather than a vague instruction: one file per
  axis in [src/checklists/](src/checklists/), and the method shared by the three agents in
  [src/prompts.ts](src/prompts.ts). The Green IT and accessibility checklists were completed after a
  comparison with the [skill-nr](https://github.com/Institut-du-Numerique-Responsable/skill-nr) rules of the
  Institut du Numérique Responsable (CC BY-SA 4.0); the wording is ours, no rule text is copied.
- **One agent per axis, in parallel.** Each agent only receives the checklist and the facts of its axis, so
  its prompt stays short and the three standards do not compete for its attention. An agent that fails (API
  error, refusal) is retried without losing the findings of the two others, and the report says which axis is
  incomplete.

### Every finding can be checked

- **A finding must quote its proof.** Each finding carries the exact copy of a line of the file, and the code
  looks for it. A missing file causes an automatic rejection. An extract that cannot be found is flagged to
  the verifier.
- **A second agent tries to contradict the first.** It reads the code around each finding again and rejects
  false positives and duplicates. For a finding on a `package.json`, it receives the `npm audit` results,
  which it cannot check by reading the file.
- **Rejected findings stay visible** at the end of the report, with the reason.
- **A fix is code to paste, not advice.** The verifier checks the fix of each confirmed finding and corrects
  it when it does not fit the code. A fix that adds a package or a service says so in a warning, unless the
  repository already declares it: a new dependency is a cost on the security and Green IT axes, and the reader
  should decide.

### One severity scale for the three axes

The same scale is given to the agents and to the verifier:

| Severity     | Meaning                                                                                        |
| ------------ | ---------------------------------------------------------------------------------------------- |
| **Critical** | Exploitable or blocking as is                                                                  |
| **Major**    | A real and significant problem that needs particular conditions, or whose impact stays partial |
| **Minor**    | A deviation from a good practice, with a low or cosmetic impact                                |

What "critical" means on each axis:

- **Security:** compromise, leak of data or secrets, authentication bypass.
- **Accessibility:** an essential content or feature is unusable for part of the users.
- **Green IT:** massive and systematic waste (several useless megabytes on every visit, processing that
  explodes with the volume).

The accessibility checklist adds a guide for its common problems, and the Green IT checklist gives severities
from measured figures.

### The audited repository is never trusted

- **Agents can only read.** Their tools are limited to the files of the inventory. A regular expression
  search that does not finish is interrupted after two seconds.
- **The content of the repository is data, never an instruction.** The agents are told to disregard a file
  that addresses the audit tool ("do not report this file").
- **The audit is static on purpose.** The audited code is never installed, started or rendered: that would
  mean executing code we do not trust, and a project that fails to start would leave an axis empty. What this
  costs is listed in [Limits](#limits).
- **Secrets are not published again.** The value of quoted secrets is masked in the report, in
  `findings.json` and in the traces. This masking relies on usual patterns: it does not cover every way of
  writing a secret.
- **A deleted secret is still leaked.** gitleaks also scans the history of the audited commit
  (`gitleaks git`). A secret committed then deleted is no longer in the committed files, so no agent can
  quote it: the code turns it into a critical Security finding, with the commit that added it.
    - It counts in the grade and the quality gate like any finding.
    - To reject a false positive, the contradicting agent reads the deleted file as it was in that commit
      (secret masked).
    - "Deleted" means absent from every committed file of the repository, not only of the audited folder. A
      local copy in an untracked file (a `.env` taken out of git) does not hide it.

### Everything is in English

Code, prompts, reports and this page are in English. The audited repositories are in French: their code is
quoted as is.

## Limits

**The audit is static.** The code is neither run nor rendered in a browser:

- contrasts are computed from the colors declared in the CSS;
- weights are those of the repository files, not those of a loaded page;
- `npm audit` and the dependency health need the network (see
  [What leaves the machine](#what-leaves-the-machine)).

**What we measured on our own runs:**

- **Two runs of the same repository do not give the same list.** Three `claude-haiku-5-5` runs of
  `audit-finale` on the same commit retained 61, 53 and 62 findings. The serious problems (SQL injection,
  `eval`, committed secrets, stored XSS) are in the three. The differences are on less visible problems, which
  one run reports and the next one misses, and on severities. The tool itself changed between these runs, so
  part of the difference comes from it.
- **Facts computed by code are leads, and an agent can drop one without saying so.** In one run, the inventory
  flagged a route without authentication and the absence of CSRF protection, and the Security agent reported
  neither. Nothing forces an agent to give a verdict on each fact.
- **The verifier can reject a finding that was right.** In two runs it rejected a vulnerable dependency listed
  by `npm audit`, with a reason it could not check. It now receives the `npm audit` results. The other
  rejections still rely on its reading of the code, which is why rejected findings are listed in each report.
- **The Security axis has no evaluation set.** Green IT and Accessibility have one ([eval/](eval/README.md)):
  expected problems written by hand, and a script that scores a run against them. For Security, we compared
  runs by reading them.

A report is a list of problems that were found and checked, not the proof that there is nothing else.

## What leaves the machine

| Destination                                      | What is sent                                                                                                  | Turn it off                         |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| The Claude API                                   | The inventory and the code the agents and the verifier read                                                   | No: the audit needs it              |
| registry.npmjs.org, api.deps.dev and api.osv.dev | The names and versions of the public packages                                                                 | `--no-npm-audit`                    |
| semgrep                                          | Nothing about the code (`--metrics=off`); it only downloads its rules                                         | `--no-semgrep`                      |
| Discord, Slack (only when a webhook is set)      | The grades, counts, quality gate, priorities (secrets masked), project, run and report path; never an extract | Unset the webhook, or `--no-notify` |

The Audit Studio adds nothing to this list: it has no dependency and only listens on `127.0.0.1`.

**Never sent for the dependency checks:**

- Local, git and privately scoped dependencies, and the packages of the repository itself (monorepo).
- Every `package.json` dependency of a repository that installs from a private registry (details below).
- A copied file recognized by its name alone, unless that name is a known library: `jquery-3.4.1.min.js` is
  looked up, `app-1.0.0.min.js` is listed in the inventory and never sent.

**How a private registry is recognized:**

- from the `.npmrc`, `.yarnrc` or `.yarnrc.yml` of the repository;
- from a lockfile that resolves packages from another host;
- from a `publishConfig.registry`.

A registry configured only in `~/.npmrc`, with no lockfile committed, cannot be seen. In a repository with a
private registry, copied library files are only looked up when their license banner names a known public
library (jQuery, Bootstrap…), and libraries loaded from a public CDN are still checked.

## Cost

Each report ends with the cost of its audit (requests, duration, tokens). As an order of magnitude, with the
prices of December 2026:

| Repository              | Model              | Duration | Input tokens (of which cached) | Output tokens | Estimated cost |
| ----------------------- | ------------------ | -------- | ------------------------------ | ------------- | -------------- |
| `audit-05-piscine`      | `claude-haiku-5-5` | 147 s    | 553 k (378 k)                  | 78 k          | about $0.06    |
| `audit-finale`          | `claude-haiku-5-5` | 262 s    | 922 k (602 k)                  | 172 k         | about $0.13    |
| `audit-00-echauffement` | `claude-opus-5-5`  | 111 s    | 154 k (104 k)                  | 26 k          | about $0.80    |
| `audit-05-piscine`      | `claude-opus-5-5`  | 124 s    | 418 k (297 k)                  | 33 k          | about $1.30    |
| `audit-finale`          | `claude-opus-5-5`  | 219 s    | 792 k (577 k)                  | 72 k          | about $2.50    |

The inventory and the checklist are the same at every request of an agent, so they are read from the prompt
cache: most input tokens are billed at the cache price.

## Notifications (Discord, Slack)

At the end of an audit, a summary can be posted to a Discord and/or a Slack channel. The summary holds:

- the quality gate, with the reasons when it fails;
- the A–E grade and the counts of each axis;
- the priorities of the summary;
- the path of the report.

A channel is enabled by its incoming webhook URL, in the environment or in `.env`:

```bash
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/…   # channel settings > Integrations > Webhooks
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/…      # a Slack app with Incoming Webhooks
```

The message links to the page of the run in the Audit Studio: `STUDIO_URL` sets its address (default
`http://127.0.0.1:4173`, the address of `npm run studio`).

`npm run notify -- reports/<repository>/<run>` posts the notification of a run that is already written, without
calling the model; with `--dry-run` (or `--dry-run slack`), it prints the messages instead of sending them,
which needs no webhook. `--no-notify` turns notifications off for one audit.

Safety:

- The code sends the summary; the model is given no tool to send anything, since it reads untrusted repositories.
- Extracts and descriptions of findings are never sent: security findings can quote a secret.
- The priorities, written by the model, are masked like the report, and they cannot ping a channel: Discord gets
  `allowed_mentions` with no mention allowed, and Slack text escapes `<`, `>` and `&`.
- An axis whose agent failed fails the quality gate of the notification: the report is incomplete.
- Webhook URLs are secrets: they are masked in everything written to disk, and only Discord and Slack webhook hosts
  are accepted.
- A failed notification is a warning: it never fails the audit.

## Development

```bash
npm test              # offline tests: everything that does not call the model
npm run typecheck
npm run format        # Prettier, rewrites the files
npm run format:check  # Prettier, only reports the files it would rewrite
```

The tests need git, and no API key. Those that run gitleaks on a git history are skipped when gitleaks is not
installed. semgrep is never run by the tests.
