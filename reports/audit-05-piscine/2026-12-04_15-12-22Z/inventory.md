# Inventory — audit-05-piscine

Repository: audit-05-piscine (commit 27b258a)
19 files, 15.4 kB in total (excluding .git and node_modules).

## Files
- .env.example — 217 B, 6 lines
- .gitattributes — 32 B, 3 lines
- .gitignore — 25 B, 4 lines
- package.json — 649 B, 28 lines
- public/css/style.css — 1.6 kB, 117 lines
- public/img/logo.svg — 283 B, 2 lines
- public/img/plan.svg — 551 B, 2 lines
- public/img/vague.svg — 198 B, 2 lines
- public/index.html — 2.9 kB, 82 lines
- public/js/app.js — 2.2 kB, 59 lines
- public/mentions.html — 623 B, 18 lines
- README.md — 374 B, 23 lines
- scripts/initialiser.js — 886 B, 16 lines
- src/db.js — 169 B, 7 lines
- src/middleware/authentification.js — 508 B, 16 lines
- src/routes/auth.js — 1.1 kB, 28 lines
- src/routes/creneaux.js — 1.7 kB, 42 lines
- src/server.js — 1.1 kB, 42 lines
- tests/creneaux.test.js — 397 B, 14 lines

## npm manifests
- package.json (piscine-tilleuls) — lockfile MISSING
  - dependencies: bcrypt@5.1.1, better-sqlite3@11.7.0, compression@1.7.5, express@4.21.2, express-rate-limit@7.4.1, helmet@8.0.0, jsonwebtoken@9.0.2
  - devDependencies: eslint@9.17.0

## gitleaks (secret detection)
- .env.example:4 — generic-api-key — Detected a Generic API Key, potentially exposing access to various services and sensitive operations.

## gitleaks on the git history (secrets removed but still in the history)
No removed secret found in the history.

## semgrep (static analysis of the code)
Leads to check in the code, not findings: a rule can match safe code, and several rules can match the same line for one problem. semgrep misses what its rules do not describe (it follows no data across files). Each line gives the place, the rule and what it is about: read the code there.
- scripts/initialiser.js:13 — detected-bcrypt-hash (ERROR, confidence LOW; OWASP A07:2021 - Identification and Authentication Failures, CWE-798)
- src/server.js:14 — express-check-csurf-middleware-usage (INFO, confidence LOW; OWASP A01:2021 - Broken Access Control, CWE-352)
- src/server.js:23 — cors-misconfiguration (WARNING, confidence MEDIUM; OWASP A07:2021 - Identification and Authentication Failures, CWE-346)

## npm audit (known vulnerabilities of the dependencies)
Direct dependencies (declared in the package.json):
- compression <=1.8.1 — high — compression vulnerable to Denial of Service via memory leak on premature response close; via on-headers — fix: compression@1.8.2 [package.json]
- eslint 9.10.0 - 9.26.0 — low — via @eslint/plugin-kit — fix: eslint@9.39.5 [package.json]
- express 4.0.0-rc1 - 4.22.2 || 5.0.0-alpha.1 - 5.0.1 — high — via body-parser; via path-to-regexp; via qs — fix: express@4.22.3 [package.json]
Vulnerable transitive dependencies, by the declared dependency that pulls them:
- eslint: @eslint/plugin-kit (low) [package.json]
- bcrypt (not flagged by npm audit itself): @mapbox/node-pre-gyp (high), tar (critical) [package.json]
- express: body-parser (high), path-to-regexp (high), qs (moderate) [package.json]
- express-rate-limit (not flagged by npm audit itself): body-parser (high), path-to-regexp (high), qs (moderate) [package.json]
- compression: on-headers (low) [package.json]

## Dependency health (npm registry, deps.dev and OSV: deprecated, abandoned, and libraries outside package.json)
### Deprecated packages (npm registry)
- eslint 9.17.0 — package.json:25 — deprecated: "This version is no longer supported. Please see https://eslint.org/version-support for other options."

### Possibly abandoned: no release for 5 years or more (npm registry and deps.dev; a lead to confirm, not a finding: a stable package can go years without a release)
None.

### Libraries loaded outside package.json (CDN or copied into the repository; npm audit does not see them)
None found.

## Accessibility pre-scan
Static pre-scan computed by code, for the accessibility agent. These are starting points: check each one in the file before reporting it, and look for what a static scan cannot see. Headings inside a template loop are counted once.

### Pages (templates assembled with their includes)
- public/index.html
  - <html lang>: "fr" (public/index.html:2)
  - <title>: "Piscine des Tilleuls — horaires et affluence"
  - landmarks: header, nav, main, footer
  - headings: h1 → h2 → h2 → h2 → h2; 1 h1
  - skip link as first link: yes
- public/mentions.html
  - <html lang>: "fr" (public/mentions.html:2)
  - <title>: "Mentions légales — Piscine des Tilleuls"
  - landmarks: main
  - headings: h1; 1 h1
  - skip link as first link: no

### Elements and focus
- public/index.html:61 — dynamic content not announced — <ul id="liste-creneaux"> has its content or state changed by a script (public/js/app.js:23) but has no aria-live or live role: screen reader users are not told it changed
- public/index.html:68 — img without alt — <img src="img/plan.svg"> has no alt attribute

### Contrast (WCAG 1.4.3, computed from the declared CSS colors: 5 text/background pair(s) checked)
No pair below the required ratio.

## Security facts (computed by code and given to the Security agent only: leads to check in the code, not findings)

### Express routes (full path, middleware in front of the handler, warnings)
- POST /api/auth/connexion — src/routes/auth.js:11 — middleware: limiteur
- GET /api/creneaux — src/routes/creneaux.js:9 — middleware: none
- GET /api/creneaux/affluence — src/routes/creneaux.js:20 — middleware: none
- POST /api/creneaux/:id/reservation — src/routes/creneaux.js:34 — middleware: authentifier — ⚠ takes an id and reads the logged-in user, but no ownership or role comparison was found: possible IDOR

### Server settings
- Security headers: helmet() or explicit headers found (check which ones).
- Rate limiting: found at src/routes/auth.js:4, src/routes/auth.js:8.

### SQL built from strings (concatenation or template literal)
- src/routes/creneaux.js:12 — const creneaux = db — uses `colonne` (from req.query, line 10)

### Credentials written in the files (gitleaks does not see them all)
- tests/creneaux.test.js:4 — const FIXTURE = { email: "nag************", motDePasse: "tes************" }; — literal assigned to `motDePasse`: move it to an environment variable or a secret store

## Green IT facts (computed by code and given to the Green IT agent only: leads to check in the code, not findings)

### Heavy assets (≥ 100.0 kB)
None.

### Dependency usage (import sites, and uses of the imported name in that file; "uses not counted": named or side-effect import, count them in the file)
- bcrypt: imported at src/routes/auth.js:2 (1 use)
- better-sqlite3: imported at src/db.js:1 (1 use)
- compression: imported at src/server.js:3 (1 use)
- express: imported at src/routes/auth.js:1 (2 uses), src/routes/creneaux.js:1 (1 use), src/server.js:1 (3 uses)
- express-rate-limit: imported at src/routes/auth.js:4 (1 use)
- helmet: imported at src/server.js:2 (1 use)
- jsonwebtoken: imported at src/middleware/authentification.js:1 (1 use), src/routes/auth.js:3 (1 use)
- eslint (dev): never imported in the code (may still be used indirectly: view engine, CLI, config, plugin, script tag — check before reporting)

### Third-party resources loaded by pages and style sheets
None.

### Server delivery
- Express: a compression middleware is used (good practice already present).
- Express static files at src/server.js:29: HTTP cache configured (good practice already present) — app.use(express.static(path.join(__dirname, "../public"), { maxAge: "7d" }));

### Periodic timers (setInterval)
- public/js/app.js:58 — setInterval every 60 * 1000 ms, no clearInterval in the file: setInterval(chargerAffluence, 60 * 1000);

### Images without dimensions, or list images without lazy loading
- public/index.html:43 — no width/height: <img src="img/vague.svg" alt="" class="separateur">

### Weight of each page (at most: local files loaded by one visit, includes followed, every background of the style sheets it loads counted)
- public/index.html — 4.8 kB of local files, 0 third-party resource(s)
- public/mentions.html — 1.6 kB of local files, 0 third-party resource(s)

### Delivery chain (Docker, web server, CI, build output, sessions)
Nothing detected.
