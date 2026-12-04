# hackathon-one-point

Code repository audit agent covering three axes: **accessibility**, **security** and **green IT**.
Give it the path of a cloned repository; it explores it on its own and writes a Markdown report in which
every bad practice is sorted by axis, with a severity, the file and line, and a suggested fix.

Built for the Epitech × onepoint hackathon of December 4, 2026.

## Reports

Each audit writes its own directory, `reports/<repository-name>/<date>_<time>[_<release>]/`, for example
`reports/audit-finale/2026-12-04_10-32-05Z_v1.2.0/`. The date and time are in UTC. The release is the
`git describe --tags` of the audited repository, and is left out when the repository has no tag. The
directory contains:

- `REPORT.md`: the audit report;
- `REPORT.html`: the same report as a single self-contained page (no script, no external resource), with
  filters by axis and severity. GitHub shows its source, not the page: download it to read it;
- `findings.json`: the retained and rejected findings, as data;
- `inventory.md`: the inventory given to the agents, followed by the facts computed for the Security and Green IT
  agents;
- `traces/`: for each agent, the prompts sent, all its tool calls and its answers.

Test runs on the training repositories. The Haiku runs are baselines to compare a checklist change against:

| Repository              | Model              | Report                                                                                                                                                   |
| ----------------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `audit-00-echauffement` | `claude-opus-5-5`  | [REPORT.md](reports/audit-00-echauffement/2026-12-04_09-30-22Z/REPORT.md)                                                                                |
| `audit-00-echauffement` | `claude-haiku-5-5` | [REPORT.md](reports/audit-00-echauffement/2026-12-04_09-41-39Z/REPORT.md)                                                                                |
| `audit-00-echauffement` | `claude-haiku-5-5` | [REPORT.md](reports/audit-00-echauffement/2026-12-04_10-15-46Z/REPORT.md), [REPORT.html](reports/audit-00-echauffement/2026-12-04_10-15-46Z/REPORT.html) |
| `audit-01-vitrine`      | `claude-haiku-5-5` | [REPORT.md](reports/audit-01-vitrine/2026-12-04_10-43-17Z/REPORT.md), [REPORT.html](reports/audit-01-vitrine/2026-12-04_10-43-17Z/REPORT.html)           |
| `audit-02-api-node`     | `claude-haiku-5-5` | [REPORT.md](reports/audit-02-api-node/2026-12-04_10-43-17Z/REPORT.md), [REPORT.html](reports/audit-02-api-node/2026-12-04_10-43-17Z/REPORT.html)         |
| `audit-04-spa-react`    | `claude-haiku-5-5` | [REPORT.md](reports/audit-04-spa-react/2026-12-04_10-37-25Z/REPORT.md), [REPORT.html](reports/audit-04-spa-react/2026-12-04_10-37-25Z/REPORT.html)       |

Runs on the evaluated repositories. **These are not the final reports**: they were generated with
`claude-haiku-5-5`, the test model, whose severities are less well calibrated and whose verifier is less
demanding. The delivered reports will be generated with `claude-opus-5-5`:

| Repository         | Model              | Report                                                                                                                                         |
| ------------------ | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `audit-05-piscine` | `claude-haiku-5-5` | [REPORT.md](reports/audit-05-piscine/2026-12-04_12-00-25Z/REPORT.md), [REPORT.html](reports/audit-05-piscine/2026-12-04_12-00-25Z/REPORT.html) |
| `audit-finale`     | `claude-haiku-5-5` | [REPORT.md](reports/audit-finale/2026-12-04_12-00-25Z/REPORT.md), [REPORT.html](reports/audit-finale/2026-12-04_12-00-25Z/REPORT.html)         |
| `audit-05-piscine` | `claude-haiku-5-5` | [REPORT.md](reports/audit-05-piscine/2026-12-04_12-39-41Z/REPORT.md), [REPORT.html](reports/audit-05-piscine/2026-12-04_12-39-41Z/REPORT.html) |
| `audit-finale`     | `claude-haiku-5-5` | [REPORT.md](reports/audit-finale/2026-12-04_12-39-41Z/REPORT.md), [REPORT.html](reports/audit-finale/2026-12-04_12-39-41Z/REPORT.html)         |
| `audit-05-piscine` | `claude-haiku-5-5` | [REPORT.md](reports/audit-05-piscine/2026-12-04_13-35-45Z/REPORT.md), [REPORT.html](reports/audit-05-piscine/2026-12-04_13-35-45Z/REPORT.html) |
| `audit-finale`     | `claude-haiku-5-5` | [REPORT.md](reports/audit-finale/2026-12-04_13-35-45Z/REPORT.md), [REPORT.html](reports/audit-finale/2026-12-04_13-35-45Z/REPORT.html)         |

## How it works

```
      cloned repository
             │
   1. INVENTORY (code, no model)                        src/inventory.ts
      file tree, weights, image dimensions,
      generated code, package.json, npm audit,
      gitleaks on the files and on the git history
      accessibility pre-scan: page outlines with their   src/accessibility.ts
      includes, unnamed elements, focus, contrast ratios
      facts for one agent only, leads to check:
      - Security: Express routes with their full path   src/security.ts
        and middleware, user input reaching dangerous
        calls, server settings, risky patterns
      - Green IT: dependency usage, third-party         src/green.ts
        resources, server delivery, calls in loops
             │
   2. ONE AGENT PER AXIS, in parallel                   src/agents.ts
      ┌──────────────┬──────────────┬──────────────┐    src/prompts.ts
      │ Accessibility│   Security   │   Green IT   │    src/tools.ts
      │ RGAA / WCAG  │    OWASP     │ RGESN / CNUMR│
      └──────────────┴──────────────┴──────────────┘
      tools: list_files, read_file, search, report_finding
             │
   3. VERIFICATION                                      src/verification.ts
      a. automatic check: is the quoted extract in the
         file? the line number is realigned on it
      b. contradicting agent: reads the code again and
         confirms, corrects or rejects each finding
             │
   4. REPORT                                            src/report.ts
      sorted by axis and severity, summary, REPORT.md   src/secrets.ts
```

A few design choices:

- **Measurable facts are not asked of the model.** The weight of an image, the presence of a lockfile, a
  secret detected by gitleaks or a known CVE come from deterministic tools. Agents start from these facts
  and check them in the code.
- **Contrast ratios are computed, not estimated.** The accessibility pre-scan parses the CSS (variables, ancestor
  backgrounds, large text threshold) and the templates (EJS includes resolved per page). The agent quotes the ratio
  and checks the context; a pair whose background is only assumed is marked as a lead, not a fact.
- **Short, verifiable checklists** per axis, taken from the standards, rather than a vague instruction.
  There is one file per axis in [src/checklists/](src/checklists/); the method and the severity scale shared
  by the three agents are in [src/prompts.ts](src/prompts.ts). The Green IT and accessibility checklists were
  completed after a comparison with the [skill-nr](https://github.com/Institut-du-Numerique-Responsable/skill-nr)
  rules of the Institut du Numérique Responsable (CC BY-SA 4.0); the wording is ours, no rule text is copied.
- **A finding must quote its proof.** Each finding carries the exact copy of a line of the file. The code
  looks for it in the file: a missing file causes an automatic rejection, and an extract that cannot be
  found is flagged to the verifier.
- **A second agent tries to contradict the first.** It reads the code around each finding again and
  rejects false positives and duplicates. It also checks the fix code of each confirmed finding and
  corrects it when it does not fit the code. Rejected findings stay visible at the end of the report.
- **Agents can only read.** Their tools are limited to the files of the inventory; the content of the
  audited repository is treated as data, never as an instruction. A regular expression search that does
  not finish is interrupted after two seconds.
- **Secrets are not published again.** The value of quoted secrets is masked in the report, in
  `findings.json` and in the traces. This masking relies on usual patterns: it does not cover every way of
  writing a secret.
- **A deleted secret is still leaked.** gitleaks also scans the history of the audited commit
  (`gitleaks git`). A secret committed then deleted is no longer in the committed files, so no agent can
  quote it: the code turns it into a critical Security finding, with the commit that added it. It counts in
  the grade and the quality gate like any finding, and the contradicting agent reads the deleted file as it
  was in that commit (secret masked) to reject a false positive. "Deleted" means absent from every committed
  file of the repository, not only of the audited folder; a local copy in an untracked file (a `.env` taken
  out of git) does not hide it.

## Running an audit

Requirements: Node.js (tested with version 24), access to the Claude API, and preferably
[gitleaks](https://github.com/gitleaks/gitleaks) (`brew install gitleaks`). Without gitleaks, the audit
still runs and the report says so.

```bash
npm install
echo 'ANTHROPIC_API_KEY=...' > .env   # or: export ANTHROPIC_API_KEY=..., or: ant auth login
npm run audit -- ../repos/audit-finale
```

The audit reads the `.env` file at the root of this project when there is one; it is ignored by git. A
variable already set in the environment wins over the file.

| Option                 | Effect                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------- |
| `--output <directory>` | Report directory (default: `reports/<repository-name>/<date>_<time>[_<release>]`)           |
| `--model <id>`         | Claude model (default: `claude-haiku-5-5`, or `AUDIT_MODEL` variable)                       |
| `--effort <level>`     | `low`, `medium`, `high` (default), `xhigh` or `max`                                         |
| `--no-verification`    | Do not run the verifier agent                                                               |
| `--no-npm-audit`       | Do not run `npm audit` nor query the npm registry, deps.dev and OSV (useful offline)        |
| `--axes <list>`        | Only run these axes, comma-separated (default: all three); for evaluation runs, see `eval/` |

The default model, `claude-haiku-5-5`, is the cheapest one and is meant for testing. On
`audit-00-echauffement` it found the same problems as `claude-opus-5-5`, with less well calibrated
severities and a less demanding verifier. Generate the reports that are delivered with Opus:

```bash
npm run audit -- ../repos/audit-finale --model claude-opus-5-5
```

## Audit Studio (local dashboard)

```bash
npm run studio        # http://127.0.0.1:4173
```

A local page to browse the runs of `reports/`. For each repository: a quality gate (passed when there is
no critical finding and every axis is graded C or better), an A–E grade per axis with its trend, and the
findings, most severe first, filterable by axis, severity, rule and file. Opening a finding shows the code
around it, read from the repository on disk, its fix, and a link that opens the file at the right line in
VS Code. The page has a light and a dark theme, works on a phone, and is checked with axe-core (WCAG 2.1 AA,
no violation). Two runs of a repository can be compared (fixed, new, still there), and an audit can be launched
from the page with its log streamed live.
It has no dependency and nothing leaves the machine except the calls the audit itself makes to the model.
The server only listens on `127.0.0.1` and answers only requests addressed to it, and audits can only be
launched from the Studio page itself, so another web site cannot spend the API credits. Options: `--port`,
`--reports <directory>`, `--repos <directory>` (where the repositories are cloned, default `../repos`).

Grades come from a penalty per axis (critical 10, major 4, minor 1): A ≤ 2, B ≤ 8, C ≤ 20, D ≤ 40, E above.
Costs are estimates from the token usage in `traces/` and the public prices of each model family.

## Development

```bash
npm test              # offline tests: everything that does not call the model
npm run typecheck
npm run format        # Prettier
```

## Limits

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the
colors declared in the CSS, and weights are those of the repository files, not those of a loaded page.
`npm audit` and the dependency health need the network: they send the names and versions of the public
packages to registry.npmjs.org, api.deps.dev and api.osv.dev. Local, git and privately scoped dependencies,
the packages of the repository itself (monorepo), and every package.json dependency of a repository that
installs from a private registry are never sent. A private registry is recognized from the .npmrc, .yarnrc or
.yarnrc.yml of the repository, from a lockfile that resolves packages from another host, or from a
`publishConfig.registry`; a registry configured only in `~/.npmrc`, with no lockfile committed, cannot be seen.
In such a repository, copied library files are only looked up when their license banner names a known public
library (jQuery, Bootstrap…), and libraries loaded from a public CDN are still checked. Anywhere, a copied file
recognized by its name alone (`jquery-3.4.1.min.js`) is looked up only when that name is a known library:
`app-1.0.0.min.js` is listed in the inventory, never sent.
