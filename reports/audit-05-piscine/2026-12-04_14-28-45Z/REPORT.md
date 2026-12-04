# Audit report — audit-05-piscine

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-05-piscine` (commit `27b258a`) — 19 files.  
> Generated on 2026-12-04 at 14:28 UTC by `claude-opus-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 0 | 4 | 1 | **5** |
| Security | 0 | 5 | 4 | **9** |
| Green IT | 0 | 0 | 4 | **4** |
| **Total** | **0** | **9** | **9** | **18** |

The pool booking app is functional but exposed: vulnerable dependencies, a documented default account on every install and unlimited repeat bookings let anyone log in, fill slots or knock the API over. Keyboard and screen reader users also struggle with an invisible focus outline, a map without alt text and focus lost after booking.

**Where to start:**

1. Remove the demo account and its documented default password from the init script (SEC-04).
2. Reject duplicate bookings with a check and a UNIQUE constraint on reservations (SEC-05).
3. Upgrade bcrypt, express and compression, then commit a package-lock.json (SEC-01, SEC-02, SEC-03, SEC-06).
4. Raise focus outline contrast to 3:1 and add alt text to the map (A11Y-01, A11Y-02).
5. Keep focus and show the booking result next to the slot list (A11Y-03, A11Y-04).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🟠 Major | Orange focus outline has a 2.0:1 contrast on the white page | `public/css/style.css:20` |
| A11Y-02 | 🟠 Major | Access map image has no alt attribute | `public/index.html:68` |
| A11Y-03 | 🟠 Major | Focus is lost after booking: the slot list is rebuilt with innerHTML | `public/js/app.js:23` |
| A11Y-04 | 🟠 Major | Booking result is written in the attendance section, far from the slot list | `public/js/app.js:50` |
| A11Y-05 | 🟡 Minor | Re-sorting or loading the slot list is not announced | `public/index.html:61` |
| SEC-01 | 🟠 Major | bcrypt 5.1.1 pulls vulnerable tar and @mapbox/node-pre-gyp | `package.json:16` |
| SEC-02 | 🟠 Major | compression 1.7.5 is vulnerable to denial of service | `package.json:18` |
| SEC-03 | 🟠 Major | express 4.21.2 has known high-severity vulnerabilities | `package.json:19` |
| SEC-04 | 🟠 Major | Init script creates a demo account with a documented default password | `scripts/initialiser.js:13` |
| SEC-05 | 🟠 Major | One user can book the same slot over and over and use up all its places | `src/routes/creneaux.js:30` |
| SEC-06 | 🟡 Minor | No lockfile committed: transitive dependencies are not pinned | `package.json:15` |
| SEC-07 | 🟡 Minor | eslint 9.17.0 is deprecated and has a known vulnerability | `package.json:25` |
| SEC-08 | 🟡 Minor | Login response time reveals which e-mail addresses have an account | `src/routes/auth.js:18` |
| SEC-09 | 🟡 Minor | JWT stays valid for 30 days and cannot be revoked | `src/routes/auth.js:20` |
| GREEN-01 | 🟡 Minor | Separator image has no width/height attributes | `public/index.html:43` |
| GREEN-02 | 🟡 Minor | Affluence polling keeps running when the tab is hidden | `public/js/app.js:58` |
| GREEN-03 | 🟡 Minor | No index on creneaux.debut, used to filter and sort on every list request | `scripts/initialiser.js:6` |
| GREEN-04 | 🟡 Minor | No purge of past slots and old reservations | `scripts/initialiser.js:7` |

## Accessibility — 5 findings

### A11Y-01 · 🟠 Major · Orange focus outline has a 2.0:1 contrast on the white page

- **Extract** · [`public/css/style.css:20`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/css/style.css#L20)

  ```css
  outline: 3px solid #f2a900;
  ```
- **Finding:** #f2a900 on #ffffff is about 2.0:1, below 3:1. The outline is offset onto the white background, so keyboard users can hardly see focus on the select, the "Réserver" buttons and the links in main and footer.
- **Fix:**

  ```css
  :focus-visible {
    outline: 3px solid #1c1c1c;
    outline-offset: 2px;
    box-shadow: 0 0 0 5px #f2a900;
  }
  ```

  The dark outline gives about 17:1 on white. The orange ring keeps about 4.3:1 against the blue header.
- **Rule:** RGAA 3.3 / WCAG 1.4.11
- **Verification:** confirmed by review — The global :focus-visible outline is #f2a900 on a #ffffff body background, which works out to about 2.0:1, below the 3:1 non-text contrast threshold. No other style overrides it.

### A11Y-02 · 🟠 Major · Access map image has no alt attribute

- **Extract** · [`public/index.html:68`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/index.html#L68)

  ```html
  <img src="img/plan.svg" width="480" height="300">
  ```
- **Finding:** The map showing the pool, the streets and the bus stop has no alt. Screen readers announce the file name or nothing, so blind users miss the location information. (Replaces finding #1, whose extract had a typo.)
- **Fix:**

  ```html
  <img src="img/plan.svg" width="480" height="300" alt="Plan d'accès : la piscine se trouve au nord-est du carrefour, l'arrêt de bus « Piscine » (lignes 21 et 64) est au sud-ouest du carrefour.">
  ```

  Adjust the wording to what the map actually shows (street names, walking direction from the stop).
- **Rule:** RGAA 1.1 / WCAG 1.1.1
- **Verification:** confirmed by review — Line 68 img plan.svg has no alt; the SVG shows the pool northeast and the bus stop southwest of the crossroads, which the nearby text does not give.

### A11Y-03 · 🟠 Major · Focus is lost after booking: the slot list is rebuilt with innerHTML

- **Extract** · [`public/js/app.js:23`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L23)

  ```js
  liste.innerHTML = "";
  ```
- **Finding:** After a click on "Réserver", reserver() calls chargerCreneaux() (line 52), which deletes the focused button. Keyboard and screen reader users are sent back to the top of the page.
- **Fix:**

  ```js
  async function chargerCreneaux(idAFocaliser) {
    const tri = document.getElementById("tri").value;
    const liste = document.getElementById("liste-creneaux");
    const reponse = await fetch(API + "?tri=" + encodeURIComponent(tri));
    const creneaux = await reponse.json();
    liste.replaceChildren();
    for (const c of creneaux) {
      const li = document.createElement("li");
      li.className = "creneau";
      const texte = document.createElement("span");
      texte.textContent = formaterHeure(c.debut) + " · " + c.bassin + " · " + c.places_restantes + " places ";
      const bouton = document.createElement("button");
      bouton.type = "button";
      bouton.dataset.id = c.id;
      bouton.textContent = "Réserver";
      bouton.setAttribute("aria-label", "Réserver le créneau du " + formaterHeure(c.debut) + ", " + c.bassin);
      bouton.addEventListener("click", function () { reserver(c.id); });
      li.append(texte, bouton);
      liste.appendChild(li);
    }
    if (idAFocaliser === undefined) return;
    const cible = liste.querySelector('button[data-id="' + idAFocaliser + '"]') || document.getElementById("message-creneau");
    if (cible) cible.focus();
  }

  // In reserver(), replace chargerCreneaux(); with:
  //   chargerCreneaux(id);
  // and do not pass the change event as the id:
  document.getElementById("tri").addEventListener("change", function () { chargerCreneaux(); });
  ```

  In reserver(), call chargerCreneaux(id). Give the message paragraph tabindex="-1" so it can take focus when the slot disappears.
- **Rule:** RGAA 12.8 / WCAG 2.4.3
- **Verification:** confirmed by review — reserver() calls chargerCreneaux() at line 52, which empties the list at line 23 and destroys the focused button, and nothing restores focus afterwards.

### A11Y-04 · 🟠 Major · Booking result is written in the attendance section, far from the slot list

- **Extract** · [`public/js/app.js:50`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L50)

  ```js
  document.getElementById("texte-affluence").textContent =
  ```
- **Finding:** "Créneau réservé." or the error replaces the attendance figure in another section. Screen magnifier users do not see it, and the 60 s attendance refresh erases it. The attendance text becomes wrong.
- **Fix:**

  ```js
  document.getElementById("message-creneau").textContent =
  ```

  Add <p id="message-creneau" role="status" tabindex="-1"></p> just above <ul id="liste-creneaux"> in index.html.
- **Rule:** RGAA 7.5 / WCAG 4.1.3
- **Verification:** confirmed by review — Line 50 writes the booking result into #texte-affluence, which is in the attendance section. It is aria-live but far from the slot list, overwrites the attendance figure, and the 60 s refresh erases it.

### A11Y-05 · 🟡 Minor · Re-sorting or loading the slot list is not announced

- **Extract** · [`public/index.html:61`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/index.html#L61)

  ```html
  <ul id="liste-creneaux"></ul>
  ```
- **Finding:** Changing the "Trier" select rebuilds the list (app.js line 23) with no feedback. Screen reader users are not told the list changed or how many slots it holds, and an empty list says nothing.
- **Fix:**

  ```html
  <p id="resume-creneaux" role="status"></p>
  <ul id="liste-creneaux"></ul>
  ```

  At the end of chargerCreneaux(), set resume-creneaux to e.g. creneaux.length + " créneaux, triés par " + tri, or "Aucun créneau disponible".
- **Rule:** RGAA 7.5 / WCAG 4.1.3
- **Verification:** confirmed by review — chargerCreneaux() empties and rebuilds #liste-creneaux on sort change with no live region or count message; an empty result says nothing.

## Security — 9 findings

### SEC-01 · 🟠 Major · bcrypt 5.1.1 pulls vulnerable tar and @mapbox/node-pre-gyp

- **Extract** · [`package.json:16`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L16)

  ```json
  "bcrypt": "5.1.1",
  ```
- **Finding:** npm audit flags tar (critical) and @mapbox/node-pre-gyp (high), both pulled in by bcrypt. They download and unpack the native binary at install time.
- **Fix:**

  ```json
  "bcrypt": "6.0.0",
  ```

  bcrypt 6 ships prebuilt binaries through node-gyp-build and drops node-pre-gyp and tar. The API is unchanged.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — npm audit lists tar (critical) and @mapbox/node-pre-gyp (high) pulled in by bcrypt 5.1.1; bcrypt 6 drops them and its compare API used in auth.js is unchanged.

### SEC-02 · 🟠 Major · compression 1.7.5 is vulnerable to denial of service

- **Extract** · [`package.json:18`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L18)

  ```json
  "compression": "1.7.5",
  ```
- **Finding:** npm audit (high): a memory leak when a response is closed early, through on-headers. Clients that disconnect again and again can exhaust the server's memory.
- **Fix:**

  ```json
  "compression": "1.8.2",
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — compression 1.7.5 is pinned and used in src/server.js; npm audit flags compression <=1.8.1 as high (memory-leak DoS via on-headers), fixed in 1.8.2.

### SEC-03 · 🟠 Major · express 4.21.2 has known high-severity vulnerabilities

- **Extract** · [`package.json:19`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L19)

  ```json
  "express": "4.21.2",
  ```
- **Finding:** npm audit flags express through body-parser (high), path-to-regexp (high) and qs (moderate). These issues allow denial of service on the public API.
- **Fix:**

  ```json
  "express": "4.22.3",
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — package.json pins express 4.21.2, which npm audit flags as high via body-parser, path-to-regexp and qs; it is fixed in 4.22.3, and server.js uses express.json.

### SEC-04 · 🟠 Major · Init script creates a demo account with a documented default password

- **Extract** · [`scripts/initialiser.js:13`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/scripts/initialiser.js#L13)

  ```js
  .run("demo@tilleuls.example", "$2b$12$Q9Zx0n0pM2s7mJbq3b3C1eS1wGq7l0JxWvZ7uS0kq5fJ3o9bX7H2u");
  ```
- **Finding:** Every install runs this script (README), so every database gets a known account whose password is written in the line 1 comment. Anyone can log in with it and book slots.
- **Fix:**

  ```js
  if (process.env.DEMO_MOT_DE_PASSE) {
    const bcrypt = require("bcrypt");
    db.prepare("INSERT OR IGNORE INTO nageurs (email, mot_de_passe) VALUES (?, ?)")
      .run("demo@tilleuls.example", bcrypt.hashSync(process.env.DEMO_MOT_DE_PASSE, 12));
  }
  ```

  Only create the demo account when a password is given explicitly, and remove the password from the line 1 comment.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 13 inserts a demo account with a fixed hash, line 1 gives its password "demo-piscine", and README line 12 runs the script on every install; bcrypt is already a dependency.

### SEC-05 · 🟠 Major · One user can book the same slot over and over and use up all its places

- **Extract** · [`src/routes/creneaux.js:30`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/creneaux.js#L30)

  ```js
  db.prepare("INSERT INTO reservations (creneau_id, nageur_id) VALUES (?, ?)").run(creneauId, nageurId);
  ```
- **Finding:** Nothing checks whether the swimmer already has a booking for the slot, and the reservations table has no UNIQUE constraint. One account can repeat the POST until the slot is full, so other swimmers cannot book.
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

  Also add UNIQUE (creneau_id, nageur_id) to the reservations table in scripts/initialiser.js. You can return a separate 409 message for "already booked".
- **Rule:** OWASP A04:2021 – Insecure Design
- **Verification:** confirmed by review — The reserver transaction decrements places and inserts without checking for an existing (creneau_id, nageur_id) row, and the reservations table in scripts/initialiser.js has no UNIQUE constraint.

### SEC-06 · 🟡 Minor · No lockfile committed: transitive dependencies are not pinned

- **Extract** · [`package.json:15`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L15)

  ```json
  "dependencies": {
  ```
- **Finding:** There is no package-lock.json. Direct versions are exact, but every install resolves sub-dependencies again with no integrity hashes. The README's `npm ci` also fails without a lockfile.
- **Fix:**

  ```sh
  npm install --package-lock-only && git add package-lock.json
  ```
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — The repository has no package-lock.json (it is not ignored, simply missing), and the README's `npm ci` step needs one to work.

### SEC-07 · 🟡 Minor · eslint 9.17.0 is deprecated and has a known vulnerability

- **Extract** · [`package.json:25`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L25)

  ```json
  "eslint": "9.17.0"
  ```
- **Finding:** The npm registry marks this version as no longer supported. npm audit flags it (low) through @eslint/plugin-kit. It is a dev-only tool used by the lint script.
- **Fix:**

  ```json
  "eslint": "9.39.5"
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — eslint 9.17.0 is a devDependency in the affected range 9.10.0–9.26.0 (low, via @eslint/plugin-kit); the fix is 9.39.5 and the impact is dev-only.

### SEC-08 · 🟡 Minor · Login response time reveals which e-mail addresses have an account

- **Extract** · [`src/routes/auth.js:18`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/auth.js#L18)

  ```js
  const valide = nageur && (await bcrypt.compare(motDePasse, nageur.mot_de_passe));
  ```
- **Finding:** bcrypt only runs when the e-mail exists. An unknown address gets an answer right away, a known one after a cost-12 hash. The time difference shows who is registered.
- **Fix:**

  ```js
  // au niveau du module, après parEmail :
  const HASH_FACTICE = bcrypt.hashSync("compte-inexistant", 12);

  // dans le handler, à la place de la ligne 18 :
      const hash = nageur ? nageur.mot_de_passe : HASH_FACTICE;
      const valide = (await bcrypt.compare(motDePasse, hash)) && Boolean(nageur);
  ```

  Declare HASH_FACTICE at module level, next to parEmail.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 18 short-circuits when no account matches, so bcrypt cost 12 runs only for known e-mails. The rate limit of 10 per 15 min slows this timing enumeration but does not stop it.

### SEC-09 · 🟡 Minor · JWT stays valid for 30 days and cannot be revoked

- **Extract** · [`src/routes/auth.js:20`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/auth.js#L20)

  ```js
  const jeton = jwt.sign({ id: nageur.id }, process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "30d" });
  ```
- **Finding:** There is no logout, deny-list or token version. A stolen token, readable by any script on the page from sessionStorage, can book slots in the victim's name for a month.
- **Fix:**

  ```js
  const jeton = jwt.sign({ id: nageur.id }, process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "2h" });
  ```

  The token is stored in sessionStorage, so it only lives for the browser session anyway. A short lifetime matches that.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — The token is signed with expiresIn "30d". The middleware only runs jwt.verify, with no revocation or logout, and app.js reads the token from sessionStorage.

## Green IT — 4 findings

### GREEN-01 · 🟡 Minor · Separator image has no width/height attributes

- **Extract** · [`public/index.html:43`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/index.html#L43)

  ```html
  <img src="img/vague.svg" alt="" class="separateur">
  ```
- **Finding:** vague.svg (198 B) has no intrinsic dimensions in the HTML. The CSS sets only its width (8rem), so the browser recomputes the layout once the image loads.
- **Fix:**

  ```html
  <img src="img/vague.svg" alt="" class="separateur" width="128" height="12">
  ```

  Use the real viewBox ratio of vague.svg for the width and height values.
- **Rule:** CNUMR BP 034 / RGESN 5.1
- **Verification:** confirmed by review — The img has no width/height and the CSS sets only width: 8rem; vague.svg's viewBox is 128x12, so the proposed height of 16 is wrong.

### GREEN-02 · 🟡 Minor · Affluence polling keeps running when the tab is hidden

- **Extract** · [`public/js/app.js:58`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L58)

  ```js
  setInterval(chargerAffluence, 60 * 1000);
  ```
- **Finding:** The page calls /api/creneaux/affluence every 60 s forever, even in a background tab nobody looks at. A tab left open all day sends about 1,000 useless requests.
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

  Polling stops while the tab is hidden and the data is refreshed once when the user comes back.
- **Rule:** CNUMR BP 034 / RGESN 6.3
- **Verification:** confirmed by review — setInterval(chargerAffluence, 60000) runs without any visibilitychange handling anywhere in app.js, so polling continues in hidden tabs.

### GREEN-03 · 🟡 Minor · No index on creneaux.debut, used to filter and sort on every list request

- **Extract** · [`scripts/initialiser.js:6`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/scripts/initialiser.js#L6)

  ```js
  CREATE TABLE IF NOT EXISTS creneaux (id INTEGER PRIMARY KEY, bassin TEXT, debut TEXT, fin TEXT, places_restantes INTEGER);
  ```
- **Finding:** GET /api/creneaux (src/routes/creneaux.js:13-14) filters on `debut >= datetime('now')` and sorts by debut by default. Without an index, every page load scans the whole table, including all past slots.
- **Fix:**

  ```js
  CREATE TABLE IF NOT EXISTS creneaux (id INTEGER PRIMARY KEY, bassin TEXT, debut TEXT, fin TEXT, places_restantes INTEGER);
  CREATE INDEX IF NOT EXISTS idx_creneaux_debut ON creneaux (debut);
  ```
- **Rule:** RGESN 7.1 / CNUMR BP 072
- **Verification:** confirmed by review — creneaux.js lines 13-14 filter on debut >= datetime('now') and sort by debut by default, and the repository has no CREATE INDEX.

### GREEN-04 · 🟡 Minor · No purge of past slots and old reservations

- **Extract** · [`scripts/initialiser.js:7`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/scripts/initialiser.js#L7)

  ```js
  CREATE TABLE IF NOT EXISTS reservations (id INTEGER PRIMARY KEY, creneau_id INTEGER, nageur_id INTEGER);
  ```
- **Finding:** The repository never runs a DELETE. Past slots and reservations pile up with no end. mentions.html line 13 promises that inactive accounts are deleted after one year, but no code does this.
- **Fix:**

  ```js
  db.prepare("DELETE FROM reservations WHERE creneau_id IN (SELECT id FROM creneaux WHERE fin < datetime('now', '-1 year'))").run();
  db.prepare("DELETE FROM creneaux WHERE fin < datetime('now', '-1 year')").run();
  ```

  Run this in a daily purge script, for example from cron, and add the same kind of purge for inactive nageurs.
- **Rule:** RGESN 4.4 / CNUMR BP 081
- **Verification:** confirmed by review — A search finds no DELETE anywhere in the repository, while mentions.html line 13 promises deletion after one year of inactivity.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Accessibility | Access map image has no alt attribute | `public/index.html:68` | Duplicate of A11Y-02, which describes the same plan.svg image at line 68 without the stray ")" in its extract and fix_code. |
| REJ-02 | Security | express-rate-limit resolves to a vulnerable express tree | `package.json:20` | express-rate-limit is not flagged itself; the listed packages come from its express peer dependency, so this duplicates SEC-03, and bumping express-rate-limit fixes nothing. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` (current files and git history) and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.


### Agent summaries

<details><summary>Accessibility</summary>

I found 5 accessibility problems on the public front end: 4 major and 1 minor. I recorded 6 findings because #1 and #2 are the same problem. Finding #1 has a typo in its quoted line and will fail the automatic check, so drop it and keep #2.

**Findings**
1. **Map image with no text alternative (major, #2):** the access map `img/plan.svg` (`index.html:68`) has no `alt`. Blind users don't get the pool's location or where the bus stop is.
2. **Focus lost after booking (major, #3):** after a click on "Réserver", the script rebuilds the slot list with `innerHTML = ""` (`app.js:23`, called again from line 52). This deletes the focused button and sends keyboard and screen reader users back to the top of the page.
3. **Booking result shown in the wrong place (major, #4):** "Créneau réservé." or the error message is written into the attendance paragraph in another section (`app.js:50`). Users of screen magnifiers miss it, the 60-second attendance refresh erases it, and in the meantime the attendance figure is wrong.
4. **Weak focus outline (major, #6):** the orange outline `#f2a900` is about 2.0:1 against the white page, below the 3:1 minimum (`style.css:20`). It is fine against the blue header (about 4.3:1), but hard to see on the select, the "Réserver" buttons and the links in the main content and footer.
5. **List changes not announced (minor, #5):** re-sorting or loading `#liste-creneaux` gives screen reader users no feedback. Nothing tells them the list changed, how many slots it holds, or that it is empty.

**What passed**
- Both pages declare `lang="fr"` and each has its own title.
- The zoom setting in the viewport tag doesn't block zooming.
- `index.html` has a working skip link, the header, nav, main and footer landmarks, and a correct heading order (one h1, then h2s).
- The hours table has a caption and `th`/`scope`.
- The logo has a correct `alt`, and the wave separator is correctly ignored with `alt=""`.
- The sort select has a linked label and does not change page on its own.
- The "Réserver" buttons have names that begin with their visible text.
- The link that opens a new tab says so.
- Text contrast passes everywhere (pre-scan, plus my checks of the header links at about 8.7:1 and the footer text).
- Reduced-motion preferences are respected and the buttons are big enough to click.

`mentions.html` has only `<main>` and a single link. That is acceptable for this content.

**What I could not verify**
- **Attendance refresh:** the attendance figure updates every minute through a polite live region, with no way to pause it. I did not report it, because a live attendance counter may count as essential under WCAG 2.2.2. Check with a screen reader how often these announcements interrupt the user.
- **Login page:** `connexion.html`, where users are sent before booking, is not in the repository, so it could not be audited.
- **Browser-only checks:** these need the page running in a browser: rendered sizes, how the default `<progress>` and `<select>` look, and what happens on screen when `chargerCreneaux` fails (it has no error handling).

</details>

<details><summary>Security</summary>

I read every server file, the client script, the two HTML pages, the init script, the test, the config files and `package.json`, and recorded 10 findings: none critical, 5 major and 5 minor. The application code is mostly sound. The two most important problems are a default demo account and a booking flaw.

**Major**
- **Default demo account:** `scripts/initialiser.js` creates `demo@tilleuls.example` on every install. Its password is written in the comment on line 1, so anyone can log in with it. The fix only creates the account when a password is set in an environment variable.
- **Booking can be abused:** one logged-in swimmer can book the same slot again and again until it is full (`src/routes/creneaux.js`). Nothing checks for an existing booking, and the reservations table has no UNIQUE constraint.
- **Vulnerable dependencies (npm audit):**
  - `express` 4.21.2: high, through body-parser, path-to-regexp and qs. Upgrade to 4.22.3.
  - `compression` 1.7.5: high, memory leak that allows denial of service. Upgrade to 1.8.2.
  - `bcrypt` 5.1.1: pulls in `tar` (critical) and `@mapbox/node-pre-gyp` (high). bcrypt 6.0.0 no longer uses either.

**Minor**
- **Who has an account shows in response time:** bcrypt only runs when the e-mail exists, so known addresses get a slower answer.
- **Long-lived token:** the login token lasts 30 days and cannot be revoked.
- **`express-rate-limit`:** npm audit lists the same vulnerable express packages under it. Upgrading express fixes this.
- **`eslint` 9.17.0:** deprecated, with one low-severity issue. It is only used for linting.
- **No lockfile:** sub-dependencies are not pinned, and the README's `npm ci` fails without one.

**Checked and fine**
- **SQL:** the `ORDER BY ${colonne}` query is safe, because `colonne` can only take values from a fixed list. All other queries use placeholders.
- **XSS:** `app.js` builds the page with `textContent` and `createElement`. The only `innerHTML` use sets it to an empty string.
- **Authentication:** the token check fixes the algorithm to HS256 and the server refuses to start without `JWT_SECRET`. Passwords are hashed with bcrypt, and login is rate-limited (10 tries per 15 minutes).
- **Server settings:** CORS only allows listed origins and sends no credentials. Helmet is on with its default headers. Errors go to the client as a generic message, and the server listens only on 127.0.0.1.
- **Secrets:** `.env` is in `.gitignore`. The gitleaks hit in `.env.example` is a placeholder, not a real secret.

**Not verified (would need running code or deployment details)**
- **Demo password:** I did not check that the stored hash really matches the password in the comment.
- **Rate limiting behind a proxy:** there is no `trust proxy` setting. If a reverse proxy sits in front, all users may share one IP for the limiter, so the limit becomes global. No proxy config is in the repo.
- **Helmet's default CSP:** whether it works with the real pages needs a browser.
- **`connexion.html`:** `app.js` redirects to it, but it is not in the repository, so I could not audit the login page or its `retour` redirect.
- **Deployment and CI:** there is no Dockerfile, CI or TLS config to review.

</details>

<details><summary>Green IT</summary>

I found 4 Green IT problems in this repository, all minor. It is light overall: the home page loads 4.8 kB of local files and the legal-notice page (`mentions.html`) 1.6 kB, with no third-party resources.

I read every source file: the server, the routes, the authentication middleware, the database setup script, the browser script, both pages, the style sheet and `package.json`.

**Findings (all minor)**
1. **Polling never stops** (`public/js/app.js:58`): the page asks the server for the current crowd level every 60 s, even when the tab is in the background. The fix pauses it while the tab is hidden.
2. **Missing index** on `creneaux.debut`: this column filters and sorts the slot list on every request. Without an index, each page load reads the whole table, past slots included.
3. **No purge of old data**: past slots and reservations pile up forever. The legal-notice page promises that inactive accounts are deleted after one year, but no code does it.
4. **No `width`/`height`** on `vague.svg` (`index.html:43`), so the layout shifts when it loads.

**Already done well (not findings)**
- **Server:** compression is enabled. Static files are cached for 7 days. The slot list is paginated (`LIMIT 20` with an offset) and only returns the columns it needs. The two API routes send short `Cache-Control` headers (60 s and 30 s).
- **Database:** SQLite statements are prepared. Reservations run in a transaction. There are no queries inside loops.
- **Front end:** images are tiny SVGs, from 198 B to 551 B. Text uses system fonts, with no web fonts and no CSS framework. The script is loaded with `defer`. Dates use the built-in `Intl.DateTimeFormat`, with no date library. The CSS turns off animations when the user asks for reduced motion.
- **Dependencies:** all are imported and needed; eslint is used by the `lint` script. There is no Docker setup, CI or committed build output to check.

**Not reported**
- `formaterHeure` creates a new date formatter on each call: about 40 per list render. That is negligible.

**Not checked**
- I didn't run the app, so the real size of the tables and the real cost of the queries are unknown.
- I didn't confirm in a browser that the cache headers and compression work.
- A purge job or index could exist outside this repository, for example on the production server.

</details>

### Cost of the audit

47 model requests in 128 s: 426,279 input tokens (including 305,877 read from the cache) and 33,214 output tokens.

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
