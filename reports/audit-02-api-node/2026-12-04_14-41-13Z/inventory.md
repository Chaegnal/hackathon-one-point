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
Not run: gitleaks is not installed on this machine.

## gitleaks on the git history (secrets removed but still in the history)
Not run: gitleaks is not installed on this machine.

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
Vulnerable transitive dependencies, by the declared dependency that pulls them:
- nodemon: boxen (high), cross-spawn (critical), execa (high), got (moderate), latest-version (moderate), package-json (moderate), term-size (high), update-notifier (high) [package.json]
- cookie-parser: cookie (low) [package.json]
- express: cookie (low), path-to-regexp (high), qs (high), send (low), serve-static (low) [package.json]
- request: form-data (critical), qs (high), tough-cookie (moderate), uuid (moderate) [package.json]
- sqlite3: form-data (critical), node-pre-gyp (high), qs (high), tar (critical), tough-cookie (moderate), uuid (moderate) [package.json]
- morgan: on-headers (low) [package.json]
- body-parser: qs (high) [package.json]

## Dependency health (npm registry, deps.dev and OSV: deprecated, abandoned, and libraries outside package.json)
### Deprecated packages (npm registry)
- request 2.88.0 — package.json:23 — deprecated: "request has been deprecated, see https://github.com/request/request/issues/3142"

### Possibly abandoned: no release for 5 years or more (npm registry and deps.dev; a lead to confirm, not a finding: a stable package can go years without a release)
- node-serialize 0.0.4 — package.json:20 — last release 0.0.4 on 2014-05-26 (12 years ago)

### Libraries loaded outside package.json (CDN or copied into the repository; npm audit does not see them)
None found.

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
- src/templates/confirmation.html:25 — small text — "td[style]" sets a font size of 10px: text this small is hard to read for people with low vision, use at least 0.875rem (14px)

### Contrast (WCAG 1.4.3, computed from the declared CSS colors: 2 text/background pair(s) checked)
Failing, background declared in the CSS (reliable):
- src/templates/confirmation.html:25 — "td[style]" — text #bbbbbb on #ffffff (background of the ancestor rule "table[style]") — 1.92:1, required 4.5:1

## Security facts (computed by code and given to the Security agent only: leads to check in the code, not findings)

### Express routes (full path, middleware in front of the handler, warnings)
- POST /api/auth/register — src/routes/auth.js:14 — middleware: preferences.lire — ⚠ no rate limit on this route
- POST /api/auth/login — src/routes/auth.js:27 — middleware: preferences.lire — ⚠ no rate limit on this route
- POST /api/auth/mot-de-passe-oublie — src/routes/auth.js:43 — middleware: preferences.lire — ⚠ no rate limit on this route
- GET /api/export/archive — src/routes/export.js:14 — middleware: preferences.lire, authentifier, exigerAdmin
- GET /api/export/fichier — src/routes/export.js:31 — middleware: preferences.lire, authentifier, exigerAdmin
- GET /api/reservations/:id — src/routes/reservations.js:11 — middleware: preferences.lire, authentifier — ⚠ takes an id but never reads the logged-in user: possible IDOR
- POST /api/reservations — src/routes/reservations.js:19 — middleware: preferences.lire, authentifier
- PUT /api/reservations/:id — src/routes/reservations.js:36 — middleware: preferences.lire, authentifier — ⚠ takes an id but never reads the logged-in user: possible IDOR
- DELETE /api/reservations/:id — src/routes/reservations.js:52 — middleware: preferences.lire, authentifier — ⚠ takes an id but never reads the logged-in user: possible IDOR
- GET /api/salles — src/routes/salles.js:8 — middleware: preferences.lire
- GET /api/salles/recherche — src/routes/salles.js:23 — middleware: preferences.lire
- GET /api/salles/:id — src/routes/salles.js:31 — middleware: preferences.lire
- GET /api/sante — src/server.js:35 — middleware: preferences.lire

### Server settings
- Security headers: no helmet() and no explicit CSP, HSTS or X-Frame-Options header.
- CORS at src/server.js:21 — app.use(cors({ origin: "*", credentials: true })); — open to every origin, with credentials
- Rate limiting: none found (login and password reset can be brute-forced).
- Directory listing at src/server.js:28 — app.use("/exports", express.static(path.join(__dirname, "../exports")), serveIndex(path.join(__dirname, "../exports")));
- Request body limit of 50 MB at src/server.js:23 — app.use(bodyParser.json({ limit: "50mb" })); — large bodies make denial of service cheap
- Request body limit of 50 MB at src/server.js:24 — app.use(bodyParser.urlencoded({ extended: true, limit: "50mb" })); — large bodies make denial of service cheap

### SQL built from strings (concatenation or template literal)
- src/routes/auth.js:29 — const sql = "SELECT * FROM utilisateurs WHERE email = '" + email + "' AND mot_de_passe = '" + hacher(motDePasse) + "'"; — uses `email` (from req.body, line 15)
- src/routes/salles.js:25 — db.all("SELECT * FROM salles WHERE nom LIKE '%" + q + "%'", function (err, salles) { — uses `q` (from req.query, line 24)
- src/routes/salles.js:14 — db.all("SELECT * FROM reservations WHERE salle_id = " + salle.id, function (err2, resas) { — no tracked input on this line: check where the values come from

### System commands
- src/routes/export.js:24 — exec("cd " + DOSSIER + " && zip " + nom + ".zip " + nom + ".csv", function (err2) { — uses `nom` (from req.query, line 15)

### Code evaluation and deserialization
- src/utils/preferences.js:8 — req.preferences = serialize.unserialize(brut); — uses `brut` (from req.cookies, line 7)

### File paths built from the request
- src/routes/export.js:23 — fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv); — uses `nom` (from req.query, line 15)
- src/routes/export.js:32 — const fichier = path.join(DOSSIER, req.query.nom); — user input on this line (req.query)
- src/routes/export.js:33 — const contenu = fs.readFileSync(fichier); — uses `fichier` (from req.query, line 32)

### Errors sent to the client
- src/server.js:41 — res.status(500).json({ erreur: err.message, pile: err.stack });

### Weak hashing or randomness
- src/routes/auth.js:11 — return crypto.createHash("md5").update(motDePasse).digest("hex"); — MD5/SHA-1: broken for passwords and signatures

### JWT usage
- src/middleware/authentification.js:8 — const charge = jwt.decode(jeton); — jwt.decode does not check the signature: it must not be used to authenticate
- src/routes/auth.js:38 — const jeton = jwt.sign({ id: utilisateur.id, email: utilisateur.email, role: utilisateur.role }, SECRET); — no expiresIn in the next 12 lines: the token may never expire

### Request body used as a whole
- src/routes/reservations.js:40 — const maj = Object.assign(resa, req.body); — the whole request body is used: a client can set fields such as role or id

## Green IT facts (computed by code and given to the Green IT agent only: leads to check in the code, not findings)

### Heavy assets (≥ 100.0 kB)
None.

### Dependency usage (import sites, and uses of the imported name in that file; "uses not counted": named or side-effect import, count them in the file)
- body-parser: imported at src/server.js:4 (2 uses) [built into Express 4.16+ (express.json(), express.urlencoded())]
- cookie-parser: imported at src/server.js:5 (1 use)
- cors: imported at src/server.js:6 (1 use)
- express: imported at src/routes/auth.js:1 (1 use), src/routes/export.js:1 (1 use), src/routes/reservations.js:1 (1 use), src/routes/salles.js:1 (1 use), src/server.js:3 (2 uses)
- jsonwebtoken: imported at src/middleware/authentification.js:1 (1 use), src/routes/auth.js:3 (1 use)
- lodash: imported at src/routes/salles.js:2 (1 use) [full library (about 70 kB min) usually used for a few functions: native Array/Object methods]
- moment: imported at src/jobs/rappels.js:1 (2 uses), src/routes/reservations.js:2 (2 uses) [heavy (about 70 kB min+gz with locales), in maintenance mode: Intl.DateTimeFormat or a light library]
- morgan: imported at src/server.js:7 (1 use)
- node-serialize: imported at src/utils/preferences.js:1 (2 uses)
- nodemailer: imported at src/utils/mail.js:3 (1 use)
- nodemon: never imported in the code (may still be used indirectly: view engine, CLI, config, plugin, script tag — check before reporting)
- request: never imported in the code (may still be used indirectly: view engine, CLI, config, plugin, script tag — check before reporting) [deprecated since 2020: fetch]
- serve-index: imported at src/server.js:8 (1 use)
- sqlite3: imported at src/db.js:1 (1 use)

### Third-party resources loaded by pages and style sheets
- src/templates/confirmation.html:10 — https://reservsalles.villebrune.example/img/logo-mairie.png

### Server delivery
- Express: no compression middleware found (compression(), or compression done by a reverse proxy?).
- Express static files at src/server.js:28: no maxAge/Cache-Control option — app.use("/exports", express.static(path.join(__dirname, "../exports")), serveIndex(path.join(__dirname, "../exports")));

### Periodic timers (setInterval)
- src/jobs/rappels.js:23 — [server-side job] setInterval every 10 * 1000 ms, no clearInterval in the file: setInterval(verifier, 10 * 1000);

### Await, network, database or DOM calls inside a loop
- src/jobs/rappels.js:9 — loop at line 9, call at line 10: db.get("SELECT * FROM utilisateurs WHERE id = ?", [resa.utilisateur_id], function (err2, utilisateur) {
- src/routes/salles.js:13 — loop at line 13, call at line 14: db.all("SELECT * FROM reservations WHERE salle_id = " + salle.id, function (err2, resas) {

### SQL SELECT without LIMIT (and not a lookup by id/email)
- src/jobs/rappels.js:7 — db.all("SELECT * FROM reservations", function (err, resas) {
- src/routes/auth.js:29 — const sql = "SELECT * FROM utilisateurs WHERE email = '" + email + "' AND mot_de_passe = '" + hacher(motDePasse) + "'";
- src/routes/export.js:16 — db.all("SELECT * FROM reservations", function (err, lignes) {
- src/routes/salles.js:9 — db.all("SELECT * FROM salles", function (err, salles) {
- src/routes/salles.js:14 — db.all("SELECT * FROM reservations WHERE salle_id = " + salle.id, function (err2, resas) {
- src/routes/salles.js:25 — db.all("SELECT * FROM salles WHERE nom LIKE '%" + q + "%'", function (err, salles) {

### Synchronous file system calls
- src/routes/export.js:23 — fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv);
- src/routes/export.js:33 — const contenu = fs.readFileSync(fichier);
- src/utils/mail.js:26 — const modele = fs.readFileSync(path.join(__dirname, "../templates/confirmation.html"), "utf8");

### Images without dimensions, or list images without lazy loading
- src/templates/confirmation.html:10 — no width/height: <img src="https://reservsalles.villebrune.example/img/logo-mairie.png" width="180">

### Weight of each page (at most: local files loaded by one visit, includes followed, every background of the style sheets it loads counted)
- src/templates/confirmation.html — 0 B of local files, 1 third-party resource(s)

### Delivery chain (Docker, web server, CI, build output, sessions)
- Dockerfile:1 — unpinned tag (latest), full base image (not slim/alpine/distroless): FROM node:latest
- Dockerfile — single stage build: build tools and sources end up in the image
- Dockerfile:5 — devDependencies installed in the image: RUN npm install
- Dockerfile:8 — the container runs a development server: CMD ["npm", "run", "dev"]
- Dockerfile — no .dockerignore: COPY . . sends the whole repository to the build
- package.json — nodemon is a development tool declared in dependencies (installed in production)
- src/server.js:23 — request body limit of 50 MB: app.use(bodyParser.json({ limit: "50mb" }));
- src/server.js:24 — request body limit of 50 MB: app.use(bodyParser.urlencoded({ extended: true, limit: "50mb" }));
