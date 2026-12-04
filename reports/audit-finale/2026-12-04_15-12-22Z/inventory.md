# Inventory — audit-finale

Repository: audit-finale (commit b2d17d7)
20 files, 6.36 MB in total (excluding .git and node_modules).

## Files
- .env — 155 B, 5 lines
- .gitattributes — 32 B, 3 lines
- .gitignore — 14 B, 2 lines
- db.js — 732 B, 15 lines
- package.json — 407 B, 19 lines
- public/css/style.css — 1.1 kB, 89 lines
- public/img/avatars/membre-1.png — 1.05 MB, binary, image 700×700 px
- public/img/avatars/membre-2.png — 1.22 MB, binary, image 700×700 px
- public/img/avatars/membre-3.png — 840.4 kB, binary, image 700×700 px
- public/img/campus.png — 3.25 MB, binary, image 1700×900 px
- public/img/logo.svg — 276 B, 2 lines
- public/js/carte.js — 748 B, 20 lines
- README.md — 293 B, 16 lines
- routes/compte.js — 1.2 kB, 37 lines
- routes/trajets.js — 2.1 kB, 58 lines
- server.js — 765 B, 31 lines
- views/index.ejs — 1.6 kB, 45 lines
- views/partials/entete.ejs — 830 B, 21 lines
- views/partials/pied.ejs — 177 B, 7 lines
- views/trajet.ejs — 1.2 kB, 35 lines

## npm manifests
- package.json (covoit-campus) — lockfile MISSING
  - dependencies: axios@0.27.2, dotenv@16.0.0, ejs@3.1.6, express@4.17.1, express-session@1.17.0, moment@2.29.3, sqlite3@5.0.2
  - devDependencies: none

## gitleaks (secret detection)
- .env:2 — generic-api-key — Detected a Generic API Key, potentially exposing access to various services and sensitive operations.

## gitleaks on the git history (secrets removed but still in the history)
No removed secret found in the history.

## semgrep (static analysis of the code)
Leads to check in the code, not findings: a rule can match safe code, and several rules can match the same line for one problem. semgrep misses what its rules do not describe (it follows no data across files). Each line gives the place, the rule and what it is about: read the code there.
- routes/trajets.js:23 — code-string-concat (ERROR, confidence HIGH; OWASP A03:2021 - Injection, CWE-95)
- routes/trajets.js:23 — eval-detected (WARNING, confidence LOW; OWASP A03:2021 - Injection, CWE-95)
- server.js:8 — express-check-csurf-middleware-usage (INFO, confidence LOW; OWASP A01:2021 - Broken Access Control, CWE-352)
- server.js:13 — express-cookie-session-default-name (WARNING, confidence MEDIUM; OWASP A04:2021 - Insecure Design, CWE-522)
- server.js:13 — express-cookie-session-no-domain (WARNING, confidence MEDIUM; OWASP A04:2021 - Insecure Design, CWE-522)
- server.js:13 — express-cookie-session-no-expires (WARNING, confidence MEDIUM; OWASP A04:2021 - Insecure Design, CWE-522)
- server.js:13 — express-cookie-session-no-httponly (WARNING, confidence MEDIUM; OWASP A04:2021 - Insecure Design, CWE-522)
- server.js:13 — express-cookie-session-no-path (WARNING, confidence MEDIUM; OWASP A04:2021 - Insecure Design, CWE-522)
- server.js:13 — express-cookie-session-no-secure (WARNING, confidence MEDIUM; OWASP A04:2021 - Insecure Design, CWE-522)
- views/trajet.ejs:22 — template-explicit-unescape (WARNING, confidence LOW; OWASP A03:2021 - Injection, CWE-79)

## npm audit (known vulnerabilities of the dependencies)
Direct dependencies (declared in the package.json):
- axios <=0.33.0 — high — Axios Cross-Site Request Forgery Vulnerability; axios Requests Vulnerable To Possible SSRF and Credential Leakage via Absolute URL; Axios has a NO_PROXY Hostname Normalization Bypass that Leads to SSRF; Axios: Authentication Bypass via Prototype Pollution Gadget in `validateStatus` Merge Strategy — fix: axios@1.22.0 (major version bump) [package.json]
- ejs <=3.1.9 — critical — ejs template injection vulnerability; ejs lacks certain pollution protection — fix: ejs@3.1.10 [package.json]
- express <=4.21.2 || 5.0.0-alpha.1 - 5.0.0 — high — express vulnerable to XSS via response.redirect(); Express.js Open Redirect in malformed URLs; via body-parser; via cookie — fix: express@4.22.3 [package.json]
- express-session 1.0.1 - 1.18.1 — low — via cookie; via on-headers — fix: express-session@1.19.0 [package.json]
- moment 2.18.0 - 2.30.1 — high — Moment.js vulnerable to Inefficient Regular Expression Complexity; moment vulnerable to Path Traversal via crafted non-string locale name — fix: moment@2.31.0 [package.json]
- sqlite3 2.2.0 - 5.1.7 — high — Denial-of-Service when binding invalid parameters in sqlite3; sqlite vulnerable to code execution due to Object coercion; via node-gyp; via node-pre-gyp — fix: sqlite3@5.1.7 [package.json]
Vulnerable transitive dependencies, by the declared dependency that pulls them:
- express: body-parser (high), cookie (low), path-to-regexp (high), qs (high), send (low), serve-static (low) [package.json]
- express-session: cookie (low), on-headers (low) [package.json]
- axios: form-data (critical) [package.json]
- sqlite3: form-data (critical), node-gyp (high), node-pre-gyp (high), qs (high), request (critical), semver (high), tar (critical), tough-cookie (moderate), uuid (moderate) [package.json]

## Dependency health (npm registry, deps.dev and OSV: deprecated, abandoned, and libraries outside package.json)
### Deprecated packages (npm registry)
None.

### Possibly abandoned: no release for 5 years or more (npm registry and deps.dev; a lead to confirm, not a finding: a stable package can go years without a release)
None.

### Libraries loaded outside package.json (CDN or copied into the repository; npm audit does not see them)
- leaflet 1.9.4 — CDN at views/partials/entete.ejs:7 — no known vulnerability (OSV)
- @fortawesome/fontawesome-free 6.5.1 — CDN at views/partials/entete.ejs:8 — no known vulnerability (OSV) — latest 7.3.1

## Accessibility pre-scan
Static pre-scan computed by code, for the accessibility agent. These are starting points: check each one in the file before reporting it, and look for what a static scan cannot see. Headings inside a template loop are counted once.

### Pages (templates assembled with their includes)
- views/index.ejs (assembled with views/partials/entete.ejs, views/partials/pied.ejs)
  - <html lang>: MISSING (views/partials/entete.ejs:2)
  - <title>: "Covoit'Campus"
  - landmarks: header, nav, main, footer
  - headings: h1 → h3 → h2; 1 h1; skipped levels: h1 → h3 at views/index.ejs:27
  - skip link as first link: no
- views/trajet.ejs (assembled with views/partials/entete.ejs, views/partials/pied.ejs)
  - <html lang>: MISSING (views/partials/entete.ejs:2)
  - <title>: "Covoit'Campus"
  - landmarks: header, nav, main, footer
  - headings: h1 → h2; 1 h1
  - skip link as first link: no

### Elements and focus
- public/css/style.css:76 — focus indicator removed — "button:focus, .bouton:focus, a:focus" sets outline: 0 with no replacement style in the same rule
- public/css/style.css:87 — small text — ".pied" sets a font size of 0.75rem (12px with a 16px base): text this small is hard to read for people with low vision, use at least 0.875rem (14px)
- public/js/carte.js:7 — content updated automatically — setInterval runs every 2 s: if it moves or changes visible content (carousel, scores, list, status), users need a control to pause, stop or hide it (WCAG 2.2.2), and the changes must not steal focus; check such a control exists
- views/index.ejs:9 — form field without label — <input type="text" name="ville"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Ville de départ")
- views/index.ejs:10 — form field without label — <select name="filtre"> has no <label for>, wrapping label, aria-label or aria-labelledby
- views/index.ejs:19 — information conveyed by color only — empty <p class="message-erreur"> whose only content is a background color (.message-erreur #e53935 at public/css/style.css:81): if it carries information (status, availability, error), it has no text alternative
- views/index.ejs:25 — img without alt — <img src="/public/img/avatars/<%= t.avatar %>"> has no alt attribute
- views/index.ejs:29 — unclear link text — <a> text "Voir" does not make sense out of context
- views/partials/entete.ejs:6 — same title on several pages — <title>Covoit'Campus</title> is the same on 2 pages (views/index.ejs, views/trajet.ejs): the title does not tell users of a screen reader or of tabs which page they are on
- views/partials/entete.ejs:16 — a without accessible name — <a> has no text, no image alt and no aria-label (icon only: fa-solid fa-car)
- views/partials/entete.ejs:17 — a without accessible name — <a> has no text, no image alt and no aria-label (icon only: fa-solid fa-user)
- views/trajet.ejs:8 — dynamic content not announced — <div id="places"> has its content or state changed by a script (public/js/carte.js:12) but has no aria-live or live role: screen reader users are not told it changed
- views/trajet.ejs:10 — information conveyed by color only — empty <span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"> whose only content is a background color (.place.libre #4caf50 at public/css/style.css:58; .place.prise #e53935 at public/css/style.css:62): if it carries information (status, availability, error), it has no text alternative
- views/trajet.ejs:14 — link used as a button — <a href="#" onclick>: an action exposed as a link
- views/trajet.ejs:16 — iframe without title — <iframe src="https://www.openstreetmap.org/export/embed.html?…"> has no title
- views/trajet.ejs:28 — personal data field without autocomplete — <input name="auteur"> asks for personal data but has no autocomplete attribute: add autocomplete="name" so that it can be filled in automatically

### Contrast (WCAG 1.4.3, computed from the declared CSS colors: 4 text/background pair(s) checked)
Failing, background declared in the CSS (reliable):
- public/css/style.css:69 — ".bouton" — text #ffffff on #8bc34a (background of the same rule) — 2.10:1, required 4.5:1
Failing if the background is the assumed one: the element has no background of its own, so find in the markup the element it sits on (parent with a background color or an image) before reporting:
- public/css/style.css:45 — ".details" — text #a8a8a8 on #ffffff (no background declared, browser white) — 2.38:1, required 4.5:1

## Security facts (computed by code and given to the Security agent only: leads to check in the code, not findings)

### Express routes (full path, middleware in front of the handler, warnings)
- POST /compte/connexion — routes/compte.js:11 — middleware: none — ⚠ no rate limit on this route
- POST /compte/mot-de-passe-oublie — routes/compte.js:21 — middleware: none — ⚠ no rate limit on this route
- POST /compte/:id/profil — routes/compte.js:27 — middleware: none — ⚠ no authentication middleware (the handler reads the user: check it refuses anonymous calls)
- GET / — routes/trajets.js:15 — middleware: none
- GET /trajet/:id — routes/trajets.js:33 — middleware: none
- POST /trajet/:id/commentaire — routes/trajets.js:44 — middleware: none — ⚠ no authentication middleware or check
- GET /api/places/:id — routes/trajets.js:51 — middleware: none

### Server settings
- Security headers: no helmet() and no explicit CSP, HSTS or X-Frame-Options header.
- Session at server.js:13 — app.use(session({ — hardcoded fallback secret, cookie without secure: true, httpOnly: false, no sameSite
- Rate limiting: none found (login and password reset can be brute-forced).
- CSRF: cookie-based authentication without a CSRF token or a sameSite strict/lax cookie.
- Static files at server.js:12 — app.use(express.static(__dirname)); — serves the project root: source code, .env and database files can be downloaded

### SQL built from strings (concatenation or template literal)
- routes/trajets.js:17 — const sql = "SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " + — uses `ville` (from req.query, line 16)

### Code evaluation and deserialization
- routes/trajets.js:23 — liste = lignes.filter(function (trajet) { return eval(req.query.filtre); }); — user input on this line (req.query)

### Unescaped template output
- views/trajet.ejs:22 — <p><%- c.texte %></p>

### Weak hashing or randomness
- routes/compte.js:8 — return crypto.createHash("sha1").update(mdp).digest("hex"); — MD5/SHA-1: broken for passwords and signatures
- routes/compte.js:22 — const jeton = Math.random().toString(36).slice(2, 10); — Math.random is predictable: use crypto.randomBytes / randomUUID for secrets

### Credentials written in the files (gitleaks does not see them all)
- .env:2 — SESSION_SECRET=cov************ — .env is not excluded by .gitignore: if it is committed, the secret is public, rotate it
- server.js:14 — secret: process.env.SESSION_SECRET || "cov************", — fallback `SESSION_SECRET` || literal: the service starts with a value anyone can read in the code; fail at startup when the variable is missing

## Green IT facts (computed by code and given to the Green IT agent only: leads to check in the code, not findings)

### Heavy assets (≥ 100.0 kB)
- public/img/campus.png — 3.25 MB, 1700×900 px
- public/img/avatars/membre-2.png — 1.22 MB, 700×700 px
- public/img/avatars/membre-1.png — 1.05 MB, 700×700 px
- public/img/avatars/membre-3.png — 840.4 kB, 700×700 px

### Dependency usage (import sites, and uses of the imported name in that file; "uses not counted": named or side-effect import, count them in the file)
- axios: imported at routes/trajets.js:2 (1 use) [HTTP client: fetch is native in browsers and in Node.js 18+]
- dotenv: imported at server.js:1 (uses not counted)
- ejs: never imported in the code (may still be used indirectly: view engine, CLI, config, plugin, script tag — check before reporting)
- express: imported at routes/compte.js:1 (1 use), routes/trajets.js:1 (1 use), server.js:3 (4 uses)
- express-session: imported at server.js:4 (1 use)
- moment: imported at routes/trajets.js:3 (1 use) [heavy (about 70 kB min+gz with locales), in maintenance mode: Intl.DateTimeFormat or a light library]
- sqlite3: imported at db.js:1 (1 use)

### Third-party resources loaded by pages and style sheets
- views/partials/entete.ejs:7 — https://unpkg.com/leaflet@1.9.4/dist/leaflet.css [not minified] [shared template: loaded on every page]
- views/partials/entete.ejs:8 — https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css [not minified, every Font Awesome icon] [shared template: loaded on every page]
- views/partials/entete.ejs:10 — https://unpkg.com/leaflet@1.9.4/dist/leaflet.js [not minified] [shared template: loaded on every page]
- views/trajet.ejs:16 — https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13

### Server delivery
- Express: no compression middleware found (compression(), or compression done by a reverse proxy?).
- Express static files at server.js:12: no maxAge/Cache-Control option — app.use(express.static(__dirname));

### Periodic timers (setInterval)
- public/js/carte.js:7 — setInterval every 2000 ms, no clearInterval in the file: setInterval(function () {

### Await, network, database or DOM calls inside a loop
- routes/trajets.js:25 — loop at line 25, call at line 26: trajet.position = await coordonnees(trajet.depart);

### SQL SELECT without LIMIT (and not a lookup by id/email)
- routes/trajets.js:17 — const sql = "SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
- routes/trajets.js:38 — db.all("SELECT * FROM commentaires WHERE trajet_id = ?", [trajet.id], function (err2, commentaires) {

### Full page reloads
- public/js/carte.js:18 — fetch("/api/reserver/" + id, { method: "POST" }).then(function () { location.reload(); });

### Iframes without loading="lazy"
- views/trajet.ejs:16 — <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>

### Images without dimensions, or list images without lazy loading
- views/index.ejs:4 — no width/height: <img src="/public/img/campus.png" alt="Parking du campus de Beaulieu au petit matin">
- views/index.ejs:25 — no width/height, templated src without loading="lazy": <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
- views/trajet.ejs:4 — no width/height, templated src without loading="lazy": <img src="/public/img/avatars/<%= trajet.avatar %>" alt="" class="avatar-grand">

### Weight of each page (at most: local files loaded by one visit, includes followed, every background of the style sheets it loads counted)
- views/index.ejs — 4.47 MB of local files (heaviest: public/img/campus.png 3.25 MB, public/img/avatars/membre-2.png 1.22 MB per item of a list), 3 third-party resource(s), includes views/partials/entete.ejs, views/partials/pied.ejs
- views/trajet.ejs — 1.22 MB of local files (heaviest: public/img/avatars/membre-2.png 1.22 MB per item of a list), 4 third-party resource(s), includes views/partials/entete.ejs, views/partials/pied.ejs

### Images much larger than their display size
- views/index.ejs:25 — public/img/avatars/membre-2.png (and 2 other files of its folder): 700×700 px, 1.22 MB, displayed 48px wide, 48px high (.avatar in public/css/style.css:38) → about 14.6× too large

### Elements hidden in CSS (display: none) but used by scripts
- .carte-fond hidden at public/css/style.css:21, used at: public/js/carte.js:2 var carte = L.map("carte-fond").setView([48.1173, -1.6383], 15);

### Delivery chain (Docker, web server, CI, build output, sessions)
- server.js:15 — session written on every request or for every visitor: resave: true,
- server.js:16 — session written on every request or for every visitor: saveUninitialized: true,
