# Audit report — audit-05-piscine

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-05-piscine` (commit `27b258a`) — 19 files.  
> Generated on 2026-12-04 at 15:12 UTC by `claude-opus-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 0 | 4 | 1 | **5** |
| Security | 0 | 6 | 4 | **10** |
| Green IT | 0 | 0 | 3 | **3** |
| **Total** | **0** | **10** | **8** | **18** |

The pool booking app has no critical code flaw, but its booking and login logic is easy to abuse: one account can drain every slot and ten failed logins lock everyone out. Vulnerable dependencies, including bcrypt's install chain, and several keyboard and screen reader barriers also need attention.

**Where to start:**

1. Reject duplicate reservations and add a UNIQUE constraint on the reservation table (SEC-06).
2. Enable trust proxy so the login rate limiter counts real client IPs (SEC-05).
3. Upgrade bcrypt, express and compression, then commit a lockfile (SEC-01, SEC-02, SEC-03, SEC-07).
4. Stop the init script creating a demo account with a published password (SEC-04).
5. Keep focus after booking and let users pause attendance refresh (A11Y-03, A11Y-04, GREEN-01).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🟠 Major | Orange focus outline has too little contrast on white | `public/css/style.css:20` |
| A11Y-02 | 🟠 Major | Access map image has no alt attribute | `public/index.html:68` |
| A11Y-03 | 🟠 Major | Focus is lost after booking: the slot list is rebuilt with innerHTML | `public/js/app.js:23` |
| A11Y-04 | 🟠 Major | Attendance refreshes every minute with no way to pause it | `public/js/app.js:58` |
| A11Y-05 | 🟡 Minor | Booking confirmation is shown in the attendance section, far from the slot list | `public/js/app.js:50` |
| SEC-01 | 🟠 Major | bcrypt 5.1.1 pulls vulnerable @mapbox/node-pre-gyp and tar at install time | `package.json:16` |
| SEC-02 | 🟠 Major | compression 1.7.5 vulnerable to denial of service (memory leak) | `package.json:18` |
| SEC-03 | 🟠 Major | express 4.21.2 pulls vulnerable body-parser, path-to-regexp and qs | `package.json:19` |
| SEC-04 | 🟠 Major | Init script always creates a demo account with a publicly documented password | `scripts/initialiser.js:13` |
| SEC-05 | 🟠 Major | Login rate limiter counts every client as the reverse proxy's IP | `src/routes/auth.js:8` |
| SEC-06 | 🟠 Major | One account can book the same slot again and again and use up all places | `src/routes/creneaux.js:30` |
| SEC-07 | 🟡 Minor | No lockfile committed, so transitive dependencies are not pinned | `package.json:15` |
| SEC-08 | 🟡 Minor | eslint 9.17.0 is deprecated and has a known vulnerability | `package.json:25` |
| SEC-09 | 🟡 Minor | Login timing reveals which e-mail addresses have an account | `src/routes/auth.js:18` |
| SEC-10 | 🟡 Minor | 30-day JWT with no way to revoke it | `src/routes/auth.js:20` |
| GREEN-01 | 🟡 Minor | Occupancy polling keeps running when the tab is hidden | `public/js/app.js:58` |
| GREEN-02 | 🟡 Minor | No index on creneaux.debut used by the public slot list | `scripts/initialiser.js:6` |
| GREEN-03 | 🟡 Minor | Reservations and past slots are kept forever, no purge exists | `scripts/initialiser.js:7` |

## Accessibility — 5 findings

### A11Y-01 · 🟠 Major · Orange focus outline has too little contrast on white

- **Extract** · [`public/css/style.css:20`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/css/style.css#L20)

  ```css
  outline: 3px solid #f2a900;
  ```
- **Finding:** #f2a900 on the white page background is about 2.0:1, below 3:1. Low-vision keyboard users struggle to see focus on the slot buttons, the select and the links in main and footer. It is about 4.3:1 on the blue header.
- **Fix:**

  ```css
  :focus-visible {
    outline: 3px solid #1c1c1c;
    outline-offset: 2px;
    box-shadow: 0 0 0 5px #f2a900;
  }
  ```

  Dark outline on white plus the orange ring on the blue header: the indicator stays visible on both backgrounds.
- **Rule:** RGAA 3.3 / WCAG 1.4.11
- **Why it holds:** The global :focus-visible outline #f2a900 on the white body background computes to about 2.0:1, below 3:1. No other rule overrides it outside the blue header.

### A11Y-02 · 🟠 Major · Access map image has no alt attribute

- **Extract** · [`public/index.html:68`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/index.html#L68)

  ```html
  <img src="img/plan.svg" width="480" height="300">
  ```
- **Finding:** The access map is informative. Screen readers will read the file name or nothing, so blind users get no information about the pool's location from the map.
- **Fix:**

  ```html
  <img src="img/plan.svg" width="480" height="300" alt="Plan d'accès : la piscine se trouve au nord-est du carrefour, l'arrêt de bus « Piscine » (lignes 21 et 64) est au sud-ouest du carrefour.">
  ```

  Check the alt text against the actual map and describe where the pool and bus stop are.
- **Rule:** RGAA 1.1 / WCAG 1.1.1
- **Why it holds:** Line 68 has an img with no alt. plan.svg is a map showing the pool north-east of the crossroads and a stop south-west, which the nearby text does not describe.

### A11Y-03 · 🟠 Major · Focus is lost after booking: the slot list is rebuilt with innerHTML

- **Extract** · [`public/js/app.js:23`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L23)

  ```js
  liste.innerHTML = "";
  ```
- **Finding:** reserver() calls chargerCreneaux() at line 52, which removes the "Réserver" button that had focus. Focus goes back to the page body, so keyboard and screen reader users lose their place.
- **Fix:**

  ```js
  async function reserver(id) {
    const jeton = sessionStorage.getItem("jeton");
    if (!jeton) {
      window.location.href = "connexion.html?retour=" + encodeURIComponent("#creneaux");
      return;
    }
    document.getElementById("creneau-choisi").value = id;
    const reponse = await fetch(API + "/" + id + "/reservation", {
      method: "POST",
      headers: { Authorization: "Bea****" + jeton },
    });
    document.getElementById("texte-affluence").textContent =
      reponse.ok ? "Créneau réservé." : "Ce créneau n'est plus disponible.";
    await chargerCreneaux();
    const titre = document.getElementById("titre-creneaux");
    titre.setAttribute("tabindex", "-1");
    titre.focus();
  }
  ```

  Add tabindex="-1" to h2#titre-creneaux, or move focus to the rebuilt button of the same slot (keep a data-id on each button).
- **Rule:** RGAA 12.8 / WCAG 2.4.3
- **Why it holds:** reserver() calls chargerCreneaux() (line 52), and line 23 empties the list, which destroys the focused button. Focus is never moved anywhere afterwards.

### A11Y-04 · 🟠 Major · Attendance refreshes every minute with no way to pause it

- **Extract** · [`public/js/app.js:58`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L58)

  ```js
  setInterval(chargerAffluence, 60 * 1000);
  ```
- **Finding:** The attendance text and gauge update on their own every minute. Because #texte-affluence is aria-live, screen readers announce each update and interrupt the user. Nothing lets the user stop it.
- **Fix:**

  ```js
  let minuterie = setInterval(chargerAffluence, 60 * 1000);
  document.getElementById("pause-affluence").addEventListener("click", function () {
    const enPause = this.getAttribute("aria-pressed") === "true";
    if (enPause) {
      chargerAffluence();
      minuterie = setInterval(chargerAffluence, 60 * 1000);
    } else {
      clearInterval(minuterie);
    }
    this.setAttribute("aria-pressed", String(!enPause));
  });
  ```

  Add <button type="button" id="pause-affluence" aria-pressed="false">Mettre en pause l'actualisation</button> to the #affluence section.
- **Rule:** RGAA 13.8 / WCAG 2.2.2
- **Why it holds:** setInterval refreshes the aria-live="polite" #texte-affluence and the gauge every minute. index.html has no pause control and nothing calls clearInterval.

### A11Y-05 · 🟡 Minor · Booking confirmation is shown in the attendance section, far from the slot list

- **Extract** · [`public/js/app.js:50`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L50)

  ```js
  document.getElementById("texte-affluence").textContent =
  ```
- **Finding:** The "Créneau réservé" result replaces the attendance text in an earlier section, usually off screen. Sighted keyboard and magnifier users miss it, and the 60 s attendance refresh overwrites it.
- **Fix:**

  ```js
  // In index.html, add <p id="message-creneau" role="status"></p> just above ul#liste-creneaux, then:
    document.getElementById("message-creneau").textContent =
      reponse.ok ? "Créneau réservé." : "Ce créneau n'est plus disponible.";
  ```

  Put this paragraph in the #creneaux section, just above ul#liste-creneaux. Write the booking result there instead of in #texte-affluence.
- **Rule:** Good practice (no WCAG criterion)
- **Severity revised by the review:** 🟠 Major → 🟡 Minor
- **Why it holds:** The booking result goes into #texte-affluence in the #affluence section, and the 60 s refresh overwrites it. It is aria-live, so it is announced; only visual proximity suffers.

## Security — 10 findings

### SEC-01 · 🟠 Major · bcrypt 5.1.1 pulls vulnerable @mapbox/node-pre-gyp and tar at install time

- **Extract** · [`package.json:16`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L16)

  ```json
  "bcrypt": "5.1.1",
  ```
- **Finding:** npm audit reports tar as critical and node-pre-gyp as high. They run during npm install to download and unpack the native binary, so a tampered archive can write files outside the package folder.
- **Fix:**

  ```json
  "bcrypt": "6.0.0",
  ```

  bcrypt 6 ships prebuilt binaries and no longer depends on node-pre-gyp or tar. The hash format stays the same.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Why it holds:** npm audit lists @mapbox/node-pre-gyp (high) and tar (critical) under bcrypt 5.1.1. bcrypt 6.0.0 drops them and fits the project's node>=20 engine.

### SEC-02 · 🟠 Major · compression 1.7.5 vulnerable to denial of service (memory leak)

- **Extract** · [`package.json:18`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L18)

  ```json
  "compression": "1.7.5",
  ```
- **Finding:** npm audit rates it high: responses closed early leak memory, through on-headers. A client can exhaust the server's memory. The middleware is applied to every request (server.js line 18).
- **Fix:**

  ```json
  "compression": "1.8.2",
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Why it holds:** package.json pins compression 1.7.5, which npm audit flags high (fixed in 1.8.2). server.js line 18 applies compression() to every request.

### SEC-03 · 🟠 Major · express 4.21.2 pulls vulnerable body-parser, path-to-regexp and qs

- **Extract** · [`package.json:19`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L19)

  ```json
  "express": "4.21.2",
  ```
- **Finding:** npm audit rates it high: body-parser and path-to-regexp have denial-of-service flaws, and qs has a moderate one. The public API is exposed to them.
- **Fix:**

  ```json
  "express": "4.22.3",
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Why it holds:** package.json pins express 4.21.2. npm audit flags it high through body-parser, path-to-regexp and qs, with express@4.22.3 as the fix.

### SEC-04 · 🟠 Major · Init script always creates a demo account with a publicly documented password

- **Extract** · [`scripts/initialiser.js:13`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/scripts/initialiser.js#L13)

  ```js
  .run("demo@tilleuls.example", "$2b$12$Q9Zx0n0pM2s7mJbq3b3C1eS1wGq7l0JxWvZ7uS0kq5fJ3o9bX7H2u");
  ```
- **Finding:** The README tells everyone to run this script, and the line 1 comment gives the password in clear. Any instance has a working account anyone can use to book slots.
- **Fix:**

  ```js
  if (process.env.DEMO_EMAIL && process.env.DEMO_HASH) {
    db.prepare("INSERT OR IGNORE INTO nageurs (email, mot_de_passe) VALUES (?, ?)")
      .run(process.env.DEMO_EMAIL, process.env.DEMO_HASH);
  }
  ```

  Only seed a demo account when explicitly configured. Remove the password from the comment on line 1.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Why it holds:** Lines 12-13 always insert demo@tilleuls.example, line 1 gives the password "demo-piscine" in clear, and README line 12 tells everyone to run this script.

### SEC-05 · 🟠 Major · Login rate limiter counts every client as the reverse proxy's IP

- **Extract** · [`src/routes/auth.js:8`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/auth.js#L8)

  ```js
  const limiteur = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false });
  ```
- **Finding:** The server listens on 127.0.0.1 only (server.js line 39), so traffic comes through a local proxy. Without "trust proxy", req.ip is always the proxy. Ten failed logins from anyone then block login for all users for 15 minutes.
- **Fix:**

  ```js
  app.set("trust proxy", 1);
  ```

  Add this in src/server.js right after `const app = express();`. Set the hop count to match the real proxy setup.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Why it holds:** server.js binds to 127.0.0.1 behind a proxy and never sets "trust proxy", so the limiter keys every request on the proxy IP. That means ten failed logins lock out everyone.

### SEC-06 · 🟠 Major · One account can book the same slot again and again and use up all places

- **Extract** · [`src/routes/creneaux.js:30`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/creneaux.js#L30)

  ```js
  db.prepare("INSERT INTO reservations (creneau_id, nageur_id) VALUES (?, ?)").run(creneauId, nageurId);
  ```
- **Finding:** Nothing checks for an existing reservation, and the table has no UNIQUE constraint. One logged-in user can loop on POST /:id/reservation and empty every slot, locking out other swimmers.
- **Fix:**

  ```js
  const reserver = db.transaction(function (creneauId, nageurId) {
    const deja = db.prepare("SELECT 1 FROM reservations WHERE creneau_id = ? AND nageur_id = ?").get(creneauId, nageurId);
    if (deja) return false;
    const maj = db.prepare("UPDATE creneaux SET places_restantes = places_restantes - 1 WHERE id = ? AND places_restantes > 0")
      .run(creneauId);
    if (maj.changes === 0) return false;
    db.prepare("INSERT INTO reservations (creneau_id, nageur_id) VALUES (?, ?)").run(creneauId, nageurId);
    return true;
  });
  ```

  Also add UNIQUE (creneau_id, nageur_id) to the reservations table in scripts/initialiser.js. Consider capping the number of future bookings per user.
- **Rule:** OWASP A04:2021 – Insecure Design
- **Why it holds:** The reserver transaction never checks for an existing booking, and the reservations table in scripts/initialiser.js line 7 has no UNIQUE(creneau_id, nageur_id) constraint.

### SEC-07 · 🟡 Minor · No lockfile committed, so transitive dependencies are not pinned

- **Extract** · [`package.json:15`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L15)

  ```json
  "dependencies": {
  ```
- **Finding:** Each install resolves sub-dependencies again, with no integrity hashes. A compromised or broken release can slip in unnoticed. The `npm ci` in the README also fails without package-lock.json.
- **Fix:**

  ```sh
  npm install && git add package-lock.json
  ```

  Commit the generated package-lock.json and use npm ci in deployments.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Why it holds:** The repository has no package-lock.json, and the README's npm ci (line 11) needs one. Transitive versions are therefore unpinned and have no integrity hashes.

### SEC-08 · 🟡 Minor · eslint 9.17.0 is deprecated and has a known vulnerability

- **Extract** · [`package.json:25`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L25)

  ```json
  "eslint": "9.17.0"
  ```
- **Finding:** The npm registry marks this version as unsupported. npm audit reports a low-severity flaw through @eslint/plugin-kit. It is a dev tool only, so the impact is limited to developer machines and CI.
- **Fix:**

  ```json
  "eslint": "9.39.5"
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Why it holds:** npm audit flags eslint 9.17.0 as low through @eslint/plugin-kit, fixed in 9.39.5. It is a dev dependency only, so minor is right.

### SEC-09 · 🟡 Minor · Login timing reveals which e-mail addresses have an account

- **Extract** · [`src/routes/auth.js:18`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/auth.js#L18)

  ```js
  const valide = nageur && (await bcrypt.compare(motDePasse, nageur.mot_de_passe));
  ```
- **Finding:** bcrypt only runs when the e-mail exists. An unknown address gets an answer right away, a known one about 250 ms later, so an attacker can list registered swimmers.
- **Fix:**

  ```js
  // At module level, next to parEmail:
  const HASH_FACTICE = bcrypt.hashSync("mot-de-passe-factice", 12);

  // Line 18, in the handler:
      const valide = (await bcrypt.compare(motDePasse, nageur ? nageur.mot_de_passe : HASH_FACTICE)) && Boolean(nageur);
  ```

  Always run one bcrypt comparison, against a dummy hash when the user does not exist. Better: generate the dummy hash once at startup with bcrypt.hashSync.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Why it holds:** bcrypt.compare short-circuits when no account matches the e-mail, so unknown addresses get a measurably faster reply. The rate limiter slows this enumeration but does not stop it.

### SEC-10 · 🟡 Minor · 30-day JWT with no way to revoke it

- **Extract** · [`src/routes/auth.js:20`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/auth.js#L20)

  ```js
  const jeton = jwt.sign({ id: nageur.id }, process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "30d" });
  ```
- **Finding:** A stolen token keeps working for a month, even after a password change. There is no logout or deny-list on the server.
- **Fix:**

  ```js
  const jeton = jwt.sign({ id: nageur.id }, process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "2h" });
  ```

  Use a short lifetime. If longer sessions are needed, add a refresh token that can be revoked.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Why it holds:** The token lasts 30 days. The authentifier middleware only calls jwt.verify, and the repo has no deny-list, no password-change check and no logout route.

## Green IT — 3 findings

### GREEN-01 · 🟡 Minor · Occupancy polling keeps running when the tab is hidden

- **Extract** · [`public/js/app.js:58`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L58)

  ```js
  setInterval(chargerAffluence, 60 * 1000);
  ```
- **Finding:** The page calls /api/creneaux/affluence every 60 s for as long as it stays open, even in a background tab nobody looks at. Nothing ever calls clearInterval.
- **Fix:**

  ```js
  let minuteur = setInterval(chargerAffluence, 60 * 1000);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      clearInterval(minuteur);
    } else {
      chargerAffluence();
      minuteur = setInterval(chargerAffluence, 60 * 1000);
    }
  });
  ```

  Polling stops while the tab is hidden and refreshes right away when the tab comes back.
- **Rule:** CNUMR BP 017 / RGESN 6.5
- **Why it holds:** The setInterval at line 58 polls /api/creneaux/affluence every 60 s with no visibilitychange handling and no clearInterval anywhere.

### GREEN-02 · 🟡 Minor · No index on creneaux.debut used by the public slot list

- **Extract** · [`scripts/initialiser.js:6`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/scripts/initialiser.js#L6)

  ```js
  CREATE TABLE IF NOT EXISTS creneaux (id INTEGER PRIMARY KEY, bassin TEXT, debut TEXT, fin TEXT, places_restantes INTEGER);
  ```
- **Finding:** Each page load runs `WHERE debut >= datetime('now') ORDER BY debut` (src/routes/creneaux.js:14). Without an index, SQLite scans and sorts the whole table, and past slots are never deleted.
- **Fix:**

  ```js
  CREATE INDEX IF NOT EXISTS idx_creneaux_debut ON creneaux (debut);
  ```

  Add this line to the db.exec block after the CREATE TABLE statements.
- **Rule:** RGESN 7.2 / CNUMR BP 064
- **Why it holds:** No index is created on creneaux.debut, yet src/routes/creneaux.js line 14 filters and sorts on debut by default on every public list request.

### GREEN-03 · 🟡 Minor · Reservations and past slots are kept forever, no purge exists

- **Extract** · [`scripts/initialiser.js:7`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/scripts/initialiser.js#L7)

  ```js
  CREATE TABLE IF NOT EXISTS reservations (id INTEGER PRIMARY KEY, creneau_id INTEGER, nageur_id INTEGER);
  ```
- **Finding:** The code never deletes anything, so reservations and past slots pile up. public/mentions.html:13 promises deletion after one year of inactivity, but nothing implements it.
- **Fix:**

  ```js
  db.exec(`
    DELETE FROM reservations WHERE creneau_id IN (SELECT id FROM creneaux WHERE fin < datetime('now', '-1 year'));
    DELETE FROM creneaux WHERE fin < datetime('now', '-1 year');
  `);
  ```

  Run this once a day, for example from a small script started by cron. Apply the same rule to inactive swimmer accounts.
- **Rule:** RGESN 4.3 / CNUMR BP 080
- **Why it holds:** The repository has no DELETE statement at all, so reservations and past slots pile up, although mentions.html line 13 promises deletion after one year.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Security | express-rate-limit resolves against the vulnerable express dependency tree | `package.json:20` | npm audit does not flag express-rate-limit itself. Its listed advisories are express's body-parser, path-to-regexp and qs, so this duplicates SEC-03, and bumping it fixes nothing. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` (current files and git history), `semgrep` (static analysis) and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.


### Agent summaries

<details><summary>Accessibility</summary>

I found 5 accessibility problems, all rated major. None of them blocks a main task completely. I read `public/index.html`, `public/mentions.html`, `public/css/style.css`, `public/js/app.js` and the SVG images.

**Findings**
1. **Map with no text alternative** (`index.html:68`): the access map has no `alt`, so blind users get none of its information. The SVG's source line is cut off in the tool, so I only saw part of the map. The proposed alt text needs checking against the real image. (RGAA 1.1 / WCAG 1.1.1)
2. **Focus lost after booking** (`app.js:23`): after a booking, the slot list is cleared and rebuilt. The "Réserver" button that had focus disappears, so keyboard and screen reader users lose their place. (RGAA 12.8 / WCAG 2.4.3)
3. **Booking result shown far from the action** (`app.js:50`): "Créneau réservé" replaces the attendance text in an earlier section, usually off screen. The once-a-minute attendance refresh then overwrites it. No WCAG criterion strictly requires this, so I filed it as good practice. (Good practice, no WCAG criterion)
4. **Attendance refresh with no pause** (`app.js:58`): attendance updates every minute and can't be stopped. Because that text is a live region, screen readers announce every update. (RGAA 13.8 / WCAG 2.2.2)
5. **Weak focus outline** (`style.css:20`): the orange outline is about 2.0:1 on the white page, below the 3:1 minimum. It is about 4.3:1 on the blue header. (RGAA 3.3 / WCAG 1.4.11)

**Checked and fine**
- `lang="fr"` on both pages, with a distinct `<title>` on each.
- The viewport setting doesn't block zoom.
- Skip link, landmarks and headings (one h1, then h2s) on `index.html`.
- The hours table has a caption and headers with `scope`.
- The logo has a meaningful alt and the wave image is marked decorative.
- The link that opens a new tab says so.
- The sort select has a label and only re-sorts the list; it doesn't change page.
- The booking buttons have clear names that start with the visible text.
- The attendance gauge is labelled.
- Text contrast passes; the pre-scan found no failing pair.
- The page respects `prefers-reduced-motion`.
- The booking buttons look larger than 24 × 24 px.

**Leads not reported**
- **Slot list not announced:** the pre-scan flags that `#liste-creneaux` changes without being announced. I didn't report it. It changes only when the user sorts it, which isn't a status message under WCAG 4.1.3, and the booking result goes to a live region.
- **`mentions.html` structure:** it has only a `<main>` and no skip link. With so little content, I didn't count either as a failure.

**Not verified (needs a browser)**
- The exact size of the booking buttons and the focus outline's look against real backgrounds.
- What happens when the slot list fails to load. `chargerCreneaux()` doesn't catch errors, so the list probably stays empty with no message, but I didn't run it.
- The login page that `reserver()` redirects to (`connexion.html`). It isn't in the repository, so I couldn't audit it.

</details>

<details><summary>Security</summary>

I found 11 security problems in this repository: none critical, 6 major and 5 minor. I read every server file, the client script and pages, the config files, the test and the init script.

**Major**
- **Demo account with a known password** (`scripts/initialiser.js:13`): the README tells everyone to run this script. It always creates a demo account, and the comment on line 1 gives its password in clear text.
- **One user can empty any slot** (`src/routes/creneaux.js:30`): nothing stops the same person from booking the same slot again and again until no places are left. The table has no unique constraint on (slot, swimmer).
- **One attacker can block all logins** (`src/routes/auth.js:8`): the server only listens on 127.0.0.1, so all traffic comes through a local proxy. Without `trust proxy`, the login limiter sees every user as the same IP. Ten failed logins from anyone lock everyone out for 15 minutes.
- **Vulnerable dependencies**:
  - `express` 4.21.2: denial-of-service flaws in body-parser, path-to-regexp and qs.
  - `compression` 1.7.5: memory leak an attacker can trigger.
  - `bcrypt` 5.1.1: pulls in vulnerable `tar` (critical) and `node-pre-gyp` (high), which run during `npm install`.

**Minor**
- **Login timing reveals accounts** (`src/routes/auth.js:18`): an unknown e-mail gets an answer at once, a known one about 250 ms later.
- **Long-lived tokens** (`src/routes/auth.js:20`): a login token lasts 30 days and cannot be revoked.
- **`express-rate-limit`** is flagged through the same vulnerable express packages. Upgrading express fixes it.
- **`eslint` 9.17.0** is deprecated and has a low-severity flaw (dev tool only).
- **No lockfile is committed.** Sub-dependencies are not pinned, and the `npm ci` step in the README fails without one.

**Leads I checked and dropped**
- **SQL `ORDER BY ${colonne}`**: the value always comes from a fixed list of allowed columns, so it cannot be injected.
- **CORS**: only origins on an explicit list are allowed, and no credentials are sent.
- **CSRF**: the token travels in an `Authorization` header, not a cookie, so there is nothing to forge.
- **Possible IDOR on the booking route**: it books for the logged-in user only, and slots are public.
- **JWT checks**: the secret is required at startup and verification fixes the algorithm.
- **`.env.example` secret**: it is a placeholder. The real `.env` is excluded by `.gitignore`.
- **Test fixture password**: it is test-only and unlocks nothing.
- **Client XSS**: `app.js` only uses `textContent` and `createElement`.
- **Error messages**: the client gets a generic message and the stack trace stays in the server log.

**What I could not check**
- **The proxy setup**: there is no nginx or proxy config in the repo, so its TLS and headers are unknown.
- **Behaviour after the upgrades**: whether the app still works needs running it.
- **The browser page**: `con***********`, the login page that `app.js` sends users to, is not in the repository, so I could not check how the login form handles the token.
- **The CSP**: I did not check helmet's default CSP against the pages in a browser.

</details>

<details><summary>Green IT</summary>

I found three minor problems. The repository is light and mostly clean: 15.4 kB in total, 4.8 kB for a visit to the home page and 1.6 kB for the legal notice page.

**What I reported**
1. **`public/js/app.js:58`**: the page asks the server for pool occupancy every 60 s. It never stops, even when the tab is hidden. The fix pauses it when the tab is in the background and restarts it when the tab comes back.
2. **`scripts/initialiser.js:6`**: the `creneaux` (slots) table has no index on `debut`. Every page load runs `WHERE debut >= datetime('now') ORDER BY …`, so the database scans and sorts the whole table each time. The impact stays small while the table is small.
3. **`scripts/initialiser.js:7`**: nothing is ever deleted. Reservations and past slots keep piling up. The legal notice (`public/mentions.html:13`) promises deletion after one year of inactivity, but no code does it. The fix is a daily purge.

**Good practices already in place (not findings)**
- **Server:**
  - Responses are compressed (`compression()`).
  - Static files are cached for 7 days (`maxAge: "7d"`).
  - API responses set `Cache-Control` (60 s for slots, 30 s for occupancy), which matches the 60 s polling.
  - The slot list is paginated (`LIMIT 20` / `OFFSET`) and the queries select only the columns they need. The database connection is opened once and shared, in WAL mode.
- **Front end:**
  - The script loads with `defer`, uses only native APIs (`fetch`, `Intl.DateTimeFormat`) and pulls in no library.
  - Images are small SVGs (198–551 B).
  - Fonts are system fonts, with no third-party resource.
  - There is no animation, and the CSS respects `prefers-reduced-motion`.
- **Dependencies:** each one is used, with no duplicates and nothing oversized. `eslint` is never imported, but the `lint` script uses it, so it is not dead weight.

**Not reported**
- `img/vague.svg` has no `width`/`height`. The file is 198 B and the CSS sets its width to 8rem, so this wastes nothing.
- `formaterHeure` creates a new `Intl.DateTimeFormat` twice per slot. With at most 20 slots per page, that cost is negligible.
- The repository has no Dockerfile, CI or committed build output, so there was no delivery chain to check.

**What I could not verify without running it**
- The real size of the tables in production, and how slow the slot query actually is.
- How often occupancy really changes: if it is updated less often than every minute, the polling interval could be longer.
- The headers actually served behind any reverse proxy.

</details>

### Cost of the audit

45 model requests in 124 s: 417,770 input tokens (including 297,433 read from the cache) and 33,310 output tokens.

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
```

</details>
