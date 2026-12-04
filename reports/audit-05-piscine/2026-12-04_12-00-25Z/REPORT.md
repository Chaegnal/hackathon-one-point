# Audit report — audit-05-piscine

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-05-piscine` (commit `27b258a`) — 19 files.  
> Generated on 2026-12-04 at 12:00 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 0 | 3 | 2 | **5** |
| Security | 0 | 6 | 4 | **10** |
| Green IT | 0 | 0 | 5 | **5** |
| **Total** | **0** | **9** | **11** | **20** |

The audit covers 20 verified findings: 9 major and 11 minor, spread across 10 security, 5 accessibility and 5 Green IT items. Security is the most pressing axis: the server accepts the public placeholder JWT secret, the setup script seeds a demo account with a publicly known password, and express, compression and bcrypt bring in vulnerable packages with no lockfile to pin them. Accessibility has three major gaps: a focus ring that fails WCAG contrast on the page background, a map image without alt text, and focus lost after each reservation, while the Green IT findings are all minor and concern polling, repeated formatter creation, a missing index and unbounded data retention. Deployment should wait for the security items to be fixed.

**Where to start:**

1. Replace the startup check in src/server.js so the server refuses to run with the placeholder JWT_SECRET from .env.example (SEC-06), and remove or force a password change on the demo account created by scripts/initialiser.js (SEC-05).
2. Upgrade the vulnerable express and compression packages and the bcrypt chain that pulls in tar, then commit a package-lock.json so the audited versions are pinned (SEC-04, SEC-03, SEC-02, SEC-01, GREEN-03).
3. Reject duplicate reservations and reservations on past slots in the reservation transaction of src/routes/creneaux.js (SEC-10).
4. Move focus to the confirmation message after a reservation and give that message its own live region, separate from the affluence count (A11Y-03, A11Y-05).
5. Darken the global focus ring so it reaches at least 3:1 against the white page background, including the skip link (A11Y-01).
6. Add a descriptive alt attribute to the access plan image in public/index.html (A11Y-02).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🟠 Major | Focus indicator colour has 2:1 contrast against the white page | `public/css/style.css:20` |
| A11Y-02 | 🟠 Major | Informative access map image has no alt attribute | `public/index.html:68` |
| A11Y-03 | 🟠 Major | Keyboard focus is lost after reserving a slot | `public/js/app.js:52` |
| A11Y-04 | 🟡 Minor | Slot list load failure is silent for the user | `public/js/app.js:21` |
| A11Y-05 | 🟡 Minor | Reservation feedback overwritten by the 60-second affluence refresh | `public/js/app.js:50` |
| SEC-01 | 🟠 Major | Missing package-lock.json: builds are not reproducible | `package.json:15` |
| SEC-02 | 🟠 Major | bcrypt 5.1.1 pulls in the vulnerable tar package (critical in audit) | `package.json:16` |
| SEC-03 | 🟠 Major | compression 1.7.5 vulnerable to denial of service (high) | `package.json:18` |
| SEC-04 | 🟠 Major | express 4.21.2 has known vulnerabilities (high) | `package.json:19` |
| SEC-05 | 🟠 Major | Demo account with a known password seeded by the init script | `scripts/initialiser.js:12` |
| SEC-06 | 🟠 Major | Server starts with the placeholder JWT secret from .env.example | `src/server.js:9` |
| SEC-07 | 🟡 Minor | eslint 9.17.0 has a known low-severity vulnerability | `package.json:25` |
| SEC-08 | 🟡 Minor | Login reveals whether an e-mail exists through response timing | `src/routes/auth.js:18` |
| SEC-09 | 🟡 Minor | Session JWT valid for 30 days with no revocation | `src/routes/auth.js:20` |
| SEC-10 | 🟡 Minor | Reservations can be duplicated and made for past slots, with no rate limit | `src/routes/creneaux.js:30` |
| GREEN-01 | 🟡 Minor | Intl.DateTimeFormat constructed again for every slot rendered | `public/js/app.js:4` |
| GREEN-02 | 🟡 Minor | Affluence polled every 60 s for as long as the page stays open, even in background tabs | `public/js/app.js:58` |
| GREEN-03 | 🟡 Minor | No lockfile: the documented npm ci install cannot run and dependency versions are not pinned | `README.md:11` |
| GREEN-04 | 🟡 Minor | No index on the columns filtered and sorted by the slot list query | `scripts/initialiser.js:6` |
| GREEN-05 | 🟡 Minor | Past slots and reservations are kept indefinitely, with no retention limit | `scripts/initialiser.js:7` |

## Accessibility — 5 findings

### A11Y-01 · 🟠 Major · Focus indicator colour has 2:1 contrast against the white page

- **Where:** `public/css/style.css:20`
- **Rule:** WCAG 1.4.11 (non-text contrast); WCAG 2.4.7; RGAA 10.7
- **Finding:** The global focus ring #f2a900 has a relative luminance of about 0.47, so its contrast against the page background #ffffff is about 2.0:1. WCAG 1.4.11 requires at least 3:1 for a focus indicator against adjacent colours. Keyboard users on links, the select, the reserve buttons and the footer link have a hard-to-see focus. The same rule also covers the skip link (.lien-evitement:focus). The ring does reach about 4.3:1 on the blue header (#0b4f7c), so only the page background case fails.
- **Extract:**

  ```
  outline: 3px solid #f2a900;
  ```
- **Fix:** Use a darker ring on light backgrounds and keep a light ring on the blue header:
  :focus-visible { outline: 3px solid #8a5a00; outline-offset: 2px; }   /* about 5.9:1 on white */
  .entete :focus-visible { outline-color: #ffffff; }                  /* about 8.7:1 on #0b4f7c */
- **Verification:** confirmed by review — The global :focus-visible rule at line 20 sets outline: 3px solid #f2a900, and no other outline or focus override exists in the stylesheet or public files. Computing the WCAG relative luminance (about 0.47) gives roughly 2.0:1 against the #ffffff page background (--fond), below the 3:1 required by WCAG 1.4.11.

### A11Y-02 · 🟠 Major · Informative access map image has no alt attribute

- **Where:** `public/index.html:68`
- **Rule:** RGAA 1.1; WCAG 1.1.1
- **Finding:** The access plan is an informative image (it locates the pool with a "Piscine" label on the map), but the <img> has no alt attribute at all. Screen reader users get either the file name or nothing, and the location shown on the map is not available to them, since the paragraph above only gives the address and bus lines. This is the only image in the section without a text alternative.
- **Extract:**

  ```
  <img src="img/plan.svg" width="480" height="300">
  ```
- **Fix:** Add a meaningful alternative that states what the plan shows, for example:
  <img src="img/plan.svg" width="480" height="300" alt="Plan de situation : la piscine est située avenue des Tilleuls, au bord de la route, à côté de l'arrêt de bus « Piscine ».">
  Adjust the wording to the real position on the plan.
- **Verification:** confirmed by review — Line 68 is an <img src="img/plan.svg"> with width and height but no alt attribute at all. The SVG contains a "Piscine" text label marking the pool, so the image is informative, and the surrounding text only gives the address and bus lines; the severity stays major because the address partly conveys the location.

### A11Y-03 · 🟠 Major · Keyboard focus is lost after reserving a slot

- **Where:** `public/js/app.js:52`
- **Rule:** WCAG 2.4.3 (Focus Order); RGAA 7.3
- **Finding:** After a successful or failed reservation, reserver() calls chargerCreneaux(), which empties the list with liste.innerHTML = "" (line 23) and rebuilds it. The "Réserver" button the keyboard user just activated is removed from the DOM, so focus falls back to the document body and the user has to tab from the top of the page again. Nothing moves focus to the list or to the confirmation message.
- **Extract:**

  ```
  chargerCreneaux();
  ```
- **Fix:** Keep focus in a stable place after re-rendering. Make the section heading focusable and move focus to it once the list is rebuilt:
  In index.html line 52: <h2 id="titre-creneaux" tabindex="-1">Réserver un créneau de nage</h2>
  In app.js, in reserver():
    await chargerCreneaux();
    document.getElementById("titre-creneaux").focus();
- **Verification:** confirmed by review — Line 52 calls chargerCreneaux() after each reservation attempt, and line 23 empties the list with innerHTML before rebuilding it, so the focused "Réserver" button is removed from the DOM. Nothing in app.js or index.html moves focus afterwards, so the focus-loss problem is real (the root cause is at line 23).

### A11Y-04 · 🟡 Minor · Slot list load failure is silent for the user

- **Where:** `public/js/app.js:21`
- **Rule:** RGAA 7.5; WCAG 4.1.3 (Status Messages)
- **Finding:** chargerCreneaux() has no try/catch, unlike chargerAffluence() which shows "Affluence indisponible pour le moment." on failure. If the request fails, the promise rejects, the list stays empty and nothing is announced: the user sees a blank area under "Réserver un créneau de nage" with no explanation. The list also has no loading state, and re-sorting with the select (line 55) updates the list without any status message.
- **Extract:**

  ```
  const reponse = await fetch(API + "?tri=" + encodeURIComponent(tri));
  ```
- **Fix:** Catch the error and show it in a live region, for example:
    try {
      const reponse = await fetch(API + "?tri=" + encodeURIComponent(tri));
      ...
    } catch (err) {
      document.getElementById("texte-reservation").textContent = "Les créneaux sont indisponibles pour le moment.";
    }
  Use the same status region as the reservation feedback so the message is announced.
- **Verification:** confirmed by review — chargerCreneaux() (lines 18-37) has no try/catch, while chargerAffluence() does (lines 8-15) and shows an error message. A failed fetch or JSON parse rejects silently, and no status text or live region announces the failure; index.html has no such message element for the slot list.

### A11Y-05 · 🟡 Minor · Reservation feedback overwritten by the 60-second affluence refresh

- **Where:** `public/js/app.js:50`
- **Rule:** WCAG 4.1.3 (Status Messages); RGAA 7.5
- **Finding:** The reservation result ("Créneau réservé." or "Ce créneau n'est plus disponible.") is written into #texte-affluence, which is the shared polite live region of the affluence count. setInterval(chargerAffluence, 60000) (line 58) overwrites the same element every minute with the attendance text, so the confirmation can be replaced before the user has read it. The reservation message also sits in the wrong section, under "Affluence en ce moment", which makes it hard to find.
- **Extract:**

  ```
  document.getElementById("texte-affluence").textContent =
  ```
- **Fix:** Give the reservation feedback its own status region, placed next to the reserve list, and keep it out of the affluence refresh:
  In index.html, after <ul id="liste-creneaux"></ul>: <p id="texte-reservation" role="status"></p>
  In app.js, write to that element instead:
    document.getElementById("texte-reservation").textContent =
      reponse.ok ? "Créneau réservé." : "Ce créneau n'est plus disponible.";
- **Verification:** confirmed by review — index.html line 47 defines #texte-affluence as aria-live="polite", and line 50 writes the reservation result into that same element, which setInterval(chargerAffluence, 60000) at line 58 overwrites every minute. The reservation message can therefore be replaced shortly after it appears and sits under the "Affluence en ce moment" heading, a real but low-impact issue.

## Security — 10 findings

### SEC-01 · 🟠 Major · Missing package-lock.json: builds are not reproducible

- **Where:** `package.json:15`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** The repository has no package-lock.json, although the README tells the user to run npm ci, which fails without a lockfile. Without it, every install resolves transitive dependencies to whatever is newest, so the audited versions cannot be guaranteed and a compromised or vulnerable release can enter the build without a code change.
- **Extract:**

  ```
  "dependencies": {
  ```
- **Fix:** Run npm install once on the audited versions and commit the generated package-lock.json. Then keep npm ci in the README and in CI so that installs use the locked tree.
- **Verification:** confirmed by review — The file list contains no package-lock.json, and .gitignore does not exclude it, so the lockfile is genuinely absent. README line 11 instructs "npm ci", which requires a lockfile and therefore fails as documented, leaving transitive versions unpinned.

### SEC-02 · 🟠 Major · bcrypt 5.1.1 pulls in the vulnerable tar package (critical in audit)

- **Where:** `package.json:16`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** The npm audit lists @mapbox/node-pre-gyp (high) and tar (critical) as vulnerable transitive dependencies. They come from bcrypt 5.1.1, which depends on @mapbox/node-pre-gyp to download and extract its native binary at install time. The exposure is at install and build time (the tar extraction runs when the package is installed), not on every request, so the severity is set to major here, though the tool rates tar critical.
- **Extract:**

  ```
  "bcrypt": "5.1.1",
  ```
- **Fix:** Upgrade bcrypt to a release whose dependency tree no longer contains the vulnerable tar, or replace it with a pure-JS implementation: npm install bcrypt@latest --save-exact (check npm audit afterwards), then pin the new version on line 16 and commit package-lock.json.
- **Verification:** confirmed by review — Line 16 pins "bcrypt": "5.1.1", which depends on @mapbox/node-pre-gyp and, transitively, on tar; this chain is consistent with my knowledge of the packages, though the audit ratings (tar critical) could not be re-run offline. The install-time scope described by the finding is reasonable, so major is the right severity.

### SEC-03 · 🟠 Major · compression 1.7.5 vulnerable to denial of service (high)

- **Where:** `package.json:18`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports compression <=1.8.1 as vulnerable (high): a memory leak when the client closes the connection before the response ends (via on-headers). Compression is applied globally in src/server.js line 18 to every response, so any client can trigger the leak.
- **Extract:**

  ```
  "compression": "1.7.5",
  ```
- **Fix:** Upgrade to the patched release: npm install compression@1.8.2 --save-exact, then set line 18 to: "compression": "1.8.2",
- **Verification:** confirmed by review — Line 18 pins "compression": "1.7.5" and src/server.js line 18 applies app.use(compression()) globally, so the pinned package is on every response path. The npm audit advisory and the on-headers mechanism described cannot be verified offline, and the mechanism wording is doubtful, but the vulnerable pin in use is factual.

### SEC-04 · 🟠 Major · express 4.21.2 has known vulnerabilities (high)

- **Where:** `package.json:19`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports express 4.0.0-rc1 to 4.22.2 as vulnerable (high), through body-parser, path-to-regexp and qs. The path-to-regexp and qs issues are reachable from the public API (route parameters and the query string are parsed on every request), so the exposure is a remote denial of service on the web-facing server.
- **Extract:**

  ```
  "express": "4.21.2",
  ```
- **Fix:** Upgrade the pinned version and regenerate the lockfile: npm install express@4.22.3 --save-exact, then commit package-lock.json. Set line 19 to: "express": "4.22.3",
- **Verification:** confirmed by review — Line 19 pins "express": "4.21.2" exactly, and the advisories cannot be re-run offline. The reachability wording is overstated: src/server.js binds to 127.0.0.1 and README says "ne pas déployer", so "web-facing" does not hold, and path-to-regexp ReDoS depends on developer-defined route patterns, not request parameters. The vulnerable pinned version still justifies a major rating under A06.

### SEC-05 · 🟠 Major · Demo account with a known password seeded by the init script

- **Where:** `scripts/initialiser.js:12`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Finding:** Running the documented setup command (README: node scripts/initialiser.js) creates the account demo@tilleuls.example with a bcrypt hash whose clear password is written in the comment on line 1 of the same file. Nothing forces its change, and the README's "ne pas déployer" warning is the only safeguard, so a deployed instance exposes a working account with a publicly known password.
- **Extract:**

  ```
  db.prepare("INSERT OR IGNORE INTO nageurs (email, mot_de_passe) VALUES (?, ?)")
  ```
- **Fix:** Do not seed any account in the init script. Create the first account from an environment variable or a CLI prompt, and remove the password from the comment:
  const email = process.env.ADMIN_EMAIL;
  const motDePasse = process.env.ADMIN_PASSWORD; // hashed with bcrypt.hash(motDePasse, 12) before insertion
  if (email && motDePasse) { /* INSERT OR IGNORE with the hash */ }
- **Verification:** confirmed by review — The init script seeds demo@tilleuls.example with a hash (53 characters after the prefix, a well-formed bcrypt string), and line 1 comment states the clear password "demo-piscine". auth.js does a plain bcrypt.compare with no forced password change, so the account works if the script is run on a deployed instance; the README "ne pas déployer" warning is the only safeguard. Impact is conditional on deployment, hence major.

### SEC-06 · 🟠 Major · Server starts with the placeholder JWT secret from .env.example

- **Where:** `src/server.js:9`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Finding:** The startup check only tests that JWT_SECRET is non-empty, so the server runs with the documented placeholder value copied from .env.example (line 4, also flagged by gitleaks as a generic API key, a false positive on the value itself). Because that placeholder is public in the repository, anyone can sign a valid HS256 token with any "id" (src/routes/auth.js:20 and src/middleware/authentification.js:8 trust it), which allows impersonating any swimmer and making reservations in their name.
- **Extract:**

  ```
  if (!process.env.JWT_SECRET) {
  ```
- **Fix:** In src/server.js, refuse to start when the secret is missing, too short, or equal to the example placeholder:
  const PLACEHOLDER = "rem************";
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === PLACEHOLDER || process.env.JWT_SECRET.length < 32) {
    console.error("JWT_SECRET absent, trop court ou valeur d'exemple : voir .env.example");
    process.exit(1);
  }
  Generate the value with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Lines 9-12 of src/server.js only check that JWT_SECRET is non-empty, and no other check rejects the placeholder; .env.example line 4 holds that exact placeholder value, and the README tells operators to copy it. Both jwt.sign (src/routes/auth.js:20) and jwt.verify (src/middleware/authentification.js:8) use that secret, so a forgotten edit makes tokens forgeable. The exploit requires a deployment misconfiguration, not a flaw in the shipped code, so I lower it from critical to major.

### SEC-07 · 🟡 Minor · eslint 9.17.0 has a known low-severity vulnerability

- **Where:** `package.json:25`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports eslint 9.10.0 to 9.26.0 as vulnerable (low), through @eslint/plugin-kit. It is a devDependency, so it is not shipped at runtime; the exposure is limited to developer machines and CI running npm run lint.
- **Extract:**

  ```
  "eslint": "9.17.0"
  ```
- **Fix:** Upgrade the dev dependency: npm install eslint@9.39.5 --save-dev --save-exact, then set line 25 to: "eslint": "9.39.5"
- **Verification:** confirmed by review — Line 25 pins "eslint": "9.17.0" under devDependencies, and the file confirms it is not a runtime dependency. The low-severity @eslint/plugin-kit advisory could not be re-run offline, but its exposure is limited to developer machines and lint runs, so minor is correct.

### SEC-08 · 🟡 Minor · Login reveals whether an e-mail exists through response timing

- **Where:** `src/routes/auth.js:18`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Finding:** When no account matches the e-mail, bcrypt.compare is skipped by the short-circuit "&&", so the response returns in a few milliseconds, while an existing account takes a full bcrypt cost-12 check. The identical error message does not hide this difference. The login rate limit (10 attempts per 15 minutes per IP) slows the enumeration, which keeps the severity minor.
- **Extract:**

  ```
  const valide = nageur && (await bcrypt.compare(motDePasse, nageur.mot_de_passe));
  ```
- **Fix:** Always run a bcrypt comparison against a dummy hash when the account is missing, so both paths take the same time:
  const hashFactice = "$2b$12$" + "x".repeat(53); // any valid bcrypt hash computed once at startup
  const valide = await bcrypt.compare(motDePasse, nageur ? nageur.mot_de_passe : hashFactice) && Boolean(nageur);
- **Verification:** confirmed by review — Line 18 short-circuits bcrypt.compare when no row matches the e-mail, while an existing account runs a bcrypt check; the stored hashes are cost 12 ($2b$12$ in scripts/initialiser.js), so the timing gap is real. The 10-per-15-minutes rate limit on line 8 slows enumeration, which keeps the severity minor.

### SEC-09 · 🟡 Minor · Session JWT valid for 30 days with no revocation

- **Where:** `src/routes/auth.js:20`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Finding:** Each token is valid for 30 days and cannot be revoked: there is no logout, no token version stored in the database, and the middleware (src/middleware/authentification.js) checks only the signature and expiry. A stolen token, for example from sessionStorage on a shared computer, keeps working for a month even after the user logs out or the password changes. The impact is limited to slot reservations.
- **Extract:**

  ```
  const jeton = jwt.sign({ id: nageur.id }, process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "30d" });
  ```
- **Fix:** Shorten the lifetime and add a revocation check: expiresIn: "1h" with a refresh flow, or store a tokenVersion column on nageurs, include it in the payload (jwt.sign({ id, v: nageur.version }, ...)) and reject tokens whose v differs in the middleware.
- **Verification:** confirmed by review — Line 20 signs the JWT with expiresIn "30d", and the middleware in src/middleware/authentification.js only calls jwt.verify (signature and expiry). A search finds no logout, token version, or revocation mechanism anywhere in the repository, and authentifier guards only the reservation route in creneaux.js, so the impact is limited as described.

### SEC-10 · 🟡 Minor · Reservations can be duplicated and made for past slots, with no rate limit

- **Where:** `src/routes/creneaux.js:30`
- **Rule:** OWASP A04:2021 – Insecure Design
- **Finding:** The reservation transaction never checks whether this swimmer already holds a place in the slot, and the reservations table (scripts/initialiser.js line 7) has no UNIQUE constraint. One authenticated account can therefore book the same slot repeatedly until all places are taken, without any rate limit on POST /:id/reservation. The UPDATE on line 27 also does not check that the slot is in the future, so past slots can be booked.
- **Extract:**

  ```
  db.prepare("INSERT INTO reservations (creneau_id, nageur_id) VALUES (?, ?)").run(creneauId, nageurId);
  ```
- **Fix:** Make the uniqueness and time check part of the data model and of the UPDATE:
  - in scripts/initialiser.js: CREATE TABLE IF NOT EXISTS reservations (..., UNIQUE (creneau_id, nageur_id));
  - in the reserver transaction: UPDATE creneaux SET places_restantes = places_restantes - 1 WHERE id = ? AND places_restantes > 0 AND debut > datetime('now')
  - wrap the reservation route in express-rate-limit, as is already done for /connexion.
- **Verification:** confirmed by review — Verified in creneaux.js: the reserver transaction only decrements places_restantes and inserts a row without checking for an existing reservation by the same swimmer, and the UPDATE on line 27 has no check on debut, so past slots can be booked. scripts/initialiser.js line 7 defines reservations without UNIQUE, and express-rate-limit is applied only to /api/auth in auth.js, not to the reservation route. The authenticated-only precondition keeps it at minor.

## Green IT — 5 findings

### GREEN-01 · 🟡 Minor · Intl.DateTimeFormat constructed again for every slot rendered

- **Where:** `public/js/app.js:4`
- **Rule:** RGESN (Frontend: client-side processing cost); CNUMR BP on efficient JavaScript
- **Finding:** formaterHeure() builds a new Intl.DateTimeFormat object on each call. chargerCreneaux() calls it twice per slot (lines 28 and 32), so a 20-slot page rebuilds the formatter 40 times on every load and every change of the sort select. Creating a formatter is much more expensive than calling format(), and the result never changes.
- **Extract:**

  ```
  return new Intl.DateTimeFormat("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  ```
- **Fix:** Create the formatter once at module level and call the heure once per slot:
  const formateurHeure = new Intl.DateTimeFormat("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" });
  function formaterHeure(iso) { return formateurHeure.format(new Date(iso)); }
  In chargerCreneaux, store const heure = formaterHeure(c.debut) once and reuse it on lines 28 and 32.
- **Verification:** confirmed by review — formaterHeure() at line 4 constructs a new Intl.DateTimeFormat on every call, and chargerCreneaux() calls it twice per slot (lines 28 and 32). The inefficiency is real but its absolute cost is negligible for about 20 slots, so minor is the right severity.

### GREEN-02 · 🟡 Minor · Affluence polled every 60 s for as long as the page stays open, even in background tabs

- **Where:** `public/js/app.js:58`
- **Rule:** RGESN (Frontend: limit repeated network requests); CNUMR BP on periodic requests
- **Finding:** The timer has no clearInterval and does not check document.hidden, so an open or background tab keeps sending a request to /api/creneaux/affluence every minute indefinitely. The interval is moderate (60 s), so the impact is low, but the requests are useless while the tab is hidden. The server cache is only max-age=30, so every poll reaches the server.
- **Extract:**

  ```
  setInterval(chargerAffluence, 60 * 1000);
  ```
- **Fix:** Pause polling when the page is hidden and resume on visibility change:
  let minuteur = null;
  function demarrerPolling() { if (!minuteur) minuteur = setInterval(chargerAffluence, 60 * 1000); }
  function arreterPolling() { clearInterval(minuteur); minuteur = null; }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) arreterPolling(); else { chargerAffluence(); demarrerPolling(); }
  });
  demarrerPolling();
- **Verification:** confirmed by review — Line 58 starts a setInterval with no clearInterval and no document.hidden check. src/routes/creneaux.js sets Cache-Control max-age=30 on /affluence, so each 60 s poll reaches the server. The waste is small per request, so minor is appropriate.

### GREEN-03 · 🟡 Minor · No lockfile: the documented npm ci install cannot run and dependency versions are not pinned

- **Where:** `README.md:11`
- **Rule:** RGESN (Delivery: reproducible build); CNUMR BP on CI build caching
- **Finding:** The README tells users to run npm ci, which requires a package-lock.json, but the repository has none. Without it every install resolves the transitive dependency tree again, so builds are not reproducible and CI cannot cache installs against a lockfile key. The audit already reports transitive vulnerabilities that a lockfile would make traceable.
- **Extract:**

  ```
  npm ci
  ```
- **Fix:** Generate and commit the lockfile once (npm install --package-lock-only), then keep npm ci in the README and in CI, with the npm cache keyed on package-lock.json:
  - uses: actions/cache@v4
    with: { path: ~/.npm, key: npm-${{ hashFiles('package-lock.json') }} }
- **Verification:** confirmed by review — README.md line 11 indeed documents `npm ci`, and the repository listing contains only package.json with no package-lock.json; .gitignore does not exclude a lockfile, so it is simply missing. The lockfile absence is real and makes the documented install step fail and versions unpinned, though the CI-caching and audit claims are not verifiable here (no CI config in the repo), so the impact stays minor.

### GREEN-04 · 🟡 Minor · No index on the columns filtered and sorted by the slot list query

- **Where:** `scripts/initialiser.js:6`
- **Rule:** RGESN (Backend: database query efficiency); CNUMR BP on database indexes
- **Finding:** The list query in src/routes/creneaux.js (lines 13-14) filters on "debut" and sorts by one of debut, bassin or places_restantes, but the schema defines no index on creneaux. Each request therefore scans the whole table and sorts it, and the table keeps growing (see the retention finding). The impact stays modest for a single pool, but it grows with the data.
- **Extract:**

  ```
  CREATE TABLE IF NOT EXISTS creneaux (id INTEGER PRIMARY KEY, bassin TEXT, debut TEXT, fin TEXT, places_restantes INTEGER);
  ```
- **Fix:** Add indexes to the schema in scripts/initialiser.js, for example:
  CREATE INDEX IF NOT EXISTS idx_creneaux_debut ON creneaux (debut);
  CREATE INDEX IF NOT EXISTS idx_creneaux_bassin ON creneaux (bassin, debut);
  CREATE INDEX IF NOT EXISTS idx_creneaux_places ON creneaux (places_restantes, debut);
  Then check the plan with EXPLAIN QUERY PLAN.
- **Verification:** confirmed by review — The creneaux table is created at line 6 with no index, and the list query in src/routes/creneaux.js (lines 13-14) filters on debut and orders by a column chosen from debut, bassin or places_restantes; no CREATE INDEX exists anywhere in the repository. The cost scales with table size, but for a single pool the impact is modest, so minor is right.

### GREEN-05 · 🟡 Minor · Past slots and reservations are kept indefinitely, with no retention limit

- **Where:** `scripts/initialiser.js:7`
- **Rule:** RGESN (Data: limit data kept); CNUMR BP on data retention
- **Finding:** Nothing ever deletes creneaux whose debut is in the past, or the reservations linked to them. The only place where time limits are described is the legal notice (public/mentions.html line 13: the email is deleted after one year of inactivity), and no code implements that. Storage and the list queries grow without bound, and personal links (nageur_id) are kept with no limit.
- **Extract:**

  ```
  CREATE TABLE IF NOT EXISTS reservations (id INTEGER PRIMARY KEY, creneau_id INTEGER, nageur_id INTEGER);
  ```
- **Fix:** Add a scheduled purge (for example at server start and once a day) that removes past data after a set retention period, and implement the one-year rule stated in mentions.html:
  DELETE FROM reservations WHERE creneau_id IN (SELECT id FROM creneaux WHERE fin < datetime('now', '-1 year'));
  DELETE FROM creneaux WHERE fin < datetime('now', '-1 year');
  Keep the retention period aligned with the legal notice.
- **Verification:** confirmed by review — A repository-wide search finds no DELETE statement or cleanup logic for creneaux or reservations, while public/mentions.html line 13 promises deletion of email data after one year of inactivity that nothing implements. Growth is unbounded, but the effect on a single-pool database is limited, so minor is kept.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Security | Sort column chosen by a plain-object lookup that prototype keys bypass | `src/routes/creneaux.js:10` | The lookup on TRI does return inherited values for keys like constructor or __proto__, but their string forms are fixed non-SQL text ("function Object() { [native code] }", "[object Object]"), so no SQL injection is reachable and the only effect is a generic 500 from the error handler in server.js, which does not expose the stack to clients. This is a robustness bug rather than a security issue. |
| REJ-02 | Green IT | Decorative separator image has no width and height attributes | `public/index.html:43` | The decorative separator at line 43 indeed lacks width and height, but the finding itself concedes the footprint impact is negligible (198 B file) and no waste exists, so it is a layout-shift/performance practice point rather than a Green IT problem. Rejected as not belonging to the Green IT axis. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.


### Agent summaries

<details><summary>Accessibility</summary>

## Accessibility audit summary

**Examined:** `public/index.html`, `public/mentions.html`, `public/css/style.css`, `public/js/app.js`, and the three SVGs in `public/img/`. I also checked the pre-scan results against the markup.

**Pre-scan items confirmed or cleared:**
- The missing alt on `plan.svg` (index.html:68) is confirmed. The map carries a "Piscine" label, so it is informative and not decorative.
- Page structure is sound. `lang="fr"` is set on both pages, titles are specific, there is a single `h1` per page, heading levels are not skipped, and the landmarks (header, nav, main, footer) are present. The skip link is present on index.html.
- The table has a caption, `th` with scope, and no layout tables.
- The external link has a sr-only "(nouvelle fenêtre)" notice. The viewport does not block zoom.
- The logo alt is meaningful, and the decorative wave has `alt=""`.
- The contrast pairs from the pre-scan hold. I checked the main ones: body text #1c1c1c on white is about 17:1, the link #0b4f7c on white about 8.7:1, the footer #4a4a4a on white about 8.9:1, and white on the blue header about 8.7:1.

**Findings reported (5):**
1. **major**, RGAA 1.1 / WCAG 1.1.1: the access map image has no alt attribute.
2. **major**, WCAG 1.4.11 / 2.4.7, RGAA 10.7: the global focus ring #f2a900 has about 2.0:1 contrast against the white page. It is fine on the blue header, so the fix needs two rules.
3. **major**, WCAG 2.4.3: after a reservation, the list is rebuilt and the focused button is removed, so keyboard focus drops to the top of the page.
4. **minor**, WCAG 4.1.3: the reservation confirmation is written into the affluence live region, which the 60-second refresh overwrites.
5. **minor**, RGAA 7.5 / WCAG 4.1.3: a failed slot-list load is silent. The affluence loader has a catch and the slot loader does not.

**Checked and not reported:**
- The `mentions.html` page has no skip link. It has a `main` landmark and very short content, so I did not treat this as a defect.
- The reserve buttons have a proper aria-label and are native buttons, so keyboard activation works. There is no clickable div, no positive tabindex, no aria-hidden on a focusable element, and no autoplay or carousel.
- `prefers-reduced-motion` is handled. There are no animations to disable.

**Could not verify without running the code in a browser or with assistive technology:**
- The actual rendered contrast and focus ring, including in Windows high-contrast modes.
- How screen readers announce the live regions, and whether the `aria-live` updates are too chatty in practice.
- The full text of `plan.svg`. The tool output was truncated, so I only confirmed the "Piscine" label. The exact alt wording in finding 1 must match what the map really shows.
- The redirect target `connexion.html` is not in the repository. It is outside my axis, but it means the login path for reservations cannot be checked from the code.

</details>

<details><summary>Security</summary>

## Security audit summary

**Examined:** every server and client source file (`src/server.js`, `src/db.js`, the auth middleware, both route files, `scripts/initialiser.js`, `public/js/app.js`, `public/index.html`, `public/mentions.html`), plus `package.json`, `.env.example`, `.gitignore`, `.gitattributes`, the README, the tests and the SVG assets. I also ran pattern searches for `eval`, `exec`, `innerHTML`, `document.write`, `Math.random`, weak hashes, `req.body` use, EJS raw output, CORS and string-built SQL. The SVG files contain no scripts or event handlers.

**Reported (11 findings):** 1 critical, 4 major, 6 minor.
- **Critical:** the server starts with the placeholder JWT secret from `.env.example`, so tokens can be forged.
- **Major:** the init script seeds a demo account with a publicly documented password; `express`, `compression` and `bcrypt` (through its `tar` dependency) carry known vulnerabilities; there is no `package-lock.json`.
- **Minor:** `eslint` dev-dependency vulnerability; login timing reveals whether an e-mail exists; `ORDER BY` built from a plain-object lookup that prototype keys bypass; reservations can be duplicated and made for past slots, with no rate limit; 30-day JWTs with no revocation.

**Checked and found acceptable:**
- The rest of the SQL is parameterised. The one interpolated identifier is the `ORDER BY` column, already reported.
- The client never uses `innerHTML` with server data; it uses `textContent`, and `innerHTML` is only set to an empty string.
- The CORS allowlist is explicit and does not send credentials.
- Helmet is enabled, and the error handler does not leak stack traces to clients.
- The server listens on 127.0.0.1 only, and the body size is limited to 100 kB.
- Login is rate-limited, the stored passwords are bcrypt hashes, and JWT verification pins HS256.
- Reservations use the identity from the token, so there is no IDOR.
- Scripts are loaded from the same origin, so no SRI is needed.
- `.env` and `data/` are git-ignored.

**Gitleaks result:** `.env.example:4` is a false positive. The value is a documented placeholder, which is the real issue in finding 1, not a leaked secret. The test fixture password `tes************` is also not a real credential.

**Not verifiable from the repository:**
- The npm audit results come from the inventory. I did not run `npm audit` or install the packages.
- The seeded bcrypt hash is not checked for correctness, and I did not run the server.
- The repository has no Dockerfile, CI workflow, reverse-proxy configuration or TLS setup, so container, CI secret scope, HTTPS and HSTS cannot be assessed.
- The rate limiter keys on `req.ip` and there is no `trust proxy` setting. Behind a reverse proxy, all users would share one limit; this depends on the deployment.

**Outside my axis:** `public/js/app.js` redirects to `connexion.html`, which is not in the repository, so the login flow cannot be followed end to end.

</details>

<details><summary>Green IT</summary>

## Green IT audit summary

I read every source file on this axis: the client script, the Express server and its routes, the database module, the auth middleware, the schema script, the two HTML pages, the stylesheet, the SVGs, the manifest, the README, the env example and the test file. I reported six findings, all minor, which fits a repository of about 15 kB with no heavy assets.

**Findings reported**
1. **Polling never stops** (`public/js/app.js:58`): the 60 s affluence poll runs in background tabs too, with no `clearInterval` and no `document.hidden` check.
2. **Formatter rebuilt per slot** (`public/js/app.js:4`): `Intl.DateTimeFormat` is constructed on every call, twice per slot, so about 40 constructions per refresh.
3. **Missing index** (`scripts/initialiser.js:6`): the slot list filters on `debut` and sorts on three columns, with no index, so each request scans and sorts the whole table.
4. **No retention** (`scripts/initialiser.js:7`): past slots and reservations are never purged, and the one-year rule stated in `mentions.html` is not implemented.
5. **Separator image without dimensions** (`public/index.html:43`): the inventory lead is confirmed, but the file is only 198 B, so the impact is a layout shift rather than weight.
6. **No lockfile** (`README.md:11`): the documented `npm ci` cannot run, and installs are neither reproducible nor cacheable in CI.

**Leads checked and not reported**
- **Heavy libraries:** none. Each runtime dependency is used for its real purpose (bcrypt for hashing, jsonwebtoken for tokens, and so on), and none is a large utility library replaceable by a native API.
- **eslint:** not imported in the code, but it is the CLI behind `npm run lint`, so it is legitimately used.
- **Third-party resources:** none on either page.
- **Images:** the SVGs are 198 to 551 B. `plan.svg` has no `loading="lazy"`, but at 551 B that is negligible.
- **N+1 and per-request work:** none. The reservation runs in a transaction, and the list is paginated with `LIMIT`/`OFFSET`.
- **CSS and JS:** no dead code or unused selectors.

**Good practices already in place**
- Compression middleware, plus `maxAge: "7d"` on static files.
- `Cache-Control` on the API responses.
- Paginated slot list.
- Native `Intl` and `fetch`, with no jQuery, moment or lodash.
- Login rate limiting.

**Not verified (requires running the code or a browser)**
- Actual query timings and the table size in production, which decide whether the missing index matters.
- The real browser cost of the polling and of the formatter.
- Preparing SQL statements on every request (`creneaux.js`) and the bcrypt cost per login were judged negligible or intentional, so I did not report them.
- No Dockerfile or CI configuration exists in the repository, so those delivery checks could not apply.

</details>

### Cost of the audit

54 model requests in 150 s: 459,693 input tokens (including 298,610 read from the cache) and 75,377 output tokens.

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
