# Audit report — audit-05-piscine

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-05-piscine` (commit `27b258a`) — 19 files.  
> Generated on 2026-12-04 at 13:35 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 0 | 4 | 1 | **5** |
| Security | 0 | 3 | 3 | **6** |
| Green IT | 0 | 0 | 4 | **4** |
| **Total** | **0** | **7** | **8** | **15** |

The repository has serious security gaps: a placeholder JWT secret could let anyone forge tokens, and a vulnerable compression dependency enables denial of service. Accessibility problems, mainly focus visibility, missing image alt text and focus loss, should be fixed next.

**Where to start:**

1. Refuse startup when JWT_SECRET matches the example placeholder value (SEC-03).
2. Remove the fixed demo account and its hardcoded password from the setup script (SEC-02).
3. Upgrade compression to a patched version and commit a package-lock.json (SEC-01, SEC-04).
4. Add meaningful alt text to the access plan image on the home page (A11Y-02).
5. Raise the focus indicator contrast to at least 3:1 on white backgrounds (A11Y-01).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🟠 Major | Focus indicator contrast is 2.0:1 on white backgrounds | `public/css/style.css:20` |
| A11Y-02 | 🟠 Major | Informative access plan image has no alt text | `public/index.html:68` |
| A11Y-03 | 🟠 Major | Focus lost when the slot list is rebuilt after a reservation | `public/js/app.js:52` |
| A11Y-04 | 🟠 Major | Availability text refreshes every minute with no pause control | `public/js/app.js:58` |
| A11Y-05 | 🟡 Minor | Reservation result is shown far from the slot list | `public/js/app.js:50` |
| SEC-01 | 🟠 Major | compression has a known high-severity denial-of-service flaw | `package.json:18` |
| SEC-02 | 🟠 Major | Demo account with a known default password created by setup script | `scripts/initialiser.js:13` |
| SEC-03 | 🟠 Major | Placeholder JWT secret accepted at startup | `src/server.js:9` |
| SEC-04 | 🟡 Minor | No lockfile committed, so installs are not reproducible | repository |
| SEC-05 | 🟡 Minor | Login response time reveals which emails have an account | `src/routes/auth.js:18` |
| SEC-06 | 🟡 Minor | Session token valid for 30 days with no revocation | `src/routes/auth.js:20` |
| GREEN-01 | 🟡 Minor | Intl.DateTimeFormat rebuilt on every call inside the slot loop | `public/js/app.js:4` |
| GREEN-02 | 🟡 Minor | Affluence polled every 60 s forever, including hidden tabs | `public/js/app.js:58` |
| GREEN-03 | 🟡 Minor | Stated one-year purge of personal data is not implemented; reservations kept forever | `public/mentions.html:13` |
| GREEN-04 | 🟡 Minor | No index on creneaux.debut used by the filter and sort | `scripts/initialiser.js:6` |

## Accessibility — 5 findings

### A11Y-01 · 🟠 Major · Focus indicator contrast is 2.0:1 on white backgrounds

- **Extract** · [`public/css/style.css:20`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/css/style.css#L20)

  ```css
  outline: 3px solid #f2a900;
  ```
- **Finding:** The orange focus ring (#f2a900) has a 2.0:1 contrast on the white page, below 3:1. Keyboard users cannot easily see where focus is on links, buttons and the skip link. Header links reach 4.3:1 on blue.
- **Fix:**

  ```css
  :focus-visible {
    outline: 3px solid #1c1c1c;
    outline-offset: 2px;
  }

  .entete :focus-visible {
    outline-color: #f2a900;
  }
  ```

  Dark ring on white (about 17:1). The orange ring is kept only on the blue header, where it reaches 4.3:1.
- **Rule:** RGAA 3.3 / WCAG 1.4.11
- **Verification:** confirmed by review — Computed contrast of #f2a900 on #ffffff is about 2.0:1, below the 3:1 required for focus indicators; the global :focus-visible rule at line 19-22 applies it to all controls, and no other focus style overrides it.

### A11Y-02 · 🟠 Major · Informative access plan image has no alt text

- **Extract** · [`public/index.html:68`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/index.html#L68)

  ```html
  <img src="img/plan.svg" width="480" height="300">
  ```
- **Finding:** The access map is informative but has no alt attribute, so screen reader users hear the file name or nothing. Users who cannot see the map lose its content.
- **Fix:**

  ```html
  <img src="img/plan.svg" width="480" height="300" alt="Plan de situation de la piscine des Tilleuls">
  ```

  Check what the map shows (the circle and the "Piscine" label) and describe it in alt. The address is already in the text above.
- **Rule:** RGAA 1.1 / WCAG 1.1.1
- **Verification:** confirmed by review — The img at line 68 has no alt attribute; plan.svg shows a "Piscine" label and a location marker, so it is informative, not decorative.

### A11Y-03 · 🟠 Major · Focus lost when the slot list is rebuilt after a reservation

- **Extract** · [`public/js/app.js:52`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L52)

  ```js
  chargerCreneaux();
  ```
- **Finding:** After "Réserver", chargerCreneaux() empties the list with innerHTML (line 23), which removes the focused button. Keyboard and screen reader users lose their place and focus returns to the top of the page.
- **Fix:**

  ```js
  await chargerCreneaux();
  document.getElementById("tri").focus();
  ```

  Make reserver() async and wait for the list before moving focus to the sort select. Any stable element works; the select is always in the DOM.
- **Rule:** RGAA 12.8 / WCAG 2.4.3
- **Verification:** confirmed by review — Line 52 calls chargerCreneaux() without await, and line 23 sets liste.innerHTML = "", which removes the focused "Réserver" button; reserver() is already async, so the proposed await is valid.

### A11Y-04 · 🟠 Major · Availability text refreshes every minute with no pause control

- **Extract** · [`public/js/app.js:58`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L58)

  ```js
  setInterval(chargerAffluence, 60 * 1000);
  ```
- **Finding:** The occupancy text (an aria-live polite region) is rewritten every 60 seconds with no way to stop it. Screen reader users are interrupted again and again while they work in the page.
- **Fix:**

  ```js
  document.getElementById("actualiser-affluence").addEventListener("click", chargerAffluence);
  ```

  Delete the setInterval line. Add <button id="actualiser-affluence" type="button">Actualiser l'affluence</button> after the progress element in index.html, so the user decides when to refresh.
- **Rule:** RGAA 13.8 / WCAG 2.2.2
- **Verification:** confirmed by review — Line 58 auto-refreshes #texte-affluence (aria-live="polite", index.html line 47) every 60 s with no stop or pause control, matching the guide's major case for auto-updated content.

### A11Y-05 · 🟡 Minor · Reservation result is shown far from the slot list

- **Extract** · [`public/js/app.js:50`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L50)

  ```js
  document.getElementById("texte-affluence").textContent =
  ```
- **Finding:** "Créneau réservé." or the error is written into the occupancy paragraph, above the slot list where the user clicked. Sighted users may miss it, and the next minute refresh overwrites it.
- **Fix:**

  ```js
  document.getElementById("message-reservation").textContent =
    reponse.ok ? "Créneau réservé." : "Ce créneau n'est plus disponible.";
  ```

  Add <p id="message-reservation" role="status"></p> inside #form-creneau, just before the list. Remove the old assignment to texte-affluence.
- **Rule:** Good practice (no WCAG criterion)
- **Verification:** confirmed by review — Line 50 writes the reservation result into #texte-affluence, in the affluence section above the slot list (index.html lines 47 and 53-61), and the 60 s refresh overwrites it; the message is still announced politely, so impact is minor.

## Security — 6 findings

### SEC-01 · 🟠 Major · compression has a known high-severity denial-of-service flaw

- **Extract** · [`package.json:18`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L18)

  ```json
  "compression": "1.7.5",
  ```
- **Finding:** npm audit: compression 1.7.5 (range up to 1.8.1) leaks memory when responses close early, which lets a client exhaust server memory. Affects every API and page response.
- **Fix:**

  ```json
  "compression": "1.8.2",
  ```

  Then run npm install to update the lockfile and npm audit to confirm.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — compression is pinned exactly to 1.7.5 at line 18, so a fresh install gets that version; the advisory itself could not be checked offline, and the 1.8.2 target is unverified.

### SEC-02 · 🟠 Major · Demo account with a known default password created by setup script

- **Extract** · [`scripts/initialiser.js:13`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/scripts/initialiser.js#L13)

  ```js
  .run("demo@tilleuls.example", "$2b$12$Q9Zx0n0pM2s7mJbq3b3C1eS1wGq7l0JxWvZ7uS0kq5fJ3o9bX7H2u");
  ```
- **Finding:** The README setup creates a fixed account with a password written in the code (line 1 comment too). Anyone who reads the repo can log in on /api/auth/connexion and get a valid token.
- **Fix:**

  ```js
  const bcrypt = require("bcrypt"); // à placer en tête du fichier, avec require("../src/db")
  const motDePasseDemo = process.env.DEMO_MOT_DE_PASSE;
  if (motDePasseDemo) {
    db.prepare("INSERT OR IGNORE INTO nageurs (email, mot_de_passe) VALUES (?, ?)")
      .run("demo@tilleuls.example", bcrypt.hashSync(motDePasseDemo, 12));
  }
  ```

  Replaces lines 12-13. Add const bcrypt = require("bcrypt"); at the top and delete the existing demo row in the database.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Verified: line 13 seeds demo@tilleuls.example with a fixed bcrypt hash, line 1 comment states the password "demo-piscine", and README line 12 runs this script in setup, so the default credential is public.

### SEC-03 · 🟠 Major · Placeholder JWT secret accepted at startup

- **Extract** · [`src/server.js:9`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/server.js#L9)

  ```js
  if (!process.env.JWT_SECRET) {
  ```
- **Finding:** The server only checks that JWT_SECRET is set. If someone copies the .env.example placeholder (the gitleaks hit at .env.example:4), anyone can forge tokens for any user id. Affects all accounts.
- **Fix:**

  ```js
  const secret = process.env.JWT_SECRET || "";
  if (secret.length < 32 || secret.startsWith("remplacer-par")) {
    console.error("JWT_SECRET absent ou trop faible (32 caractères minimum) : voir .env.example");
    process.exit(1);
  }
  ```

  Replaces lines 9-12. Generate the real secret with crypto.randomBytes(32).toString("base64url").
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Startup check at lines 9-12 only tests presence; .env.example line 4 holds a public placeholder that would be accepted, letting anyone sign HS256 tokens. Misconfiguration-dependent, so major fits.

### SEC-04 · 🟡 Minor · No lockfile committed, so installs are not reproducible

- **Where:** repository as a whole
- **Finding:** There is no package-lock.json, yet the README runs npm ci, which fails without it. Transitive packages can change between installs, so audited versions are not guaranteed.
- **Fix:**

  ```sh
  npm install --package-lock-only
  ```

  Run once, then commit package-lock.json.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — The file list has no package-lock.json or other lockfile, while README.md line 11 runs npm ci, which requires one; package.json pins direct versions only.

### SEC-05 · 🟡 Minor · Login response time reveals which emails have an account

- **Extract** · [`src/routes/auth.js:18`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/auth.js#L18)

  ```js
  const valide = nageur && (await bcrypt.compare(motDePasse, nageur.mot_de_passe));
  ```
- **Finding:** When the email is unknown, bcrypt is skipped and the reply is fast. Known emails take about a bcrypt round longer, so attackers can list registered swimmers. The 10-per-15-minutes limit slows this down.
- **Fix:**

  ```js
  const HASH_FACTICE = bcrypt.hashSync("mot-de-passe-factice", 12);
  // ... (après la ligne 9, puis remplacer la ligne 18 par :)
      const valide = (await bcrypt.compare(motDePasse, nageur ? nageur.mot_de_passe : HASH_FACTICE)) && Boolean(nageur);
  ```

  Define once at module load: const HASH_FACTICE = bcrypt.hashSync("mot-de-passe-factice", 12);
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 18 short-circuits bcrypt.compare when no account matches, so unknown and known emails have measurably different response times; the rate limiter only slows it down.

### SEC-06 · 🟡 Minor · Session token valid for 30 days with no revocation

- **Extract** · [`src/routes/auth.js:20`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/auth.js#L20)

  ```js
  const jeton = jwt.sign({ id: nageur.id }, process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "30d" });
  ```
- **Finding:** A stolen token, stored in sessionStorage, works for 30 days. There is no logout or revocation, and deleted accounts keep their tokens. Shorter lifetimes limit the damage.
- **Fix:**

  ```js
  const jeton = jwt.sign({ id: nageur.id }, process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "12h" });
  ```

  Pick the lifetime with the product owner. A refresh flow is needed so users are not logged out too often.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 20 issues a 30-day HS256 token; the middleware only checks the signature and expiry, not account existence, and no logout or revocation route exists in the repository.

## Green IT — 4 findings

### GREEN-01 · 🟡 Minor · Intl.DateTimeFormat rebuilt on every call inside the slot loop

- **Extract** · [`public/js/app.js:4`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L4)

  ```js
  return new Intl.DateTimeFormat("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  ```
- **Finding:** A new formatter is built each time, and each slot calls it twice (lines 28 and 32). Building a formatter is costly. Build it once and reuse it.
- **Fix:**

  ```js
  const formateurHeure = new Intl.DateTimeFormat("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" });
  function formaterHeure(iso) {
    return formateurHeure.format(new Date(iso));
  }
  ```

  Replaces lines 3-5. The formatter is created once at load time and reused for every slot.
- **Rule:** CNUMR BP 071
- **Verification:** confirmed by review — Line 4 constructs a new Intl.DateTimeFormat on every call, and formaterHeure is called twice per slot (lines 28 and 32); the cost is negligible for a short slot list, so minor is right.

### GREEN-02 · 🟡 Minor · Affluence polled every 60 s forever, including hidden tabs

- **Extract** · [`public/js/app.js:58`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L58)

  ```js
  setInterval(chargerAffluence, 60 * 1000);
  ```
- **Finding:** The timer never stops, even when the tab is hidden or closed in the background. Each open tab keeps requesting the server and the radio active. Pause the timer while the page is hidden.
- **Fix:**

  ```js
  let minuteurAffluence = null;
  function demarrerAffluence() {
    if (minuteurAffluence === null) minuteurAffluence = setInterval(chargerAffluence, 60 * 1000);
  }
  function arreterAffluence() {
    clearInterval(minuteurAffluence);
    minuteurAffluence = null;
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { arreterAffluence(); } else { chargerAffluence(); demarrerAffluence(); }
  });
  demarrerAffluence();
  ```

  Replaces the single setInterval line. The timer runs only while the page is visible and refreshes once when the user returns.
- **Rule:** RGESN 4.6; CNUMR BP 069
- **Verification:** confirmed by review — Line 58 starts a 60 s setInterval with no visibility check, so hidden tabs keep polling /api/creneaux/affluence; the waste is small per request, so minor is right, and the proposed fix is valid JavaScript.

### GREEN-03 · 🟡 Minor · Stated one-year purge of personal data is not implemented; reservations kept forever

- **Extract** · [`public/mentions.html:13`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/mentions.html#L13)

  ```html
  <p>Données personnelles : l'adresse e-mail sert uniquement à la réservation des créneaux, elle est supprimée après un an d'inactivité.</p>
  ```
- **Finding:** The legal page promises deletion after one year of inactivity. No code deletes accounts, slots or reservations, so data accumulates without limit. The reservations table has no retention rule (scripts/initialiser.js:7).
- **Fix:**

  ```html
  DELETE FROM reservations WHERE creneau_id IN (SELECT id FROM creneaux WHERE debut < datetime('now', '-1 year'));
  DELETE FROM creneaux WHERE debut < datetime('now', '-1 year');
  ```

  Run these statements from a scheduled job (for example daily). Account deletion needs a last-activity column on nageurs, which does not exist yet.
- **Rule:** RGESN 4.6; CNUMR BP 081
- **Verification:** confirmed by review — Verified: line 13 promises a one-year purge, but no DELETE or purge exists anywhere in the repo; reservations are only inserted (creneaux.js:30), so the claim is unimplemented. Impact is small, and it is mainly a privacy-compliance gap.

### GREEN-04 · 🟡 Minor · No index on creneaux.debut used by the filter and sort

- **Extract** · [`scripts/initialiser.js:6`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/scripts/initialiser.js#L6)

  ```js
  CREATE TABLE IF NOT EXISTS creneaux (id INTEGER PRIMARY KEY, bassin TEXT, debut TEXT, fin TEXT, places_restantes INTEGER);
  ```
- **Finding:** The list query filters on debut (WHERE debut >= ...) and sorts on it by default. Without an index, SQLite scans and sorts the whole table on every request. Past slots are never removed, so the table keeps growing.
- **Fix:**

  ```js
  CREATE INDEX IF NOT EXISTS idx_creneaux_debut ON creneaux (debut);
  ```

  Add this statement to the db.exec block after the CREATE TABLE lines. The impact is small for a short schedule, so it is minor.
- **Rule:** RGESN 4.6
- **Verification:** confirmed by review — Verified: src/routes/creneaux.js filters WHERE debut >= datetime('now') and orders by debut by default; no index exists and no DELETE removes past slots, so the table grows, though the impact stays small.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Security | express 4.21.2 has known high-severity vulnerabilities | `package.json:19` | No lockfile is committed (only .gitignore and package.json exist), so transitive body-parser, qs and path-to-regexp resolve to latest in-range patched versions; the claimed vulnerable versions are not what gets installed. |
| REJ-02 | Security | eslint 9.17.0 has a known low-severity vulnerability | `package.json:25` | The vulnerability is in a transitive @eslint/plugin-kit, and with no committed lockfile a fresh install resolves it to a patched in-range version; dev-only, so the claim is not reproducible here. |
| REJ-03 | Security | Sort column taken from a lookup that accepts inherited object keys | `src/routes/creneaux.js:10` | Checked line 10: TRI is a plain object, so tri=constructor or __proto__ yields a non-string that breaks the query with a 500, but no attacker-controlled value reaches the ORDER BY. The finding itself concedes no injection, so this is a functional robustness bug, not a security issue. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.


### Agent summaries

<details><summary>Accessibility</summary>

I audited the accessibility of the two HTML pages, the stylesheet, the script and the three SVG images. I recorded five findings: two major ones on the access plan image and the focus ring, and three more on the script.

**Reported findings**
1. **Access plan has no alt** (`public/index.html:68`, major, RGAA 1.1 / WCAG 1.1.1). The map is informative and has no `alt`.
2. **Focus ring contrast is 2.0:1 on white** (`public/css/style.css:20`, major, RGAA 3.3 / WCAG 1.4.11). The orange `#f2a900` outline fails on the white page. It passes on the blue header at about 4.3:1, so the fix keeps it only there.
3. **Focus lost after a reservation** (`public/js/app.js:52`, major, RGAA 12.8 / WCAG 2.4.3). The list is rebuilt with `innerHTML = ""`, which removes the focused button.
4. **Availability text refreshes every 60 s with no pause** (`public/js/app.js:58`, major, RGAA 13.8 / WCAG 2.2.2). The text sits in an `aria-live="polite"` region.
5. **Reservation result shown far from the list** (`public/js/app.js:50`, minor, good practice). The confirmation goes into the occupancy paragraph at the top of the page.

**Checked and not reported**
- Pre-scan item on the list `#liste-creneaux` lacking `aria-live`: not reported. The list changes only after the user's own action. The reservation message already goes to a live region.
- Pre-scan contrast: the five listed pairs pass, and I confirmed the header link pair (about 8.7:1) and the footer text (about 8.9:1) myself.
- `lang`, page titles, `<main>`, `<nav>`, `<header>`, `<footer>`, heading order (one h1, no skipped level), the skip link, the table headers and caption, the decorative separator with `alt=""`, the logo alt, the labelled bus link, the `aria-label` on the reserve buttons, the viewport meta and the `prefers-reduced-motion` rule: all conform.
- Missing skip link on `mentions.html`: not reported. That page has no repeated blocks, so no skip link is needed there.

**Could not verify without running the page in a browser**
- The real rendering of the default `<progress>` element and its colours.
- The 24×24 px target size of the nav and footer links, and of the reserve buttons.
- The content of `plan.svg` beyond its "Piscine" label, which I need to write the right alt text.
- Keyboard and screen-reader behaviour of the reservation flow, since it depends on the API.

Outside my axis: `app.js` redirects to `connexion.html`, which is not in the repository.

</details>

<details><summary>Security</summary>

## Security audit summary

**Examined:** `src/server.js`, `src/routes/auth.js`, `src/routes/creneaux.js`, `src/middleware/authentification.js`, `src/db.js`, `scripts/initialiser.js`, `public/js/app.js`, `public/index.html`, `public/mentions.html`, `tests/creneaux.test.js`, `package.json`, `.env.example`, `.gitignore`, `.gitattributes`, `README.md`, and the three SVGs. I searched the whole repository for `innerHTML`, `eval`, `exec`, `Math.random`, weak hashes, secret-like names and `<script>`/URL patterns.

**Checked and found fine:**
- Login and token checks: bcrypt with cost 12, JWT verified with `HS256` only (no `none`), reservation uses the id from the token, no IDOR.
- Rate limit on login: 10 attempts per 15 minutes.
- Helmet, 100 kb body limit, CORS limited to an allowlist without credentials.
- Errors return a generic 500, and the server listens only on 127.0.0.1.
- Front end builds the DOM with `textContent`, and there are no third-party scripts (so SRI does not apply).
- `.env` is in `.gitignore`.
- The SQL injection lead is not exploitable: `colonne` only ever holds a fixed column name. I reported the weak lookup as a minor finding instead.

**Gitleaks:** the hit at `.env.example:4` is a placeholder, not a real secret. The real risk is that the server accepts it (finding 1). The scanner also missed the demo bcrypt hash and the password written in the `initialiser.js` comment (finding 2).

**Not reported, but to check:**
- `bcrypt@5.1.1` pulls in `tar` (critical) through `@mapbox/node-pre-gyp`. It is not in the audit's direct list, so I did not report it. It matters at install time. Run `npm audit` after the lockfile exists.
- `connexion.html` is linked from `app.js` but does not exist. The token in `sessionStorage` is therefore never set. This is a functional gap; I did not check its security impact.
- `mentions.html` says emails are deleted after a year of inactivity. No code does this. This is a data-retention and GDPR point, so I left it out.
- No Dockerfile, nginx config or CI file was in the inventory. I could not check container user, base image pinning, TLS or CI permissions.
- If a reverse proxy sits in front, `trust proxy` is not set. The login limiter would then count all users as one IP. I could not verify this without the deployment config.

**Needs running the code:**
- That the demo bcrypt hash matches the password named in the comment.
- The real timing gap in login.
- That `tri=constructor` returns a 500.
- That the `.env` file is not in git history.
- Results of `npm audit` after upgrades.

</details>

<details><summary>Green IT</summary>

Audit done on the Green IT axis: four minor findings, no major or critical ones. The repository is small and mostly well built.

**What I examined:** every source file on the client and server side (`public/js/app.js`, `public/index.html`, `public/css/style.css`, `public/mentions.html`, `src/server.js`, `src/routes/*.js`, `src/middleware/authentification.js`, `src/db.js`, `scripts/initialiser.js`), plus `package.json`, `.gitignore`, the tests and the README. I also checked the Green IT facts from the inventory against the code.

**Findings reported (all minor):**
1. `app.js:58`: the affluence poll runs every 60 s forever, including in hidden tabs. The fix pauses it on `visibilitychange`.
2. `app.js:4`: `Intl.DateTimeFormat` is rebuilt on every call, and each slot calls it twice. The fix builds it once.
3. `initialiser.js:6`: no index on `creneaux.debut`, which the list query filters and sorts on. Impact is small for a short schedule.
4. `mentions.html:13`: the legal page promises deletion of personal data after one year, but no code purges anything, and reservations are kept forever.

**Lead checked and not reported:**
- The tiny SVG (198 B) without width/height is styled by CSS, so the layout shift is negligible.
- The per-request `db.prepare` in the affluence and reservation routes costs microseconds, so it is not worth a finding.
- No dependency is heavy or unused. `eslint` is used by the `lint` script.

**Good practices already in place:** gzip/brotli compression, `express.static` with `maxAge: 7d`, `Cache-Control` on the API, `LIMIT/OFFSET` pagination, whitelisted sort column, prepared statements at module level in `auth.js`, a single transaction for reservations, no third-party resources, small SVG images (283 B, 551 B, 198 B), no CSS framework, and a `prefers-reduced-motion` rule.

**Outside my axis, noticed while reading:**
- The `README` tells users to run `npm ci`, but there is no `package-lock.json`, so the install will fail.
- The `creneaux.debut` filter compares an ISO string (`T` separator) with `datetime('now')` (space separator). Same-day slots are probably mis-filtered. This is a functional bug.

**Could not verify without running the code:** the real cost of the formatter and index at production volume, the actual request volume from the polling, and the browser-side timing and network measurements.

</details>

### Cost of the audit

59 model requests in 147 s: 553,065 input tokens (including 377,893 read from the cache) and 78,180 output tokens.

## Appendix — repository inventory

<details><summary>Inventory given to the agents</summary>

```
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

## npm audit (known vulnerabilities of the dependencies)
Direct dependencies (declared in the package.json):
- compression <=1.8.1 — high — compression vulnerable to Denial of Service via memory leak on premature response close; via on-headers — fix: compression@1.8.2 [package.json]
- eslint 9.10.0 - 9.26.0 — low — via @eslint/plugin-kit — fix: eslint@9.39.5 [package.json]
- express 4.0.0-rc1 - 4.22.2 || 5.0.0-alpha.1 - 5.0.1 — high — via body-parser; via path-to-regexp; via qs — fix: express@4.22.3 [package.json]
Vulnerable transitive dependencies (pulled by the previous ones): @eslint/plugin-kit (low), @mapbox/node-pre-gyp (high), body-parser (high), on-headers (low), path-to-regexp (high), qs (moderate), tar (critical).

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
- POST /api/creneaux/:id/reservation — src/routes/creneaux.js:34 — middleware: authentifier

### Server settings
- Security headers: helmet() or explicit headers found (check which ones).
- Rate limiting: found at src/routes/auth.js:4, src/routes/auth.js:8.

### SQL built from strings (concatenation or template literal)
- src/routes/creneaux.js:14 — WHERE debut >= datetime('now') ORDER BY ${colonne} LIMIT ? OFFSET ?`) — uses `colonne` (from req.query, line 10)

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
- eslint (dev): never imported in the code (may still be used indirectly: view engine, CLI, config, plugin — check before reporting)

### Third-party resources loaded by pages and style sheets
None.

### Server delivery
- Express: a compression middleware is used (good practice already present).
- Express static files at src/server.js:29: HTTP cache configured (good practice already present) — app.use(express.static(path.join(__dirname, "../public"), { maxAge: "7d" }));

### Periodic timers (setInterval)
- public/js/app.js:58 — setInterval every 60 * 1000 ms, no clearInterval in the file: setInterval(chargerAffluence, 60 * 1000);

### Images without dimensions, or list images without lazy loading
- public/index.html:43 — no width/height: <img src="img/vague.svg" alt="" class="separateur">
```

</details>
