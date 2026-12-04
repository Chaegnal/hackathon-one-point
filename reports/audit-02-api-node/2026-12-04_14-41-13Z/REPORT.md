# Audit report — audit-02-api-node

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-02-api-node` (commit `1f7f724`) — 19 files.  
> Generated on 2026-12-04 at 14:41 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 0 | 5 | 4 | **9** |
| Security | 11 | 19 | 9 | **39** |
| Green IT | 1 | 5 | 8 | **14** |
| **Total** | **12** | **29** | **21** | **62** |

The repository is in critical condition: real secrets are committed, and authentication, SQL injection and command injection let anyone bypass login or read server files. Accessibility issues are real but secondary, and the largest green IT gains come from the reminder job and room queries.

**Where to start:**

1. Rotate the leaked JWT secret and SMTP password, and exclude .env from git (SEC-01, SEC-12).
2. Remove node-serialize from the prefs cookie path, and upgrade nodemailer (SEC-02, SEC-03, SEC-11).
3. Verify JWT signatures with jwt.verify and fix the login SQL injection (SEC-04, SEC-05).
4. Check reservation ownership and whitelist fields before updates (SEC-08, SEC-26).
5. Stop public export listing and validate the nom parameter against shell and path injection (SEC-10, SEC-06, SEC-07).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🟠 Major | Email HTML has no lang attribute | `src/templates/confirmation.html:2` |
| A11Y-02 | 🟠 Major | Logo image has no alt attribute in the confirmation email | `src/templates/confirmation.html:10` |
| A11Y-03 | 🟠 Major | Order status shown only by an orange colour dot | `src/templates/confirmation.html:18` |
| A11Y-04 | 🟠 Major | Status colour dot has 2.19:1 contrast against white | `src/templates/confirmation.html:18` |
| A11Y-05 | 🟠 Major | Footer text grey #bbbbbb on white fails contrast (1.92:1) | `src/templates/confirmation.html:25` |
| A11Y-06 | 🟡 Minor | Email has no document title | `src/templates/confirmation.html:3` |
| A11Y-07 | 🟡 Minor | Email title is a styled paragraph, not a heading | `src/templates/confirmation.html:15` |
| A11Y-08 | 🟡 Minor | Link text "cliquez ici" is not descriptive | `src/templates/confirmation.html:21` |
| A11Y-09 | 🟡 Minor | Footer text is 10px | `src/templates/confirmation.html:25` |
| SEC-01 | 🔴 Critical | Real secrets committed in .env (JWT secret, SMTP password) | `.env:3` |
| SEC-02 | 🔴 Critical | node-serialize 0.0.4 allows remote code execution, no fix exists | `package.json:20` |
| SEC-03 | 🔴 Critical | nodemailer 6.4.2 has critical header and command injection flaws | `package.json:21` |
| SEC-04 | 🔴 Critical | JWT read with jwt.decode: signature never checked | `src/middleware/authentification.js:8` |
| SEC-05 | 🔴 Critical | SQL injection in login query (authentication bypass) | `src/routes/auth.js:29` |
| SEC-06 | 🔴 Critical | OS command injection in archive export | `src/routes/export.js:24` |
| SEC-07 | 🔴 Critical | Path traversal: any server file can be read and exports can be written outside the folder | `src/routes/export.js:32` |
| SEC-08 | 🔴 Critical | Reservations readable, changed and deleted by any user (IDOR) | `src/routes/reservations.js:12` |
| SEC-09 | 🔴 Critical | SQL injection in room search | `src/routes/salles.js:25` |
| SEC-10 | 🔴 Critical | Export folder served publicly with directory listing | `src/server.js:28` |
| SEC-11 | 🔴 Critical | Remote code execution through node-serialize on the prefs cookie | `src/utils/preferences.js:8` |
| SEC-12 | 🟠 Major | Docker image copies the real .env with secrets | `Dockerfile:4` |
| SEC-13 | 🟠 Major | body-parser 1.18.2 has known denial-of-service flaws | `package.json:12` |
| SEC-14 | 🟠 Major | express 4.16.0 has known XSS, open redirect and dependency flaws | `package.json:15` |
| SEC-15 | 🟠 Major | jsonwebtoken 8.5.0 allows signature bypass | `package.json:16` |
| SEC-16 | 🟠 Major | lodash 4.17.11 has critical command and code injection flaws | `package.json:17` |
| SEC-17 | 🟠 Major | moment 2.24.0 has path traversal and ReDoS flaws | `package.json:18` |
| SEC-18 | 🟠 Major | morgan 1.9.0 has critical code injection and log forging flaws | `package.json:19` |
| SEC-19 | 🟠 Major | request 2.88.0 is deprecated, vulnerable and unused | `package.json:23` |
| SEC-20 | 🟠 Major | sqlite3 4.0.6 has high and critical transitive flaws | `package.json:25` |
| SEC-21 | 🟠 Major | Hardcoded fallback JWT secret | `src/routes/auth.js:8` |
| SEC-22 | 🟠 Major | Passwords hashed with unsalted MD5 | `src/routes/auth.js:11` |
| SEC-23 | 🟠 Major | No rate limit on login, registration or password reset | `src/routes/auth.js:27` |
| SEC-24 | 🟠 Major | JWT issued without expiration | `src/routes/auth.js:38` |
| SEC-25 | 🟠 Major | Login response returns the password hash | `src/routes/auth.js:39` |
| SEC-26 | 🟠 Major | Mass assignment: client can set status, fee and owner of a booking | `src/routes/reservations.js:40` |
| SEC-27 | 🟠 Major | Request bodies accepted up to 50 MB | `src/server.js:23` |
| SEC-28 | 🟠 Major | Stack trace and error message sent to the client | `src/server.js:41` |
| SEC-29 | 🟠 Major | Hardcoded fallback SMTP password | `src/utils/mail.js:10` |
| SEC-30 | 🟠 Major | Plain-text password written to the logs at registration | `src/utils/mail.js:20` |
| SEC-31 | 🟡 Minor | No lockfile committed | repository |
| SEC-32 | 🟡 Minor | Unpinned base image node:latest | `Dockerfile:1` |
| SEC-33 | 🟡 Minor | Container runs as root with the dev server | `Dockerfile:8` |
| SEC-34 | 🟡 Minor | cookie-parser 1.4.3 has a known cookie vulnerability | `package.json:13` |
| SEC-35 | 🟡 Minor | nodemon 2.0.2 is vulnerable and sits in production dependencies | `package.json:22` |
| SEC-36 | 🟡 Minor | Login error reveals whether an e-mail has an account | `src/routes/auth.js:34` |
| SEC-37 | 🟡 Minor | No security headers (helmet, CSP, HSTS) | `src/server.js:19` |
| SEC-38 | 🟡 Minor | CORS open to every origin with credentials | `src/server.js:21` |
| SEC-39 | 🟡 Minor | SMTP may send the password without TLS | `src/utils/mail.js:7` |
| GREEN-01 | 🔴 Critical | One user query per reservation inside the reminder job | `src/jobs/rappels.js:10` |
| GREEN-02 | 🟠 Major | Full node:latest image, unpinned, single stage with dev tools | `Dockerfile:1` |
| GREEN-03 | 🟠 Major | Reminder job scans the whole table every 10 seconds, forever | `src/jobs/rappels.js:23` |
| GREEN-04 | 🟠 Major | Whole reservations table loaded and written in one blocking step | `src/routes/export.js:16` |
| GREEN-05 | 🟠 Major | One reservation query per room on every room list request | `src/routes/salles.js:14` |
| GREEN-06 | 🟠 Major | Room list embeds every past reservation with all columns | `src/routes/salles.js:15` |
| GREEN-07 | 🟡 Minor | Sources copied before npm install, no .dockerignore | `Dockerfile:4` |
| GREEN-08 | 🟡 Minor | Container starts the nodemon dev server instead of the app | `Dockerfile:8` |
| GREEN-09 | 🟡 Minor | request declared but never used, and deprecated | `package.json:23` |
| GREEN-10 | 🟡 Minor | No index on reservations.salle_id | `src/db.js:27` |
| GREEN-11 | 🟡 Minor | Export file read whole into memory, synchronously | `src/routes/export.js:33` |
| GREEN-12 | 🟡 Minor | Full lodash library imported for one sort call | `src/routes/salles.js:17` |
| GREEN-13 | 🟡 Minor | API responses are sent without gzip or brotli compression | `src/server.js:19` |
| GREEN-14 | 🟡 Minor | Email template read from disk on every confirmation | `src/utils/mail.js:26` |

## Accessibility — 9 findings

### A11Y-01 · 🟠 Major · Email HTML has no lang attribute

- **Extract** · [`src/templates/confirmation.html:2`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/templates/confirmation.html#L2)

  ```html
  <html>
  ```
- **Finding:** The French content has no language declared. Screen readers may read it with the wrong voice and pronunciation.
- **Fix:**

  ```html
  <html lang="fr">
  ```
- **Rule:** RGAA 8.3 / WCAG 3.1.1
- **Verification:** confirmed by review — Line 2 is a bare html tag with no lang attribute, while the email content is French.

### A11Y-02 · 🟠 Major · Logo image has no alt attribute in the confirmation email

- **Extract** · [`src/templates/confirmation.html:10`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/templates/confirmation.html#L10)

  ```html
  <img src="https://reservsalles.villebrune.example/img/logo-mairie.png" width="180">
  ```
- **Finding:** The city logo identifies the sender and has no alt. Screen reader users hear the file name or nothing. Affects blind and low-vision users of the confirmation email.
- **Fix:**

  ```html
  <img src="https://reservsalles.villebrune.example/img/logo-mairie.png" width="180" alt="Mairie de Villebrune">`
  ```

  Use alt="" only if the footer text is judged to give the same information. Otherwise keep a text alternative.
- **Rule:** RGAA 1.1 / WCAG 1.1.1
- **Verification:** confirmed by review — Line 10 is an img with no alt attribute; the logo is a sender identity image, and the sender name appears only in the footer, so the alternative is missing.

### A11Y-03 · 🟠 Major · Order status shown only by an orange colour dot

- **Extract** · [`src/templates/confirmation.html:18`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/templates/confirmation.html#L18)

  ```html
  <span style="display:inline-block;width:12px;height:12px;background:#f39c12;"></span>
  ```
- **Finding:** The status is an empty orange square with the label "Statut de la demande" and no status word. Users who cannot see colour cannot know the status.
- **Fix:**

  ```html
  <span aria-hidden="true" style="display:inline-block;width:12px;height:12px;background:#b35f00;"></span>
  Statut de la demande : en attente de validation
  ```

  Replace line 19 with the second line. The status is then given in text, and the dot is hidden from assistive tech.
- **Rule:** RGAA 3.1 / WCAG 1.4.1
- **Verification:** confirmed by review — Lines 18-19 show the status only as an empty coloured span followed by the label; no status word conveys the state, so the information is colour-only.

### A11Y-04 · 🟠 Major · Status colour dot has 2.19:1 contrast against white

- **Extract** · [`src/templates/confirmation.html:18`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/templates/confirmation.html#L18)

  ```html
  <span style="display:inline-block;width:12px;height:12px;background:#f39c12;"></span>
  ```
- **Finding:** The status dot #f39c12 on the white background is 2.19:1, below 3:1. It is the only visual status indicator, so it is needed to understand the content.
- **Fix:**

  ```html
  <span aria-hidden="true" style="display:inline-block;width:12px;height:12px;background:#b35f00;"></span>
  ```

  #b35f00 on white gives about 4.6:1. The text added by the colour-only fix also carries the status.
- **Rule:** RGAA 3.3 / WCAG 1.4.11
- **Verification:** confirmed by review — The dot #f39c12 on #ffffff computes to about 2.19:1, below the 3:1 non-text threshold, and it is the only status indicator; distinct from the colour-only finding A11Y-03.

### A11Y-05 · 🟠 Major · Footer text grey #bbbbbb on white fails contrast (1.92:1)

- **Extract** · [`src/templates/confirmation.html:25`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/templates/confirmation.html#L25)

  ```html
  <td style="padding:16px 24px;color:#bbbbbb;font-size:10px;">
  ```
- **Finding:** Footer text #bbbbbb sits on the white table background (#ffffff). Contrast is 1.92:1, below 4.5:1. Hard to read for low-vision users.
- **Fix:**

  ```html
  <td style="padding:16px 24px;color:#595959;font-size:10px;">
  ```

  #595959 on white gives about 7:1. Keep the font-size fix from the next finding on the same line.
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Verification:** confirmed by review — Footer td on the white table uses #bbbbbb; computed contrast is about 1.92:1, well below 4.5:1, and #595959 gives about 7:1.

### A11Y-06 · 🟡 Minor · Email has no document title

- **Extract** · [`src/templates/confirmation.html:3`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/templates/confirmation.html#L3)

  ```html
  <head>
  ```
- **Finding:** The HTML document has no title element. Mail clients and assistive tools that use the title to name the document get nothing.
- **Fix:**

  ```html
  <title>Réservation enregistrée</title>
  ```

  Insert this line in the head, after the meta charset line.
- **Rule:** RGAA 8.5 / WCAG 2.4.2
- **Verification:** confirmed by review — The head (lines 3-5) contains only a meta charset; no title element exists anywhere in the document.

### A11Y-07 · 🟡 Minor · Email title is a styled paragraph, not a heading

- **Extract** · [`src/templates/confirmation.html:15`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/templates/confirmation.html#L15)

  ```html
  <p style="font-size:20px;font-weight:bold;">Réservation n°{{numero}}</p>
  ```
- **Finding:** The main title of the email is a bold paragraph, so screen reader users cannot jump to it. The email has no heading at all.
- **Fix:**

  ```html
  <h1 style="font-size:20px;font-weight:bold;margin:0 0 16px;">Réservation n°{{numero}}</h1>
  ```

  Keep the same visual style. Adjust the margin if the layout shifts.
- **Rule:** RGAA 9.1 / WCAG 1.3.1
- **Verification:** confirmed by review — Line 15 renders the email title as a styled p with no heading element anywhere in the template, so heading navigation is impossible.

### A11Y-08 · 🟡 Minor · Link text "cliquez ici" is not descriptive

- **Extract** · [`src/templates/confirmation.html:21`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/templates/confirmation.html#L21)

  ```html
  <p>Pour suivre ou annuler votre demande, <a href="https://reservsalles.villebrune.example/mes-reservations">cliquez ici</a>.</p>
  ```
- **Finding:** The link text "cliquez ici" says nothing about the target when read out of context, for example in a list of links.
- **Fix:**

  ```html
  <p>Pour suivre ou annuler votre demande, <a href="https://reservsalles.villebrune.example/mes-reservations">consultez vos réservations</a>.</p>
  ```
- **Rule:** RGAA 6.1 / WCAG 2.4.4
- **Verification:** confirmed by review — Line 21 link text is "cliquez ici", which is unclear out of context; this is a minor descriptive-link deviation.

### A11Y-09 · 🟡 Minor · Footer text is 10px

- **Extract** · [`src/templates/confirmation.html:25`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/templates/confirmation.html#L25)

  ```html
  <td style="padding:16px 24px;color:#bbbbbb;font-size:10px;">
  ```
- **Finding:** Footer text is 10px, which is hard to read for many users. Text of 12px or less should be avoided.
- **Fix:**

  ```html
  <td style="padding:16px 24px;color:#595959;font-size:14px;">
  ```

  Apply together with the contrast fix on the same line.
- **Rule:** Good practice (no WCAG criterion)
- **Verification:** confirmed by review — Line 25 sets font-size:10px on the footer text, which is 12px or less; this is a distinct problem from the contrast issue.

## Security — 39 findings

### SEC-01 · 🔴 Critical · Real secrets committed in .env (JWT secret, SMTP password)

- **Extract** · [`.env:3`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/.env#L3)

  ```ini
  JWT_SECRET=vB9************
  ```
- **Finding:** The real JWT secret and SMTP password (line 6) are in a file that .gitignore does not exclude. Anyone with the repo can forge tokens and use the mail account.
- **Fix:**

  ```sh
  git rm --cached .env && echo ".env" >> .gitignore
  ```

  Then rotate JWT_SECRET and SMTP_PASSWORD, since they stay in git history. Keep only .env.example in the repo.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Checked .env: line 3 holds a real-looking JWT_SECRET and line 6 an SMTP password; .gitignore only excludes node_modules/ and data/, so .env is not excluded.

### SEC-02 · 🔴 Critical · node-serialize 0.0.4 allows remote code execution, no fix exists

- **Extract** · [`package.json:20`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/package.json#L20)

  ```json
  "node-serialize": "0.0.4",
  ```
- **Finding:** npm audit flags code execution through an IIFE, with no fixed version. The package was last released in 2014. It is used in src/utils/preferences.js on cookie input.
- **Fix:** Delete this line after preferences.js stops using serialize (see the deserialization finding).
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — preferences.js calls serialize.unserialize on the base64 prefs cookie with no check, an unauthenticated path to code execution, and node-serialize has no fix.

### SEC-03 · 🔴 Critical · nodemailer 6.4.2 has critical header and command injection flaws

- **Extract** · [`package.json:21`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/package.json#L21)

  ```json
  "nodemailer": "6.4.2",
  ```
- **Finding:** npm audit flags critical header injection and command injection. Used directly in src/utils/mail.js, where the reset link and recipient come from user input.
- **Fix:**

  ```json
  "nodemailer": "10.6.3",
  ```

  Major bump. Check the createTransport options in src/utils/mail.js against the new version's docs.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — mail.js passes user-supplied email into the nodemailer "to" field from register and password reset, and nodemailer 6.4.2 is in the critical range per npm audit.

### SEC-04 · 🔴 Critical · JWT read with jwt.decode: signature never checked

- **Extract** · [`src/middleware/authentification.js:8`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/middleware/authentification.js#L8)

  ```js
  const charge = jwt.decode(jeton);
  ```
- **Finding:** Any unsigned token with role "admin" passes. This opens reservations, exports and the admin routes to anyone, with no login.
- **Fix:**

  ```js
  let charge;
  try {
    charge = jwt.verify(jeton, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (err) {
    return res.status(401).json({ erreur: "Jet***********" });
  }
  ```

  jwt.verify checks the signature and expiry. Pin the algorithm so "none" is refused.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 8 uses jwt.decode, which never checks the signature; exigerAdmin trusts req.utilisateur.role, so a forged admin token is accepted.

### SEC-05 · 🔴 Critical · SQL injection in login query (authentication bypass)

- **Extract** · [`src/routes/auth.js:29`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/auth.js#L29)

  ```js
  const sql = "SELECT * FROM utilisateurs WHERE email = '" + email + "' AND mot_de_passe = '" + hacher(motDePasse) + "'";
  ```
- **Finding:** The e-mail from req.body is concatenated into SQL. An attacker can log in as any user, such as an admin, without a password.
- **Fix:**

  ```js
  const sql = "SELECT * FROM utilisateurs WHERE email = ? AND mot_de_passe = ?";
  db.get(sql, [email, hacher(motDePasse)], function (err, utilisateur) {
  ```

  Replace the next line (db.get(sql, function...) with this one. It becomes a bound parameter query. Also update it when the hash changes (see the MD5 finding).
- **Rule:** OWASP A03:2021 – Injection
- **Verification:** confirmed by review — Line 29 concatenates the req.body email directly into the SQL login query with no escaping, so an injected e-mail can bypass authentication; the proposed parameterised fix is valid.

### SEC-06 · 🔴 Critical · OS command injection in archive export

- **Extract** · [`src/routes/export.js:24`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/export.js#L24)

  ```js
  exec("cd " + DOSSIER + " && zip " + nom + ".zip " + nom + ".csv", function (err2) {
  ```
- **Finding:** The nom query value goes into a shell command. A value such as "x;id" runs arbitrary commands on the server. The route is reachable with a forged admin token.
- **Fix:**

  ```js
  execFile("zip", [nom + ".zip", nom + ".csv"], { cwd: DOSSIER }, function (err2) {
  ```

  Change line 4 to const { execFile } = require("child_process"); and validate nom with /^[A-Za-z0-9_-]{1,64}$/ on line 15.
- **Rule:** OWASP A03:2021 – Injection
- **Verification:** confirmed by review — Line 24 concatenates the unsanitized req.query.nom into a shell string; authentifier uses jwt.decode without signature check, so a forged admin token reaches it.

### SEC-07 · 🔴 Critical · Path traversal: any server file can be read and exports can be written outside the folder

- **Extract** · [`src/routes/export.js:32`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/export.js#L32)

  ```js
  const fichier = path.join(DOSSIER, req.query.nom);
  ```
- **Finding:** A nom such as ../.env reads any file on the server, including secrets. The write on line 23 has the same flaw, from nom on line 15. Admin check is bypassed by the decode bug.
- **Fix:**

  ```js
  const fichier = path.join(DOSSIER, path.basename(String(req.query.nom || "")));
  ```

  Also apply path.basename to nom on line 15, which feeds the write on line 23.
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review — path.join(DOSSIER, req.query.nom) with no basename check allows ../ traversal to read files like .env; the admin gate relies on unverified jwt.decode in authentification.js.

### SEC-08 · 🔴 Critical · Reservations readable, changed and deleted by any user (IDOR)

- **Extract** · [`src/routes/reservations.js:12`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/reservations.js#L12)

  ```js
  db.get("SELECT * FROM reservations WHERE id = ?", [req.params.id], function (err, resa) {
  ```
- **Finding:** GET, PUT and DELETE by id never check the owner. Any logged-in association can read, change or cancel another association's booking. Also lines 37 and 53.
- **Fix:**

  ```js
  db.get("SELECT * FROM reservations WHERE id = ? AND utilisateur_id = ?", [req.params.id, req.utilisateur.id], function (err, resa) {
  ```

  Apply the same owner filter to the queries on lines 37 and 53 (DELETE: add AND utilisateur_id = ? to the WHERE). Keep an explicit admin branch if admins must see all bookings.
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review — Verified: GET, PUT (line 37) and DELETE (line 53) query by id only with no owner check, and any authenticated user can reach them. Note authentifier uses jwt.decode without signature verification, so req.utilisateur.id is forgeable and the owner filter is only as strong as that middleware.

### SEC-09 · 🔴 Critical · SQL injection in room search

- **Extract** · [`src/routes/salles.js:25`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/salles.js#L25)

  ```js
  db.all("SELECT * FROM salles WHERE nom LIKE '%" + q + "%'", function (err, salles) {
  ```
- **Finding:** The query parameter q is concatenated into SQL on a public route. A UNION payload can read the utilisateurs table, including password hashes.
- **Fix:**

  ```js
  db.all("SELECT * FROM salles WHERE nom LIKE ?", ["%" + q + "%"], function (err, salles) {
  ```

  The wildcards stay in the bound value, so the search behaves the same.
- **Rule:** OWASP A03:2021 – Injection
- **Verification:** confirmed by review — Line 25 concatenates req.query.q into SQL on the /api/salles/recherche route, which is mounted in server.js with no authentication middleware.

### SEC-10 · 🔴 Critical · Export folder served publicly with directory listing

- **Extract** · [`src/server.js:28`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/server.js#L28)

  ```js
  app.use("/exports", express.static(path.join(__dirname, "../exports")), serveIndex(path.join(__dirname, "../exports")));
  ```
- **Finding:** Anyone can list and download all reservation exports without logging in. The files hold booking data: user ids, purposes, dates and fees.
- **Fix:**

  ```js
  // exports are downloaded only through the authenticated /api/export routes
  ```

  Delete the static and serve-index middleware. Remove serve-index from package.json too.
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review — Line 28 serves ../exports with serve-index and no auth; routes/export.js writes booking CSVs (user ids, motifs, tarifs) into that folder, so listing and download are unauthenticated.

### SEC-11 · 🔴 Critical · Remote code execution through node-serialize on the prefs cookie

- **Extract** · [`src/utils/preferences.js:8`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/utils/preferences.js#L8)

  ```js
  req.preferences = serialize.unserialize(brut);
  ```
- **Finding:** The prefs cookie is decoded and passed to node-serialize unserialize on every request, before any auth. A crafted cookie runs code on the server.
- **Fix:**

  ```js
  function lire(req, res, next) {
    req.preferences = { langue: "fr", vue: "mois" };
    if (req.cookies && req.cookies.prefs) {
      try {
        const brut = Buffer.from(req.cookies.prefs, "base64").toString();
        const parsed = JSON.parse(brut);
        if (parsed && typeof parsed === "object") req.preferences = parsed;
      } catch (err) {
        // cookie invalide : préférences par défaut conservées
      }
    }
    next();
  }

  function ecrire(res, prefs) {
    res.cookie("prefs", Buffer.from(JSON.stringify(prefs)).toString("base64"));
  }
  ```

  Also change ecrire to JSON.stringify, then remove the node-serialize dependency.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — Checked server.js: cookieParser then preferences.lire run as global middleware on every request, and line 8 passes the unsigned client cookie to node-serialize unserialize, which is a known code-execution sink.

### SEC-12 · 🟠 Major · Docker image copies the real .env with secrets

- **Extract** · [`Dockerfile:4`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/Dockerfile#L4)

  ```dockerfile
  COPY . .
  ```
- **Finding:** No .dockerignore exists, so the .env with the real JWT secret and SMTP password, plus the data folder, is baked into the image layers.
- **Fix:**

  ```dockerfile
  .env
  data
  node_modules
  .git
  ```

  Save as .dockerignore. Pass secrets at run time with docker run --env-file.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — No .dockerignore exists in the repo, and .gitignore does not exclude .env, so COPY . . bakes the real .env (JWT secret, SMTP password) into the image.

### SEC-13 · 🟠 Major · body-parser 1.18.2 has known denial-of-service flaws

- **Extract** · [`package.json:12`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/package.json#L12)

  ```json
  "body-parser": "1.18.2",
  ```
- **Finding:** npm audit flags high-severity denial-of-service issues in this version. It is used directly in src/server.js for every request body. It also pulls in a vulnerable qs.
- **Fix:**

  ```json
  "body-parser": "^2.0.0",
  ```

  Major bump: run the app and test a JSON and a form request. Alternatively upgrade express to 4.22.3, which brings a fixed body-parser.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — Line 12 pins body-parser 1.18.2, used in server.js on every request; npm audit lists body-parser <=1.20.8 as high.

### SEC-14 · 🟠 Major · express 4.16.0 has known XSS, open redirect and dependency flaws

- **Extract** · [`package.json:15`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/package.json#L15)

  ```json
  "express": "4.16.0",
  ```
- **Finding:** npm audit flags high-severity issues (XSS via redirect, open redirect, body-parser, qs and path-to-regexp). It is the core of the API.
- **Fix:**

  ```json
  "express": "4.22.3",
  ```

  Run npm install, then npm audit to confirm the transitive packages are fixed.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — express 4.16.0 is pinned at line 15 and is the app core; npm audit lists express <=4.21.2 as high with a fix in 4.22.3.

### SEC-15 · 🟠 Major · jsonwebtoken 8.5.0 allows signature bypass

- **Extract** · [`package.json:16`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/package.json#L16)

  ```json
  "jsonwebtoken": "8.5.0",
  ```
- **Finding:** npm audit flags high-severity flaws: signature validation bypass and key confusion. Used directly in src/routes/auth.js to sign tokens.
- **Fix:**

  ```json
  "jsonwebtoken": "9.0.3",
  ```

  Major bump. jwt.verify must now receive an algorithms list, as in the authentication fix.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — jsonwebtoken 8.5.0 at line 16 is used in auth.js to sign; npm audit lists <=8.5.1 as high, though the app never calls jwt.verify.

### SEC-16 · 🟠 Major · lodash 4.17.11 has critical command and code injection flaws

- **Extract** · [`package.json:17`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/package.json#L17)

  ```json
  "lodash": "4.17.11",
  ```
- **Finding:** npm audit flags critical command injection, prototype pollution and ReDoS. Used directly in src/routes/salles.js.
- **Fix:**

  ```json
  "lodash": "4.18.1",
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — The lodash version is vulnerable per npm audit, but salles.js only uses _.sortBy on fixed data, so no template, merge or ReDoS path is reachable; critical is overstated.

### SEC-17 · 🟠 Major · moment 2.24.0 has path traversal and ReDoS flaws

- **Extract** · [`package.json:18`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/package.json#L18)

  ```json
  "moment": "2.24.0",
  ```
- **Finding:** npm audit flags a high-severity path traversal in moment.locale and a ReDoS. Used directly in src/routes/reservations.js and src/jobs/rappels.js.
- **Fix:**

  ```json
  "moment": "2.31.0",
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — moment 2.24.0 is used in reservations.js to parse user-supplied debut/fin, which reaches the ReDoS range (<=2.29.3); the locale traversal is not reached but the finding stands at major.

### SEC-18 · 🟠 Major · morgan 1.9.0 has critical code injection and log forging flaws

- **Extract** · [`package.json:19`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/package.json#L19)

  ```json
  "morgan": "1.9.0",
  ```
- **Finding:** npm audit flags critical code injection and log injection. Used directly in src/server.js on every request.
- **Fix:**

  ```json
  "morgan": "1.12.1",
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — morgan is used only with the static "dev" format, which avoids the vulnerable custom-format and :remote-user paths, so the critical rating is overstated; the vulnerable version is still installed.

### SEC-19 · 🟠 Major · request 2.88.0 is deprecated, vulnerable and unused

- **Extract** · [`package.json:23`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/package.json#L23)

  ```json
  "request": "2.88.0",
  ```
- **Finding:** npm audit flags critical SSRF and form-data flaws. The package is deprecated and gets no security fixes. No file in src/ requires it, so it only adds risk.
- **Fix:** Delete this line. If an outbound HTTP call is needed later, use the built-in fetch.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — No file requires request (verified by search), so the critical SSRF is not reachable; the vulnerable deprecated package is still installed, so major rather than critical.

### SEC-20 · 🟠 Major · sqlite3 4.0.6 has high and critical transitive flaws

- **Extract** · [`package.json:25`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/package.json#L25)

  ```json
  "sqlite3": "4.0.6"
  ```
- **Finding:** npm audit flags high-severity issues in node-pre-gyp and tar (critical). Used directly in src/db.js. npm's suggested fix, 4.2.0, is still in the vulnerable range.
- **Fix:**

  ```json
  "sqlite3": "5.1.7"
  ```

  Major bump. Check it installs on the target Node version, and re-run npm audit.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — sqlite3 4.0.6 is used in db.js and npm audit lists sqlite3 2.2.0-5.0.2 as high via node-pre-gyp and tar; the 5.1.7 bump is outside the range.

### SEC-21 · 🟠 Major · Hardcoded fallback JWT secret

- **Extract** · [`src/routes/auth.js:8`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/auth.js#L8)

  ```js
  const SECRET = process.env.JWT_SECRET || "res************";
  ```
- **Finding:** If JWT_SECRET is unset, tokens are signed with a public default string. Anyone who reads the code can sign an admin token.
- **Fix:**

  ```js
  const SECRET = process.env.JWT_SECRET;
  if (!SECRET) throw new Error("JWT_SECRET is not set");
  ```

  Make the server refuse to start without the secret. Put the same check in authentification.js if it reads the secret there.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — The fallback literal "res************" is present at line 8 and no startup check exists in server.js; exploitation requires JWT_SECRET to be unset, so it is conditional and major rather than critical.

### SEC-22 · 🟠 Major · Passwords hashed with unsalted MD5

- **Extract** · [`src/routes/auth.js:11`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/auth.js#L11)

  ```js
  return crypto.createHash("md5").update(motDePasse).digest("hex");
  ```
- **Finding:** MD5 without salt is fast to crack. Any leak of the users table, such as via the SQL injection, exposes most passwords.
- **Fix:**

  ```js
  const bcrypt = require("bcrypt");

  function hacher(motDePasse) {
    return bcrypt.hashSync(motDePasse, 12);
  }

  router.post("/login", function (req, res, next) {
    const { email, motDePasse } = req.body;
    db.get("SELECT * FROM utilisateurs WHERE email = ?", [email], function (err, utilisateur) {
      if (err) return next(err);
      if (!utilisateur || !bcrypt.compareSync(motDePasse, utilisateur.mot_de_passe)) {
        return res.status(401).json({ erreur: "E-mail ou mot de passe incorrect" });
      }
      const jeton = jwt.sign({ id: utilisateur.id, email: utilisateur.email, role: utilisateur.role }, SECRET);
      res.json({ jeton, utilisateur });
    });
  });
  ```

  Add const bcrypt = require("bcrypt"). Login must fetch the row by e-mail and use bcrypt.compareSync. Rehash old MD5 hashes at next login.

  > ⚠️ **New dependency:** this fix adds `bcrypt` to the project.
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Verification:** confirmed by review — Line 11 hashes passwords with unsalted MD5, as stated. The proposed one-line fix alone would break login, which compares hacher() output in SQL, so the login logic must change too.

### SEC-23 · 🟠 Major · No rate limit on login, registration or password reset

- **Extract** · [`src/routes/auth.js:27`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/auth.js#L27)

  ```js
  router.post("/login", function (req, res, next) {
  ```
- **Finding:** Nothing limits attempts, so passwords can be brute-forced. The same applies to /register (line 14) and /mot-de-passe-oublie (line 43), which sends e-mails.
- **Fix:**

  ```js
  const rateLimit = require("express-rate-limit");

  const limiteAuth = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });
  // then add limiteAuth as second argument: router.post("/register", limiteAuth, ...), router.post("/login", limiteAuth, ...), router.post("/mot-de-passe-oublie", limiteAuth, ...)
  ```

  Add const rateLimit = require("express-rate-limit") at the top. Apply the limiter to the other two auth routes too.

  > ⚠️ **New dependency:** this fix adds `express-rate-limit` to the project.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — No rate limiter exists in the repo and server.js applies none, so /login, /register and /mot-de-passe-oublie are unthrottled. My first fix_code was malformed; corrected to the valid declarations.

### SEC-24 · 🟠 Major · JWT issued without expiration

- **Extract** · [`src/routes/auth.js:38`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/auth.js#L38)

  ```js
  const jeton = jwt.sign({ id: utilisateur.id, email: utilisateur.email, role: utilisateur.role }, SECRET);
  ```
- **Finding:** The token never expires. A stolen or leaked token, including an admin one, stays valid until the secret changes.
- **Fix:**

  ```js
  const jeton = jwt.sign({ id: utilisateur.id, email: utilisateur.email, role: utilisateur.role }, SECRET, { algorithm: "HS256", expiresIn: "2h" });
  ```

  Pick the lifetime the front end can handle. Also make the front end re-login on expiry.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — jwt.sign at line 38 has no expiresIn option, so the token never expires; the proposed options are valid for jsonwebtoken.

### SEC-25 · 🟠 Major · Login response returns the password hash

- **Extract** · [`src/routes/auth.js:39`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/auth.js#L39)

  ```js
  res.json({ jeton, utilisateur });
  ```
- **Finding:** The full user row, including mot_de_passe, is sent to the client. Only the id, e-mail, association and role are needed.
- **Fix:**

  ```js
  res.json({ jeton, utilisateur: { id: utilisateur.id, email: utilisateur.email, association: utilisateur.association, role: utilisateur.role } });
  ```
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review — The query at line 29 is SELECT *, so utilisateur includes mot_de_passe, and line 39 sends it whole in the JSON response.

### SEC-26 · 🟠 Major · Mass assignment: client can set status, fee and owner of a booking

- **Extract** · [`src/routes/reservations.js:40`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/reservations.js#L40)

  ```js
  const maj = Object.assign(resa, req.body);
  ```
- **Finding:** The whole body is merged into the record. A client can set statut to validated, set tarif to 0, or move the booking to another utilisateur_id.
- **Fix:**

  ```js
  const champs = ["salle_id", "debut", "fin", "motif"];
  const maj = Object.assign({}, resa);
  champs.forEach(function (champ) {
    if (req.body[champ] !== undefined) maj[champ] = req.body[champ];
  });
  ```

  Only the listed fields come from the client. statut, tarif and utilisateur_id are not writable by association users.
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review — Verified: Object.assign(resa, req.body) merges the whole body, and the UPDATE at line 42 writes maj.statut, maj.tarif and maj.utilisateur_id from it. The proposed fix would overwrite omitted fields with NULL, so I replaced it with a version that only copies the listed fields when present.

### SEC-27 · 🟠 Major · Request bodies accepted up to 50 MB

- **Extract** · [`src/server.js:23`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/server.js#L23)

  ```js
  app.use(bodyParser.json({ limit: "50mb" }));
  ```
- **Finding:** Anyone, logged in or not, can send 50 MB bodies to every route. This makes denial of service cheap. Line 24 has the same limit for form posts.
- **Fix:**

  ```js
  app.use(bodyParser.json({ limit: "100kb" }));
  app.use(bodyParser.urlencoded({ extended: true, limit: "100kb" }));
  ```

  Set the same lower limit on line 24 for urlencoded bodies. No route needs large payloads.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — Lines 23 and 24 both allow 50mb bodies for every route, with no route-specific limit, which makes cheap denial of service possible; the fix_code only changes line 23 though the note asks for line 24 too.

### SEC-28 · 🟠 Major · Stack trace and error message sent to the client

- **Extract** · [`src/server.js:41`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/server.js#L41)

  ```js
  res.status(500).json({ erreur: err.message, pile: err.stack });
  ```
- **Finding:** Every error returns the internal message and the full stack trace. This shows file paths, library versions and SQL details to attackers.
- **Fix:**

  ```js
  res.status(500).json({ erreur: "Erreur interne du serveur" });
  ```

  console.error(err) on the line above keeps the details in the server logs.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — The global error handler at line 41 returns err.message and err.stack to every client; it is the catch-all for all routes, so the leak is real.

### SEC-29 · 🟠 Major · Hardcoded fallback SMTP password

- **Extract** · [`src/utils/mail.js:10`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/utils/mail.js#L10)

  ```js
  pass: process.env.SMTP_PASSWORD || "Mai************",
  ```
- **Finding:** A real mail account password is hardcoded as fallback in the source. It is readable by anyone with the code and used whenever the variable is unset.
- **Fix:**

  ```js
  pass: process.env.SMTP_PASSWORD,
  ```

  Rotate the SMTP password. Fail at startup if SMTP_PASSWORD is missing.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 10 hardcodes the fallback "Mai************", the same value as the real .env entry, so the SMTP credential is exposed in source.

### SEC-30 · 🟠 Major · Plain-text password written to the logs at registration

- **Extract** · [`src/utils/mail.js:20`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/utils/mail.js#L20)

  ```js
  console.log("Nouveau compte :", JSON.stringify(utilisateur));
  ```
- **Finding:** The object includes motDePasse in clear, passed from auth.js line 21. Anyone with log access gets every new user's password.
- **Fix:**

  ```js
  console.log("Nouveau compte :", utilisateur.id);
  ```

  Also remove motDePasse from the object built in src/routes/auth.js line 21.
- **Rule:** OWASP A09:2021 – Security Logging and Monitoring Failures
- **Verification:** confirmed by review — Line 20 logs the whole user object, and auth.js line 21 puts the plaintext motDePasse into that object before calling bienvenue.

### SEC-31 · 🟡 Minor · No lockfile committed

- **Where:** repository as a whole
- **Finding:** There is no package-lock.json. Transitive dependencies are resolved fresh on each install, so builds differ and audits do not match what runs.
- **Fix:**

  ```sh
  npm install --package-lock-only && git add package-lock.json
  ```

  Then use npm ci in the Dockerfile.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — Listing shows no package-lock.json or yarn.lock, .gitignore does not exclude one, and the Dockerfile runs "npm install" rather than "npm ci", so transitive versions float.

### SEC-32 · 🟡 Minor · Unpinned base image node:latest

- **Extract** · [`Dockerfile:1`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/Dockerfile#L1)

  ```dockerfile
  FROM node:latest
  ```
- **Finding:** The base image changes with each new Node release. Builds are not reproducible and can break or pull in unreviewed changes.
- **Fix:**

  ```dockerfile
  FROM node:20-bookworm-slim
  ```

  Use the Node major the project targets. Pin a digest in production.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — Line 1 is FROM node:latest, an unpinned floating tag, so builds are not reproducible; the impact is low and the finding is accurate.

### SEC-33 · 🟡 Minor · Container runs as root with the dev server

- **Extract** · [`Dockerfile:8`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/Dockerfile#L8)

  ```dockerfile
  CMD ["npm", "run", "dev"]
  ```
- **Finding:** No USER is set, so the process runs as root. The image also starts nodemon (dev mode) instead of the production start script.
- **Fix:**

  ```dockerfile
  USER node
  CMD ["npm", "start"]
  ```

  The node user exists in official Node images. Use npm ci and copy the lockfile once it is committed.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — The Dockerfile has no USER instruction, so the process runs as root, and line 8 starts npm run dev (nodemon) instead of the production start script.

### SEC-34 · 🟡 Minor · cookie-parser 1.4.3 has a known cookie vulnerability

- **Extract** · [`package.json:13`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/package.json#L13)

  ```json
  "cookie-parser": "1.4.3",
  ```
- **Finding:** npm audit flags a low-severity flaw through the cookie package. Used directly in src/server.js to read the prefs cookie.
- **Fix:**

  ```json
  "cookie-parser": "1.4.7",
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — cookie-parser 1.4.3 is pinned at line 13 and used in server.js; npm audit lists 1.0.1-1.4.6 as low severity.

### SEC-35 · 🟡 Minor · nodemon 2.0.2 is vulnerable and sits in production dependencies

- **Extract** · [`package.json:22`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/package.json#L22)

  ```json
  "nodemon": "2.0.2",
  ```
- **Finding:** npm audit flags moderate and high issues through update-notifier and cross-spawn. It is a dev tool, yet it is in dependencies and started by the Dockerfile.
- **Fix:**

  ```json
  "nodemon": "2.0.22",
  ```

  Better: move it to devDependencies and stop using it in the Dockerfile.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — nodemon 2.0.2 sits in dependencies and the Dockerfile runs it via npm run dev; its flagged issues are in transitive dev-tool packages not reached by user input.

### SEC-36 · 🟡 Minor · Login error reveals whether an e-mail has an account

- **Extract** · [`src/routes/auth.js:34`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/auth.js#L34)

  ```js
  res.status(401).json({ erreur: existe ? "Mot de passe incorrect" : "Aucun compte pour cet e-mail" });
  ```
- **Finding:** Two different messages let an attacker list registered e-mails. The second query on line 33 exists only for this.
- **Fix:**

  ```js
  if (!utilisateur) {
    return res.status(401).json({ erreur: "E-mail ou mot de passe incorrect" });
  }
  ```

  Remove the second db.get on line 33 with it.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 34 returns different messages depending on whether the e-mail exists, enabling account enumeration; the proposed fix alone leaves the now-unused second query on line 33, so the whole block should be replaced.

### SEC-37 · 🟡 Minor · No security headers (helmet, CSP, HSTS)

- **Extract** · [`src/server.js:19`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/server.js#L19)

  ```js
  const app = express();
  ```
- **Finding:** No helmet or equivalent. The API and the directory listing have no X-Content-Type-Options, frame or HSTS headers.
- **Fix:**

  ```js
  const helmet = require("helmet");
  const app = express();
  app.use(helmet());
  ```

  Add const helmet = require("helmet") at the top of the file.

  > ⚠️ **New dependency:** this fix adds `helmet` to the project.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — No helmet or equivalent header middleware appears in server.js or package.json; the missing security headers are real, though the impact is low for a JSON API.

### SEC-38 · 🟡 Minor · CORS open to every origin with credentials

- **Extract** · [`src/server.js:21`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/server.js#L21)

  ```js
  app.use(cors({ origin: "*", credentials: true }));
  ```
- **Finding:** Any website can call the API from a browser, and the cookie setting shows the intent to allow credentials. Only the web app's origin should be allowed.
- **Fix:**

  ```js
  app.use(cors({ origin: ["https://reservsalles.villebrune.example"], credentials: true }));
  ```

  Use the real front-end origin. Read it from an env variable if there are several environments.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Line 21 sets origin "*" with credentials true, a misconfiguration; but auth uses a Bearer header (not cookies) and browsers refuse credentialed wildcard responses, so the real impact is limited, lowering it to minor.

### SEC-39 · 🟡 Minor · SMTP may send the password without TLS

- **Extract** · [`src/utils/mail.js:7`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/utils/mail.js#L7)

  ```js
  port: 587,
  ```
- **Finding:** Port 587 uses STARTTLS only if the server offers it. Without requireTLS, the SMTP login can go in clear text.
- **Fix:**

  ```js
  requireTLS: true,
  ```

  Add this line under the port line in the transport options.
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Verification:** confirmed by review — Port 587 with no requireTLS on line 7 means nodemailer uses opportunistic STARTTLS, so credentials can go in clear if the server does not offer TLS.

## Green IT — 14 findings

### GREEN-01 · 🔴 Critical · One user query per reservation inside the reminder job

- **Extract** · [`src/jobs/rappels.js:10`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/jobs/rappels.js#L10)

  ```js
  db.get("SELECT * FROM utilisateurs WHERE id = ?", [resa.utilisateur_id], function (err2, utilisateur) {
  ```
- **Finding:** Every 10 s, each reservation in the full table triggers a separate user lookup (N+1). Reminders need one JOIN over the unsent reservations due in 24 h.
- **Fix:**

  ```js
  function verifier() {
    const maintenant = new Date();
    const dans24h = new Date(maintenant.getTime() + 24 * 3600 * 1000);
    const sql = "SELECT r.*, u.email FROM reservations r JOIN utilisateurs u ON u.id = r.utilisateur_id " +
      "WHERE r.rappel_envoye = 0 AND r.debut > ? AND r.debut <= ?";
    db.all(sql, [maintenant.toISOString(), dans24h.toISOString()], function (err, resas) {
      if (err) return console.error(err);
      resas.forEach(function (resa) {
        mail.rappel(resa.email, resa);
        db.run("UPDATE reservations SET rappel_envoye = 1 WHERE id = ?", [resa.id]);
      });
    });
  }
  ```

  Replaces lines 6-20. Remove the moment import (line 1) with it. Stored dates are ISO strings, so text comparison works.
- **Rule:** CNUMR BP: efficient database queries, no query inside a loop (number not verified)
- **Verification:** confirmed by review — Confirmed: lines 7-10 run SELECT * on all reservations, then one db.get per row on every 10 s tick, so queries grow with table size. The fix is valid: rappel_envoye DEFAULT 0 (db.js:36) and debut stored as ISO via toISOString (reservations.js:27).

### GREEN-02 · 🟠 Major · Full node:latest image, unpinned, single stage with dev tools

- **Extract** · [`Dockerfile:1`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/Dockerfile#L1)

  ```dockerfile
  FROM node:latest
  ```
- **Finding:** The image uses the full, unpinned Node image in a single stage. Sources, build leftovers and every installed package ship in the runtime image, which is large and changes on each build.
- **Fix:**

  ```dockerfile
  FROM node:20 AS build
  WORKDIR /app
  COPY package.json ./
  RUN npm install --omit=dev

  FROM node:20-slim
  WORKDIR /app
  COPY --from=build /app/node_modules ./node_modules
  COPY package.json ./
  COPY src ./src
  COPY exports ./exports
  EXPOSE 3000
  CMD ["npm", "start"]
  ```

  Build stage installs production packages. sqlite3 4.0.6 compiles from source, so the build stage needs its build tools. Pin the versions.
- **Rule:** CNUMR BP: lean production container image (number not verified)
- **Verification:** confirmed by review — The single-stage image starts from full node:latest and keeps the build context and all installed packages, including dev tools, so the runtime image is large; the size impact is significant.

### GREEN-03 · 🟠 Major · Reminder job scans the whole table every 10 seconds, forever

- **Extract** · [`src/jobs/rappels.js:23`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/jobs/rappels.js#L23)

  ```js
  setInterval(verifier, 10 * 1000);
  ```
- **Finding:** The job reads every reservation every 10 s, with no end, even when no reminder is due. A reminder window of 24 h only needs a check every few minutes.
- **Fix:**

  ```js
  setInterval(verifier, 5 * 60 * 1000);
  ```

  Runs every 5 min. Also filter in SQL, see the verifier fix on line 10.
- **Rule:** CNUMR BP: schedule server jobs at a sane frequency (number not verified)
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Confirmed: setInterval(verifier, 10 s) runs forever, started from server.js:48, and each tick re-reads the whole reservations table. The waste is real but bounded per tick; the volume-dependent part is GREEN-01, so I lower it to major.

### GREEN-04 · 🟠 Major · Whole reservations table loaded and written in one blocking step

- **Extract** · [`src/routes/export.js:16`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/export.js#L16)

  ```js
  db.all("SELECT * FROM reservations", function (err, lignes) {
  ```
- **Finding:** All rows are held in memory, the CSV is built as one string, then written with writeFileSync. This blocks the server for every user, and cost grows with the table.
- **Fix:**

  ```js
  const flux = fs.createWriteStream(path.join(DOSSIER, nom + ".csv"));
  flux.write("id;salle;utilisateur;debut;fin;motif;statut;tarif\n");
  db.each("SELECT * FROM reservations", function (err, l) {
    if (!err) flux.write([l.id, l.salle_id, l.utilisateur_id, l.debut, l.fin, l.motif, l.statut, l.tarif].join(";") + "\n");
  }, function (err) {
    flux.end(function () {
      if (err) return next(err);
      exec("cd " + DOSSIER + " && zip " + nom + ".zip " + nom + ".csv", function (err2) {
        if (err2) return next(err2);
        res.json({ fichier: nom + ".zip" });
      });
    });
  });
  ```

  Replaces lines 16-28. Rows are written to the file as they are read, not held in memory.
- **Rule:** CNUMR BP: stream large data instead of loading it whole (number not verified)
- **Verification:** confirmed by review — db.all loads every reservation row, the CSV is built by string concatenation and written with writeFileSync; the proposed db.each stream fix is valid with sqlite3 and the existing fs, exec and next names.

### GREEN-05 · 🟠 Major · One reservation query per room on every room list request

- **Extract** · [`src/routes/salles.js:14`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/salles.js#L14)

  ```js
  db.all("SELECT * FROM reservations WHERE salle_id = " + salle.id, function (err2, resas) {
  ```
- **Finding:** GET /api/salles runs 1 + N queries on every call, one per room. Two queries return the same data. The SQL is also built by string concatenation.
- **Fix:**

  ```js
  router.get("/", function (req, res, next) {
    db.all("SELECT * FROM salles ORDER BY nom", function (err, salles) {
      if (err) return next(err);
      db.all("SELECT * FROM reservations", function (err2, resas) {
        if (err2) return next(err2);
        const parSalle = new Map();
        resas.forEach(function (r) {
          if (!parSalle.has(r.salle_id)) parSalle.set(r.salle_id, []);
          parSalle.get(r.salle_id).push(r);
        });
        res.json(salles.map(function (s) {
          return Object.assign(s, { reservations: parSalle.get(s.id) || [] });
        }));
      });
    });
  });
  ```

  Replaces lines 8-21. Sorting moves to ORDER BY, so lodash is no longer needed here.
- **Rule:** CNUMR BP: efficient database queries, no query inside a loop (number not verified)
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Lines 13-19 run one reservations query per room inside forEach, so GET /api/salles issues 1+N queries; real, but N is a room count, so critical is overstated.

### GREEN-06 · 🟠 Major · Room list embeds every past reservation with all columns

- **Extract** · [`src/routes/salles.js:15`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/salles.js#L15)

  ```js
  salle.reservations = resas || [];
  ```
- **Finding:** Each room carries its whole reservation history, all columns, with no date limit. The response grows every day and is sent uncompressed on each list call.
- **Fix:**

  ```js
  salle.reservations = (resas || []).map(function (r) { return { id: r.id, debut: r.debut, fin: r.fin, statut: r.statut }; });
  ```

  Keep only the fields the client shows. Also add WHERE fin >= ? in the query on line 14 to drop past bookings. Check the client first.
- **Rule:** CNUMR BP: limit transferred data and paginate lists (number not verified)
- **Verification:** confirmed by review — Line 15 attaches every reservation row with all columns (no date filter) to each room in the list response; the fields id, debut, fin and statut exist in the schema, so the fix is valid.

### GREEN-07 · 🟡 Minor · Sources copied before npm install, no .dockerignore

- **Extract** · [`Dockerfile:4`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/Dockerfile#L4)

  ```dockerfile
  COPY . .
  ```
- **Finding:** Any source edit invalidates the npm install layer, so dependencies reinstall on every build. The whole repository, including .git, data and exports, is sent to the build.
- **Fix:**

  ```dockerfile
  COPY package.json ./
  RUN npm install --omit=dev
  COPY . .
  ```

  Replaces lines 4-5. Add a .dockerignore with .git, node_modules, data, exports and .env.
- **Rule:** CNUMR BP: build cache and lean build context (number not verified)
- **Verification:** confirmed by review — COPY . . at line 4 precedes RUN npm install at line 5, so source edits invalidate the install layer, and no .dockerignore exists to exclude .git, data or node_modules from the context.

### GREEN-08 · 🟡 Minor · Container starts the nodemon dev server instead of the app

- **Extract** · [`Dockerfile:8`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/Dockerfile#L8)

  ```dockerfile
  CMD ["npm", "run", "dev"]
  ```
- **Finding:** Production runs nodemon, a file-watching dev server that reloads on change. nodemon is in package.json dependencies (line 22), so every install ships it too.
- **Fix:**

  ```dockerfile
  CMD ["npm", "start"]
  ```

  Also move nodemon from dependencies to devDependencies in package.json, and install with --omit=dev.
- **Rule:** CNUMR BP: no development tools in production (number not verified)
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Verified nodemon 2.0.2 is in dependencies (package.json line 22) and the CMD runs it; the waste is one watcher process and a small package, so impact is minor rather than major.

### GREEN-09 · 🟡 Minor · request declared but never used, and deprecated

- **Extract** · [`package.json:23`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/package.json#L23)

  ```json
  "request": "2.88.0",
  ```
- **Finding:** No file in src/ requires request, and the package is deprecated. It still pulls many transitive packages into every install and image.
- **Fix:**

  ```json
  "nodemon": "2.0.2",
  "serve-index": "1.9.1",
  ```

  Shell command. Use the built-in fetch (Node 18+) if an HTTP call is added later.
- **Rule:** CNUMR BP: remove unused dependencies (number not verified)
- **Verification:** confirmed by review — Search confirms no require of request in the repository and the package is deprecated; this Green IT waste is distinct from the Security finding SEC-19 on the same line.

### GREEN-10 · 🟡 Minor · No index on reservations.salle_id

- **Extract** · [`src/db.js:27`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/db.js#L27)

  ```js
  db.run(`CREATE TABLE IF NOT EXISTS reservations (
  ```
- **Finding:** reservations is filtered by salle_id on each room lookup (salles.js:14), with no index. Each lookup scans the whole table. Low impact while the table is small.
- **Fix:**

  ```js
  db.run("CREATE INDEX IF NOT EXISTS idx_reservations_salle ON reservations(salle_id)");
  ```

  Add inside db.serialize(), after the reservations CREATE TABLE statement.
- **Rule:** CNUMR BP: database indexes on filtered columns (number not verified)
- **Verification:** confirmed by review — Checked db.js: no CREATE INDEX on reservations.salle_id exists, and src/routes/salles.js:14 runs an unindexed WHERE salle_id filter on each lookup. Minor impact on a small table is fair.

### GREEN-11 · 🟡 Minor · Export file read whole into memory, synchronously

- **Extract** · [`src/routes/export.js:33`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/export.js#L33)

  ```js
  const contenu = fs.readFileSync(fichier);
  ```
- **Finding:** Each download loads the whole file into memory and blocks the event loop while it reads. Cost grows with the size of each export.
- **Fix:**

  ```js
  res.sendFile(fichier);
  ```

  Replaces lines 33-34. sendFile streams the file and sets the content type. Delete the res.send line.
- **Rule:** CNUMR BP: stream files instead of reading them whole (number not verified)
- **Verification:** confirmed by review — readFileSync loads the whole export into memory synchronously per download; the sendFile replacement is valid since DOSSIER is absolute, though it changes the Content-Type from octet-stream.

### GREEN-12 · 🟡 Minor · Full lodash library imported for one sort call

- **Extract** · [`src/routes/salles.js:17`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/routes/salles.js#L17)

  ```js
  if (restantes === 0) res.json(_.sortBy(salles, "nom"));
  ```
- **Finding:** About 70 kB of lodash, loaded for one sortBy call. The only other use is the import on line 2. A native sort does the same job.
- **Fix:**

  ```js
  if (restantes === 0) res.json(salles.sort((a, b) => (a.nom < b.nom ? -1 : a.nom > b.nom ? 1 : 0)));
  ```

  Delete line 2 with it. Or drop this sort and use ORDER BY nom in the query, as in the N+1 fix.
- **Rule:** CNUMR BP: avoid heavy libraries for simple needs (number not verified)
- **Verification:** confirmed by review — lodash is required on line 2 and used only for _.sortBy on line 17 (no other lodash use in the repo); the impact is server-side dependency weight, not transferred bytes, so minor fits.

### GREEN-13 · 🟡 Minor · API responses are sent without gzip or brotli compression

- **Extract** · [`src/server.js:19`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/server.js#L19)

  ```js
  const app = express();
  ```
- **Finding:** No compression middleware in the code or dependencies, so JSON responses such as room lists go out at full size. A reverse proxy outside the repository could compress; check it.
- **Fix:**

  ```js
  const app = express();
  app.use(require("compression")());
  ```

  Add the compression package. Place it before the routes. Skip it if the reverse proxy already compresses.

  > ⚠️ **New dependency:** this fix adds `compression` to the project.
- **Rule:** RGESN: HTTP compression of text responses (number not verified)
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — No compression middleware is in server.js or package.json, but the report itself admits a proxy may compress and the JSON payloads are small, so the impact is speculative and lowered to minor.

### GREEN-14 · 🟡 Minor · Email template read from disk on every confirmation

- **Extract** · [`src/utils/mail.js:26`](https://github.com/RoxaneGall/audit-02-api-node/blob/1f7f7244a1eb473c3f21dfef337f3414880aa7ec/src/utils/mail.js#L26)

  ```js
  const modele = fs.readFileSync(path.join(__dirname, "../templates/confirmation.html"), "utf8");
  ```
- **Finding:** Each reservation request blocks on a synchronous read of the 1.1 kB template. The file does not change while the app runs.
- **Fix:**

  ```js
  const modele = fs.readFileSync(path.join(__dirname, "../templates/confirmation.html"), "utf8");

  function confirmation(email, idReservation) {
    const html = modele.replace(/{{numero}}/g, idReservation);
    return envoyer(email, "Réservation enregistrée",
      "Votre demande n°" + idReservation + " est en attente de validation par les services techniques.", html);
  }
  ```

  Move this line to module level, after the requires, so it is read once at startup. Delete line 26.
- **Rule:** CNUMR BP: avoid blocking synchronous I/O on requests (number not verified)
- **Verification:** confirmed by review — Line 26 reads the 1.1 kB template synchronously on each call from reservations.js line 30; the cost is negligible, but it is a real avoidable read, so minor.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Green IT | moment imported for four simple date calls | `src/routes/reservations.js:20` | The project is a server-side Express API (package.json, server.js) where moment is loaded once at startup; the 70 kB figure refers to client bundles, so there is no measurable transfer or runtime waste. The suggested change would also alter invalid-date behaviour. |
| REJ-02 | Green IT | Name search uses a leading-wildcard LIKE built by string concatenation | `src/routes/salles.js:25` | Duplicate of SEC-09 on the same line: the injection is the real problem, and the leading-wildcard full scan on a small room table is negligible. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` (current files and git history) and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.

- gitleaks did not run: gitleaks is not installed on this machine.

### Agent summaries

<details><summary>Accessibility</summary>

## Accessibility audit summary

**Scope.** The repository is an API with no front-end. The only HTML it produces is `src/templates/confirmation.html`, the confirmation email sent by `src/utils/mail.js`. I read that template in full, plus `mail.js`, `server.js`, the route files, `preferences.js` and the README. I also searched for other markup (`res.send`, `res.render`, `<html`, `<img`, `.html`). Nothing else renders HTML. Forms, keyboard handling, focus, modals, ARIA and live regions don't apply, because there is no UI code in the repository.

**Findings reported (9), all in the email template:**
- Logo `<img>` has no `alt` (major, RGAA 1.1 / WCAG 1.1.1).
- `<html>` has no `lang` (major, RGAA 8.3 / WCAG 3.1.1).
- No `<title>` (minor, RGAA 8.5 / WCAG 2.4.2).
- Footer text `#bbbbbb` on white is 1.92:1 (major, RGAA 3.2 / WCAG 1.4.3). I checked the background: the text sits in a `<td>` with no background of its own, inside a white table.
- Footer text is 10px (minor, good practice).
- Order status is shown only by an orange dot, with no status word (major, RGAA 3.1 / WCAG 1.4.1).
- That orange dot is 2.19:1 against white (major, RGAA 3.3 / WCAG 1.4.11). I computed this from the CSS colours.
- Link text "cliquez ici" is unclear out of context (minor, RGAA 6.1 / WCAG 2.4.4).
- The email title is a styled `<p>`, so the email has no heading (minor, RGAA 9.1 / WCAG 1.3.1).

**Pre-scan items checked.** All of the pre-scan's entries on this file were confirmed in the source. The 1.92:1 contrast is correct. I did not report a layout-table finding: the table has no `th` or `caption`, which is normal for emails. A `role="presentation"` would be a nice extra, but it isn't a defect.

**Could not verify without rendering the email:**
- Whether the logo is informative or decorative. I treated it as informative, following the "when in doubt" rule. If the footer text is judged to repeat it, `alt=""` is the right fix instead.
- How mail clients handle `lang`, `<title>` and `<h1>` inside HTML email. Many clients ignore them.
- The contrast of the logo on its dark blue band, and the default link colour. Neither is a measured pair in the scan.
- Email-client behaviour for the 10px to 14px size change, and any layout effects of the new margin on the heading.

</details>

<details><summary>Security</summary>

## Security audit summary

**Scope:** I read every server-side source file (`src/`), `package.json`, `.env`, `.env.example`, `.gitignore`, `Dockerfile` and `README.md`. I ran targeted searches to confirm: `req****` is never required in `src/`, there is no lockfile or `.dockerignore`, there is no rate limiting or helmet, and `preferences.ecrire` is never called. I recorded 39 findings. Most are critical, and several can be chained: the unsigned-token bypass means the admin-only export routes are effectively open to anyone.

**Main risks, in order:**
- **Authentication bypass:** the middleware reads the JWT with `jwt.decode`, which skips the signature check. Any forged `role: "admin"` token is accepted.
- **Injection:** the login query and the room search concatenate user input into SQL. The export routes build a shell command and a file path from `req.query.nom`.
- **Remote code execution:** the `prefs` cookie goes through `node-serialize` on every request, before any route.
- **Access control:** reservations can be read, changed and deleted by any user (IDOR). The `exports/` folder is public with directory listing.
- **Secrets:** the real JWT secret and SMTP password are in `.env`, which `.gitignore` does not exclude. The code also falls back to a hardcoded JWT secret and SMTP password.

**Not verified or out of scope:**
- **Git history:** gitleaks did not run, so I could not check whether secrets were committed earlier. The `.env` finding relies on the file being in the repository and missing from `.gitignore`.
- **Runtime checks:** I did not run the exploits or the dependency upgrades. The `sqlite3` fix from npm audit (4.2.0) is in the vulnerable range, so I suggested 5.1.7 instead. Check the upgrade targets with `npm audit` after installing.
- **TLS:** no reverse-proxy config is in the repo, so I could not confirm that TLS terminates in front of the API.
- **Public data:** `GET /api/salles` returns bookings, including `motif` and `utilisateur_id`, without authentication. This looks like a design choice, so I did not report it.
- **Password reset:** the token is generated but never stored, and no route consumes it. This is a functional gap rather than a clear vulnerability, so I did not report it.
- **Accessibility:** out of my axis; the template issues belong to the accessibility agent.

</details>

<details><summary>Green IT</summary>

## Green IT audit summary

I recorded 16 findings: 3 critical, 5 major, 8 minor. The three critical ones are in the reminder job and the room list. Each finding has a fix; none of them was run.

**Examined:** all 14 source and config files on this axis (`src/**`, `Dockerfile`, `package.json`, `confirmation.html`, `README.md`, `.gitignore`). Searches confirmed that `request` is never required and that there is no compression, cache header, or `clearInterval` anywhere in `src/`.

**Main problems:**
- **Reminder job** (`rappels.js:23`, `:10`): reads the whole reservation table every 10 s, forever, and runs one user query per reservation. Fixed by a single JOIN with a 24 h window, run every 5 min.
- **Room list** (`salles.js:14`, `:15`): one query per room on every `GET /api/salles`, and each room returns its full reservation history.
- **No compression** (`server.js:19`): no gzip/brotli in the code. A reverse proxy outside the repo could compress, so check that before acting.
- **CSV export** (`export.js:16`): the whole table is held in memory and written with a blocking `writeFileSync`.
- **Docker**: full unpinned `node:latest`, single stage, runs `npm run dev` (nodemon, which sits in production dependencies), and `COPY . .` before `npm install` with no `.dockerignore`.
- **Smaller items**: missing index on `reservations.salle_id`, leading-wildcard `LIKE`, sync file reads (export and mail template), `moment` and `lodash` used for one or two calls, and the unused, deprecated `request`.

**Good practice already in place (no finding):**
- One shared SQLite connection (`db.js:8`).
- The mail transport is created once (`mail.js:5`).
- Most queries use bound parameters.
- Dependencies `express` and `serve-index` are used.
- `express.static` already sends ETag and Last-Modified by default. I did not flag the missing `maxAge`, because the exported files are regenerated.
- The `body-parser` declaration duplicates `express.json()`, but it adds no bytes to the install, so I left it out.

**Not verified:**
- The CNUMR and RGESN references are by theme, not by number. I could not check the numbers against the reference lists.
- The weight of the remote logo in `confirmation.html` is unknown. It is not in the repo.
- Real page weights and response sizes need measuring with a running app.
- Whether a reverse proxy compresses responses or caches files.
- Whether `npm install` builds `sqlite3@4.0.6` cleanly on the target Node version. The lockfile is missing, so the install tree is not fixed.

**Outside this axis (for the security audit):**
- SQL injection in `auth.js:29`, `salles.js:14` and `salles.js:25`.
- Command injection through `exec` in `export.js:24`.
- Unsafe deserialization of the cookie in `preferences.js:8`.
- A hard-coded SMTP password fallback in `mail.js:10`.
- The plaintext password is logged in `mail.js:20`.
- The login response returns the password hash (`auth.js:39`).
- `jwt.decode` is used instead of `jwt.verify` (`authentification.js:8`).
- `.env` is committed.
- The body limit is 50 MB (`server.js:23`, `:24`).

</details>

### Cost of the audit

83 model requests in 328 s: 999,495 input tokens (including 663,134 read from the cache) and 170,657 output tokens.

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
```

</details>
