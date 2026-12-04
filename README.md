# hackathon-one-point

Agent d'audit de dépôt de code sur trois axes : **accessibilité**, **sécurité** et **green IT**.
On lui donne le chemin d'un dépôt cloné ; il l'explore seul et écrit un rapport Markdown où chaque
mauvaise pratique est classée par axe, avec une sévérité, le fichier et la ligne, et une piste de correction.

Projet réalisé pour le hackathon Epitech × onepoint du 4 décembre 2026.

## Les rapports

Chaque audit écrit un dossier `reports/<nom-du-dépôt>/` qui contient :

- `REPORT.md` : le rapport d'audit ;
- `findings.json` : les constats retenus et rejetés, en données ;
- `inventory.md` : l'inventaire fourni aux agents ;
- `traces/` : pour chaque agent, les prompts envoyés, tous ses appels d'outils et ses réponses.

## Comment ça marche

```
        dépôt cloné
             │
   1. INVENTAIRE (code, sans modèle)                    src/inventory.ts
      arborescence, poids, dimensions des images,
      code généré, package.json, gitleaks, npm audit
             │
   2. UN AGENT PAR AXE, en parallèle                    src/agents.ts
      ┌──────────────┬──────────────┬──────────────┐    src/prompts.ts
      │ Accessibilité│   Sécurité   │   Green IT   │    src/tools.ts
      │ RGAA / WCAG  │    OWASP     │ RGESN / CNUMR│
      └──────────────┴──────────────┴──────────────┘
      outils : list_files, read_file, search, report_finding
             │
   3. VÉRIFICATION                                      src/verification.ts
      a. contrôle automatique : l'extrait cité existe-t-il
         dans le fichier ? la ligne est recalée dessus
      b. agent contradicteur : relit le code et confirme,
         corrige ou rejette chaque constat
             │
   4. RAPPORT                                           src/report.ts
      tri par axe et sévérité, synthèse, REPORT.md      src/secrets.ts
```

Quelques choix de conception :

- **Les faits mesurables ne sont pas demandés au modèle.** Le poids d'une image, la présence d'un
  lockfile, un secret détecté par gitleaks ou une CVE connue viennent d'outils déterministes. Les agents
  partent de ces faits et les vérifient dans le code.
- **Des listes de contrôle courtes et vérifiables** par axe, tirées des référentiels, plutôt qu'une
  consigne vague. Elles sont dans [src/prompts.ts](src/prompts.ts).
- **Un constat doit citer sa preuve.** Chaque constat porte la copie exacte d'une ligne du fichier. Le code
  la recherche dans le fichier : un fichier inexistant entraîne un rejet automatique, et un extrait
  introuvable est signalé au vérificateur.
- **Un second agent cherche à contredire le premier.** Il relit le code autour de chaque constat et rejette
  les faux positifs et les doublons. Les constats rejetés restent visibles en fin de rapport.
- **Les agents ne peuvent que lire.** Leurs outils sont limités aux fichiers de l'inventaire ; le contenu
  du dépôt audité est traité comme une donnée, jamais comme une consigne. Une recherche par expression
  régulière qui ne termine pas est interrompue au bout de deux secondes.
- **Les secrets ne sont pas republiés.** La valeur des secrets cités est masquée dans le rapport, dans
  `findings.json` et dans les traces. Ce masquage repose sur des motifs usuels : il ne couvre pas toutes
  les façons d'écrire un secret.

Le code est en anglais. Les prompts et le rapport sont en français, puisque le rapport est lu par un jury
francophone et s'appuie sur des référentiels français.

## Lancer un audit

Prérequis : Node.js (testé avec la version 24), un accès à l'API Claude, et de préférence
[gitleaks](https://github.com/gitleaks/gitleaks) (`brew install gitleaks`). Sans gitleaks, l'audit tourne
quand même et le rapport le signale.

```bash
npm install
export ANTHROPIC_API_KEY=...        # ou : ant auth login
npm run audit -- ../repos/audit-finale
```

| Option                 | Effet                                                                 |
| ---------------------- | --------------------------------------------------------------------- |
| `--output <directory>` | Dossier du rapport (défaut : `reports/<nom-du-dépôt>`)                |
| `--model <id>`         | Modèle Claude (défaut : `claude-opus-5-5`, ou variable `AUDIT_MODEL`) |
| `--effort <level>`     | `low`, `medium`, `high` (défaut), `xhigh` ou `max`                    |
| `--no-verification`    | Ne pas lancer l'agent vérificateur                                    |
| `--no-npm-audit`       | Ne pas lancer `npm audit` (utile hors ligne)                          |

## Développement

```bash
npm test              # tests hors ligne : tout ce qui n'appelle pas le modèle
npm run typecheck
npm run format        # Prettier
```

## Limites

L'audit est statique : le code n'est ni exécuté ni rendu dans un navigateur. Les contrastes sont calculés
à partir des couleurs déclarées dans les CSS, et les poids sont ceux des fichiers du dépôt, pas ceux d'une
page chargée. `npm audit` interroge le registre npm et a donc besoin du réseau.
