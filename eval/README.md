# Green IT evaluation

`green-it.expected.json` lists the Green IT problems we expect in the training and evaluated repositories. We wrote
it by reading their code. `score-green-it.ts` compares the findings of an audit run with that list. For each run, it
gives the recall (expected problems found), the severity agreement and the false positives (good practices reported as
problems, for example in `audit-05-piscine`). It also lists the other findings, to read by hand.

```bash
npm run audit -- ../repos/audit-finale --axes green-it --no-npm-audit --output /tmp/run-finale
npx tsx eval/score-green-it.ts /tmp/run-finale
```

Results with `claude-haiku-5-5`, Green IT axis only, one run per repository:

| Repository           | Without facts (#11) | With page and delivery facts |
| -------------------- | ------------------- | ---------------------------- |
| `audit-finale`       | 13/14, severity 10  | 12/14, severity 11           |
| `audit-05-piscine`   | 1/2, 0 false pos.   | 1/2, 0 false pos.            |
| `audit-01-vitrine`   | 11/12, severity 6   | 12/12, severity 9            |
| `audit-02-api-node`  | 7/10, severity 6    | 8/10, severity 8             |
| `audit-04-spa-react` | 10/11, severity 8   | 11/11, severity 10           |
| **Total**            | **42/49, 74 %**     | **44/49, 89 %**              |

The list is not exhaustive: a finding that matches no expected problem is not necessarily wrong. A single Haiku run
varies by one or two findings.
