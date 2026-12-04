# Inventory — audit-02-api-node

Repository: audit-02-api-node (commit 1f7f724)
19 files, 16.0 kB in total (excluding .git and node_modules).

## Files
- .env — 230 B, 8 lines
- .env.example — 114 B, 8 lines
- .gitattributes — 60 B, 5 lines
- .gitignore — 20 B, 3 lines
- Dockerfile — 95 B, 9 lines
- exports/.gitkeep — 0 B, 1 lines
- package.json — 697 B, 28 lines
- README.md — 1.1 kB, 38 lines
- src/db.js — 1.1 kB, 43 lines
- src/jobs/rappels.js — 875 B, 27 lines
- src/middleware/authentification.js — 638 B, 21 lines
- src/routes/auth.js — 1.8 kB, 50 lines
- src/routes/export.js — 1.3 kB, 38 lines
- src/routes/reservations.js — 2.0 kB, 60 lines
- src/routes/salles.js — 1.2 kB, 40 lines
- src/server.js — 1.6 kB, 51 lines
- src/templates/confirmation.html — 1.1 kB, 32 lines
- src/utils/mail.js — 1.6 kB, 43 lines
- src/utils/preferences.js — 541 B, 18 lines

## npm manifests
- package.json (reservsalles-api) — lockfile MISSING
  - dependencies: body-parser@1.18.2, cookie-parser@1.4.3, cors@2.8.4, express@4.16.0, jsonwebtoken@8.5.0, lodash@4.17.11, moment@2.24.0, morgan@1.9.0, node-serialize@0.0.4, nodemailer@6.4.2, nodemon@2.0.2, request@2.88.0, serve-index@1.9.1, sqlite3@4.0.6
  - devDependencies: none

## gitleaks (secret detection)
No secret detected by gitleaks (which does not prove there is none).

## npm audit (known vulnerabilities of the dependencies)
Direct dependencies (declared in the package.json):
- body-parser <=1.20.8 — high — body-parser vulnerable to denial of service when url encoding is enabled; body-parser vulnerable to denial of service when invalid limit value silently disables size enforcement; body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body; via qs — fix: express@4.22.3 [package.json]
- cookie-parser 1.0.1 - 1.4.6 — low — via cookie — fix: cookie-parser@1.4.7 [package.json]
- express <=4.21.2 || 5.0.0-alpha.1 - 5.0.0 — high — express vulnerable to XSS via response.redirect(); Express.js Open Redirect in malformed URLs; via body-parser; via cookie — fix: express@4.22.3 [package.json]
- jsonwebtoken <=8.5.1 — high — jsonwebtoken unrestricted key type could lead to legacy keys usage ; jsonwebtoken's insecure implementation of key retrieval function could lead to Forgeable Public/Private Tokens from RSA to HMAC; jsonwebtoken vulnerable to signature validation bypass due to insecure default algorithm in jwt.verify() — fix: jsonwebtoken@9.0.3 (major version bump) [package.json]
- lodash <=4.17.23 — critical — Command Injection in lodash; Prototype Pollution in lodash; Regular Expression Denial of Service (ReDoS) in lodash; lodash vulnerable to Code Injection via `_.template` imports key names — fix: lodash@4.18.1 [package.json]
- moment <=2.29.3 — high — Path Traversal: 'dir/../../filename' in moment.locale; Moment.js vulnerable to Inefficient Regular Expression Complexity — fix: moment@2.31.0 [package.json]
- morgan <=1.12.0 — critical — Code Injection in morgan; morgan vulnerable to Log Forging via unneutralized control characters in :remote-user; morgan vulnerable to Log Forging via unescaped Unicode line separators; morgan vulnerable to Log Injection via unescaped double quote in quoted log fields — fix: morgan@1.12.1 [package.json]
- node-serialize * — critical — Code Execution through IIFE in node-serialize — no fix published [package.json]
- nodemailer <=10.1.3 — critical — Header injection in nodemailer; Command injection in nodemailer; nodemailer ReDoS when trying to send a specially crafted email; Nodemailer: Email to an unintended domain can occur due to Interpretation Conflict — fix: nodemailer@10.6.3 (major version bump) [package.json]
- nodemon 1.3.5 - 2.0.16 || 2.0.18 — moderate — via update-notifier — fix: nodemon@2.0.22 [package.json]
- request * — critical — Server-Side Request Forgery in Request; via form-data; via qs; via tough-cookie — fix: sqlite3@4.2.0 [package.json]
- sqlite3 2.2.0 - 5.0.2 — high — via node-pre-gyp; via request — fix: sqlite3@4.2.0 [package.json]
Vulnerable transitive dependencies (pulled by the previous ones): boxen (high), cookie (low), cross-spawn (critical), execa (high), form-data (critical), got (moderate), latest-version (moderate), node-pre-gyp (high), on-headers (low), package-json (moderate), path-to-regexp (high), qs (high), send (low), serve-static (low), tar (critical), term-size (high), tough-cookie (moderate), update-notifier (high), uuid (moderate).

## Accessibility pre-scan
Static pre-scan computed by code, for the accessibility agent. These are starting points: check each one in the file before reporting it, and look for what a static scan cannot see. Headings inside a template loop are counted once.

### Pages (templates assembled with their includes)
- src/templates/confirmation.html
  - <html lang>: MISSING (src/templates/confirmation.html:2)
  - <title>: MISSING
  - landmarks: none (no <main>)
  - headings: none; 0 h1
  - skip link as first link: no

### Elements and focus
- src/templates/confirmation.html:10 — img without alt — <img src="https://reservsalles.villebrune.example/img/logo-mairie.png"> has no alt attribute
- src/templates/confirmation.html:21 — unclear link text — <a> text "cliquez ici" does not make sense out of context

### Contrast (WCAG 1.4.3, computed from the declared CSS colors: 0 text/background pair(s) checked)
No pair below the required ratio.
