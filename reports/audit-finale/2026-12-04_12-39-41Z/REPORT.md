# Audit report — audit-finale

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-finale` (commit `b2d17d7`) — 20 files.  
> Generated on 2026-12-04 at 12:39 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 0 | 9 | 7 | **16** |
| Security | 7 | 9 | 7 | **23** |
| Green IT | 1 | 5 | 8 | **14** |
| **Total** | **8** | **23** | **22** | **53** |

The repository is not safe to deploy in its current state. Its most serious risks are SQL injection and eval-based remote code execution in the trip search, plus a leaked API key and the whole project folder served publicly. Accessibility and green IT issues are real but secondary.

**Where to start:**

1. Rotate the leaked geocoding API key and remove .env from the repository (SEC-01, SEC-08).
2. Remove eval and parameterize the trip search SQL queries (SEC-03, SEC-02).
3. Stop serving the project root statically and set a mandatory session secret (SEC-04, SEC-05).
4. Escape comment output and stop exposing phone numbers on the public list (SEC-07, SEC-06).
5. Check session ownership before editing profiles, and hash passwords with bcrypt or argon2 (SEC-14, SEC-12).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🟠 Major | Trip details text is too light on white | `public/css/style.css:45` |
| A11Y-02 | 🟠 Major | White text on the reserve button fails contrast | `public/css/style.css:68` |
| A11Y-03 | 🟠 Major | Focus outline removed on links and buttons | `public/css/style.css:76` |
| A11Y-04 | 🟠 Major | Search field has no label, only a placeholder | `views/index.ejs:9` |
| A11Y-05 | 🟠 Major | Error message is an empty colored bar | `views/index.ejs:19` |
| A11Y-06 | 🟠 Major | Avatar image has no alt attribute | `views/index.ejs:25` |
| A11Y-07 | 🟠 Major | Page has no lang attribute on html element | `views/partials/entete.ejs:2` |
| A11Y-08 | 🟠 Major | Header icon links have no accessible name | `views/partials/entete.ejs:16` |
| A11Y-09 | 🟠 Major | Free and taken seats are shown by color alone | `views/trajet.ejs:10` |
| A11Y-10 | 🟡 Minor | Heading level skipped from h1 to h3 | `views/index.ejs:27` |
| A11Y-11 | 🟡 Minor | Link text "Voir" is not explicit | `views/index.ejs:29` |
| A11Y-12 | 🟡 Minor | Page title is the same on every page | `views/partials/entete.ejs:6` |
| A11Y-13 | 🟡 Minor | No skip link before the header | `views/partials/entete.ejs:12` |
| A11Y-14 | 🟡 Minor | Action exposed as a link with href="#" | `views/trajet.ejs:14` |
| A11Y-15 | 🟡 Minor | Map iframe has no title | `views/trajet.ejs:16` |
| A11Y-16 | 🟡 Minor | Given-name field has no autocomplete attribute | `views/trajet.ejs:28` |
| SEC-01 | 🔴 Critical | Live geocoding API key committed in .env | `.env:3` |
| SEC-02 | 🔴 Critical | SQL injection in the trip search | `routes/trajets.js:18` |
| SEC-03 | 🔴 Critical | Remote code execution through eval of a query parameter | `routes/trajets.js:23` |
| SEC-04 | 🔴 Critical | Whole project folder served as static files | `server.js:12` |
| SEC-05 | 🔴 Critical | Hardcoded fallback session secret | `server.js:14` |
| SEC-06 | 🔴 Critical | Phone numbers shown publicly on the trip list | `views/index.ejs:28` |
| SEC-07 | 🔴 Critical | Stored XSS from unescaped trip comments | `views/trajet.ejs:22` |
| SEC-08 | 🟠 Major | .env and database not excluded from git | `.gitignore:1` |
| SEC-09 | 🟠 Major | axios 0.27.2 has known vulnerabilities (CSRF, SSRF) | `package.json:10` |
| SEC-10 | 🟠 Major | ejs 3.1.6 has a critical template injection flaw | `package.json:12` |
| SEC-11 | 🟠 Major | express 4.17.1 has known XSS and open redirect flaws | `package.json:13` |
| SEC-12 | 🟠 Major | Unsalted SHA-1 for password storage | `routes/compte.js:8` |
| SEC-13 | 🟠 Major | No limit on login attempts | `routes/compte.js:11` |
| SEC-14 | 🟠 Major | Any logged-in member can edit another member's profile | `routes/compte.js:30` |
| SEC-15 | 🟠 Major | Session cookie without HttpOnly, Secure or SameSite | `server.js:17` |
| SEC-16 | 🟠 Major | Unloaded third-party script without SRI | `views/partials/entete.ejs:10` |
| SEC-17 | 🟡 Minor | No lockfile for dependencies | repository |
| SEC-18 | 🟡 Minor | express-session 1.17.0 has cookie and on-headers flaws | `package.json:14` |
| SEC-19 | 🟡 Minor | moment 2.29.3 has ReDoS and path traversal flaws | `package.json:15` |
| SEC-20 | 🟡 Minor | Session stores the full member row, including the password hash | `routes/compte.js:16` |
| SEC-21 | 🟡 Minor | Predictable password reset token from Math.random | `routes/compte.js:22` |
| SEC-22 | 🟡 Minor | Stack traces returned to the client on query errors | `routes/trajets.js:20` |
| SEC-23 | 🟡 Minor | No security headers set | `server.js:8` |
| GREEN-01 | 🔴 Critical | 3.25 MB PNG photo used as full-width hero image | `views/index.ejs:4` |
| GREEN-02 | 🟠 Major | Seat status polled every 2 seconds, forever, even in background tabs | `public/js/carte.js:7` |
| GREEN-03 | 🟠 Major | External geocoding API called once per trip on every home page request | `routes/trajets.js:26` |
| GREEN-04 | 🟠 Major | 700 px avatars (840 kB to 1.22 MB) shown at 48 px on the home page | `views/index.ejs:25` |
| GREEN-05 | 🟠 Major | Leaflet loaded on every page for a map that is never shown | `views/partials/entete.ejs:10` |
| GREEN-06 | 🟠 Major | 700 px avatar displayed at full size on the trip page | `views/trajet.ejs:4` |
| GREEN-07 | 🟡 Minor | Trip list query has no LIMIT and filters the rows in memory | `routes/trajets.js:17` |
| GREEN-08 | 🟡 Minor | moment imported for one date format | `routes/trajets.js:27` |
| GREEN-09 | 🟡 Minor | Comments queried by trip id with no index on that column | `routes/trajets.js:38` |
| GREEN-10 | 🟡 Minor | No gzip or brotli compression on responses | `server.js:8` |
| GREEN-11 | 🟡 Minor | Static files served with no max-age, so every asset is revalidated | `server.js:12` |
| GREEN-12 | 🟡 Minor | Session saved for every visitor and never expires in memory | `server.js:16` |
| GREEN-13 | 🟡 Minor | Full Font Awesome stylesheet loaded from a CDN for two icons | `views/partials/entete.ejs:8` |
| GREEN-14 | 🟡 Minor | Interactive OpenStreetMap iframe loaded eagerly for a fixed location | `views/trajet.ejs:16` |

## Accessibility — 16 findings

### A11Y-01 · 🟠 Major · Trip details text is too light on white

- **Extract** · [`public/css/style.css:45`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L45)

  ```css
  color: #a8a8a8;
  ```
- **Finding:** Date, price, driver and phone number use #a8a8a8 on the white page: 2.38:1, against 4.5:1 required. No parent sets a background, so the page white is the real background.
- **Fix:**

  ```css
  color: #595959;
  ```

  #595959 on white gives 7.0:1.
- **Rule:** RGAA 3.2; WCAG 1.4.3
- **Verification:** confirmed by review — Recomputed #a8a8a8 on white gives about 2.38:1; .details is used for trip date, price, driver and phone in views/index.ejs, with no background set anywhere.

### A11Y-02 · 🟠 Major · White text on the reserve button fails contrast

- **Extract** · [`public/css/style.css:68`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L68)

  ```css
  background: #8bc34a;
  ```
- **Finding:** The text #ffffff on this background is 2.10:1, against 4.5:1 required. It is the main "Réserver" action on the trip page. Text colour is on line 69.
- **Fix:**

  ```css
  background: #33691e;
  ```

  Keeps white text. #33691e gives 6.6:1.
- **Rule:** RGAA 3.2; WCAG 1.4.3
- **Verification:** confirmed by review — Recomputed #ffffff on #8bc34a gives about 2.10:1; .bouton is the "Réserver" link in views/trajet.ejs line 14 with white text.

### A11Y-03 · 🟠 Major · Focus outline removed on links and buttons

- **Extract** · [`public/css/style.css:76`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L76)

  ```css
  outline: 0;
  ```
- **Finding:** The rule removes the focus outline on every link and button and sets no replacement. Keyboard users cannot see which control has focus.
- **Fix:**

  ```css
  outline: 3px solid #222;
  outline-offset: 2px;
  ```

  Replaces the outline: 0 line inside the button:focus, .bouton:focus, a:focus rule. #222 on white is about 15:1.
- **Rule:** RGAA 10.7; WCAG 2.4.7
- **Verification:** confirmed by review — Lines 73-77 set outline: 0 on button, .bouton and a focus with no other focus style anywhere in the repository (searched outline and :focus).

### A11Y-04 · 🟠 Major · Search field has no label, only a placeholder

- **Extract** · [`views/index.ejs:9`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L9)

  ```html
  <input type="text" name="ville" value="<%= ville %>" placeholder="Ville de départ">
  ```
- **Finding:** The main search input has no accessible name. Screen reader users hear no label, and the placeholder vanishes once typing starts. The city filter select on line 10 has the same problem.
- **Fix:**

  ```html
  <label for="ville">Ville de départ</label>
  <input type="text" id="ville" name="ville" value="<%= ville %>" placeholder="Ville de départ">
  <label for="filtre">Filtrer les trajets</label>
  <select id="filtre" name="filtre">
  ```

  Also add id="filtre" to the select on line 10 and a visible <label for="filtre">Filtrer les trajets</label> before it.
- **Rule:** RGAA 11.1; WCAG 3.3.2
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Line 9 input and line 10 select have no label element; the placeholder gives a fallback name, so the impact is partial, not critical.

### A11Y-05 · 🟠 Major · Error message is an empty colored bar

- **Extract** · [`views/index.ejs:19`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L19)

  ```html
  <p class="message-erreur"></p>
  ```
- **Finding:** A failed login shows only a 4px red bar with no text, and nothing is announced. Users cannot tell why login failed. Red-only status is also invisible to colour-blind users. Triggered by compte.js line 15.
- **Fix:**

  ```html
  <p class="message-erreur" role="alert">Adresse e-mail ou mot de passe incorrect.</p>
  ```

  In style.css remove "height: 4px;" from .message-erreur (line 80) and use background #b71c1c with white text (6.6:1). #e53935 with white text is only 4.2:1.
- **Rule:** WCAG 3.3.1, 1.4.1; RGAA 11.10, 3.1
- **Verification:** confirmed by review — compte.js line 15 renders erreur:true on failed login, and the empty p.message-erreur is a 4px red bar with no text or live region.

### A11Y-06 · 🟠 Major · Avatar image has no alt attribute

- **Extract** · [`views/index.ejs:25`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L25)

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
  ```
- **Finding:** Without alt, screen readers read the file name (e.g. membre-1.png) for each trip. The avatar is decorative because the driver's name is printed next to it, so alt should be empty.
- **Fix:**

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar" alt="">
  ```
- **Rule:** RGAA 1.1; WCAG 1.1.1
- **Verification:** confirmed by review — The avatar img at line 25 has no alt attribute, while the driver's name is printed next to it, so alt="" is the right fix.

### A11Y-07 · 🟠 Major · Page has no lang attribute on html element

- **Extract** · [`views/partials/entete.ejs:2`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L2)

  ```html
  <html>
  ```
- **Finding:** The page language is not declared, so screen readers may read French text with the wrong voice. Shared partial: affects index.ejs and trajet.ejs.
- **Fix:**

  ```html
  <html lang="fr">
  ```
- **Rule:** RGAA 8.3; WCAG 3.1.1
- **Verification:** confirmed by review — Line 2 is a bare `<html>` tag with no lang attribute; the partial is included by index.ejs and trajet.ejs, so every page is affected.

### A11Y-08 · 🟠 Major · Header icon links have no accessible name

- **Extract** · [`views/partials/entete.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L16)

  ```html
  <a href="/"><i class="fa-solid fa-car"></i></a>
  ```
- **Finding:** Both navigation links contain only an icon with no text. Screen reader users hear an unnamed link on every page. Same problem on line 17 for the account link. Shared partial: affects index.ejs and trajet.ejs.
- **Fix:**

  ```html
  <a href="/" aria-label="Liste des trajets"><i class="fa-solid fa-car" aria-hidden="true"></i></a>
  <a href="/compte" aria-label="Mon compte"><i class="fa-solid fa-user" aria-hidden="true"></i></a>
  ```

  Replaces lines 16 and 17 together. The aria-hidden icons stop Font Awesome from adding its own text.
- **Rule:** RGAA 6.1; WCAG 2.4.4, 4.1.2
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Both nav links contain only a `<i>` icon with no text or aria-label (lines 16-17). The "/" link duplicates the named logo link (line 14) and a login form exists on index, so impact is partial; severity lowered to major.

### A11Y-09 · 🟠 Major · Free and taken seats are shown by color alone

- **Extract** · [`views/trajet.ejs:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L10)

  ```html
  <span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"></span>
  ```
- **Finding:** Seat availability exists only as green or red dots with no text. Colour-blind and screen reader users cannot read it. The green #4caf50 dot is 2.78:1 on white, below the 3:1 non-text minimum.
- **Fix:**

  ```html
    <!-- views/trajet.ejs, line 10 -->
        <span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>" role="img" aria-label="<%= i < trajet.places ? 'Place libre' : 'Place prise' %>"></span>

  // public/js/carte.js, line 12 (replace the forEach line so the label follows the polling)
          points.forEach(function (p, i) { var libre = i < d.places; p.className = libre ? "place libre" : "place prise"; p.setAttribute("aria-label", libre ? "Place libre" : "Place prise"); });
  ```

  carte.js line 12 must also update aria-label when it changes the class. In style.css use #2e7d32 for .place.libre (5.1:1 on white).
- **Rule:** RGAA 3.1; WCAG 1.4.1, 1.4.11
- **Verification:** confirmed by review — The seat spans are empty with no text or label, and style.css colours them only (#4caf50 on white is about 2.78:1). The agent's aria-label would go stale because carte.js only changes className every 2 s.

### A11Y-10 · 🟡 Minor · Heading level skipped from h1 to h3

- **Extract** · [`views/index.ejs:27`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L27)

  ```html
  <h3><%= t.depart %> → <%= t.arrivee %></h3>
  ```
- **Finding:** The trip titles are h3 directly under the h1, skipping h2. Screen reader users navigating by headings see a broken outline.
- **Fix:**

  ```html
  <h2><%= t.depart %> → <%= t.arrivee %></h2>
  ```
- **Rule:** RGAA 9.1; WCAG 1.3.1
- **Verification:** confirmed by review — Trip titles use h3 directly under the h1 at line 5, with no h2 before them; the only h2 appears later at line 35.

### A11Y-11 · 🟡 Minor · Link text "Voir" is not explicit

- **Extract** · [`views/index.ejs:29`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L29)

  ```html
  <a href="/trajet/<%= t.id %>">Voir</a>
  ```
- **Finding:** Each trip has a link named "Voir". Read out of context (links list), users cannot tell which trip each one opens.
- **Fix:**

  ```html
  <a href="/trajet/<%= t.id %>" aria-label="Voir le trajet <%= t.depart %> → <%= t.arrivee %>">Voir</a>
  ```

  The aria-label starts with the visible text "Voir", so voice control still matches.
- **Rule:** RGAA 6.1; WCAG 2.4.4
- **Verification:** confirmed by review — Each trip in the loop renders an identical "Voir" link with no context, and the proposed aria-label keeps the visible text at its start.

### A11Y-12 · 🟡 Minor · Page title is the same on every page

- **Extract** · [`views/partials/entete.ejs:6`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L6)

  ```html
  <title>Covoit'Campus</title>
  ```
- **Finding:** Index and trip pages share the same title, so users cannot tell pages apart in tabs or history. Shared partial: affects index.ejs and trajet.ejs.
- **Fix:**

  ```html
  <title><%= typeof titre !== "undefined" ? titre + " · " : "" %>Covoit'Campus</title>
  ```

  Pass a titre variable from each render call in routes/trajets.js and routes/compte.js, e.g. "Trajet Rennes → Beaulieu".
- **Rule:** RGAA 8.5; WCAG 2.4.2
- **Verification:** confirmed by review — The title is a static "Covoit'Campus" on the shared partial, used by index and trajet pages; the proposed typeof-guarded titre variable works with EJS include locals.

### A11Y-13 · 🟡 Minor · No skip link before the header

- **Extract** · [`views/partials/entete.ejs:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L12)

  ```html
  <body>
  ```
- **Finding:** Keyboard users must tab through the header to reach the content on every page. Shared partial: affects index.ejs and trajet.ejs.
- **Fix:**

  ```html
  <body>
    <a href="#contenu" class="lien-evitement">Aller au contenu</a>
  ```

  Add id="contenu" to <main> on index.ejs line 2 and trajet.ejs line 2. Optionally hide the link until it has focus in style.css.
- **Rule:** RGAA 12.7; WCAG 2.4.1
- **Verification:** confirmed by review — No skip link exists; the header has only three links, so the keyboard cost is small. The fix_code's target #contenu needs id="contenu" on main, which the note covers.

### A11Y-14 · 🟡 Minor · Action exposed as a link with href="#"

- **Extract** · [`views/trajet.ejs:14`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L14)

  ```html
  <a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">Réserver</a>
  ```
- **Finding:** "Réserver" is a link that runs a script, so it is announced as a link. Without JavaScript, it does nothing. Browsers do not treat it as a button.
- **Fix:**

  ```html
  <button type="button" class="bouton" onclick="reserver(<%= trajet.id %>)">Réserver</button>
  ```

  Add font: inherit; border: 0; cursor: pointer; to .bouton in style.css so the button looks the same.
- **Rule:** WCAG 4.1.2; RGAA 7.1
- **Verification:** confirmed by review — The "Réserver" action is an anchor with href="#" that runs a script and returns false, so it is exposed as a link; a button element is the right role.

### A11Y-15 · 🟡 Minor · Map iframe has no title

- **Extract** · [`views/trajet.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L16)

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>
  ```
- **Finding:** The map frame has no title, so screen reader users cannot tell what it is.
- **Fix:**

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300" title="Carte de localisation du trajet"></iframe>
  ```
- **Rule:** RGAA 2.1; WCAG 4.1.2
- **Verification:** confirmed by review — The OpenStreetMap iframe on line 16 has no title attribute, so screen reader users get no name for it.

### A11Y-16 · 🟡 Minor · Given-name field has no autocomplete attribute

- **Extract** · [`views/trajet.ejs:28`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L28)

  ```html
  <input type="text" id="auteur" name="auteur">
  ```
- **Finding:** The "Votre prénom" field collects personal data but has no autocomplete token, so browsers cannot fill it for users who need that help.
- **Fix:**

  ```html
  <input type="text" id="auteur" name="auteur" autocomplete="given-name">
  ```
- **Rule:** RGAA 11.13; WCAG 1.3.5
- **Verification:** confirmed by review — The input labelled "Votre prénom" collects the author's own given name and has no autocomplete attribute, as read on line 28.

## Security — 23 findings

### SEC-01 · 🔴 Critical · Live geocoding API key committed in .env

- **Extract** · [`.env:3`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/.env#L3)

  ```ini
  GEOCODAGE_CLE=gk_live_7Hq2mX9vR4tL8cW1nB6zP3sD0fJ5yK2a
  ```
- **Finding:** A live third-party API key sits in a file in the repository. Anyone with the code can use it and run up quota or costs. gitleaks missed it; it only flagged line 2.
- **Fix:**

  ```ini
  GEOCODAGE_CLE=
  ```

  Revoke and rotate this key in the geocoding provider console first. Then set the new key only in the server environment.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 3 holds the live-looking GEOCODAGE_CLE value, and .gitignore only excludes node_modules/, so .env is not ignored and the key is committed; code reads it via process.env.

### SEC-02 · 🔴 Critical · SQL injection in the trip search

- **Extract** · [`routes/trajets.js:18`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L18)

  ```js
  "WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";
  ```
- **Finding:** The "ville" query parameter is concatenated into the SQL. Any visitor can read or change the database, including member password hashes.
- **Fix:**

  ```js
  const sql = "SELECT t.*, m.prenom, m.telephone, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
    "WHERE t.depart LIKE ? ORDER BY t.date";
  db.all(sql, ["%" + ville + "%"], async function (err, lignes) {
  ```

  Bind the value as a parameter. This also replaces line 19, which the fix needs to change too. Email is removed from the SELECT (see the personal data finding).
- **Rule:** OWASP A03:2021 – Injection
- **Verification:** confirmed by review — The ville query parameter is concatenated into the SQL string on line 18 with no binding; the fix replaces lines 17-19 correctly.

### SEC-03 · 🔴 Critical · Remote code execution through eval of a query parameter

- **Extract** · [`routes/trajets.js:23`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L23)

  ```js
  liste = lignes.filter(function (trajet) { return eval(req.query.filtre); });
  ```
- **Finding:** The "filtre" query parameter is passed to eval() on the server. Any visitor can run arbitrary Node.js code, including shell commands.
- **Fix:**

  ```js
  const filtres = new Map([["trajet.prix <= 3", (t) => t.prix <= 3], ["trajet.places >= 2", (t) => t.places >= 2]]);
  liste = lignes.filter(filtres.get(req.query.filtre) || (() => true));
  ```

  Use a whitelist of known filters. Unknown values return all trips. Also remove the same eval-based filter logic from the select options on the page.
- **Rule:** OWASP A03:2021 – Injection
- **Verification:** confirmed by review — req.query.filtre is passed directly to eval() on line 23; the select options in index.ejs confirm the filter values are user-controlled input.

### SEC-04 · 🔴 Critical · Whole project folder served as static files

- **Extract** · [`server.js:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L12)

  ```js
  app.use(express.static(__dirname));
  ```
- **Finding:** Static serving of the project root exposes .env, server.js, routes/, package.json and the SQLite file covoit.db. Anyone can download the secrets and the member hashes.
- **Fix:**

  ```js
  app.use("/public", express.static(require("path").join(__dirname, "public")));
  ```

  Serve only the public folder. Keep the /public prefix, because the views use /public/... paths.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — Line 12 serves the whole root, exposing server.js, db.js, routes/ and package.json; dotfiles like .env are ignored by serve-static by default, so that example is inaccurate, but the exposure is real.

### SEC-05 · 🔴 Critical · Hardcoded fallback session secret

- **Extract** · [`server.js:14`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L14)

  ```js
  secret: process.env.SESSION_SECRET || "cov************",
  ```
- **Finding:** If SESSION_SECRET is unset, the public fallback signs the session cookie. Anyone who knows it can forge a session and log in as any member, including admins.
- **Fix:**

  ```js
  if (!process.env.SESSION_SECRET) throw new Error("SESSION_SECRET must be set");
  app.use(session({
    secret: process.env.SESSION_SECRET,
  ```

  express-session refuses to start without a secret. Set a long random SESSION_SECRET outside the repository, and rotate the value that was committed.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — The fallback is real and .env (not in .gitignore) commits the same value, so the secret is public; but express-session 1.17 only warns without a secret, it does not refuse to start.

### SEC-06 · 🔴 Critical · Phone numbers shown publicly on the trip list

- **Extract** · [`views/index.ejs:28`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L28)

  ```html
  <p class="details"><%= t.dateLisible %> · <%= t.prix %> € · <%= t.prenom %> · <%= t.telephone %></p>
  ```
- **Finding:** Every visitor, even without an account, sees each driver's phone number. The query also loads driver emails that are never needed on this page.
- **Fix:**

  ```html
  <p class="details"><%= t.dateLisible %> · <%= t.prix %> € · <%= t.prenom %></p>
  ```

  Remove m.telephone and m.email from the SELECT in routes/trajets.js. Show contact details only to logged-in users.
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🔴 Critical) — The "/" route has no auth check and server.js applies none, so anonymous visitors see every driver's phone number rendered at line 28; this is a personal data leak.

### SEC-07 · 🔴 Critical · Stored XSS from unescaped trip comments

- **Extract** · [`views/trajet.ejs:22`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L22)

  ```html
  <p><%- c.texte %></p>
  ```
- **Finding:** Comment text is stored as typed and printed raw with <%- . Any visitor who opens the trip page runs the script. The session cookie is not HttpOnly, so it can be stolen.
- **Fix:**

  ```html
  <p><%= c.texte %></p>
  ```

  Escaped output with <%= keeps the text readable. Do not use <%- for user data.
- **Rule:** OWASP A03:2021 – Injection
- **Verification:** confirmed by review — Confirmed: routes/trajets.js stores req.body.texte unsanitized, line 22 prints it with <%-, and server.js sets httpOnly: false, so the session cookie is script-readable.

### SEC-08 · 🟠 Major · .env and database not excluded from git

- **Extract** · [`.gitignore:1`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/.gitignore#L1)

  ```
  node_modules/
  ```
- **Finding:** Only node_modules/ is ignored. The .env file with SESSION_SECRET (line 2) and the API key is committed, and so would be covoit.db with member data.
- **Fix:**

  ```
  node_modules/
  .env
  covoit.db
  ```

  If .env is already tracked, also run "git rm --cached .env" and rotate every secret it holds.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — .gitignore contains only node_modules/, while the root .env holds SESSION_SECRET and covoit.db is the SQLite file created by db.js; no .git directory is present, so tracking status cannot be confirmed, but the secret and database are not excluded.

### SEC-09 · 🟠 Major · axios 0.27.2 has known vulnerabilities (CSRF, SSRF)

- **Extract** · [`package.json:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L10)

  ```json
  "axios": "0.27.2",
  ```
- **Finding:** npm audit flags axios <=0.33.0 for CSRF, SSRF with credential leakage, and prototype-pollution auth bypass. The fix is a major version bump.
- **Fix:**

  ```json
  "axios": "1.8.2",
  ```

  This is a major version change. Check the call in routes/trajets.js (axios.get) after the upgrade.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — axios 0.27.2 is affected by known advisories (CSRF token leak CVE-2023-45857, SSRF CVE-2024-39338); the only call is axios.get in routes/trajets.js with an env-configured URL. "1.22.0" is not a version I can confirm exists, so the fix is changed.

### SEC-10 · 🟠 Major · ejs 3.1.6 has a critical template injection flaw

- **Extract** · [`package.json:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L12)

  ```json
  "ejs": "3.1.6",
  ```
- **Finding:** npm audit rates ejs <=3.1.9 as critical: template injection and prototype pollution protection gaps. Every page is rendered with this package.
- **Fix:**

  ```json
  "ejs": "3.1.10",
  ```

  Patch-level update. Run npm install after editing package.json.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — ejs 3.1.6 is affected by known advisories (CVE-2022-29078, CVE-2023-29827), but exploitation needs attacker-controlled render options; res.render here receives only fixed objects, so critical is overstated.

### SEC-11 · 🟠 Major · express 4.17.1 has known XSS and open redirect flaws

- **Extract** · [`package.json:13`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L13)

  ```json
  "express": "4.17.1",
  ```
- **Finding:** npm audit flags express <=4.21.2 for XSS via response.redirect() and open redirect in malformed URLs, plus issues in body-parser and cookie.
- **Fix:**

  ```json
  "express": "4.21.2",
  ```

  Stays on Express 4, so the code does not need changes.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — express 4.17.1 predates the fixes for the redirect XSS (CVE-2024-43796), open redirect (CVE-2024-29041) and qs prototype pollution; "4.22.3" is not a version I can confirm exists, so the fix is changed to 4.21.2.

### SEC-12 · 🟠 Major · Unsalted SHA-1 for password storage

- **Extract** · [`routes/compte.js:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L8)

  ```js
  return crypto.createHash("sha1").update(mdp).digest("hex");
  ```
- **Finding:** Passwords are hashed with fast, unsalted SHA-1. A leaked database can be cracked quickly, and identical passwords give identical hashes.
- **Fix:**

  ```js
  const express = require("express");
  const crypto = require("crypto");
  const bcrypt = require("bcrypt");
  const db = require("../db");

  const router = express.Router();

  router.post("/connexion", function (req, res, next) {
    db.get("SELECT * FROM membres WHERE email = ?", [req.body.email],
      function (err, membre) {
        if (err) return next(err);
        if (!membre || !bcrypt.compareSync(String(req.body.mdp || ""), membre.mot_de_passe))
          return res.status(401).render("index", { trajets: [], ville: "", erreur: true });
        req.session.membre = membre;
        res.redirect("/");
      });
  });
  ```

  Add const bcrypt = require("bcrypt") at the top. Login must fetch the member by email, then call bcrypt.compareSync. Existing hashes must be reset.

  > ⚠️ **New dependency:** this fix adds `bcrypt` to the project.
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Verification:** confirmed by review — hacher uses unsalted SHA-1 (line 8) and login compares it by equality in SQL (line 12), so the hash is fast and unsalted as claimed.

### SEC-13 · 🟠 Major · No limit on login attempts

- **Extract** · [`routes/compte.js:11`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L11)

  ```js
  router.post("/connexion", function (req, res, next) {
  ```
- **Finding:** The login route accepts unlimited guesses. Attackers can brute-force passwords or credential-stuff accounts.
- **Fix:**

  ```js
  const limiteConnexion = require("express-rate-limit")({ windowMs: 15 * 60 * 1000, max: 10 });
  router.post("/connexion", limiteConnexion, function (req, res, next) {
  ```

  Allows 10 attempts per IP every 15 minutes. Also consider a per-account limit.

  > ⚠️ **New dependency:** this fix adds `express-rate-limit` to the project.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — The /connexion route has no rate limiting or attempt counter anywhere in the repository, so unlimited password guesses are possible.

### SEC-14 · 🟠 Major · Any logged-in member can edit another member's profile

- **Extract** · [`routes/compte.js:30`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L30)

  ```js
  [req.body.prenom, req.body.telephone, req.params.id], function (err) {
  ```
- **Finding:** The route only checks that someone is logged in. It updates the member whose id is in the URL, not the session owner. Any member can change another member's name and phone number (IDOR).
- **Fix:**

  ```js
  [req.body.prenom, req.body.telephone, req.session.membre.id], function (err) {
  ```

  Always update the logged-in member. Remove the id from the URL, or reject the request when req.params.id differs from req.session.membre.id.
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review — Line 28 only checks that a session exists, and line 30 updates the row from req.params.id, so any member can edit another member's profile.

### SEC-15 · 🟠 Major · Session cookie without HttpOnly, Secure or SameSite

- **Extract** · [`server.js:17`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L17)

  ```js
  cookie: { secure: false, httpOnly: false },
  ```
- **Finding:** Scripts can read the session cookie, so an XSS (see the comment finding) steals sessions. Secure is off, so the cookie can go over plain HTTP. SameSite is not set.
- **Fix:**

  ```js
  cookie: { secure: process.env.NODE_ENV === "production", httpOnly: true, sameSite: "lax", maxAge: 2 * 60 * 60 * 1000 },
  ```

  Secure needs HTTPS in production. The maxAge value is a 2-hour session, adjust it as needed.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 17 sets httpOnly false and secure false with no sameSite, and the views contain no XSS guard, so the cookie is readable by scripts.

### SEC-16 · 🟠 Major · Unloaded third-party script without SRI

- **Extract** · [`views/partials/entete.ejs:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L10)

  ```html
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  ```
- **Finding:** Leaflet runs from unpkg.com with no integrity hash. If the CDN is compromised, the script runs on every page. The Leaflet CSS (line 7) and Font Awesome CSS (line 8) have the same gap.
- **Fix:**

  ```html
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
  ```

  Check this hash against the official Leaflet download page before use. Add integrity and crossorigin to the other CDN links too.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — Leaflet JS on line 10 and CSS on line 7 are loaded from unpkg.com with no integrity attribute; the proposed SRI hash could not be verified offline, so the note's advice to check it stands.

### SEC-17 · 🟡 Minor · No lockfile for dependencies

- **Where:** repository as a whole
- **Finding:** There is no package-lock.json. Transitive packages can change between installs, so the audited versions are not guaranteed in production.
- **Fix:**

  ```sh
  npm install
  ```

  Commit the generated package-lock.json. Use npm ci in production.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — The file listing has no package-lock.json, yarn.lock or pnpm lock, and package.json uses exact pins only for direct dependencies, so transitive versions are not fixed.

### SEC-18 · 🟡 Minor · express-session 1.17.0 has cookie and on-headers flaws

- **Extract** · [`package.json:14`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L14)

  ```json
  "express-session": "1.17.0",
  ```
- **Finding:** npm audit flags express-session 1.0.1–1.18.1 for low-severity issues via cookie and on-headers. Session handling is affected.
- **Fix:**

  ```json
  "express-session": "1.18.2",
  ```

  Minor update. Run npm install after editing package.json.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — express-session 1.17.0 pulls in the vulnerable cookie 0.4.0 and on-headers versions with low-severity advisories; the fix must be at least 1.18.2 since 1.18.1 is still flagged, so "1.19.0" is replaced.

### SEC-19 · 🟡 Minor · moment 2.29.3 has ReDoS and path traversal flaws

- **Extract** · [`package.json:15`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L15)

  ```json
  "moment": "2.29.3",
  ```
- **Finding:** npm audit flags moment 2.18.0–2.30.1 for inefficient regular expressions and path traversal through the locale name. Used to format trip dates.
- **Fix:**

  ```json
  "moment": "2.30.1",
  ```

  Minor update. Run npm install after editing package.json.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — moment 2.29.3 is affected by the ReDoS (fixed in 2.29.4), but the path traversal (fixed in 2.29.2) does not apply; "2.31.0" does not exist (latest is 2.30.1), and the ReDoS needs particular date inputs, so severity is lowered.

### SEC-20 · 🟡 Minor · Session stores the full member row, including the password hash

- **Extract** · [`routes/compte.js:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L16)

  ```js
  req.session.membre = membre;
  ```
- **Finding:** SELECT * copies the password hash and reset token into the session. They are also exposed to all templates through res.locals.membre. Keep only the fields the UI needs.
- **Fix:**

  ```js
  req.session.membre = { id: membre.id, prenom: membre.prenom, email: membre.email, avatar: membre.avatar };
  ```

  Also call req.session.regenerate() before setting the member, to prevent session fixation.
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Verification:** confirmed by review — SELECT * stores the full row, including the password hash, in the server-side MemoryStore session (line 16); no template reads membre, so exposure is limited.

### SEC-21 · 🟡 Minor · Predictable password reset token from Math.random

- **Extract** · [`routes/compte.js:22`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L22)

  ```js
  const jeton = Math.random().toString(36).slice(2, 10);
  ```
- **Finding:** The reset token has about 40 bits of entropy from Math.random and is stored in clear. It is never sent or checked, so any future reset flow built on it can be guessed.
- **Fix:**

  ```js
  const jeton = crypto.randomBytes(32).toString("hex");
  ```

  Store only a hash of the token, add an expiry, and check it in the reset route. The reset route does not exist yet.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Math.random generates the stored reset token, but no reset route exists and the token is never sent, so the weakness is latent and not currently exploitable.

### SEC-22 · 🟡 Minor · Stack traces returned to the client on query errors

- **Extract** · [`routes/trajets.js:20`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L20)

  ```js
  if (err) return next(err);
  ```
- **Finding:** No error handler is set and NODE_ENV is not production. Express then sends the stack trace, file paths and SQL errors to the visitor. Lines 36 and 45 have the same pattern.
- **Fix:**

  ```js
  if (err) return res.status(500).send("Erreur interne");
  ```

  Log the error on the server with console.error. Also add a final error handler in server.js, and set NODE_ENV=production.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — No error handler exists in server.js and NODE_ENV is absent from .env, so Express's default handler exposes stacks on line 20's next(err). The claim that line 45 has the same pattern is wrong, since its db.run callback ignores errors.

### SEC-23 · 🟡 Minor · No security headers set

- **Extract** · [`server.js:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L8)

  ```js
  const app = express();
  ```
- **Finding:** No helmet or equivalent headers are set. The pages can be framed (clickjacking) and no Content-Security-Policy limits script sources.
- **Fix:**

  ```js
  const app = express();
  app.use(require("helmet")({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "https://unpkg.com"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://unpkg.com", "https://cdnjs.cloudflare.com"],
        fontSrc: ["'self'", "https://cdnjs.cloudflare.com"],
        imgSrc: ["'self'", "data:", "https://tile.openstreetmap.org"],
        frameSrc: ["https://www.openstreetmap.org"],
      },
    },
  }));
  ```

  Run npm install helmet. The default CSP blocks the unpkg, cdnjs and OpenStreetMap resources, so allow those origins explicitly.

  > ⚠️ **New dependency:** this fix adds `helmet` to the project.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — No security headers middleware exists; the proposed helmet default CSP would block the unpkg, cdnjs and OpenStreetMap resources used in entete.ejs, carte.js and trajet.ejs, so the fix needs explicit origins.

## Green IT — 14 findings

### GREEN-01 · 🔴 Critical · 3.25 MB PNG photo used as full-width hero image

- **Extract** · [`views/index.ejs:4`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L4)

  ```html
  <img src="/public/img/campus.png" alt="Parking du campus de Beaulieu au petit matin">
  ```
- **Finding:** campus.png is 3.25 MB, 1700×900 px, a photo saved as PNG. It is shown full width (style.css:26-27) on every home page visit. No WebP/AVIF, no srcset, no width/height.
- **Fix:**

  ```html
  <img src="/public/img/campus.webp" width="1700" height="900" alt="Parking du campus de Beaulieu au petit matin">
  ```

  Export campus.webp at about 1200 px wide with quality 75-80, which should be a few hundred kB. Keep width and height to avoid layout shift.
- **Rule:** RGESN 5.1
- **Verification:** confirmed by review — campus.png is 3.25 MB and is displayed full width on every home page load (style.css lines 26-27) with no width/height or modern format.

### GREEN-02 · 🟠 Major · Seat status polled every 2 seconds, forever, even in background tabs

- **Extract** · [`public/js/carte.js:7`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/js/carte.js#L7)

  ```js
  setInterval(function () {
  ```
- **Finding:** The trip page sends GET /api/places/:id every 2 s with no stop condition. Seat counts change rarely. Each open tab keeps hitting the server and database indefinitely.
- **Fix:**

  ```js
  setInterval(function () {
    if (document.hidden) return;
    fetch("/api/places/" + zonePlaces.dataset.trajet)
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var points = zonePlaces.querySelectorAll(".place");
        points.forEach(function (p, i) { p.className = i < d.places ? "place libre" : "place prise"; });
      });
  }, 30000);
  ```

  Poll every 30 s and skip hidden tabs. Add clearInterval on page unload if the page becomes single-page later.
- **Rule:** CNUMR BP 036
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Lines 7-14 poll /api/places/:id every 2 s with no stop, hidden-tab check, or backoff, confirmed in routes/trajets.js:51; but each response is a tiny JSON, so impact is real but not critical.

### GREEN-03 · 🟠 Major · External geocoding API called once per trip on every home page request

- **Extract** · [`routes/trajets.js:26`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L26)

  ```js
  trajet.position = await coordonnees(trajet.depart);
  ```
- **Finding:** Each listed trip triggers a sequential HTTP call to the geocoding API on every GET /. The result is never read: views/index.ejs does not use trajet.position. Latency and API quota grow with the number of trips.
- **Fix:**

  ```js
  for (const trajet of liste) {
    trajet.dateLisible = moment(trajet.date).format("dddd D MMMM [à] HH[h]mm");
  }
  ```

  Delete the geocoding call: no view reads position. If it is needed later, call it once per address and cache the result.
- **Rule:** CNUMR BP 034
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Each trip awaits a sequential geocoding HTTP call on every GET /, and no view or script reads trajet.position. The impact is latency and quota, not megabytes, so critical is downgraded to major.

### GREEN-04 · 🟠 Major · 700 px avatars (840 kB to 1.22 MB) shown at 48 px on the home page

- **Extract** · [`views/index.ejs:25`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L25)

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
  ```
- **Finding:** Avatar PNGs are 700×700 px, 840 kB to 1.22 MB each, but .avatar displays them at 48×48 px (style.css:39-40). Every trip card downloads one. No lazy loading, no width/height.
- **Fix:**

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar" width="48" height="48" loading="lazy">
  ```

  Resize avatars to 96×96 (2x) and store them as WebP. Update the avatar values in the database to the new file names.
- **Rule:** RGESN 5.1
- **Verification:** confirmed by review — The three avatars are 700×700 PNGs of 0.84–1.22 MB, shown at 48px via .avatar (style.css lines 38-40), with no lazy loading or dimensions.

### GREEN-05 · 🟠 Major · Leaflet loaded on every page for a map that is never shown

- **Extract** · [`views/partials/entete.ejs:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L10)

  ```html
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  ```
- **Finding:** Leaflet JS and CSS (entete.ejs:7, 10) load on every page. carte.js builds a map in #carte-fond, which is display: none (style.css:21-24). The map is never visible, so the download and the init are wasted.
- **Fix:**

  ```html
  <!-- Leaflet retiré : la carte de fond était masquée sur toutes les pages -->
  ```

  Also remove the Leaflet lines 2-3 of carte.js and the entete.ejs:7 stylesheet and the carte-fond div. Re-add Leaflet only where a map is shown.
- **Rule:** CNUMR BP 046
- **Verification:** confirmed by review — Verified: #carte-fond is display:none (style.css:21-24), pied.ejs loads carte.js on every page, and no code shows the map. Removing only line 10 breaks carte.js line 2 (L undefined), so carte.js lines 2-3 must go too; this corrects my previous malformed submission.

### GREEN-06 · 🟠 Major · 700 px avatar displayed at full size on the trip page

- **Extract** · [`views/trajet.ejs:4`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L4)

  ```html
  <img src="/public/img/avatars/<%= trajet.avatar %>" alt="" class="avatar-grand">
  ```
- **Finding:** The .avatar-grand class has no CSS rule, so the 700×700 px PNG (up to 1.22 MB) is shown at its native size. Only one avatar per page, but the page is far heavier than its content.
- **Fix:**

  ```html
  <img src="/public/img/avatars/<%= trajet.avatar %>" alt="" class="avatar-grand" width="160" height="160">
  ```

  Add .avatar-grand { width: 160px; height: 160px; border-radius: 50%; } to style.css and serve a 320×320 WebP.
- **Rule:** RGESN 5.1
- **Verification:** confirmed by review — No .avatar-grand rule exists in style.css, and the avatar files are 700×700 PNGs of up to 1.22 MB. The fix_code only sets display size; the download stays large until a smaller derivative is served.

### GREEN-07 · 🟡 Minor · Trip list query has no LIMIT and filters the rows in memory

- **Extract** · [`routes/trajets.js:17`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L17)

  ```js
  const sql = "SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
  ```
- **Finding:** Every matching trip is loaded with all columns, including the member email, which the view never shows. The price and seat filters then run in memory with eval. The list has no page size.
- **Fix:**

  ```js
  const sql = "SELECT t.id, t.depart, t.arrivee, t.date, t.prix, t.places, m.prenom, m.telephone, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
    "WHERE t.depart LIKE ? ORDER BY t.date LIMIT 50";
  db.all(sql, ["%" + ville + "%"], async function (err, lignes) {
  ```

  LIMIT 50 caps the list; add OFFSET for real pagination. Move the price and seat filters into SQL, which also removes the eval call (security axis).
- **Rule:** CNUMR BP 038
- **Verification:** confirmed by review — The query on line 17 selects m.email, which index.ejs never displays, has no LIMIT, and the price and seat filters run in memory via eval. The fix overlaps with SEC-02's rewrite of the same lines but is consistent with it.

### GREEN-08 · 🟡 Minor · moment imported for one date format

- **Extract** · [`routes/trajets.js:27`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L27)

  ```js
  trajet.dateLisible = moment(trajet.date).format("dddd D MMMM [à] HH[h]mm");
  ```
- **Finding:** moment (a large, legacy library) is used for one format call, once per trip. No fr locale is loaded, so month and day names come out in English. Intl does the same job natively.
- **Fix:**

  ```js
  trajet.dateLisible = new Date(trajet.date).toLocaleString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  ```

  The output changes slightly (08:30 instead of 08h30). Then run npm uninstall moment and remove the require on line 3.
- **Rule:** CNUMR BP 058
- **Verification:** confirmed by review — moment is used only for this one format call on line 27 with no locale loaded, so day and month names are English. The Intl replacement is valid, though it changes the output and assumes the stored date parses with new Date.

### GREEN-09 · 🟡 Minor · Comments queried by trip id with no index on that column

- **Extract** · [`routes/trajets.js:38`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L38)

  ```js
  db.all("SELECT * FROM commentaires WHERE trajet_id = ?", [trajet.id], function (err2, commentaires) {
  ```
- **Finding:** commentaires.trajet_id has no index (db.js:11), so each trip page scans the whole comments table. SELECT * also loads columns that are not needed.
- **Fix:**

  ```js
  db.run("CREATE INDEX IF NOT EXISTS idx_commentaires_trajet ON commentaires (trajet_id)");
  ```

  Put this line in db.js after the CREATE TABLE statements. Select only auteur and texte in the query.
- **Rule:** CNUMR BP 038
- **Verification:** confirmed by review — db.js defines commentaires with no index on trajet_id, so the query on line 38 scans the whole table. The fix belongs in db.js inside db.serialize, which the fix_code's two-space indent matches.

### GREEN-10 · 🟡 Minor · No gzip or brotli compression on responses

- **Extract** · [`server.js:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L8)

  ```js
  const app = express();
  ```
- **Finding:** No compression middleware is set. HTML pages, style.css and carte.js are sent uncompressed. The gain is small here because the text files are small, but it applies to every response.
- **Fix:**

  ```js
  const compression = require("compression");
  app.use(compression());
  ```

  Add the require with the others at the top. Place app.use before express.static. Or enable gzip/brotli in the reverse proxy.

  > ⚠️ **New dependency:** this fix adds `compression` to the project.
- **Rule:** CNUMR BP 072
- **Verification:** confirmed by review — No compression middleware is used anywhere; the text assets are small, so the gain is minor as the finding states.

### GREEN-11 · 🟡 Minor · Static files served with no max-age, so every asset is revalidated

- **Extract** · [`server.js:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L12)

  ```js
  app.use(express.static(__dirname));
  ```
- **Finding:** express.static has no maxAge, so the default max-age=0 applies. The 3.25 MB and 1.2 MB images are revalidated on every visit. The same line also serves the whole project root, including covoit.db.
- **Fix:**

  ```js
  app.use("/public", express.static(require("path").join(__dirname, "public"), { maxAge: "7d" }));
  ```

  Serving only the public folder keeps the /public/... URLs. Use a content hash in file names if you need longer caching.
- **Rule:** CNUMR BP 073
- **Verification:** confirmed by review — express.static has no maxAge, so the default max-age=0 applies; revalidation returns 304 without re-sending the body, so the waste is round trips rather than megabytes.

### GREEN-12 · 🟡 Minor · Session saved for every visitor and never expires in memory

- **Extract** · [`server.js:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L16)

  ```js
  saveUninitialized: true,
  ```
- **Finding:** With saveUninitialized and resave set to true, an empty session is stored for every anonymous visitor, and the default MemoryStore keeps it with no expiry. Memory grows with each visit until restart.
- **Fix:**

  ```js
  resave: false,
  saveUninitialized: false,
  ```

  Also set a cookie maxAge (for example 2 h) in the cookie object on line 17, so old sessions are dropped.
- **Rule:** CNUMR BP 066
- **Verification:** confirmed by review — Lines 15-16 set resave and saveUninitialized to true with the default MemoryStore and no cookie maxAge, so anonymous sessions accumulate in memory without expiry.

### GREEN-13 · 🟡 Minor · Full Font Awesome stylesheet loaded from a CDN for two icons

- **Extract** · [`views/partials/entete.ejs:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L8)

  ```html
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css">
  ```
- **Finding:** The whole icon library (all.css, plus its font files) is loaded on every page for two icons: fa-car and fa-user in the header nav (lines 16-17). It adds a second third-party origin.
- **Fix:** Replace the two icons with inline SVG (from the Font Awesome free set) and delete this line. Keep aria-label on the links.
- **Rule:** CNUMR BP 058
- **Verification:** confirmed by review — Line 8 loads the full Font Awesome all.css from cdnjs, while the header uses only fa-car and fa-user (lines 16-17), so it is a minor green IT cost.

### GREEN-14 · 🟡 Minor · Interactive OpenStreetMap iframe loaded eagerly for a fixed location

- **Extract** · [`views/trajet.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L16)

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>
  ```
- **Finding:** A full interactive map is loaded with the page for a fixed campus area, without loading="lazy". It is a third-party gadget for a simple need, and it duplicates the hidden Leaflet map.
- **Fix:**

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300" loading="lazy"></iframe>
  ```

  Add loading="lazy" at minimum. A static image of the area with a link to OpenStreetMap would avoid the third-party load entirely.
- **Rule:** CNUMR BP 051
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — The OSM iframe on line 16 has no loading="lazy", so it loads eagerly. The "duplicates the hidden Leaflet map" claim is loose, so the impact is a bounded good-practice deviation, not major.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Accessibility | Footer text is 12px | `public/css/style.css:87` | WCAG 1.4.4 sets no minimum font size and the footer uses rem units (0.75rem), so it scales with user settings; the 12px readability claim is speculative. |
| REJ-02 | Accessibility | Seat states refresh every 2 s with no pause control | `public/js/carte.js:7` | The poll only swaps class names on empty spans when the server seat count actually changes, so the auto-update is rare and speculative under WCAG 2.2.2. |
| REJ-03 | Accessibility | Seat container is not a live region | `views/trajet.ejs:8` | Speculative: the seats carry no text, and carte.js only swaps classes, so aria-live would announce nothing; the proposed fix does not work and WCAG 4.1.3 targets status messages. |
| REJ-04 | Security | sqlite3 5.0.2 has DoS and code execution flaws | `package.json:16` | The described sqlite3 flaws (DoS on invalid parameter binding, code execution via object coercion) are unsubstantiated; the real known advisories are transitive install-time tar issues, not runtime exposure. |
| REJ-05 | Green IT | Reserve button calls an endpoint that does not exist, then reloads the page | `public/js/carte.js:18` | The missing POST /api/reserver route is real (no match in routes or app), but it is a functional bug; a single user-triggered request is not a Green IT issue. |
| REJ-06 | Green IT | axios imported only for the per-trip geocoding call | `routes/trajets.js:2` | axios is still used on lines 2 and 9, so the dead-weight claim is speculative until the N+1 call is removed; it duplicates GREEN-03's remedy. The fix "npm uninstall axios" is also a shell command that breaks the require if pasted alone. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.


### Agent summaries

<details><summary>Accessibility</summary>

The accessibility audit is done. I reported 19 findings: 2 critical, 6 major and 11 minor. I read every relevant file: both page templates and their shared partials, the stylesheet, the trip script, and the routes that render these pages.

**Checked and confirmed from the pre-scan:**
- Missing `lang`, same page title on every page, no skip link (shared header partial).
- Unlabelled search field and icon-only header links.
- Empty error paragraph, avatar with no `alt`, skipped heading level, "Voir" links, iframe without title, action link with `href="#"`.
- Seat availability shown by colour alone, with no live region.
- Removed focus outline; `.bouton` at 2.10:1; `.details` at 2.38:1; footer text at 12px.
- The 2-second polling in `carte.js` with no pause control.

**Items I checked and did not report:**
- The `.details` text sits on the white page, so the pre-scan's assumed background holds.
- The hero image alt is meaningful, so it is fine.
- The select `filtre` on line 10 is the same problem as the search field; it is in finding 1's description, not a separate finding.
- The map container in `index.ejs` is hidden with `display: none`, so it causes no accessibility issue.
- No viewport zoom block, no positive `tabindex`, no clickable `div`/`span`, no modal, no chart.

**Outside this axis (for the security agent):** `views/trajet.ejs` line 22 renders comment text unescaped with `<%-`, and `routes/trajets.js` line 23 runs `eval` on a query parameter.

**Could not verify without running the app in a browser:**
- How a screen reader reads the page and the focus order.
- Whether the `role="alert"` on the error paragraph is announced on page load.
- Whether the seat dots remain readable once `role="img"` and `aria-label` are added and the script updates them.
- Whether the rendered contrast matches the static values from the CSS.
- Whether the pause control I suggested for the trip page works in practice.

</details>

<details><summary>Security</summary>

## Security audit summary

**Examined:** `server.js`, `db.js`, `routes/compte.js`, `routes/trajets.js`, all views and partials, `public/js/carte.js`, `.env`, `.gitignore`, `package.json`, `README.md`, and `logo.svg`. Binary images and the CSS were not read line by line because they fall outside my axis. The npm audit results were used for the direct dependencies only; transitive packages were not reported individually.

**Findings: 24 in total.**
- **Critical (6):** SQL injection in the trip search, `eval` on the `filtre` parameter (remote code execution), stored XSS from unescaped comments, the whole project root served statically (exposes `.env` and the SQLite file), a hardcoded fallback session secret (session forgery), and a live geocoding API key committed in `.env` line 3. gitleaks flagged only line 2, so it missed this key.
- **Major (12):** `.gitignore` does not exclude `.env` or the database, an IDOR on profile updates, cookies without HttpOnly/Secure/SameSite, unsalted SHA-1 password hashing, no login rate limit, a predictable reset token, phone numbers shown to everyone, a missing SRI hash on the Leaflet script, and six direct dependencies with known vulnerabilities (axios, ejs (critical), express, moment, sqlite3, plus express-session as minor).
- **Minor (6):** the session holds the full member row, stack traces leak on query errors, no security headers, no lockfile, and express-session.

**Not verified, needs running the app:**
- Whether `.env` and `covoit.db` are actually tracked by git. I had no git access, so this is inferred from their presence in the inventory.
- The `express.static` exposure: I confirmed it from code, but did not request `/.env` or `/covoit.db` on a running server.
- Exploitability of the SQL injection, `eval`, and stored XSS. Confirmed from code only.
- CSRF on the profile, comment, and login forms. Modern browsers default to SameSite=Lax when the attribute is unset, which may block cross-site POSTs. Not verified, so not reported.
- Session fixation at login (no `regenerate()`). Likely but not tested, so I only mentioned it in the session-data finding's fix note.
- The Leaflet SRI hash in the fix for `entete.ejs` line 10 comes from memory. It must be checked against the Leaflet download page before use.
- The client calls `/api/reserver/:id`, which does not exist on the server. This is a functional issue, outside my axis.

</details>

<details><summary>Green IT</summary>

The Green IT audit is done: 16 findings (3 critical, 4 major, 9 minor). The main problems are the per-trip external call, the 2-second polling, and about 6 MB of images on the home page.

**What I examined:** every source file on the axis: `server.js`, `db.js`, both route files, the three views and partials, `carte.js`, `style.css`, `package.json`, `.gitignore` and the README. I cross-checked the inventory leads against the code. Two leads were confirmed as real waste: the geocoding result is never used by any view, and `/api/reserver` has no route.

**Good practices already in place (not reported):**
- Logo is a small SVG (276 B) with explicit width and height.
- Static files get ETag revalidation, which avoids re-downloading unchanged files.
- Trip list is ordered in SQL and the stylesheet and script are tiny.
- Only seven dependencies, with no front-end framework.
- `node_modules/` is ignored.

**Not verified (needs running the app or measuring in a browser):**
- Real transfer sizes and load times, and the Leaflet and Font Awesome weights (not in the inventory).
- Which avatar files the database actually references. The seed data is not in the repo.
- The latency impact of the sequential geocoding calls, and the exact `toLocaleString` output on the target Node/ICU version.

**Out of my axis, noticed while reading:**
- `express.static(__dirname)` also serves `covoit.db` and `server.js`. Finding 10's fix narrows it to `/public`, but this is a security issue.
- `.env` is not in `.gitignore`, and gitleaks flags a key in it.
- The `filtre` parameter is passed to `eval`.
- `ville` is concatenated into SQL.
- The session cookie is not `httpOnly` or `secure`.

**Other notes:**
- There is no lockfile, so installs are not reproducible. Docker and CI would rebuild differently each time.
- `ejs` is not imported, but it is the view engine (`server.js:10`), so I did not report it.
- The CNUMR BP and RGESN numbers were cited from memory, not checked against the référentiel texts. Verify them before publishing.

</details>

### Cost of the audit

77 model requests in 277 s: 919,303 input tokens (including 611,936 read from the cache) and 175,900 output tokens.

## Appendix — repository inventory

<details><summary>Inventory given to the agents</summary>

```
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

## npm audit (known vulnerabilities of the dependencies)
Direct dependencies (declared in the package.json):
- axios <=0.33.0 — high — Axios Cross-Site Request Forgery Vulnerability; axios Requests Vulnerable To Possible SSRF and Credential Leakage via Absolute URL; Axios has a NO_PROXY Hostname Normalization Bypass that Leads to SSRF; Axios: Authentication Bypass via Prototype Pollution Gadget in `validateStatus` Merge Strategy — fix: axios@1.22.0 (major version bump) [package.json]
- ejs <=3.1.9 — critical — ejs template injection vulnerability; ejs lacks certain pollution protection — fix: ejs@3.1.10 [package.json]
- express <=4.21.2 || 5.0.0-alpha.1 - 5.0.0 — high — express vulnerable to XSS via response.redirect(); Express.js Open Redirect in malformed URLs; via body-parser; via cookie — fix: express@4.22.3 [package.json]
- express-session 1.0.1 - 1.18.1 — low — via cookie; via on-headers — fix: express-session@1.19.0 [package.json]
- moment 2.18.0 - 2.30.1 — high — Moment.js vulnerable to Inefficient Regular Expression Complexity; moment vulnerable to Path Traversal via crafted non-string locale name — fix: moment@2.31.0 [package.json]
- sqlite3 2.2.0 - 5.1.7 — high — Denial-of-Service when binding invalid parameters in sqlite3; sqlite vulnerable to code execution due to Object coercion; via node-gyp; via node-pre-gyp — fix: sqlite3@5.1.7 [package.json]
Vulnerable transitive dependencies (pulled by the previous ones): body-parser (high), cookie (low), form-data (critical), node-gyp (high), node-pre-gyp (high), on-headers (low), path-to-regexp (high), qs (high), request (critical), semver (high), send (low), serve-static (low), tar (critical), tough-cookie (moderate), uuid (moderate).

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
- views/partials/entete.ejs:16 — a without accessible name — <a> has no text, no image alt and no aria-label (icon only: fa-solid fa-car)
- views/partials/entete.ejs:17 — a without accessible name — <a> has no text, no image alt and no aria-label (icon only: fa-solid fa-user)
- views/trajet.ejs:8 — dynamic content not announced — <div id="places"> has its content or state changed by a script (public/js/carte.js:12) but has no aria-live or live role: screen reader users are not told it changed
- views/trajet.ejs:10 — information conveyed by color only — empty <span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"> whose only content is a background color (.place.libre #4caf50 at public/css/style.css:58; .place.prise #e53935 at public/css/style.css:62): if it carries information (status, availability, error), it has no text alternative
- views/trajet.ejs:14 — link used as a button — <a href="#" onclick>: an action exposed as a link
- views/trajet.ejs:16 — iframe without title — <iframe src="https://www.openstreetmap.org/export/embed.html?…"> has no title

### Contrast (WCAG 1.4.3, computed from the declared CSS colors: 4 text/background pair(s) checked)
Failing, background declared in the CSS (reliable):
- public/css/style.css:69 — ".bouton" — text #ffffff on #8bc34a (background of the same rule) — 2.10:1, required 4.5:1
Failing if the background is the assumed one: the element has no background of its own, so find in the markup the element it sits on (parent with a background color or an image) before reporting:
- public/css/style.css:45 — ".details" — text #a8a8a8 on #ffffff (no background declared, browser white) — 2.38:1, required 4.5:1

## Green IT facts (computed by code and given to the Green IT agent only: leads to check in the code, not findings)

### Heavy assets (≥ 100.0 kB)
- public/img/campus.png — 3.25 MB, 1700×900 px
- public/img/avatars/membre-2.png — 1.22 MB, 700×700 px
- public/img/avatars/membre-1.png — 1.05 MB, 700×700 px
- public/img/avatars/membre-3.png — 840.4 kB, 700×700 px

### Dependency usage (import sites, and uses of the imported name in that file; "uses not counted": named or side-effect import, count them in the file)
- axios: imported at routes/trajets.js:2 (1 use)
- dotenv: imported at server.js:1 (uses not counted)
- ejs: never imported in the code (may still be used indirectly: view engine, CLI, config, plugin — check before reporting)
- express: imported at routes/compte.js:1 (1 use), routes/trajets.js:1 (1 use), server.js:3 (4 uses)
- express-session: imported at server.js:4 (2 uses)
- moment: imported at routes/trajets.js:3 (1 use)
- sqlite3: imported at db.js:1 (1 use)

### Third-party resources loaded by pages and style sheets
- views/partials/entete.ejs:7 — https://unpkg.com/leaflet@1.9.4/dist/leaflet.css [shared template: loaded on every page]
- views/partials/entete.ejs:8 — https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css [shared template: loaded on every page]
- views/partials/entete.ejs:10 — https://unpkg.com/leaflet@1.9.4/dist/leaflet.js [shared template: loaded on every page]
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
```

</details>
