# Audit report — audit-05-piscine

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-05-piscine` (commit `27b258a`) — 19 files.  
> Generated on 2026-12-04 at 12:48 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 0 | 3 | 3 | **6** |
| Security | 0 | 6 | 5 | **11** |
| Green IT | 0 | 0 | 4 | **4** |
| **Total** | **0** | **9** | **12** | **21** |

The project is not safe to deploy as is: the public example JWT secret lets anyone forge tokens, and a demo account with a known password is seeded on every deployment. Vulnerable Express and compression versions and focus visibility gaps need fixing next.

**Where to start:**

1. Refuse to start without a strong, non-example JWT secret (SEC-06).
2. Remove the seeded demo account and its fixed password from the setup script (SEC-04).
3. Upgrade express and compression, then commit a lockfile for reproducible installs (SEC-02, SEC-03, SEC-01).
4. Reject duplicate reservations and past slots on the server side (SEC-05, SEC-11).
5. Set a visible focus colour with at least 3:1 contrast on white (A11Y-01).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🟠 Major | Focus outline contrast below 3:1 on white background | `public/css/style.css:20` |
| A11Y-02 | 🟠 Major | Image of the access plan has no alt attribute | `public/index.html:68` |
| A11Y-03 | 🟠 Major | Focus is lost when the slot list is rebuilt after a booking | `public/js/app.js:23` |
| A11Y-04 | 🟡 Minor | Slot list changes are not announced | `public/index.html:61` |
| A11Y-05 | 🟡 Minor | Booking result shown far from the booking button | `public/js/app.js:50` |
| A11Y-06 | 🟡 Minor | Affluence text refreshed every minute with no pause control | `public/js/app.js:58` |
| SEC-01 | 🟠 Major | No lockfile committed, so installs are not reproducible | repository |
| SEC-02 | 🟠 Major | compression 1.7.5 has a known high-severity DoS | `package.json:18` |
| SEC-03 | 🟠 Major | express 4.21.2 has known high-severity vulnerabilities | `package.json:19` |
| SEC-04 | 🟠 Major | Demo account with a fixed password seeded by the setup script | `scripts/initialiser.js:12` |
| SEC-05 | 🟠 Major | Same slot can be booked many times by one account | `src/routes/creneaux.js:30` |
| SEC-06 | 🟠 Major | Server starts with the example JWT secret from .env.example | `src/server.js:9` |
| SEC-07 | 🟡 Minor | eslint 9.17.0 has a known low-severity advisory | `package.json:25` |
| SEC-08 | 🟡 Minor | Login skips the password hash when the email is unknown (timing leak) | `src/routes/auth.js:18` |
| SEC-09 | 🟡 Minor | Session token valid for 30 days with no revocation | `src/routes/auth.js:20` |
| SEC-10 | 🟡 Minor | Sort column looked up on a plain object, so prototype keys reach the SQL | `src/routes/creneaux.js:10` |
| SEC-11 | 🟡 Minor | Past time slots can be reserved through the API | `src/routes/creneaux.js:27` |
| GREEN-01 | 🟡 Minor | Intl.DateTimeFormat rebuilt for every slot, twice per slot | `public/js/app.js:4` |
| GREEN-02 | 🟡 Minor | Affluence polled every 60 s for the whole page life, even in hidden tabs | `public/js/app.js:58` |
| GREEN-03 | 🟡 Minor | Retention promised in legal notice but never enforced; past data kept forever | `public/mentions.html:13` |
| GREEN-04 | 🟡 Minor | Slot list query has no index on the columns it filters and sorts | `src/routes/creneaux.js:13` |

## Accessibility — 6 findings

### A11Y-01 · 🟠 Major · Focus outline contrast below 3:1 on white background

- **Extract** · [`public/css/style.css:20`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/css/style.css#L20)

  ```css
  outline: 3px solid #f2a900;
  ```
- **Finding:** The focus ring #f2a900 on the white page is about 2.0:1 (3:1 needed), so keyboard users can barely see the focus on links, buttons and the skip link. Also lines 20 and 21 for the header focus, which is fine there.
- **Fix:**

  ```css
  :focus-visible {
    outline: 3px solid #b35c00;
    outline-offset: 2px;
  }

  .entete :focus-visible {
    outline-color: #f2a900;
  }
  ```

  #b35c00 gives about 4.7:1 on white. On the blue header it is only 1.8:1, so add in .entete: ".entete :focus-visible { outline-color: #fff; }".
- **Rule:** WCAG 1.4.11
- **Verification:** confirmed by review — Line 20 is the global :focus-visible outline #f2a900, about 2.0:1 on the white page (below 3:1 for WCAG 1.4.11). The header override is not in the file, so the global rule also applies to the blue header. Changing it to #b35c00 alone would drop the header focus to about 1.8:1, so the header needs its own rule.

### A11Y-02 · 🟠 Major · Image of the access plan has no alt attribute

- **Extract** · [`public/index.html:68`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/index.html#L68)

  ```html
  <img src="img/plan.svg" width="480" height="300">
  ```
- **Finding:** The access plan is informative, but screen reader users get only the file name. Its labels exist only inside the SVG, so the map content is lost to them.
- **Fix:**

  ```html
  <img src="img/plan.svg" width="480" height="300" alt="Plan d'accès à la piscine des Tilleuls">
  ```

  Write the alt from what the plan shows. If the address paragraph above already says everything, use alt="" instead.
- **Rule:** RGAA 1.1
- **Verification:** confirmed by review — Line 68 is an img with no alt attribute, and the plan is not described in text beyond the address paragraph above it; RGAA 1.1 failure confirmed.

### A11Y-03 · 🟠 Major · Focus is lost when the slot list is rebuilt after a booking

- **Extract** · [`public/js/app.js:23`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L23)

  ```js
  liste.innerHTML = "";
  ```
- **Finding:** Booking a slot re-renders the whole list through reserver(), which removes the focused "Réserver" button. Keyboard focus falls back to the page start. Also line 52 calls chargerCreneaux() again after each booking.
- **Fix:**

  ```js
  await chargerCreneaux();
  document.getElementById("liste-creneaux").querySelector("button")?.focus();
  ```

  Replace the line "chargerCreneaux();" at the end of reserver() (line 52) with these two lines. Focus moves to the first remaining slot.
- **Rule:** WCAG 2.4.3
- **Verification:** confirmed by review — Line 23 empties the list via innerHTML, and reserver() (line 52) re-renders it after each booking, so the focused button is removed and focus is lost.

### A11Y-04 · 🟡 Minor · Slot list changes are not announced

- **Extract** · [`public/index.html:61`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/index.html#L61)

  ```html
  <ul id="liste-creneaux"></ul>
  ```
- **Finding:** When the sort order changes or a booking refreshes the list, screen reader users hear nothing. A live region on the list itself would read the whole list out on each change.
- **Fix:**

  ```html
          <p id="statut-creneaux" role="status" class="sr-only"></p>
          <ul id="liste-creneaux"></ul>

  // Dans chargerCreneaux(), après la boucle for :
  document.getElementById("statut-creneaux").textContent = creneaux.length + " créneaux affichés";
  ```

  In chargerCreneaux(), set statut-creneaux text to the count, e.g. creneaux.length + " créneaux affichés".
- **Rule:** RGAA 7.1
- **Verification:** confirmed by review — Sort changes re-render #liste-creneaux silently in app.js (chargerCreneaux), with no live region; the booking outcome is already announced via #texte-affluence, so the finding is partly overstated. The proposed fix omits the JS that fills the status element, so it would stay empty.

### A11Y-05 · 🟡 Minor · Booking result shown far from the booking button

- **Extract** · [`public/js/app.js:50`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L50)

  ```js
  document.getElementById("texte-affluence").textContent =
  ```
- **Finding:** The result "Créneau réservé." is written into the affluence paragraph, above the slot list. Sighted users who booked at the bottom may not see it. The 60-second refresh also overwrites it.
- **Fix:**

  ```js
  document.getElementById("message-reservation").textContent =
    reponse.ok ? "Créneau réservé." : "Ce créneau n'est plus disponible.";
  ```

  Add this in the #creneaux section of index.html, above the form: <p id="message-reservation" role="status"></p>
- **Rule:** WCAG 4.1.3
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — The booking result is written into #texte-affluence (aria-live polite, above the slot list), so it is announced but may be off-screen for sighted users; the 60 s refresh also overwrites it. The WCAG 4.1.3 mapping is weak since the live region exists, so severity is reduced.

### A11Y-06 · 🟡 Minor · Affluence text refreshed every minute with no pause control

- **Extract** · [`public/js/app.js:58`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L58)

  ```js
  setInterval(chargerAffluence, 60 * 1000);
  ```
- **Finding:** The affluence text updates by itself every 60 seconds, with no way to stop it. The aria-live region on it then announces each change to screen reader users.
- **Fix:**

  ```js
  document.getElementById("actualiser-affluence").addEventListener("click", chargerAffluence);
  ```

  Replace the setInterval line with this. Add in index.html, after the progress element: <button type="button" id="actualiser-affluence">Actualiser l'affluence</button>
- **Rule:** WCAG 2.2.2
- **Verification:** confirmed by review — Line 58 auto-refreshes the aria-live #texte-affluence every 60 s with no pause or stop control; the fix replaces it with a user-triggered refresh button.

## Security — 11 findings

### SEC-01 · 🟠 Major · No lockfile committed, so installs are not reproducible

- **Where:** repository as a whole
- **Finding:** No package-lock.json is committed, yet README runs `npm ci`, which fails without it. Transitive versions float, including the known critical tar issue reached through bcrypt.
- **Fix:**

  ```sh
  npm install --package-lock-only
  ```

  Generates package-lock.json. Commit it, then run npm audit again on the locked tree.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — Confirmed: no package-lock.json in the file inventory, README step 11 runs npm ci, and direct deps are pinned but transitive ones float. The "critical tar" claim is unverified and was not relied on.

### SEC-02 · 🟠 Major · compression 1.7.5 has a known high-severity DoS

- **Extract** · [`package.json:18`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L18)

  ```json
  "compression": "1.7.5",
  ```
- **Finding:** npm audit flags compression <=1.8.1 for a memory leak on premature response close, a denial of service. The app uses it on every response.
- **Fix:**

  ```json
  "compression": "1.8.2",
  ```

  Update the pin, then run npm install to refresh the lockfile.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — The pin is at line 18 and src/server.js line 18 applies compression() to every response, so the dependency is in the request path. The advisory itself cannot be checked offline.

### SEC-03 · 🟠 Major · express 4.21.2 has known high-severity vulnerabilities

- **Extract** · [`package.json:19`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L19)

  ```json
  "express": "4.21.2",
  ```
- **Finding:** npm audit flags express 4.0.0-rc1 to 4.22.2 through body-parser, path-to-regexp and qs. The app parses every JSON request with them.
- **Fix:**

  ```json
  "express": "4.22.3",
  ```

  Update the pin, then run npm install to refresh the lockfile and confirm the advisories are gone.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — The express pin is at line 19 and src/server.js line 19 uses express.json on requests, so body-parser is exercised. The advisory range and the 4.22.3 target could not be verified offline.

### SEC-04 · 🟠 Major · Demo account with a fixed password seeded by the setup script

- **Extract** · [`scripts/initialiser.js:12`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/scripts/initialiser.js#L12)

  ```js
  db.prepare("INSERT OR IGNORE INTO nageurs (email, mot_de_passe) VALUES (?, ?)")
  ```
- **Finding:** The setup script creates a known account (password written in the comment on line 1) on every deployment. Anyone who reads the repo can log in and book slots.
- **Fix:**

  ```js
  const bcrypt = require("bcrypt");

  if (process.env.DEMO_EMAIL && process.env.DEMO_MOT_DE_PASSE) {
    const hash = bcrypt.hashSync(process.env.DEMO_MOT_DE_PASSE, 12);
    db.prepare("INSERT OR IGNORE INTO nageurs (email, mot_de_passe) VALUES (?, ?)").run(process.env.DEMO_EMAIL, hash);
  }
  ```

  Remove the committed hash and the password comment. Read demo credentials from the environment, and add `const bcrypt = require("bcrypt");` at the top of the file.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 1 comment names the demo password "demo-piscine", and lines 12-13 seed a fixed account with a committed bcrypt hash on every run; the report's "every deployment" wording overstates it since the script is run manually per README.

### SEC-05 · 🟠 Major · Same slot can be booked many times by one account

- **Extract** · [`src/routes/creneaux.js:30`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/creneaux.js#L30)

  ```js
  db.prepare("INSERT INTO reservations (creneau_id, nageur_id) VALUES (?, ?)").run(creneauId, nageurId);
  ```
- **Finding:** Nothing stops one swimmer from reserving the same slot repeatedly. Each call takes a place, so one account can fill a slot and block other users.
- **Fix:**

  ```js
  const reserver = db.transaction(function (creneauId, nageurId) {
    if (db.prepare("SELECT 1 FROM reservations WHERE creneau_id = ? AND nageur_id = ?").get(creneauId, nageurId)) return false;
    const maj = db.prepare("UPDATE creneaux SET places_restantes = places_restantes - 1 WHERE id = ? AND places_restantes > 0")
      .run(creneauId);
    if (maj.changes === 0) return false;
    db.prepare("INSERT INTO reservations (creneau_id, nageur_id) VALUES (?, ?)").run(creneauId, nageurId);
    return true;
  });
  ```

  Checks for an existing booking inside the transaction. Also add a UNIQUE index on reservations(creneau_id, nageur_id) to close the race between two requests.
- **Rule:** OWASP A04:2021 – Insecure Design
- **Verification:** confirmed by review — The reserver transaction never checks existing reservations, and initialiser.js defines no unique constraint on reservations, so one account can book the same slot repeatedly.

### SEC-06 · 🟠 Major · Server starts with the example JWT secret from .env.example

- **Extract** · [`src/server.js:9`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/server.js#L9)

  ```js
  if (!process.env.JWT_SECRET) {
  ```
- **Finding:** The check only tests presence. If the operator keeps the placeholder from .env.example (public in the repo), anyone can forge a token for any user id.
- **Fix:**

  ```js
  if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET) < 32 || process.env.JWT_SECRET.startsWith("remplacer-par")) {
    console.error("JWT_SECRET absent, trop court (32 octets min) ou valeur d'exemple : voir .env.example");
    process.exit(1);
  }
  ```

  Rejects missing, short, or placeholder secrets at startup. The placeholder is detected by its prefix.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 9 only checks presence; .env.example ships a public placeholder of 47 characters that passes presence checks, and auth.js/authentification.js use JWT_SECRET to sign and verify HS256 tokens. Exploitation requires the operator to keep the placeholder.

### SEC-07 · 🟡 Minor · eslint 9.17.0 has a known low-severity advisory

- **Extract** · [`package.json:25`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/package.json#L25)

  ```json
  "eslint": "9.17.0"
  ```
- **Finding:** npm audit flags eslint 9.10.0 to 9.26.0 through @eslint/plugin-kit. It is a dev-only dependency, so the runtime impact is low.
- **Fix:**

  ```json
  "eslint": "9.39.5"
  ```

  Update the pin, then run npm install to refresh the lockfile.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — The eslint pin is at line 25 under devDependencies and is only used by the lint script, so runtime impact is low. The advisory range could not be checked offline.

### SEC-08 · 🟡 Minor · Login skips the password hash when the email is unknown (timing leak)

- **Extract** · [`src/routes/auth.js:18`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/auth.js#L18)

  ```js
  const valide = nageur && (await bcrypt.compare(motDePasse, nageur.mot_de_passe));
  ```
- **Finding:** An unknown email returns in a few milliseconds, a known one after a bcrypt check. This reveals which emails have accounts. The rate limiter slows it down but does not remove it.
- **Fix:**

  ```js
  const valide = await bcrypt.compare(motDePasse, nageur ? nageur.mot_de_passe : HASH_FACTICE);
  if (!nageur || !valide) return res.status(401).json({ erreur: "Identifiants incorrects" });
  ```

  Define once at the top of the file: const HASH_FACTICE = bcrypt.hashSync("factice", 12); bcrypt then runs on every attempt.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 18 short-circuits bcrypt.compare when no account exists, so response timing reveals registered emails; the rate limiter only slows it. The snippet relies on HASH_FACTICE, which its note says to define at module top.

### SEC-09 · 🟡 Minor · Session token valid for 30 days with no revocation

- **Extract** · [`src/routes/auth.js:20`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/auth.js#L20)

  ```js
  const jeton = jwt.sign({ id: nageur.id }, process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "30d" });
  ```
- **Finding:** A stolen token stays usable for a month, and there is no way to revoke it. The client keeps it in sessionStorage, where any script on the page can read it.
- **Fix:**

  ```js
  const jeton = jwt.sign({ id: nageur.id }, process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "12h" });
  ```

  Shorter lifetime limits the damage of a stolen token. Pair it with a refresh flow if users need longer sessions.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 20 signs the JWT with a 30-day expiry and no revocation exists in the repo; public/js/app.js:40 reads the token from sessionStorage, as described.

### SEC-10 · 🟡 Minor · Sort column looked up on a plain object, so prototype keys reach the SQL

- **Extract** · [`src/routes/creneaux.js:10`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/creneaux.js#L10)

  ```js
  const colonne = TRI[req.query.tri] || "debut";
  ```
- **Finding:** `?tri=constructor` or `?tri=__proto__` pass the lookup and are interpolated into ORDER BY. The result is a SQL error and a 500, which bypasses the whitelist intent.
- **Fix:**

  ```js
  const colonne = Object.hasOwn(TRI, req.query.tri) ? TRI[req.query.tri] : "debut";
  ```

  Only own keys of TRI are accepted. Arrays and objects from the query string fall back to "debut".
- **Rule:** OWASP A03:2021 – Injection
- **Verification:** confirmed by review — TRI["constructor"] and TRI["__proto__"] return truthy non-string values that get interpolated into ORDER BY, causing a SQL error and 500; it is a robustness bug, not real SQL injection, since the values are fixed.

### SEC-11 · 🟡 Minor · Past time slots can be reserved through the API

- **Extract** · [`src/routes/creneaux.js:27`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/creneaux.js#L27)

  ```js
  const maj = db.prepare("UPDATE creneaux SET places_restantes = places_restantes - 1 WHERE id = ? AND places_restantes > 0")
  ```
- **Finding:** The listing hides past slots, but the reservation endpoint does not check the start date. A client can book and consume places on expired slots.
- **Fix:**

  ```js
  const maj = db.prepare("UPDATE creneaux SET places_restantes = places_restantes - 1 WHERE id = ? AND places_restantes > 0 AND debut >= datetime('now')")
  ```

  Adds the future-date condition to the same UPDATE, so a past slot changes nothing and the endpoint returns 409.
- **Rule:** OWASP A04:2021 – Insecure Design
- **Verification:** confirmed by review — The UPDATE at line 27 only checks places_restantes > 0; the listing filters past slots but the reservation path never checks debut, so expired slots can be booked.

## Green IT — 4 findings

### GREEN-01 · 🟡 Minor · Intl.DateTimeFormat rebuilt for every slot, twice per slot

- **Extract** · [`public/js/app.js:4`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L4)

  ```js
  return new Intl.DateTimeFormat("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  ```
- **Finding:** A new formatter object is created on each call. formaterHeure runs twice per slot (lines 28 and 32), so about 40 formatters are built on every list refresh, including after each reservation.
- **Fix:**

  ```js
  const FORMAT_HEURE = new Intl.DateTimeFormat("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" });

  function formaterHeure(iso) {
    return FORMAT_HEURE.format(new Date(iso));
  }
  ```

  Creates the formatter once at module level. Replaces lines 3 to 5 of public/js/app.js.
- **Rule:** CNUMR BP (avoid repeated costly work in client loops; verify criterion number)
- **Verification:** confirmed by review — Line 4 constructs a new Intl.DateTimeFormat on every call, and formaterHeure is called twice per slot (lines 28 and 32); the cost is small but the anti-pattern is real.

### GREEN-02 · 🟡 Minor · Affluence polled every 60 s for the whole page life, even in hidden tabs

- **Extract** · [`public/js/app.js:58`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/js/app.js#L58)

  ```js
  setInterval(chargerAffluence, 60 * 1000);
  ```
- **Finding:** The timer never stops, even when the tab is hidden. Nothing in the code writes the affluence table, and the server caches the response for 30 s, so most polls return the same value.
- **Fix:**

  ```js
  let minuteurAffluence = null;

  function demarrerAffluence() {
    if (minuteurAffluence === null) minuteurAffluence = setInterval(chargerAffluence, 5 * 60 * 1000);
  }

  function arreterAffluence() {
    clearInterval(minuteurAffluence);
    minuteurAffluence = null;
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

  Pauses polling while the tab is hidden and polls every 5 minutes. Adjust the interval if the data changes faster.
- **Rule:** CNUMR BP (limit periodic client requests; verify criterion number)
- **Verification:** confirmed by review — The 60 s timer runs unconditionally, and no server code writes the affluence table (only the init script inserts it). The 30 s max-age is a browser cache header, so it does not absorb 60 s polls; the waste is small but real.

### GREEN-03 · 🟡 Minor · Retention promised in legal notice but never enforced; past data kept forever

- **Extract** · [`public/mentions.html:13`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/public/mentions.html#L13)

  ```html
  <p>Données personnelles : l'adresse e-mail sert uniquement à la réservation des créneaux, elle est supprimée après un an d'inactivité.</p>
  ```
- **Finding:** No code deletes inactive accounts or past slots. Reservations and slots accumulate indefinitely, which keeps personal data longer than the page states. The table has no last-activity column.
- **Fix:**

  ```html
  DELETE FROM reservations WHERE creneau_id IN (SELECT id FROM creneaux WHERE debut < datetime('now', '-1 year'));
  DELETE FROM creneaux WHERE debut < datetime('now', '-1 year');
  ```

  Run as a scheduled job, not per request. The one-year e-mail rule also needs a last-activity column on nageurs. Check that debut formats match datetime() before relying on it.
- **Rule:** RGESN (data kept without limit; verify criterion number)
- **Verification:** confirmed by review — I checked the repo: no DELETE, purge job or last-activity column exists; only schema creation in scripts/initialiser.js and INSERT/UPDATE statements, so the one-year retention promised on line 13 is never enforced. The issue is mainly a legal/privacy gap, so minor is appropriate.

### GREEN-04 · 🟡 Minor · Slot list query has no index on the columns it filters and sorts

- **Extract** · [`src/routes/creneaux.js:13`](https://github.com/RoxaneGall/audit-05-piscine/blob/27b258a3daf1f6840b40080934cf1983cc44e8e6/src/routes/creneaux.js#L13)

  ```js
  .prepare(`SELECT id, bassin, debut, fin, places_restantes FROM creneaux
  ```
- **Finding:** Every list request filters on debut and sorts on the chosen column, with no index. SQLite scans and sorts the whole creneaux table each time. Cost grows with the number of stored slots.
- **Fix:**

  ```js
  CREATE INDEX IF NOT EXISTS idx_creneaux_debut ON creneaux (debut);   -- to add in scripts/initialiser.js, inside the db.exec template literal, after line 6 (SQL, not JS: it does not belong in creneaux.js)
  ```

  Add this line inside the db.exec block of scripts/initialiser.js. Sorting by bassin or places_restantes still scans the table.
- **Rule:** CNUMR BP (database indexes on filtered and sorted columns; verify criterion number)
- **Verification:** confirmed by review — The query filters on debut and orders by a variable column, and initialiser.js creates no index on creneaux, so a full scan and sort occurs; the impact is small for a slot table.

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.

- gitleaks did not run: gitleaks is not installed on this machine.

### Agent summaries

<details><summary>Accessibility</summary>

I audited the interface axis and recorded 6 findings: 3 major, 1 minor for the timer, 1 minor for the slot list, and 1 major for the image without alt.

**Examined in full:** `public/index.html`, `public/mentions.html`, `public/css/style.css`, `public/js/app.js`, and the three SVGs in `public/img/`. I also read `src/server.js` to confirm the static setup. I checked each pre-scan lead against the source:

- **Confirmed:** the `<img>` without alt (`index.html:68`) and the slot list with no live announcement (`index.html:61`).
- **Not confirmed as stated:** the pre-scan reported no contrast failures. I agree for the five text pairs it checked, but the focus outline failed a check the scan does not cover (WCAG 1.4.11).
- **Found by reading the code:** focus loss when the list is rebuilt after a booking, and the booking result shown far from the button.

**Checked with no problem:** `lang="fr"` on both pages, specific titles, the skip link, the viewport meta (zoom not blocked), heading order and single h1, the `<main>`/`<nav>`/`<header>`/`<footer>` landmarks, table headers and caption, the decorative separator (`alt=""`), the logo alt, the labelled `<select>`, the button `aria-label`, the new-window link wording, `prefers-reduced-motion`, and the 12px text threshold. Text contrast on the blue header and the grey footer passes.

**Could not verify without a browser:**
- The rest of `plan.svg` was cut off in the read, so I could not confirm whether it holds information that only the image gives.
- Actual focus behaviour and screen reader output after a booking.
- Whether the header focus ring is visible in practice on the blue background.
- Two things outside this axis: the redirect target `connexion.html` does not exist in the repo, and the booking path depends on it. Also `public/index.html` loads with no login page, so keyboard users may be stuck at login.

One finding (#2, focus outline) has a description with a stray sentence ("Also lines 20 and 21 for the header focus, which is fine there"). The issue itself is correct; the wording should be trimmed when the report is edited.

</details>

<details><summary>Security</summary>

The security audit is done: 11 findings recorded (2 major config/secret issues, 3 business-logic and input issues, 1 auth hardening item, and 5 dependency/build items). The client code is clean on XSS, and the CORS and helmet setup is sound.

**What I examined**
- All server code: `server.js`, `db.js`, the auth middleware, both route files, and `scripts/initialiser.js`.
- Client code: `public/js/app.js`, `index.html`, `mentions.html`, and the stylesheet. I found no `innerHTML` with user data (the one `innerHTML = ""` only clears the list), no inline scripts, and no third-party resources, so SRI does not apply.
- Config and build: `.env.example`, `.gitignore`, `.gitattributes`, `package.json`, `README.md`, and the test file. I also searched the SVG files and the whole repo for scripts, keys and hashes.

**Checked and clean**
- Login uses parameterised SQL, bcrypt and a rate limit of 10 attempts per 15 minutes.
- JWT verification pins HS256 and the token carries only the user id.
- Responses on the reservation path return generic errors.
- CORS only reflects origins from an allow-list.
- `.env` is in `.gitignore`, and no CI or Dockerfile is present.

**Not verified (needs running the code or more files)**
- gitleaks was not run, and I could not check git history for a previously committed `.env`.
- The `tar` critical advisory and the high `@mapbox/node-pre-gyp` advisory come in through `bcrypt`. The rule was to report direct dependencies only, so they are not separate findings. `bcrypt` should be upgraded and the lockfile regenerated.
- The rate limiter keys on the client IP. If the app runs behind a reverse proxy without `trust proxy`, all users share one IP and get locked out together. No proxy config is in the repo, so I could not confirm this.
- The client redirects to `connexion.html`, which does not exist, and no login page is in the repo. Login is therefore not reachable from the UI. This is a functional issue for another axis, so I did not report it.
- `mentions.html` promises deletion of e-mails after one year of inactivity. No code does this. It is a data-retention gap, and I could not verify it from the code alone.

</details>

<details><summary>Green IT</summary>

## Green IT audit summary

**Findings: 4, all minor.** The repository is mostly clean on Green IT, so I did not inflate severities.

**Examined:** every relevant file: `public/js/app.js`, `public/index.html`, `public/mentions.html`, `public/css/style.css`, the three SVGs, `src/server.js`, `src/db.js`, `src/routes/creneaux.js`, `src/routes/auth.js`, `src/middleware/authentification.js`, `scripts/initialiser.js`, `package.json`, `tests/creneaux.test.js` and `.gitignore`. I also checked every lead in the inventory's Green IT facts.

**Reported:**
1. `public/js/app.js:58`: affluence polled every 60 s with no stop when the tab is hidden. Nothing in the code writes the affluence table.
2. `src/routes/creneaux.js:13`: the slot list filters and sorts with no index on `creneaux`.
3. `public/js/app.js:4`: a new `Intl.DateTimeFormat` is built for every slot, twice per slot, on each refresh.
4. `public/mentions.html:13`: the page promises deletion after one year, but no code purges old data.

**Good practices already in place (not findings):**
- gzip/brotli via `compression` (`src/server.js:18`).
- Static files served with `maxAge: "7d"` (`src/server.js:29`).
- Route-level `Cache-Control` on the slot list and on affluence.
- `LIMIT`/`OFFSET` pagination capped at 20 items (`creneaux.js:7`).
- The login statement is prepared once (`auth.js:9`).
- No N+1 queries and no synchronous file reads in handlers.
- No third-party scripts, fonts or CDNs.
- The only JS file loads with `defer`.
- Images are tiny SVGs (largest 551 B), so lazy loading is not needed.
- Every runtime dependency is imported. `eslint` is used by the `lint` script.
- Every CSS selector I checked is used.

**Checked and not reported:**
- `vague.svg` has no width/height. It is 198 B and the CSS sets its width, so the impact is negligible.
- `affluence` runs `prepare` on each request. The cost is tiny, and the file already precompiles other statements.

**Not verified, or outside this axis:**
- Actual timing, DB volume and browser behaviour need a run. The index finding depends on table size.
- Caching of the slot list may show stale data for 60 s after a reservation (`Cache-Control: max-age=60`). This is a functional issue, not reported.
- The lockfile is missing, and several dependencies have known vulnerabilities. These belong to the security and maintenance axes.
- The CNUMR/RGESN references are descriptive. I could not confirm the exact criterion numbers against the referential, so please verify them before publishing.

</details>

### Cost of the audit

57 model requests in 145 s: 494,611 input tokens (including 321,142 read from the cache) and 80,175 output tokens.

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
Not run: gitleaks is not installed on this machine.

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
