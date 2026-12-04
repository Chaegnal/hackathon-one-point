# Green IT evaluation

`green-it.expected.json` lists the Green IT problems we expect in the training and evaluated repositories. We wrote
it by reading their code. `score-green-it.ts` compares the findings of an audit run with that list. For each run, it
gives the recall (expected problems found), the severity agreement and the false positives (good practices reported as
problems, for example in `audit-05-piscine`). It also lists the other findings, to read by hand.

```bash
npm run audit -- ../repos/audit-finale --axes green-it --no-npm-audit --output /tmp/run-finale
npx tsx eval/score-green-it.ts /tmp/run-finale
```

Results with `claude-haiku-5-5`, Green IT axis only, one run per repository. Recall is the number of expected problems
found; severity agreement is the share of those found with the expected severity.

| Repository           | Without facts (#11)                    | With page and delivery facts           |
| -------------------- | -------------------------------------- | -------------------------------------- |
| `audit-finale`       | 13/14 found, 10 with the severity      | 12/14 found, 11 with the severity      |
| `audit-05-piscine`   | 1/2 found, 0 false positive            | 1/2 found, 0 false positive            |
| `audit-01-vitrine`   | 11/12 found, 6 with the severity       | 12/12 found, 9 with the severity       |
| `audit-02-api-node`  | 7/10 found, 6 with the severity        | 8/10 found, 8 with the severity        |
| `audit-04-spa-react` | 10/11 found, 8 with the severity       | 11/11 found, 10 with the severity      |
| **Total**            | **recall 42/49 (86 %), severity 74 %** | **recall 44/49 (90 %), severity 89 %** |

The recall gain (+2) is within the variance of a single Haiku run (one or two findings), and `audit-finale` loses one:
the measured gain is the severity agreement, from 74 % to 89 %, which the severity rubric and the measured figures
(display size, page weight) were written for.

The list is not exhaustive: a finding that matches no expected problem is not necessarily wrong. A single Haiku run
varies by one or two findings.

# Accessibility evaluation

`accessibility.expected.json` lists the accessibility problems we expect in `audit-finale`, `audit-05-piscine` and
`audit-04-spa-react`, written by reading their code, with the severity of `ACCESSIBILITY_SEVERITY`. Its `forbidden`
lists good practices already in place that a report must not give as problems: `audit-05-piscine` is accessible
almost everywhere (skip link, `lang`, labelled fields, table headers, new window announced, visible focus). Debatable
problems are in neither list. `score-accessibility.ts` scores runs the same way as the Green IT script (shared code in
`score.ts`) and adds up the totals.

```bash
npm run audit -- ../repos/audit-finale --output /tmp/run-finale
npx tsx eval/score-accessibility.ts /tmp/run-finale
```

Results with `claude-haiku-5-5`, on the runs of `reports/`, before and after the accessibility pre-scan and prompt
work (#17 to #29: color only, small text, inline styles, timers, charts, titles, toggles, autocomplete, new window,
severity guide, RGAA / WCAG table):

| Repository           | Before                                           | After                                            |
| -------------------- | ------------------------------------------------ | ------------------------------------------------ |
| `audit-finale`       | 16/18 found, 12 with the severity (12:06)        | 18/18 found, 18 with the severity (13:35)        |
| `audit-05-piscine`   | 4/4 found, 4 with the severity, 0 false positive | 4/4 found, 4 with the severity, 0 false positive |
| `audit-04-spa-react` | 22/25 found, 18 with the severity (10:37)        | 22/25 found, 21 with the severity (12:34)        |
| **Total**            | **42/47 (89 %), severity 34/42 (81 %)**          | **44/47 (94 %), severity 43/44 (98 %)**          |

Over the 9 runs of `reports/`: recall 112/120 (93 %), severity 98/112 (88 %), no false positive.

- The `audit-04-spa-react` run "after" predates #26: the three problems it misses are the SPA title, the active tab
  state and the favorite state, which #26 added to the pre-scan.
- On `audit-finale`, the small text is found thanks to #18. The link used as a button was already in the pre-scan,
  so missing it at 12:06 is run variance. The severity agreement comes from the severity guide (#24).
- A single Haiku run varies by one or two findings.
