# Audit report — audit-05-piscine

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-05-piscine` (commit `27b258a`) — 19 files.  
> Generated on 2026-12-04 at 12:39 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 0 | 4 | 1 | **5** |
| Security | 0 | 5 | 5 | **10** |
| Green IT | 0 | 0 | 3 | **3** |
| **Total** | **0** | **9** | **9** | **18** |

The booking app has a serious authentication risk: the public JWT placeholder secret could let anyone forge tokens and book as other swimmers. Dependencies are outdated and unlocked, and keyboard and screen reader users face focus and feedback gaps.

**Where to start:**

1. Reject the .env.example JWT placeholder and require a strong secret at startup (SEC-05).
2. Remove the demo account and its known password from the seed script (SEC-03).
3. Limit how many places one user can book per slot (SEC-04).
4. Commit package-lock.json and upgrade compression, express and eslint to fixed versions (SEC-01, SEC-02, SEC-06, SEC-07).
5. Restore focus and announce results after rebuilding the slot list (A11Y-03, A11Y-05).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🟠 Major | Focus outline contrast about 2:1 on white background | `public/css/style.css:20` |
| A11Y-02 | 🟠 Major | Plan image has no alt attribute | `public/index.html:68` |
| A11Y-03 | 🟠 Major | Keyboard focus lost when the slot list is rebuilt | `public/js/app.js:23` |
| A11Y-04 | 🟠 Major | Booking result shown far from the booking button | `public/js/app.js:50` |
| A11Y-05 | 🟡 Minor | Creneau list updated by script without live region | `public/index.html:61` |
| SEC-01 | 🟠 Major | No lockfile: installs are not reproducible and README npm ci fails | repository |
| SEC-02 | 🟠 Major | compression 1.7.5 has a known high-severity DoS flaw | `package.json:18` |
| SEC-03 | 🟠 Major | Demo account seeded with a known password | `scripts/initialiser.js:12` |
| SEC-04 | 🟠 Major | One account can book every place of a slot | `src/routes/creneaux.js:30` |
| SEC-05 | 🟠 Major | JWT secret check accepts the .env.example placeholder | `src/server.js:9` |
| SEC-06 | 🟡 Minor | express 4.21.2 has known high-severity flaws | `package.json:19` |
| SEC-07 | 🟡 Minor | eslint 9.17.0 has a known low-severity flaw | `package.json:25` |
| SEC-08 | 🟡 Minor | Login reveals whether an e-mail exists through response time | `src/routes/auth.js:18` |
| SEC-09 | 🟡 Minor | Session token valid for 30 days with no revocation | `src/routes/auth.js:20` |
| SEC-10 | 🟡 Minor | Sort-column lookup accepts prototype keys and reaches the SQL string | `src/routes/creneaux.js:10` |
| GREEN-01 | 🟡 Minor | Affluence polling runs forever, including in background tabs | `public/js/app.js:58` |
| GREEN-02 | 🟡 Minor | Past slots and reservations are kept forever; the promised deletion is not implemented | `public/mentions.html:13` |
| GREEN-03 | 🟡 Minor | No index on creneaux.debut, which every list query filters and sorts on | `scripts/initialiser.js:6` |

## Accessibility — 5 findings

### A11Y-01 · 🟠 Major · Focus outline contrast about 2:1 on white background

- **Extract** · [`public/css/style.css:20`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/css/style.css#L20)

  ```css
  outline: 3px solid #f2a900;
  ```
- **Finding:** #f2a900 on #ffffff is about 2.0:1, below 3:1. Keyboard focus on links, buttons and the select is hard to see on the white page. It is fine on the blue header (about 4.3:1).
- **Fix:**

  ```css
  :focus-visible {
    outline: 3px solid #8a5a00;
    outline-offset: 2px;
  }

  .entete :focus-visible {
    outline-color: #fff;
  }
  ```

  #8a5a00 on white is about 5.9:1. Add `.entete :focus-visible { outline-color: #fff; }` so the focus stays visible on the blue header (white on blue is about 8.7:1).
- **Rule:** WCAG 1.4.11
- **Verification:** confirmed by review — Checked line 20: #f2a900 on white is about 2.0:1 and on the .entete blue (#0b4f7c) about 4.4:1, so the finding's numbers hold; no other outline override exists in the repo.

### A11Y-02 · 🟠 Major · Plan image has no alt attribute

- **Extract** · [`public/index.html:68`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/index.html#L68)

  ```html
  <img src="img/plan.svg" width="480" height="300">
  ```
- **Finding:** The access map is meaningful content, but without alt screen reader users hear the file name or nothing. Blind users do not get the map's content; the address text above only partly covers it.
- **Fix:**

  ```html
  <img src="img/plan.svg" width="480" height="300" alt="Plan d'accès à la piscine des Tilleuls">
  ```

  Describe what the map is for. Keep the address and bus stop in the text above, which already gives them.
- **Rule:** RGAA 1.1
- **Verification:** confirmed by review — Line 68 has no alt attribute on the access map img, so screen readers fall back to the file name; the text above only partly covers the content.

### A11Y-03 · 🟠 Major · Keyboard focus lost when the slot list is rebuilt

- **Extract** · [`public/js/app.js:23`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L23)

  ```js
  liste.innerHTML = "";
  ```
- **Finding:** After a booking, reserver() calls chargerCreneaux(), which removes the focused Réserver button. Keyboard users lose their place and focus falls back to the page top. Also when the sort changes.
- **Fix:**

  ```js
  await chargerCreneaux();
  document.getElementById("tri").focus();
  ```

  Same effect as innerHTML = "". Also, in reserver(), after await chargerCreneaux(), move focus to a stable element such as the sort select (document.getElementById("tri").focus()).
- **Rule:** WCAG 2.4.3
- **Verification:** confirmed by review — The rebuild at line 23 removes the clicked Réserver button after booking (line 52 calls chargerCreneaux without moving focus), so focus is lost; but changing the sort keeps focus on the select, so that part is wrong.

### A11Y-04 · 🟠 Major · Booking result shown far from the booking button

- **Extract** · [`public/js/app.js:50`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L50)

  ```js
  document.getElementById("texte-affluence").textContent =
  ```
- **Finding:** "Créneau réservé." or the error is written in the Affluence section, above the slot list. Sighted users who clicked Réserver at the bottom do not see the result. The text is also overwritten by the 60 s refresh.
- **Fix:**

  ```js
  document.getElementById("statut-creneaux").textContent =
  ```

  Add <p id="statut-creneaux" role="status"></p> inside the #creneaux section, just above or below the list. Keep the role so the message is still announced.
- **Rule:** WCAG 3.3.1
- **Verification:** confirmed by review — Checked index.html: the result is written into #texte-affluence in the Affluence section above the slot list, and chargerAffluence overwrites it every 60 s. The WCAG 3.3.1 reference is misapplied, but the placement problem is real.

### A11Y-05 · 🟡 Minor · Creneau list updated by script without live region

- **Extract** · [`public/index.html:61`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/index.html#L61)

  ```html
  <ul id="liste-creneaux"></ul>
  ```
- **Finding:** app.js rebuilds this list after each sort change or booking. Screen reader users are not told the results changed, so they may read stale slots. Also WCAG 4.1.3.
- **Fix:**

  ```html
  <ul id="liste-creneaux" aria-live="polite"></ul>
  ```

  Polite live region announces the new list. For a shorter message, a separate status paragraph with role="status" also works.
- **Rule:** RGAA 7.5
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — app.js rebuilds #liste-creneaux on sort change and booking with no live region; only #texte-affluence is live, so list changes are silent. Impact is partial since focus stays on the select and the list is reachable, so downgraded to minor.

## Security — 10 findings

### SEC-01 · 🟠 Major · No lockfile: installs are not reproducible and README npm ci fails

- **Where:** repository as a whole
- **Finding:** No package-lock.json is committed, so transitive versions float. The vulnerable transitive packages (tar critical, body-parser, qs) can be installed silently. README step npm ci needs the lockfile.
- **Fix:**

  ```sh
  npm install --package-lock-only && git add package-lock.json
  ```

  Commit the generated package-lock.json. Use npm ci in CI and in the README.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — No package-lock.json exists in the repository listing and .gitignore does not exclude it, while README line 11 runs npm ci, which requires a lockfile. The specific "tar critical" CVE claim is not verified here.

### SEC-02 · 🟠 Major · compression 1.7.5 has a known high-severity DoS flaw

- **Extract** · [`package.json:18`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L18)

  ```json
  "compression": "1.7.5",
  ```
- **Finding:** npm audit: compression <=1.8.1 is vulnerable to denial of service (memory leak on premature response close). Every API response passes through it.
- **Fix:**

  ```json
  "compression": "1.8.2",
  ```

  Then run npm install to refresh the lockfile.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — compression 1.7.5 is pinned at line 18 and applied globally via app.use(compression()) in src/server.js, so the exposure is real; the advisory and the 1.8.2 fix version could not be checked offline.

### SEC-03 · 🟠 Major · Demo account seeded with a known password

- **Extract** · [`scripts/initialiser.js:12`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/scripts/initialiser.js#L12)

  ```js
  db.prepare("INSERT OR IGNORE INTO nageurs (email, mot_de_passe) VALUES (?, ?)")
  ```
- **Finding:** The init script creates a demo account whose password is written in the repo (line 1 comment). Anyone who reads the repo can log in on any deployment that ran this script.
- **Fix:**

  ```js
  const bcrypt = require("bcrypt");
  const motDePasseDemo = process.env.DEMO_MOT_DE_PASSE;
  if (motDePasseDemo) {
    db.prepare("INSERT OR IGNORE INTO nageurs (email, mot_de_passe) VALUES (?, ?)")
      .run("demo@tilleuls.example", bcrypt.hashSync(motDePasseDemo, 12));
  }
  ```

  Add const bcrypt = require("bcrypt"); at the top. Delete the existing demo row and the hash on line 13 in any database already initialised.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 1 comment gives the demo password, and line 13 stores a bcrypt hash of it; auth.js accepts it via bcrypt.compare, so anyone with the repo can log into a seeded deployment.

### SEC-04 · 🟠 Major · One account can book every place of a slot

- **Extract** · [`src/routes/creneaux.js:30`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/creneaux.js#L30)

  ```js
  db.prepare("INSERT INTO reservations (creneau_id, nageur_id) VALUES (?, ?)").run(creneauId, nageurId);
  ```
- **Finding:** Nothing stops the same user from reserving the same slot again and again. One account can take all places and block other swimmers. Also lines 26 to 32 have no per-user check.
- **Fix:**

  ```js
  const reserver = db.transaction(function (creneauId, nageurId) {
    const dejaReserve = db.prepare("SELECT 1 FROM reservations WHERE creneau_id = ? AND nageur_id = ?").get(creneauId, nageurId);
    if (dejaReserve) return false;
    const maj = db.prepare("UPDATE creneaux SET places_restantes = places_restantes - 1 WHERE id = ? AND places_restantes > 0")
      .run(creneauId);
    if (maj.changes === 0) return false;
    db.prepare("INSERT INTO reservations (creneau_id, nageur_id) VALUES (?, ?)").run(creneauId, nageurId);
    return true;
  });
  ```

  Route returns 409 "Créneau complet" for both cases; split the message if needed. A UNIQUE(creneau_id, nageur_id) index on reservations is the stronger guarantee.
- **Rule:** OWASP A04:2021 – Insecure Design
- **Verification:** confirmed by review — Route lines 26-32 decrement places and insert a reservation with no check for an existing (creneau_id, nageur_id) pair; the schema in scripts/initialiser.js has no UNIQUE constraint on reservations.

### SEC-05 · 🟠 Major · JWT secret check accepts the .env.example placeholder

- **Extract** · [`src/server.js:9`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/server.js#L9)

  ```js
  if (!process.env.JWT_SECRET) {
  ```
- **Finding:** The server only checks that JWT_SECRET is set. If the public placeholder from .env.example (also flagged by gitleaks there) is kept, anyone can forge a token for any user id and book as them.
- **Fix:**

  ```js
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.startsWith("remplacer-par")) {
    console.error("JWT_SECRET absent, trop court (32 caractères minimum) ou non modifié : voir .env.example");
    process.exit(1);
  }
  ```

  Refuses startup with a short or placeholder secret. Generate a real one with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))".
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Line 9 only tests presence of JWT_SECRET, and .env.example holds the placeholder "remplacer-par-...", which the server would accept. Exploitation requires the operator to keep the placeholder, so severity is major rather than critical.

### SEC-06 · 🟡 Minor · express 4.21.2 has known high-severity flaws

- **Extract** · [`package.json:19`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L19)

  ```json
  "express": "4.21.2",
  ```
- **Finding:** npm audit: express 4.0.0-rc1 to 4.22.2 is affected through body-parser, path-to-regexp and qs (all high or moderate). The app runs this version on every request.
- **Fix:**

  ```json
  "express": "4.22.1",
  ```

  Then run npm install and retest the API routes.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — express 4.21.2 is pinned and used on every request, but the transitive issues I can recall for 4.21.2 (body-parser, qs) are moderate and path-to-regexp is already patched there, so "high" is overstated; 4.22.3 is unverified.

### SEC-07 · 🟡 Minor · eslint 9.17.0 has a known low-severity flaw

- **Extract** · [`package.json:25`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L25)

  ```json
  "eslint": "9.17.0"
  ```
- **Finding:** npm audit: eslint 9.10.0 to 9.26.0 is affected through @eslint/plugin-kit. It is a dev-only tool, so the impact is low.
- **Fix:**

  ```json
  "eslint": "9.39.5"
  ```

  Then run npm install and npm run lint.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — eslint 9.17.0 is pinned as a devDependency at line 25, and it depends on the affected @eslint/plugin-kit range; the impact is low since it is dev-only, and the 9.39.5 version is unverified.

### SEC-08 · 🟡 Minor · Login reveals whether an e-mail exists through response time

- **Extract** · [`src/routes/auth.js:18`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/auth.js#L18)

  ```js
  const valide = nageur && (await bcrypt.compare(motDePasse, nageur.mot_de_passe));
  ```
- **Finding:** bcrypt runs only when the e-mail exists, so unknown addresses answer much faster. Attackers can list registered swimmers. The error text is the same, so this is the only leak.
- **Fix:**

  ```js
  const HASH_FACTICE = bcrypt.hashSync("factice", 12); // à placer en haut du module, après parEmail

  // Lignes 18-19 remplacées :
      const valide = await bcrypt.compare(motDePasse, nageur ? nageur.mot_de_passe : HASH_FACTICE);
      if (!nageur || !valide) return res.status(401).json({ erreur: "Identifiants incorrects" });
  ```

  Declare at module top: const HASH_FACTICE = bcrypt.hashSync("factice", 12); Then the unchanged line 19 check still works.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 18 short-circuits bcrypt.compare when no account matches, so response timing differs; the login route is rate-limited (10 per 15 min), which limits but does not remove the leak.

### SEC-09 · 🟡 Minor · Session token valid for 30 days with no revocation

- **Extract** · [`src/routes/auth.js:20`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/auth.js#L20)

  ```js
  const jeton = jwt.sign({ id: nageur.id }, process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "30d" });
  ```
- **Finding:** A stolen token stays usable for a month. There is no logout or server-side revocation, and the token is kept in sessionStorage where any script can read it.
- **Fix:**

  ```js
  const jeton = jwt.sign({ id: nageur.id }, process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "1d" });
  ```

  Use a refresh flow if users must stay logged in longer.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 20 signs a 30-day JWT; search confirms no logout or revocation exists and the frontend stores the token in sessionStorage (public/js/app.js:40).

### SEC-10 · 🟡 Minor · Sort-column lookup accepts prototype keys and reaches the SQL string

- **Extract** · [`src/routes/creneaux.js:10`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/creneaux.js#L10)

  ```js
  const colonne = TRI[req.query.tri] || "debut";
  ```
- **Finding:** With tri=constructor or tri=__proto__, the plain-object lookup returns an inherited value. That value is written into ORDER BY, causing a 500 and a stack trace in the logs. The whitelist should only accept its own keys.
- **Fix:**

  ```js
  const colonne = Object.hasOwn(TRI, req.query.tri) ? TRI[req.query.tri] : "debut";
  ```

  Object.hasOwn is available on Node 20, which the project requires.
- **Rule:** OWASP A03:2021 – Injection
- **Verification:** confirmed by review — TRI is a plain object, so tri=constructor or __proto__ yields an inherited truthy value interpolated into ORDER BY, causing a SQL error and 500; not user-controlled SQL, so impact is low.

## Green IT — 3 findings

### GREEN-01 · 🟡 Minor · Affluence polling runs forever, including in background tabs

- **Extract** · [`public/js/app.js:58`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L58)

  ```js
  setInterval(chargerAffluence, 60 * 1000);
  ```
- **Finding:** The timer fires every 60 s for as long as the page stays open, even when the tab is hidden. This adds needless requests and server load for visitors who are not looking at the page.
- **Fix:**

  ```js
  let minuterieAffluence = null;
  function demarrerAffluence() {
    if (minuterieAffluence === null) minuterieAffluence = setInterval(chargerAffluence, 60 * 1000);
  }
  function arreterAffluence() {
    clearInterval(minuterieAffluence);
    minuterieAffluence = null;
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      arreterAffluence();
    } else {
      chargerAffluence();
      demarrerAffluence();
    }
  });
  demarrerAffluence();
  ```

  Replaces line 58. The timer pauses when the tab is hidden and refreshes once when the visitor comes back.
- **Rule:** CNUMR BP (limit periodic requests; stop polling when the page is hidden)
- **Verification:** confirmed by review — Line 58 starts a 60 s setInterval with no visibility check, so polling continues in hidden tabs; the waste is small (one tiny request per minute), which fits minor.

### GREEN-02 · 🟡 Minor · Past slots and reservations are kept forever; the promised deletion is not implemented

- **Extract** · [`public/mentions.html:13`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/mentions.html#L13)

  ```html
  <p>Données personnelles : l'adresse e-mail sert uniquement à la réservation des créneaux, elle est supprimée après un an d'inactivité.</p>
  ```
- **Finding:** Nothing in the code deletes creneaux, reservations or nageurs, and no last-activity date is stored. The tables grow without limit, and the one-year deletion stated here never happens.
- **Fix:**

  ```html
  db.prepare("DELETE FROM reservations WHERE creneau_id IN (SELECT id FROM creneaux WHERE fin < datetime('now', '-1 year'))").run();
  db.prepare("DELETE FROM creneaux WHERE fin < datetime('now', '-1 year')").run();
  ```

  A purge of past slots and their reservations, run from a scheduled script. The one-year rule for inactive accounts needs a last-activity column on nageurs first.
- **Rule:** CNUMR BP (limit stored data to what is needed; delete what is no longer used)
- **Verification:** confirmed by review — The whole repo has no DELETE, DROP or purge logic; schema in initialiser.js has creneaux.fin and no last-activity column, so the stated one-year deletion is never implemented.

### GREEN-03 · 🟡 Minor · No index on creneaux.debut, which every list query filters and sorts on

- **Extract** · [`scripts/initialiser.js:6`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/scripts/initialiser.js#L6)

  ```js
  CREATE TABLE IF NOT EXISTS creneaux (id INTEGER PRIMARY KEY, bassin TEXT, debut TEXT, fin TEXT, places_restantes INTEGER);
  ```
- **Finding:** GET /api/creneaux runs WHERE debut >= datetime('now') ORDER BY ... on every request. With no index on debut, SQLite scans and sorts the whole table each time. The cost grows as past slots pile up, since nothing deletes them.
- **Fix:**

  ```js
  CREATE TABLE IF NOT EXISTS creneaux (id INTEGER PRIMARY KEY, bassin TEXT, debut TEXT, fin TEXT, places_restantes INTEGER);
  CREATE INDEX IF NOT EXISTS idx_creneaux_debut ON creneaux (debut);
  ```

  Adds the index inside the existing db.exec block. It is created on the next run of the init script.
- **Rule:** CNUMR BP (database: index the columns used in WHERE and ORDER BY)
- **Verification:** confirmed by review — The creneaux query filters and sorts on debut with no index in the schema, and no DELETE exists; but the table is a small pool schedule, so the impact is marginal, which keeps it minor.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Green IT | Decorative separator image has no intrinsic dimensions | `public/index.html:43` | The img lacks width/height at line 43, but the issue is layout shift (a UX/performance concern), not Green IT waste; the SVG is only 198 B, so it is off-axis. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.


### Agent summaries

<details><summary>Accessibility</summary>

**Accessibility audit summary**

**Examined:** `public/index.html`, `public/mentions.html`, `public/css/style.css`, `public/js/app.js`, and the three SVGs (`logo.svg`, `plan.svg`, `vague.svg`). I checked each pre-scan item against the source.

**Confirmed from the scan:**
- The `<img>` on the plan has no `alt` (index.html:68). Reported.
- The `#liste-creneaux` list is rebuilt by script and has no live region (index.html:61). Reported.
- The scan's contrast check found no failing text pair. I checked the header, the footer and the buttons, and they pass. I did not add separate contrast findings for text.
- `lang`, `<title>`, the h1/h2 outline, the skip link on index, and the landmarks on index all pass.

**Found by reading the code:**
- Focus is lost when `liste.innerHTML = ""` removes the focused button after a booking or a sort change (app.js:23). Reported.
- The booking result is written into the Affluence section, far from the booking buttons (app.js:50). Reported.
- The focus outline `#f2a900` is about 2.0:1 on white, below the 3:1 of WCAG 1.4.11 (style.css:20). Reported. It passes on the blue header.

**Checked, no finding:** `alt` on the logo and the decorative separator, the labelled `select`, the table headers and caption, the labelled `progress`, the accessible names on the booking buttons, the external link announcement, the viewport meta, `prefers-reduced-motion`, and the absence of `tabindex`, `role` and clickable `div`/`span` elements.

**Not reported, and why:**
- The 60-second refresh of the affluence text in an `aria-live="polite"` region (app.js:58). It is text, not motion. Whether it needs a pause control under WCAG 2.2.2 is a judgement call.
- `mentions.html` has no header, nav or footer landmarks. That may be a deliberate design choice, so I left it out.
- The redirect to `connexion.html` (app.js:42) points to a file that is not in the repository. That is a functional problem, not an accessibility one.

**Could not verify without a browser:**
- Real focus behaviour after a booking, in each browser and screen reader.
- How the `aria-live` announcements sound in practice.
- The rendered contrast of the plan image's text and the real visual size of the focus ring.
- Whether the alt text I suggested matches what the plan shows. I could only read the SVG's text labels, and its content was cut off in the output.

</details>

<details><summary>Security</summary>

## Summary of the security audit

**Examined:** every server file (`src/server.js`, `src/db.js`, `src/middleware/authentification.js`, both routes), `scripts/initialiser.js`, `public/js/app.js`, both HTML pages, `package.json`, `.env.example`, `.gitignore`, `.gitattributes`, the README and the test file. I also checked the gitleaks and npm audit results against the code.

**Reported: 10 findings** (1 critical, 5 major, 4 minor).

- **Critical:** the startup check accepts the `.env.example` placeholder as a JWT secret. The gitleaks hit at `.env.example:4` is that placeholder, not a real key. It is only dangerous if someone keeps it.
- **Major:** a demo account with a password documented in the repo; one account can book every place in a slot; `compression` and `express` have high-severity npm audit results; no lockfile.
- **Minor:** `eslint` (dev-only, low); login timing reveals registered e-mails; 30-day token with no revocation; a sort-column lookup that accepts prototype keys.

**Checked, no finding:**
- SQL: only the sort column is interpolated, and it comes from a whitelist (the prototype-key issue is reported above).
- XSS: the client uses `textContent` and `createElement`; there is no `innerHTML` with user data and no inline script in `index.html`.
- Password hashing (bcrypt), JWT algorithm pinning (HS256), the login rate limit, and the generic 401 message.
- Mass assignment: no `req.body` is passed to the database.
- CORS is limited to a configured list; helmet is enabled; the error handler hides stack traces; the server listens on 127.0.0.1 only.
- No third-party script is loaded, so SRI does not apply.

**Not verified:**
- I could not confirm that the demo bcrypt hash matches the documented password. That needs running `bcrypt.compare`.
- I could not check whether `.env` is tracked in git (I have no git access). `.gitignore` lists it.
- The `tar` critical and `@mapbox/node-pre-gyp` high advisories are transitive. They are not in my findings because the tool does not tie them to a listed direct dependency. Probably they come through `bcrypt`, but that needs the lockfile.
- No Dockerfile, CI workflow, or nginx configuration is in the repository, so those checks were not possible.
- The timing finding and the response-time behaviour of the reservation transaction need measuring on a running server.
- Whether the e-mail retention promised in `mentions.html` is implemented is a privacy question, outside this axis.

</details>

<details><summary>Green IT</summary>

Audit of the Green IT axis is complete: four minor findings are recorded. Nothing is critical or major, because the repository is already quite lean.

**Examined in full:** `public/js/app.js`, `public/index.html`, `public/mentions.html`, `public/css/style.css`, all three SVG images, `src/server.js`, `src/routes/creneaux.js`, `src/routes/auth.js`, `src/middleware/authentification.js`, `src/db.js`, `scripts/initialiser.js`, `package.json`, `README.md`, `.gitignore`.

**Findings recorded:**
1. `public/js/app.js:58`: the affluence poll runs every 60 s forever, including in hidden tabs. Minor, because 60 s is a reasonable interval.
2. `public/index.html:43`: the 198 B separator SVG has no width or height, so the layout shifts while it loads.
3. `scripts/initialiser.js:6`: `creneaux.debut` has no index, although every list query filters and sorts on it.
4. `public/mentions.html:13`: nothing deletes past slots, reservations or accounts, and the one-year deletion promised to users is not implemented.

**Checked and not reported:**
- Assets are tiny: the SVGs are 198 B, 283 B and 551 B. Nothing reaches the 100 kB threshold.
- No web fonts, no third-party scripts, no tracker, no CDN, no icon library.
- All seven runtime dependencies are used. `eslint` is used by the `lint` script.
- Compression is in place (`src/server.js:18`). Static files get `maxAge: "7d"` (`src/server.js:29`). The creneaux list is paginated with `LIMIT`/`OFFSET`. The reservation is a single transaction. There is no N+1 query and no per-item external call.
- No scheduled task, no Dockerfile, no CI configuration, no committed build output or source maps.

**Left out on purpose (too minor to report):**
- `formaterHeure` builds a new `Intl.DateTimeFormat` on each call. This is at most about 40 calls per render.
- Statements are prepared on every request in `creneaux.js` and `auth.js`. The cost is negligible at this scale.
- `plan.svg` is not lazy-loaded. It is 551 B.

**Outside my axis, noticed while reading:**
- `creneaux.js:16`: `Cache-Control: public, max-age=60` on the slot list. After a reservation, the browser can keep showing stale `places_restantes` for up to 60 s. That is a functional bug, not a Green IT one.
- No `package-lock.json` exists, although the README says `npm ci`. This is a reproducibility problem and would also stop CI from caching dependencies reliably.

**Could not verify without running the code:**
- Whether the `creneaux` table is large enough for the missing index to matter in practice.
- The real impact of the polling on server load.
- Rendering and layout shift in a browser.

**Rule references:** I did not have the criteria numbers for the RGESN and CNUMR references, so I cited them by topic (for example "CNUMR BP (images: declare width and height)") rather than by number. Please check the numbers against the reference texts before publishing.

</details>

### Cost of the audit

53 model requests in 147 s: 433,007 input tokens (including 266,856 read from the cache) and 78,463 output tokens.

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
