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
