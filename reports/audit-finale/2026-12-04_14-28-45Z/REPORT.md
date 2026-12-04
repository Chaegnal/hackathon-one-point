# Audit report — audit-finale

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-finale` (commit `b2d17d7`) — 20 files.  
> Generated on 2026-12-04 at 14:28 UTC by `claude-opus-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 1 | 10 | 8 | **19** |
| Security | 6 | 15 | 3 | **24** |
| Green IT | 3 | 6 | 5 | **14** |
| **Total** | **10** | **31** | **16** | **57** |

The repository is not safe to run in its current state: anonymous visitors can execute code on the server through eval(), dump member data via SQL injection, or download the database and source files. Secrets are committed, stored XSS enables account theft, the home page loads several megabytes of oversized images, and key navigation lacks accessible names.

**Where to start:**

1. Remove eval() on the filtre parameter and parameterize the ville SQL query (SEC-04, SEC-03).
2. Stop serving the project root statically and expose only the public folder (SEC-05).
3. Untrack .env, rotate the geocoding key and session secret, and drop the fallback secret (SEC-01, SEC-19).
4. Escape comment text, check profile ownership, and set HttpOnly and SameSite on cookies (SEC-06, SEC-02, SEC-20).
5. Remove unused per-trip geocoding calls and compress the hero image and avatars (GREEN-01, GREEN-02, GREEN-03).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🔴 Critical | Main navigation links are icon-only with no accessible name | `views/partials/entete.ejs:16` |
| A11Y-02 | 🟠 Major | Light grey trip details text has insufficient contrast | `public/css/style.css:45` |
| A11Y-03 | 🟠 Major | Insufficient contrast on the "Réserver" button | `public/css/style.css:68` |
| A11Y-04 | 🟠 Major | Focus indicator removed on buttons and links | `public/css/style.css:76` |
| A11Y-05 | 🟠 Major | Seat count refreshed by script without any announcement | `public/js/carte.js:12` |
| A11Y-06 | 🟠 Major | Booking result never shown: page silently reloads | `public/js/carte.js:18` |
| A11Y-07 | 🟠 Major | Search fields have no label (placeholder only for the city, nothing for the filter) | `views/index.ejs:9` |
| A11Y-08 | 🟠 Major | Login error shown only as an empty red bar, far from the form | `views/index.ejs:19` |
| A11Y-09 | 🟠 Major | Missing lang attribute on <html> | `views/partials/entete.ejs:2` |
| A11Y-10 | 🟠 Major | Seat availability shown only by empty green/red dots | `views/trajet.ejs:10` |
| A11Y-11 | 🟠 Major | Map iframe has no title | `views/trajet.ejs:16` |
| A11Y-12 | 🟡 Minor | Footer text set at 12px | `public/css/style.css:87` |
| A11Y-13 | 🟡 Minor | Driver avatar image has no alt attribute | `views/index.ejs:25` |
| A11Y-14 | 🟡 Minor | Heading level skipped: h1 followed by h3 in the trip list | `views/index.ejs:27` |
| A11Y-15 | 🟡 Minor | "Voir" link text unclear out of context | `views/index.ejs:29` |
| A11Y-16 | 🟡 Minor | Same <title> on every page | `views/partials/entete.ejs:6` |
| A11Y-17 | 🟡 Minor | No skip link to the main content | `views/partials/entete.ejs:13` |
| A11Y-18 | 🟡 Minor | "Réserver" action built as a link with href="#" | `views/trajet.ejs:14` |
| A11Y-19 | 🟡 Minor | First-name field lacks autocomplete | `views/trajet.ejs:28` |
| SEC-01 | 🔴 Critical | Live API key and session secret committed in .env | `.env:3` |
| SEC-02 | 🔴 Critical | IDOR: any logged-in member can edit any other member's profile | `routes/compte.js:29` |
| SEC-03 | 🔴 Critical | SQL injection through the "ville" search parameter | `routes/trajets.js:18` |
| SEC-04 | 🔴 Critical | Remote code execution: eval() of the "filtre" query parameter | `routes/trajets.js:23` |
| SEC-05 | 🔴 Critical | Project root served as static files (.env, database, source code downloadable) | `server.js:12` |
| SEC-06 | 🔴 Critical | Stored XSS: comment text rendered without escaping | `views/trajet.ejs:22` |
| SEC-07 | 🟠 Major | Vulnerable axios 0.27.2 (SSRF, credential leakage, CSRF) | `package.json:10` |
| SEC-08 | 🟠 Major | Vulnerable ejs 3.1.6 (template injection, pollution) | `package.json:12` |
| SEC-09 | 🟠 Major | Vulnerable express 4.17.1 (open redirect, XSS in redirect, qs/body-parser DoS) | `package.json:13` |
| SEC-10 | 🟠 Major | Vulnerable moment 2.29.3 (ReDoS, locale path traversal) | `package.json:15` |
| SEC-11 | 🟠 Major | Vulnerable sqlite3 5.0.2 (code execution via object coercion, DoS, tar/request chain) | `package.json:16` |
| SEC-12 | 🟠 Major | Passwords hashed with unsalted SHA-1 | `routes/compte.js:8` |
| SEC-13 | 🟠 Major | No brute-force protection on login and password reset | `routes/compte.js:11` |
| SEC-14 | 🟠 Major | Session not regenerated at login; full member row (password hash) stored in session | `routes/compte.js:16` |
| SEC-15 | 🟠 Major | Predictable password reset token from Math.random | `routes/compte.js:22` |
| SEC-16 | 🟠 Major | Members' phone numbers and emails exposed to anonymous visitors | `routes/trajets.js:17` |
| SEC-17 | 🟠 Major | Anonymous comment posting with a free author name and no validation | `routes/trajets.js:44` |
| SEC-18 | 🟠 Major | No security headers (no helmet, CSP, X-Frame-Options, HSTS) | `server.js:8` |
| SEC-19 | 🟠 Major | Hardcoded fallback session secret | `server.js:14` |
| SEC-20 | 🟠 Major | Session cookie readable by JavaScript, sent over HTTP, no SameSite (CSRF) | `server.js:17` |
| SEC-21 | 🟠 Major | Third-party CDN script and styles loaded without Subresource Integrity | `views/partials/entete.ejs:10` |
| SEC-22 | 🟡 Minor | No lockfile committed: transitive dependency versions are not pinned | `package.json:9` |
| SEC-23 | 🟡 Minor | Outdated express-session 1.17.0 (vulnerable cookie, on-headers) | `package.json:14` |
| SEC-24 | 🟡 Minor | No error handler: stack traces and SQL errors returned to the client | `routes/trajets.js:20` |
| GREEN-01 | 🔴 Critical | External geocoding API called once per trip on every home page request, result never displayed | `routes/trajets.js:26` |
| GREEN-02 | 🔴 Critical | 3.25 MB PNG hero image (1700×900) on the home page | `views/index.ejs:4` |
| GREEN-03 | 🔴 Critical | 700×700 PNG avatars of about 1 MB each shown at 48×48 px in the trip list | `views/index.ejs:25` |
| GREEN-04 | 🟠 Major | Seat polling every 2 seconds that never stops | `public/js/carte.js:7` |
| GREEN-05 | 🟠 Major | Home page lists every trip with no LIMIT or pagination, filtered in memory | `routes/trajets.js:17` |
| GREEN-06 | 🟠 Major | Static files served without HTTP cache | `server.js:12` |
| GREEN-07 | 🟠 Major | Session created and rewritten for every visitor in an unbounded in-memory store | `server.js:15` |
| GREEN-08 | 🟠 Major | Full Font Awesome stylesheet and fonts loaded on every page for two icons | `views/partials/entete.ejs:8` |
| GREEN-09 | 🟠 Major | Leaflet (unminified JS + CSS) loaded on every page for a map that is hidden | `views/partials/entete.ejs:10` |
| GREEN-10 | 🟡 Minor | No index on foreign keys used in joins and lookups | `db.js:11` |
| GREEN-11 | 🟡 Minor | Full page reload after a booking | `public/js/carte.js:18` |
| GREEN-12 | 🟡 Minor | moment imported server-side for a single date format | `routes/trajets.js:3` |
| GREEN-13 | 🟡 Minor | No gzip/brotli compression of responses | `server.js:11` |
| GREEN-14 | 🟡 Minor | OpenStreetMap iframe loaded eagerly with the page | `views/trajet.ejs:16` |

## Accessibility — 19 findings

### A11Y-01 · 🔴 Critical · Main navigation links are icon-only with no accessible name

- **Extract** · [`views/partials/entete.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L16)

  ```html
  <a href="/"><i class="fa-solid fa-car"></i></a>
  ```
- **Finding:** The two links of the main nav contain only a Font Awesome icon, so screen readers announce them as unnamed links. Also line 17 (account link). Affects views/index.ejs and views/trajet.ejs.
- **Fix:**

  ```html
  <a href="/" aria-label="Trajets"><i class="fa-solid fa-car" aria-hidden="true"></i></a>
  <a href="/compte" aria-label="Mon compte"><i class="fa-solid fa-user" aria-hidden="true"></i></a>
  ```

  Replaces finding #2, whose extract was copied from line 14 by mistake.
- **Rule:** RGAA 6.2 / WCAG 2.4.4
- **Verification:** confirmed by review — Both main nav links (lines 16-17) contain only an <i> Font Awesome icon, with no text, aria-label or title, so they have no accessible name.

### A11Y-02 · 🟠 Major · Light grey trip details text has insufficient contrast

- **Extract** · [`public/css/style.css:45`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L45)

  ```css
  color: #a8a8a8;
  ```
- **Finding:** .details (date, price, driver, phone in the trip list) sits in li.trajet with no background, so on page white: 2.38:1, required 4.5:1.
- **Fix:**

  ```css
  color: #595959;
  ```

  #595959 on white is about 7:1.
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Verification:** confirmed by review — .details (index.ejs:28) is #a8a8a8 on a white background with no background set, about 2.38:1, which is below 4.5:1 for 0.8rem text.

### A11Y-03 · 🟠 Major · Insufficient contrast on the "Réserver" button

- **Extract** · [`public/css/style.css:68`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L68)

  ```css
  background: #8bc34a;
  ```
- **Finding:** White text (#fff, line 69) on #8bc34a gives 2.10:1, below the required 4.5:1. The booking button label is hard to read for users with low vision.
- **Fix:**

  ```css
  background: #2e7d32;
  ```

  Reuses the header green: white on #2e7d32 is about 5.1:1.
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Verification:** confirmed by review — .bouton (the Réserver link in views/trajet.ejs:14) uses white text on #8bc34a, about 1.9:1, which is below 4.5:1. White on #2e7d32 passes at about 5.1:1.

### A11Y-04 · 🟠 Major · Focus indicator removed on buttons and links

- **Extract** · [`public/css/style.css:76`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L76)

  ```css
  outline: 0;
  ```
- **Finding:** No replacement style is given, so keyboard users cannot see which link or button has focus on any page.
- **Fix:**

  ```css
  button:focus-visible,
  .bouton:focus-visible,
  a:focus-visible {
    outline: 3px solid #1b5e20;
    outline-offset: 2px;
  }

  .entete a:focus-visible {
    outline-color: #fff;
  }
  ```

  Replaces the rule at lines 73-77. White outline in the green header, dark green elsewhere.
- **Rule:** RGAA 10.7 / WCAG 2.4.7
- **Verification:** confirmed by review — Lines 73-77 set outline: 0 on button, .bouton and a :focus, and no :focus-visible replacement style exists anywhere in the repository.

### A11Y-05 · 🟠 Major · Seat count refreshed by script without any announcement

- **Extract** · [`public/js/carte.js:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/js/carte.js#L12)

  ```js
  points.forEach(function (p, i) { p.className = i < d.places ? "place libre" : "place prise"; });
  ```
- **Finding:** Every 2 s the script changes only the dot classes in #places (views/trajet.ejs:8), which has no live region. Screen reader users are not told that seats have been taken.
- **Fix:**

  ```js
  points.forEach(function (p, i) { p.className = i < d.places ? "place libre" : "place prise"; });
  var texte = document.getElementById("places-texte");
  var nouveau = d.places + " place(s) libre(s) sur 4";
  if (texte && texte.textContent !== nouveau) { texte.textContent = nouveau; }
  ```

  Pairs with the #places-texte paragraph from the trajet.ejs fix; give that paragraph role="status" so changes are announced.
- **Rule:** RGAA 7.5 / WCAG 4.1.3
- **Verification:** confirmed by review — The 2 s polling only swaps classes on empty spans in #places (trajet.ejs:8), which has no live region or text, so screen readers never announce seat changes.

### A11Y-06 · 🟠 Major · Booking result never shown: page silently reloads

- **Extract** · [`public/js/carte.js:18`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/js/carte.js#L18)

  ```js
  fetch("/api/reserver/" + id, { method: "POST" }).then(function () { location.reload(); });
  ```
- **Finding:** After "Réserver", the page reloads with no confirmation or error message, even when the request fails. Focus goes back to the top. Screen reader users cannot know whether the booking worked.
- **Fix:**

  ```js
  function reserver(id) {
    var statut = document.getElementById("statut-reservation");
    fetch("/api/reserver/" + id, { method: "POST" })
      .then(function (r) {
        statut.textContent = r.ok ? "Réservation confirmée." : "La réservation a échoué, réessayez.";
      })
      .catch(function () { statut.textContent = "La réservation a échoué, réessayez."; });
  }
  ```

  Add <p id="statut-reservation" role="status"></p> right after the Réserver button in views/trajet.ejs.
- **Rule:** RGAA 7.5 / WCAG 4.1.3
- **Verification:** confirmed by review — reserver() reloads the page whatever the response is, with no catch and no message, so the booking outcome is never announced.

### A11Y-07 · 🟠 Major · Search fields have no label (placeholder only for the city, nothing for the filter)

- **Extract** · [`views/index.ejs:9`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L9)

  ```html
  <input type="text" name="ville" value="<%= ville %>" placeholder="Ville de départ">
  ```
- **Finding:** The city field relies on a placeholder that disappears once typing starts. The select at line 10 has no label at all. Screen reader users do not know what the search fields are for.
- **Fix:**

  ```html
  <label for="ville">Ville de départ</label>
  <input type="text" id="ville" name="ville" value="<%= ville %>" placeholder="Ex. : Rennes">
  <label for="filtre">Filtrer les trajets</label>
  <select id="filtre" name="filtre">
  ```
- **Rule:** RGAA 11.1 / WCAG 1.3.1 and 3.3.2
- **Verification:** confirmed by review — The city input has only a placeholder, and the select at line 10 has no label, aria-label or title.

### A11Y-08 · 🟠 Major · Login error shown only as an empty red bar, far from the form

- **Extract** · [`views/index.ejs:19`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L19)

  ```html
  <p class="message-erreur"></p>
  ```
- **Finding:** A failed login (routes/compte.js:15) renders an empty 4px red bar above the trip list, with no text, nothing announced, and far from the login form at line 36. Users get no description of the error.
- **Fix:**

  ```html
  <p class="message-erreur" id="erreur-connexion" role="alert">Connexion impossible : e-mail ou mot de passe incorrect.</p>
  ```

  Move the block inside the login form, above the e-mail field, add aria-describedby="erreur-connexion" to both fields, and give .message-erreur a readable text style instead of the 4px bar.
- **Rule:** RGAA 11.10 / WCAG 3.3.1
- **Verification:** confirmed by review — The p.message-erreur is empty, styled as a 4px red bar in style.css, and rendered on failed login (routes/compte.js:15) with no text or role="alert".

### A11Y-09 · 🟠 Major · Missing lang attribute on <html>

- **Extract** · [`views/partials/entete.ejs:2`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L2)

  ```html
  <html>
  ```
- **Finding:** The French content is read with the screen reader's default voice and pronunciation rules. Affects both pages that include this header (views/index.ejs, views/trajet.ejs).
- **Fix:**

  ```html
  <html lang="fr">
  ```
- **Rule:** RGAA 8.3 / WCAG 3.1.1
- **Verification:** confirmed by review — Line 2 is a bare <html> with no lang, and both views include this header for their French content.

### A11Y-10 · 🟠 Major · Seat availability shown only by empty green/red dots

- **Extract** · [`views/trajet.ejs:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L10)

  ```html
  <span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"></span>
  ```
- **Finding:** Free vs taken seats exist only as background colors with no text. Screen reader and colorblind users cannot tell how many seats are free. The green #4caf50 dot is also only 2.78:1 on white (below 3:1).
- **Fix:**

  ```html
  <p id="places-texte"><%= trajet.places %> place(s) libre(s) sur 4</p>
  <div class="places" id="places" data-trajet="<%= trajet.id %>" aria-hidden="true">
    <% for (let i = 0; i < 4; i++) { %>
      <span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"></span>
    <% } %>
  </div>
  ```

  Replaces lines 7-12. Also darken .place.libre to #2e7d32 (5.1:1) in style.css.
- **Rule:** RGAA 3.1 / WCAG 1.4.1
- **Verification:** confirmed by review — The seat spans are empty and styled only by background color (#4caf50 / #e53935 in style.css), with no text alternative for free or taken seats.

### A11Y-11 · 🟠 Major · Map iframe has no title

- **Extract** · [`views/trajet.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L16)

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>
  ```
- **Finding:** Screen readers announce an unnamed frame, so users cannot tell it is a map of the campus area or decide to skip it.
- **Fix:**

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300" title="Carte OpenStreetMap du campus de Beaulieu"></iframe>
  ```
- **Rule:** RGAA 2.1 / WCAG 4.1.2
- **Verification:** confirmed by review — The OpenStreetMap iframe at line 16 has no title attribute.

### A11Y-12 · 🟡 Minor · Footer text set at 12px

- **Extract** · [`public/css/style.css:87`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L87)

  ```css
  font-size: 0.75rem;
  ```
- **Finding:** The footer text is 12px with the default base size, which is hard to read for users with low vision. The contrast is sufficient.
- **Fix:**

  ```css
  font-size: 0.875rem;
  ```
- **Rule:** Good practice (no WCAG criterion)
- **Verification:** confirmed by review — .pied (footer partial) sets font-size 0.75rem, which is 12px by default, and inherits #222 on white, so the contrast is sufficient; this is a minor readability deviation.

### A11Y-13 · 🟡 Minor · Driver avatar image has no alt attribute

- **Extract** · [`views/index.ejs:25`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L25)

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
  ```
- **Finding:** With no alt, screen readers may read the file name (e.g. "membre-1.png") for each trip. The driver's first name is already written in the details next to it, so the image is redundant.
- **Fix:**

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" alt="" class="avatar">
  ```
- **Rule:** RGAA 1.1 / WCAG 1.1.1
- **Verification:** confirmed by review — The avatar img has no alt, and the driver's first name is already in the details paragraph at line 28, so it is decorative.

### A11Y-14 · 🟡 Minor · Heading level skipped: h1 followed by h3 in the trip list

- **Extract** · [`views/index.ejs:27`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L27)

  ```html
  <h3><%= t.depart %> → <%= t.arrivee %></h3>
  ```
- **Finding:** The trip headings jump from h1 to h3 with no h2 for the list, so screen reader users navigating by headings get a broken outline.
- **Fix:**

  ```html
  <h2>Trajets disponibles</h2>
  <ul class="trajets">
  ```

  Insert this h2 before the list (line 22). The trip h3 headings then sit correctly under it.
- **Rule:** RGAA 9.1 / WCAG 1.3.1
- **Verification:** confirmed by review — The h1 at line 5 is followed directly by the trip h3 headings. The only h2 ("Se connecter") comes after the list.

### A11Y-15 · 🟡 Minor · "Voir" link text unclear out of context

- **Extract** · [`views/index.ejs:29`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L29)

  ```html
  <a href="/trajet/<%= t.id %>">Voir</a>
  ```
- **Finding:** Every trip has an identical "Voir" link. In a screen reader's links list they cannot be told apart.
- **Fix:**

  ```html
  <a href="/trajet/<%= t.id %>">Voir le trajet <%= t.depart %> → <%= t.arrivee %></a>
  ```
- **Rule:** RGAA 6.1 / WCAG 2.4.4
- **Verification:** confirmed by review — Every trip renders an identical "Voir" link, which is ambiguous out of context but understandable from the h3 inside the same list item.

### A11Y-16 · 🟡 Minor · Same <title> on every page

- **Extract** · [`views/partials/entete.ejs:6`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L6)

  ```html
  <title>Covoit'Campus</title>
  ```
- **Finding:** The home page and each trip page (views/index.ejs, views/trajet.ejs) all have the title "Covoit'Campus", so screen reader and tab users cannot tell which page is open.
- **Fix:**

  ```html
  <title><%= typeof titre !== "undefined" ? titre + " – Covoit'Campus" : "Covoit'Campus" %></title>
  ```

  Pass a titre value from each res.render, e.g. trajet.depart + " → " + trajet.arrivee on the trip page.
- **Rule:** RGAA 8.6 / WCAG 2.4.2
- **Verification:** confirmed by review — The title is hard-coded "Covoit'Campus" in the shared partial included by index.ejs and trajet.ejs, so every page has the same title.

### A11Y-17 · 🟡 Minor · No skip link to the main content

- **Extract** · [`views/partials/entete.ejs:13`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L13)

  ```html
  <header class="entete">
  ```
- **Finding:** Keyboard users must tab through the header links on every page (views/index.ejs, views/trajet.ejs) before reaching the content.
- **Fix:**

  ```html
  <a href="#contenu" class="lien-evitement">Aller au contenu</a>
  <header class="entete">
  ```

  Add id="contenu" to <main> in both views, and style .lien-evitement so it is visible on focus.
- **Rule:** RGAA 12.7 / WCAG 2.4.1
- **Verification:** confirmed by review — There is no skip link before the header, and <main> has no id in either view.

### A11Y-18 · 🟡 Minor · "Réserver" action built as a link with href="#"

- **Extract** · [`views/trajet.ejs:14`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L14)

  ```html
  <a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">Réserver</a>
  ```
- **Finding:** The booking action is announced as a link, and Space does not trigger it. Screen reader users expect navigation rather than an action.
- **Fix:**

  ```html
  <button type="button" class="bouton" onclick="reserver(<%= trajet.id %>)">Réserver</button>
  ```

  Add border: 0; font: inherit; cursor: pointer; to .bouton so the button looks the same.
- **Rule:** RGAA 7.1 / WCAG 4.1.2
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — The action is an href="#" link with onclick. It still works with Enter and has a name, so the wrong role is misleading but does not block the task.

### A11Y-19 · 🟡 Minor · First-name field lacks autocomplete

- **Extract** · [`views/trajet.ejs:28`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L28)

  ```html
  <input type="text" id="auteur" name="auteur">
  ```
- **Finding:** The field asks for the user's first name but the browser cannot identify it or fill it in. This slows down users with motor or cognitive disabilities.
- **Fix:**

  ```html
  <input type="text" id="auteur" name="auteur" autocomplete="given-name">
  ```
- **Rule:** RGAA 11.13 / WCAG 1.3.5
- **Verification:** confirmed by review — The "Votre prénom" input asks for the user's own first name and has no autocomplete attribute.

## Security — 24 findings

### SEC-01 · 🔴 Critical · Live API key and session secret committed in .env

- **Extract** · [`.env:3`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/.env#L3)

  ```ini
  GEOCODAGE_CLE=gk_live_7Hq2mX9vR4tL8cW1nB6zP3sD0fJ5yK2a
  ```
- **Finding:** .env is tracked by git (.gitignore only lists node_modules/). Anyone with repo access gets the live geocoding key and the session secret (line 2), which lets them forge session cookies.
- **Fix:**

  ```sh
  git rm --cached .env && printf ".env\n*.db\n" >> .gitignore
  ```

  Revoke the geocoding key and generate a new random SESSION_SECRET. Commit a .env.example with empty values instead.
- **Rule:** OWASP A02:2021 – Cryptographic Failures (Secrets Management Cheat Sheet)
- **Verification:** confirmed by review — .env holds a gk_live_ key used in routes/trajets.js and the SESSION_SECRET used in server.js. .gitignore only lists node_modules/, so the file is committed.

### SEC-02 · 🔴 Critical · IDOR: any logged-in member can edit any other member's profile

- **Extract** · [`routes/compte.js:29`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L29)

  ```js
  db.run("UPDATE membres SET prenom = ?, telephone = ? WHERE id = ?",
  ```
- **Finding:** The handler only checks that someone is logged in. It updates the row given by req.params.id, so any user can change another member's name and phone number.
- **Fix:**

  ```js
  if (Number(req.params.id) !== req.session.membre.id) return res.status(403).send("Accès refusé");
  db.run("UPDATE membres SET prenom = ?, telephone = ? WHERE id = ?",
    [String(req.body.prenom || ""), String(req.body.telephone || ""), req.session.membre.id], function (err) {
  ```
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review — The handler only checks that req.session.membre exists, then updates the row WHERE id = req.params.id without comparing it to the session member's id.

### SEC-03 · 🔴 Critical · SQL injection through the "ville" search parameter

- **Extract** · [`routes/trajets.js:18`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L18)

  ```js
  "WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";
  ```
- **Finding:** req.query.ville is concatenated into the SQL query. An anonymous visitor can use UNION SELECT to dump the membres table, including emails, password hashes and reset tokens.
- **Fix:**

  ```js
  const sql = "SELECT t.*, m.prenom, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
    "WHERE t.depart LIKE ? ORDER BY t.date";
  db.all(sql, ["%" + String(ville) + "%"], async function (err, lignes) {
  ```

  This replaces lines 17-19 and also stops selecting email and telephone.
- **Rule:** OWASP A03:2021 – Injection
- **Verification:** confirmed by review — req.query.ville is concatenated straight into the SQL on line 18 of a public route, and the membres table holds email, mot_de_passe and jeton_reinit.

### SEC-04 · 🔴 Critical · Remote code execution: eval() of the "filtre" query parameter

- **Extract** · [`routes/trajets.js:23`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L23)

  ```js
  liste = lignes.filter(function (trajet) { return eval(req.query.filtre); });
  ```
- **Finding:** Any visitor can run arbitrary JavaScript on the server, for example /?filtre=require('child_process').execSync('…'). This gives full control of the server, its files and its secrets.
- **Fix:**

  ```js
  const filtres = {
    "prix3": function (trajet) { return trajet.prix <= 3; },
    "places2": function (trajet) { return trajet.places >= 2; },
  };
  const filtre = filtres[req.query.filtre];
  if (filtre) liste = lignes.filter(filtre);
  ```

  Change the select option values in views/index.ejs to "prix3" and "places2".
- **Rule:** OWASP A03:2021 – Injection
- **Verification:** confirmed by review — eval(req.query.filtre) runs on the unauthenticated home route, and index.ejs even sends JS expressions as the option values, so any visitor can execute code on the server.

### SEC-05 · 🔴 Critical · Project root served as static files (.env, database, source code downloadable)

- **Extract** · [`server.js:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L12)

  ```js
  app.use(express.static(__dirname));
  ```
- **Finding:** Anyone can fetch /covoit.db (all members' emails, phones, password hashes, reset tokens), /routes/compte.js and other source files. Only dotfiles like .env are blocked by default.
- **Fix:**

  ```js
  app.use("/public", express.static(__dirname + "/public"));
  ```

  Templates already reference assets under /public/, so only that folder needs to be served.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — express.static(__dirname) serves the project root, so covoit.db (created by db.js in the working directory), routes/*.js and package.json can be downloaded; templates only use /public/ URLs.

### SEC-06 · 🔴 Critical · Stored XSS: comment text rendered without escaping

- **Extract** · [`views/trajet.ejs:22`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L22)

  ```html
  <p><%- c.texte %></p>
  ```
- **Finding:** Anyone, even anonymous, can post a comment with a script that runs for every visitor of the trip page. The session cookie is not HttpOnly, so the script can steal accounts.
- **Fix:**

  ```html
  <p><%= c.texte %></p>
  ```
- **Rule:** OWASP A03:2021 – Injection (Cross Site Scripting Prevention Cheat Sheet)
- **Verification:** confirmed by review — The unescaped <%- c.texte %> renders req.body.texte stored without authentication (routes/trajets.js:44-48), and server.js sets httpOnly: false on the session cookie.

### SEC-07 · 🟠 Major · Vulnerable axios 0.27.2 (SSRF, credential leakage, CSRF)

- **Extract** · [`package.json:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L10)

  ```json
  "axios": "0.27.2",
  ```
- **Finding:** npm audit flags high-severity advisories: SSRF and credential leakage, a NO_PROXY bypass, and a prototype pollution auth bypass. It also pulls a critical form-data version. Axios sends the geocoding API key.
- **Fix:**

  ```json
  "axios": "1.22.0",
  ```

  Major version bump: retest the geocoding call in routes/trajets.js.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — package.json pins axios 0.27.2, which npm audit flags as high (SSRF, NO_PROXY bypass, CSRF); routes/trajets.js uses it for geocoding calls.

### SEC-08 · 🟠 Major · Vulnerable ejs 3.1.6 (template injection, pollution)

- **Extract** · [`package.json:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L12)

  ```json
  "ejs": "3.1.6",
  ```
- **Finding:** npm audit rates this critical: template injection that can lead to RCE, plus missing pollution protection. The current code does not pass request data as render options, which limits exposure today.
- **Fix:**

  ```json
  "ejs": "3.1.10",
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — ejs 3.1.6 is pinned and npm audit rates it critical; the render calls pass no request-controlled options, so major is a fair rating.

### SEC-09 · 🟠 Major · Vulnerable express 4.17.1 (open redirect, XSS in redirect, qs/body-parser DoS)

- **Extract** · [`package.json:13`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L13)

  ```json
  "express": "4.17.1",
  ```
- **Finding:** npm audit flags high-severity issues in express and its dependencies body-parser, qs and path-to-regexp. These include denial of service through crafted query strings or bodies, which this app parses with extended: true.
- **Fix:**

  ```json
  "express": "4.22.3",
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — express 4.17.1 is flagged high by npm audit (redirect XSS, open redirect, body-parser/qs); server.js line 11 uses urlencoded with extended: true.

### SEC-10 · 🟠 Major · Vulnerable moment 2.29.3 (ReDoS, locale path traversal)

- **Extract** · [`package.json:15`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L15)

  ```json
  "moment": "2.29.3",
  ```
- **Finding:** npm audit flags high-severity issues: inefficient regex when parsing dates (ReDoS) and path traversal through locale names. The app passes trip dates to moment().
- **Fix:**

  ```json
  "moment": "2.31.0",
  ```

  moment is in maintenance mode. Intl.DateTimeFormat can replace the single format call.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — moment 2.29.3 is flagged high (ReDoS, locale path traversal); routes/trajets.js line 27 parses trip dates with moment(trajet.date).

### SEC-11 · 🟠 Major · Vulnerable sqlite3 5.0.2 (code execution via object coercion, DoS, tar/request chain)

- **Extract** · [`package.json:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L16)

  ```json
  "sqlite3": "5.0.2",
  ```
- **Finding:** npm audit flags high-severity bugs: code execution via object coercion and DoS on invalid bound parameters. The app binds raw req.body values. Its build chain pulls critical tar, request and form-data.
- **Fix:**

  ```json
  "sqlite3": "5.1.7",
  ```

  Also coerce bound values with String() before passing them to db.get/db.run.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — sqlite3 5.0.2 is flagged high (object coercion code execution, DoS); routes/compte.js binds raw req.body values parsed with extended: true.

### SEC-12 · 🟠 Major · Passwords hashed with unsalted SHA-1

- **Extract** · [`routes/compte.js:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L8)

  ```js
  return crypto.createHash("sha1").update(mdp).digest("hex");
  ```
- **Finding:** SHA-1 without salt is fast and can be cracked with rainbow tables. The hashes can leak through the SQL injection or the downloadable covoit.db.
- **Fix:**

  ```js
  function hacher(mdp) {
    const sel = crypto.randomBytes(16);
    const hash = crypto.scryptSync(String(mdp), sel, 64);
    return sel.toString("hex") + ":" + hash.toString("hex");
  }

  function verifier(mdp, stocke) {
    const [selHex, hashHex] = String(stocke || "").split(":");
    if (!selHex || !hashHex) return false;
    const attendu = Buffer.from(hashHex, "hex");
    const calcule = crypto.scryptSync(String(mdp), Buffer.from(selHex, "hex"), 64);
    return attendu.length === calcule.length && crypto.timingSafeEqual(attendu, calcule);
  }

  router.post("/connexion", function (req, res, next) {
    db.get("SELECT * FROM membres WHERE email = ?", [String(req.body.email || "")],
      function (err, membre) {
        if (err) return next(err);
        if (!membre || !verifier(String(req.body.mdp || ""), membre.mot_de_passe)) {
          return res.status(401).render("index", { trajets: [], ville: "", erreur: true });
        }
        req.session.membre = membre;
        res.redirect("/");
      });
  });
  ```

  Login must load the member by email only, then call verifier(req.body.mdp, membre.mot_de_passe). Rehash existing passwords at next login or force a reset.
- **Rule:** OWASP A02:2021 – Cryptographic Failures (Password Storage Cheat Sheet)
- **Verification:** confirmed by review — hacher() uses plain SHA-1 with no salt, and login compares the hash directly in SQL. The proposed salted hash would break that query unless login is rewritten too.

### SEC-13 · 🟠 Major · No brute-force protection on login and password reset

- **Extract** · [`routes/compte.js:11`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L11)

  ```js
  router.post("/connexion", function (req, res, next) {
  ```
- **Finding:** Nothing limits login attempts, so passwords can be guessed without limit. /mot-de-passe-oublie (line 21) can also be spammed to overwrite tokens.
- **Fix:**

  ```js
  const rateLimit = require("express-rate-limit");
  const limiteConnexion = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });

  router.post("/connexion", limiteConnexion, function (req, res, next) {
  ```

  Apply the same limiter to router.post("/mot-de-passe-oublie", ...).

  > ⚠️ **New dependency:** this fix adds `express-rate-limit` to the project.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — No rate-limiting middleware appears in server.js, package.json or the routes, so /connexion and /mot-de-passe-oublie accept unlimited attempts.

### SEC-14 · 🟠 Major · Session not regenerated at login; full member row (password hash) stored in session

- **Extract** · [`routes/compte.js:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L16)

  ```js
  req.session.membre = membre;
  ```
- **Finding:** The session ID stays the same after login, which allows session fixation (saveUninitialized creates it before login). The password hash and reset token are copied into the session and res.locals.
- **Fix:**

  ```js
  req.session.regenerate(function (err2) {
    if (err2) return next(err2);
    req.session.membre = { id: membre.id, prenom: membre.prenom };
    res.redirect("/");
  });
  ```

  This replaces lines 16-17.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures (Session Management Cheat Sheet)
- **Verification:** confirmed by review — The session is not regenerated at login (saveUninitialized: true in server.js), and the full row, including the password hash and reset token, goes into the session and res.locals.

### SEC-15 · 🟠 Major · Predictable password reset token from Math.random

- **Extract** · [`routes/compte.js:22`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L22)

  ```js
  const jeton = Math.random().toString(36).slice(2, 10);
  ```
- **Finding:** Math.random is not cryptographically secure, and 8 base-36 characters are short. The token is stored in clear with no expiry, so an attacker can guess it or read it and take over an account.
- **Fix:**

  ```js
  const jeton = crypto.randomBytes(32).toString("hex");
  ```

  Store only a SHA-256 hash of the token, with an expiry date (e.g. 30 minutes).
- **Rule:** OWASP A02:2021 – Cryptographic Failures (Forgot Password Cheat Sheet)
- **Verification:** confirmed by review — The reset token comes from Math.random (8 base-36 characters) and is stored in clear in jeton_reinit with no expiry. crypto is already imported, so the fix works.

### SEC-16 · 🟠 Major · Members' phone numbers and emails exposed to anonymous visitors

- **Extract** · [`routes/trajets.js:17`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L17)

  ```js
  const sql = "SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
  ```
- **Finding:** The public home page needs no login and prints every driver's phone number (views/index.ejs line 28). Email is fetched without need. Anyone can collect this personal data.
- **Fix:**

  ```js
  const sql = "SELECT t.*, m.prenom, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
  ```

  Show the phone number only to logged-in members with a booking, and remove it from index.ejs line 28.
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review — The query selects m.telephone and m.email, and index.ejs line 28 prints t.telephone on the public home page without any session check.

### SEC-17 · 🟠 Major · Anonymous comment posting with a free author name and no validation

- **Extract** · [`routes/trajets.js:44`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L44)

  ```js
  router.post("/trajet/:id/commentaire", function (req, res) {
  ```
- **Finding:** Anyone can post comments on any trip under any name, which allows impersonation and spam. The trip id, length and type are not checked, and DB errors are ignored.
- **Fix:**

  ```js
  router.post("/trajet/:id/commentaire", function (req, res, next) {
    if (!req.session.membre) return res.redirect("/");
    const id = Number.parseInt(req.params.id, 10);
    const texte = typeof req.body.texte === "string" ? req.body.texte.trim().slice(0, 1000) : "";
    if (!Number.isInteger(id) || !texte) return res.status(400).send("Requête invalide");
    db.run("INSERT INTO commentaires (trajet_id, auteur, texte) VALUES (?, ?, ?)",
      [id, req.session.membre.prenom, texte], function (err) {
        if (err) return next(err);
        res.redirect("/trajet/" + id);
      });
  });
  ```

  The author name now comes from the session, so remove the "auteur" field from the form.
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review — The POST route has no session check, takes auteur from the body, does no validation and ignores the db.run error; the session membre object does include prenom.

### SEC-18 · 🟠 Major · No security headers (no helmet, CSP, X-Frame-Options, HSTS)

- **Extract** · [`server.js:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L8)

  ```js
  const app = express();
  ```
- **Finding:** No CSP limits the stored XSS. Pages can be framed (clickjacking), and X-Powered-By reveals Express.
- **Fix:**

  ```js
  const helmet = require("helmet");
  const app = express();
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        "script-src": ["'self'", "https://unpkg.com"],
        "style-src": ["'self'", "https://unpkg.com", "https://cdnjs.cloudflare.com"],
        "img-src": ["'self'", "data:", "https://tile.openstreetmap.org"],
        "frame-src": ["https://www.openstreetmap.org"],
        "font-src": ["'self'", "https://cdnjs.cloudflare.com"],
      },
    },
  }));
  ```

  The inline onclick in trajet.ejs line 14 must move to carte.js (addEventListener) to work under this CSP.

  > ⚠️ **New dependency:** this fix adds `helmet` to the project.
- **Rule:** OWASP A05:2021 – Security Misconfiguration (HTTP Headers Cheat Sheet)
- **Verification:** confirmed by review — There is no helmet or header middleware in server.js or package.json. The CSP sources in the fix match the external resources used by entete.ejs, trajet.ejs and carte.js.

### SEC-19 · 🟠 Major · Hardcoded fallback session secret

- **Extract** · [`server.js:14`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L14)

  ```js
  secret: process.env.SESSION_SECRET || "cov************",
  ```
- **Finding:** If SESSION_SECRET is missing, the app silently uses a guessable secret that is public in the code. Attackers can then sign their own session cookies.
- **Fix:**

  ```js
  if (!process.env.SESSION_SECRET) throw new Error("SESSION_SECRET is required");
  app.use(session({
    secret: process.env.SESSION_SECRET,
  ```

  Replace the first lines of the session() call. Use a random value of at least 32 bytes.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — The fallback secret is hardcoded, and .env sets SESSION_SECRET to the same value "cov************", so the secret in use is public. The .env value must also be rotated.

### SEC-20 · 🟠 Major · Session cookie readable by JavaScript, sent over HTTP, no SameSite (CSRF)

- **Extract** · [`server.js:17`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L17)

  ```js
  cookie: { secure: false, httpOnly: false },
  ```
- **Finding:** With httpOnly false, the stored XSS in trajet.ejs can steal session cookies. Without sameSite or CSRF tokens, other sites can post to /compte/:id/profil and /trajet/:id/commentaire as the logged-in user.
- **Fix:**

  ```js
  cookie: { secure: process.env.NODE_ENV === "production", httpOnly: true, sameSite: "lax", maxAge: 2 * 60 * 60 * 1000 },
  ```

  Also set resave: false and saveUninitialized: false. Add app.set("trust proxy", 1) if the app runs behind a TLS proxy.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures (Session Management Cheat Sheet)
- **Verification:** confirmed by review — The cookie has httpOnly:false, secure:false and no sameSite. trajet.ejs line 22 renders comments unescaped (<%- c.texte %>), and the POST routes have no CSRF token.

### SEC-21 · 🟠 Major · Third-party CDN script and styles loaded without Subresource Integrity

- **Extract** · [`views/partials/entete.ejs:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L10)

  ```html
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  ```
- **Finding:** If unpkg or the file is compromised, any script it serves runs on every page with the user's session. Stylesheets on lines 7 and 8 also lack integrity.
- **Fix:**

  ```html
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin="anonymous"></script>
  ```

  Do the same for lines 7 and 8 (compute hashes with srihash.org), or self-host the files under /public.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — The unpkg script (line 10) and the CDN stylesheets (lines 7-8) are loaded without integrity or crossorigin attributes. The proposed hash is the official Leaflet 1.9.4 SRI.

### SEC-22 · 🟡 Minor · No lockfile committed: transitive dependency versions are not pinned

- **Extract** · [`package.json:9`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L9)

  ```json
  "dependencies": {
  ```
- **Finding:** Without package-lock.json, each install can resolve different transitive versions with no integrity hashes. Builds are not reproducible and supply-chain changes go unnoticed.
- **Fix:**

  ```sh
  npm install && git add package-lock.json
  ```

  Use npm ci in deployments.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — The repository file list has no package-lock.json; direct dependencies are pinned but transitive versions and integrity hashes are not.

### SEC-23 · 🟡 Minor · Outdated express-session 1.17.0 (vulnerable cookie, on-headers)

- **Extract** · [`package.json:14`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L14)

  ```json
  "express-session": "1.17.0",
  ```
- **Finding:** npm audit reports low-severity advisories in its cookie and on-headers dependencies. These affect how session cookies and headers are handled.
- **Fix:**

  ```json
  "express-session": "1.19.0",
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — npm audit reports express-session 1.17.0 as low because of its cookie and on-headers dependencies; the fix is 1.19.0.

### SEC-24 · 🟡 Minor · No error handler: stack traces and SQL errors returned to the client

- **Extract** · [`routes/trajets.js:20`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L20)

  ```js
  if (err) return next(err);
  ```
- **Finding:** Errors go to Express's default handler. Unless NODE_ENV=production, it returns the full stack trace, which helps attackers tune the SQL injection. Also routes/compte.js lines 14 and 31.
- **Fix:**

  ```js
  app.use(function (err, req, res, next) {
    console.error(err);
    res.status(500).send("Une erreur est survenue.");
  });
  ```

  Add this in server.js after the routers. Set NODE_ENV=production when deploying.
- **Rule:** OWASP A05:2021 – Security Misconfiguration (Error Handling Cheat Sheet)
- **Verification:** confirmed by review — server.js defines no error middleware and .env/package.json never set NODE_ENV, so Express's default handler returns stack traces.

## Green IT — 14 findings

### GREEN-01 · 🔴 Critical · External geocoding API called once per trip on every home page request, result never displayed

- **Extract** · [`routes/trajets.js:26`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L26)

  ```js
  trajet.position = await coordonnees(trajet.depart);
  ```
- **Finding:** Each home page view makes one sequential HTTP call per trip (N+1) to the geocoding API. trajet.position is used in no template, so every call is wasted, and the cost grows with the number of trips.
- **Fix:**

  ```js
  for (const trajet of liste) {
    trajet.dateLisible = moment(trajet.date).format("dddd D MMMM [à] HH[h]mm");
  }
  ```

  Delete coordonnees() and the axios dependency. If coordinates are needed later, geocode once when the trip is created and store them in the trajets table.
- **Rule:** RGESN 6.5 / CNUMR BP 049
- **Verification:** confirmed by review — Each home request makes one sequential awaited axios call per trip, and searching for "position" finds it only on line 26, so no template or script uses the result.

### GREEN-02 · 🔴 Critical · 3.25 MB PNG hero image (1700×900) on the home page

- **Extract** · [`views/index.ejs:4`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L4)

  ```html
  <img src="/public/img/campus.png" alt="Parking du campus de Beaulieu au petit matin">
  ```
- **Finding:** public/img/campus.png is a 3.25 MB PNG photo, loaded on every home page visit (4.47 MB of local files in total). A WebP/AVIF version would weigh about 100–200 kB. It has no width/height and no srcset.
- **Fix:**

  ```html
  <img src="/public/img/campus-1600.webp"
       srcset="/public/img/campus-800.webp 800w, /public/img/campus-1600.webp 1600w"
       sizes="100vw" width="1600" height="847"
       alt="Parking du campus de Beaulieu au petit matin">
  ```

  Generate the 800 and 1600 px WebP files (quality about 75), e.g. with squoosh or cwebp, and delete campus.png.
- **Rule:** RGESN 5.1 / CNUMR BP 080
- **Verification:** confirmed by review — public/img/campus.png is a 3.25 MB, 1700×900 PNG loaded on every home page visit, with no dimensions or srcset.

### GREEN-03 · 🔴 Critical · 700×700 PNG avatars of about 1 MB each shown at 48×48 px in the trip list

- **Extract** · [`views/index.ejs:25`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L25)

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
  ```
- **Finding:** membre-1/2/3.png weigh 1.05 MB, 1.22 MB and 840 kB at 700×700 px. They are displayed at 48 px (.avatar), about 14.6× too large, once per list item, with no lazy loading. Also views/trajet.ejs:4 (.avatar-grand).
- **Fix:**

  ```html
  <img src="/public/img/avatars/<%= t.avatar.replace(/\.png$/, '-96.webp') %>" class="avatar" width="48" height="48" loading="lazy" alt="">
  ```

  Export 96×96 WebP avatars (about 3–5 kB each), plus a 2× version of the .avatar-grand display size for trajet.ejs:4, which also needs width/height.
- **Rule:** RGESN 5.1 / CNUMR BP 034
- **Verification:** confirmed by review — The avatars are 700×700 PNGs of 0.84 to 1.22 MB each, displayed at 48px by .avatar in style.css and loaded in every list item without lazy loading.

### GREEN-04 · 🟠 Major · Seat polling every 2 seconds that never stops

- **Extract** · [`public/js/carte.js:7`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/js/carte.js#L7)

  ```js
  setInterval(function () {
  ```
- **Finding:** Each open trip page sends a request plus a DB query every 2 s, i.e. 1,800 per hour. It has no clearInterval and keeps running in background tabs. Seat counts change only when someone books.
- **Fix:**

  ```js
  var minuterie = null;
  function rafraichir() {
    fetch("/api/places/" + zonePlaces.dataset.trajet)
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var points = zonePlaces.querySelectorAll(".place");
        points.forEach(function (p, i) { p.className = i < d.places ? "place libre" : "place prise"; });
      });
  }
  function demarrer() { if (!minuterie) minuterie = setInterval(rafraichir, 60000); }
  function arreter() { clearInterval(minuterie); minuterie = null; }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { arreter(); } else { rafraichir(); demarrer(); }
  });
  demarrer();
  ```

  Replaces lines 7-14: polls every 60 s, only while the tab is visible.
- **Rule:** RGESN 6.4 / CNUMR BP 054
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — setInterval at 2000 ms with no clearInterval or visibility check polls /api/places forever. Each request is a small JSON response and load grows only linearly, so major rather than critical.

### GREEN-05 · 🟠 Major · Home page lists every trip with no LIMIT or pagination, filtered in memory

- **Extract** · [`routes/trajets.js:17`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L17)

  ```js
  const sql = "SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
  ```
- **Finding:** Every trip ever created, including past ones, is fetched and rendered with one avatar each. The LIKE '%…%' leading wildcard prevents index use. The price/seat filter runs in JS (line 23) instead of SQL. m.email is fetched but unused.
- **Fix:**

  ```js
  const ville = req.query.ville || "";
  const page = Math.max(parseInt(req.query.page, 10) || 0, 0);
  const filtres = { prix: " AND t.prix <= 3", places: " AND t.places >= 2" };
  const sql = "SELECT t.id, t.depart, t.arrivee, t.date, t.prix, t.places, m.prenom, m.telephone, m.avatar " +
    "FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
    "WHERE t.date >= datetime('now') AND t.depart LIKE ?" + (filtres[req.query.filtre] || "") +
    " ORDER BY t.date LIMIT 20 OFFSET ?";
  db.all(sql, [String(ville) + "%", page * 20], async function (err, liste) {
    if (err) return next(err);
    for (const trajet of liste) {
  ```

  Change the select options to value="prix" and value="places", remove the in-memory filter, add next/previous links, and add CREATE INDEX ON trajets(date).
- **Rule:** RGESN 6.3 / CNUMR BP 076
- **Verification:** confirmed by review — The query has no LIMIT and no date filter, and it filters in JS. The proposed fix drops async while line 26 still uses await, and it leaves the "let liste = lignes" line broken.

### GREEN-06 · 🟠 Major · Static files served without HTTP cache

- **Extract** · [`server.js:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L12)

  ```js
  app.use(express.static(__dirname));
  ```
- **Finding:** There is no maxAge, so browsers revalidate every image, CSS and JS file on each visit. With 4.47 MB of local files on the home page and a location.reload() after booking, this costs many round trips.
- **Fix:**

  ```js
  app.use("/public", express.static(__dirname + "/public", { maxAge: "7d" }));
  ```

  Templates already use /public/... URLs. Version file names if assets change often.
- **Rule:** RGESN 6.2 / CNUMR BP 083
- **Verification:** confirmed by review — express.static has no maxAge, so the multi-megabyte PNGs (campus.png 3.25 MB, avatars about 1 MB each) are revalidated on every visit. This is a different axis from SEC-05.

### GREEN-07 · 🟠 Major · Session created and rewritten for every visitor in an unbounded in-memory store

- **Extract** · [`server.js:15`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L15)

  ```js
  resave: true,
  ```
- **Finding:** resave and saveUninitialized (line 16) are true and the default MemoryStore is used. Every anonymous visit or bot hit creates a session that is rewritten on each request. With no cookie maxAge, sessions never expire, so memory grows without bound.
- **Fix:**

  ```js
  resave: false,
  saveUninitialized: false,
  ```

  Also set cookie.maxAge (e.g. 7 days) and use a store with expiry, such as connect-sqlite3 on the existing database.
- **Rule:** RGESN 6.1 / CNUMR BP 072
- **Verification:** confirmed by review — resave and saveUninitialized are true, the default MemoryStore is used and the cookie has no maxAge. Every visitor and bot creates a session that never expires, and the 2 s polling rewrites it.

### GREEN-08 · 🟠 Major · Full Font Awesome stylesheet and fonts loaded on every page for two icons

- **Extract** · [`views/partials/entete.ejs:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L8)

  ```html
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css">
  ```
- **Finding:** all.css (unminified, every icon family) and its webfonts, hundreds of kB from a second CDN, are downloaded on every page. Only fa-car and fa-user are used (lines 16-17).
- **Fix:**

  ```html
  <a href="/" aria-label="Trajets"><svg width="24" height="24" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true" focusable="false"><use href="/public/img/icones.svg#voiture"/></svg></a>
  <a href="/compte" aria-label="Mon compte"><svg width="24" height="24" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true" focusable="false"><use href="/public/img/icones.svg#utilisateur"/></svg></a>
  ```

  Remove the all.css link. Copy the two Font Awesome SVG paths (car, user) into a small public/img/icones.svg sprite.
- **Rule:** RGESN 2.2 / CNUMR BP 029
- **Verification:** confirmed by review — The full Font Awesome all.css and its webfonts load on every page, yet only fa-car and fa-user are used (lines 16-17).

### GREEN-09 · 🟠 Major · Leaflet (unminified JS + CSS) loaded on every page for a map that is hidden

- **Extract** · [`views/partials/entete.ejs:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L10)

  ```html
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  ```
- **Finding:** The shared header loads the unminified leaflet.js (render-blocking in head) and leaflet.css (line 7). carte.js:2-3 builds a tile map in #carte-fond, but .carte-fond is display: none (style.css:21). Every visit pays for a map nobody sees.
- **Fix:**

  ```html
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css">
  <link rel="stylesheet" href="/public/css/style.css">
  ```

  Remove the leaflet.css and leaflet.js tags, the #carte-fond div (line 20) and lines 2-3 of public/js/carte.js.
- **Rule:** RGESN 2.2 / CNUMR BP 019
- **Verification:** confirmed by review — Leaflet JS/CSS load in head on every page for #carte-fond, which is display:none (style.css:22). carte.js:2-3 still builds a tile map. dist/leaflet.js is actually minified.

### GREEN-10 · 🟡 Minor · No index on foreign keys used in joins and lookups

- **Extract** · [`db.js:11`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/db.js#L11)

  ```js
  db.run(`CREATE TABLE IF NOT EXISTS commentaires (id INTEGER PRIMARY KEY, trajet_id INTEGER, auteur TEXT, texte TEXT)`);
  ```
- **Finding:** commentaires.trajet_id (queried at routes/trajets.js:38 with SELECT * and no limit) and trajets.date (ORDER BY) have no index. Each trip page scans the whole comments table.
- **Fix:**

  ```js
  db.run(`CREATE TABLE IF NOT EXISTS commentaires (id INTEGER PRIMARY KEY, trajet_id INTEGER, auteur TEXT, texte TEXT)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_commentaires_trajet ON commentaires(trajet_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_trajets_date ON trajets(date)`);
  ```

  Also limit the comments query, e.g. "SELECT auteur, texte FROM commentaires WHERE trajet_id = ? ORDER BY id DESC LIMIT 50".
- **Rule:** RGESN 6.3 / CNUMR BP 076
- **Verification:** confirmed by review — db.js creates no index anywhere. routes/trajets.js:38 filters commentaires by trajet_id and line 18 sorts on t.date, so each lookup scans the whole table.

### GREEN-11 · 🟡 Minor · Full page reload after a booking

- **Extract** · [`public/js/carte.js:18`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/js/carte.js#L18)

  ```js
  fetch("/api/reserver/" + id, { method: "POST" }).then(function () { location.reload(); });
  ```
- **Finding:** Each booking reloads the whole page: HTML, the 1.22 MB avatar, the CDN libraries and the OSM iframe. Static files have no cache headers. Only the seat indicators change.
- **Fix:**

  ```js
  function reserver(id) {
    fetch("/api/reserver/" + id, { method: "POST" })
      .then(function () { return fetch("/api/places/" + id); })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var zone = document.getElementById("places");
        if (!zone) return;
        zone.querySelectorAll(".place").forEach(function (p, i) { p.className = i < d.places ? "place libre" : "place prise"; });
      });
  }
  ```

  Reuses the rafraichir() function from the polling fix to refresh only the seats.
- **Rule:** CNUMR BP 052
- **Verification:** confirmed by review — location.reload() after booking re-downloads the whole page and iframe, and express.static in server.js:12 sets no maxAge, when only the seat dots change.

### GREEN-12 · 🟡 Minor · moment imported server-side for a single date format

- **Extract** · [`routes/trajets.js:3`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L3)

  ```js
  const moment = require("moment");
  ```
- **Finding:** moment is in maintenance mode, ships all its locales (about 70 kB min+gz), and is used once (line 27). Intl.DateTimeFormat does the same natively.
- **Fix:**

  ```js
  const formatDate = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  // line 27:
  trajet.dateLisible = formatDate.format(new Date(trajet.date));
  ```

  Then remove moment from package.json.
- **Rule:** RGESN 2.3 / CNUMR BP 019
- **Verification:** confirmed by review — moment 2.29.3 is required only for the single format on line 27; it runs server-side, so the client-bundle size argument hardly applies and the impact stays minor.

### GREEN-13 · 🟡 Minor · No gzip/brotli compression of responses

- **Extract** · [`server.js:11`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L11)

  ```js
  app.use(express.urlencoded({ extended: true }));
  ```
- **Finding:** No compression middleware is set and no reverse proxy is configured in the repository. HTML pages, CSS, JS and JSON responses are sent uncompressed.
- **Fix:**

  ```js
  const compression = require("compression");
  app.use(compression());
  app.use(express.urlencoded({ extended: true }));
  ```

  Skip this if a reverse proxy (nginx, CDN) already compresses responses in production.

  > ⚠️ **New dependency:** this fix adds `compression` to the project.
- **Rule:** RGESN 6.2 / CNUMR BP 082
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — No compression middleware is present, but the local text assets are only 1–2 kB (HTML, style.css, carte.js) and PNGs would not gain from gzip, so the impact is low.

### GREEN-14 · 🟡 Minor · OpenStreetMap iframe loaded eagerly with the page

- **Extract** · [`views/trajet.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L16)

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>
  ```
- **Finding:** The interactive map, with its scripts and tiles, loads on every trip page even though it sits below the fold. It shows the same fixed area on every trip.
- **Fix:**

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300" loading="lazy" title="Plan du campus"></iframe>
  ```

  A static image of the campus map, or a link to openstreetmap.org, would avoid the iframe entirely.
- **Rule:** RGESN 4.3 / CNUMR BP 036
- **Verification:** confirmed by review — The iframe has no loading="lazy" and embeds the same fixed bbox on every trip page, so the map loads its third-party scripts and tiles every time.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Accessibility | Main navigation links are icon-only with no accessible name | `views/partials/entete.ejs:14` | Line 14 is the logo link, which has the name alt="Covoit'Campus, accueil". The icon-only nav links are covered by duplicate A11Y-01. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` (current files and git history) and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.


### Agent summaries

<details><summary>Accessibility</summary>

I recorded 20 accessibility findings: 1 critical, 12 major and 7 minor. One of the 20 is a duplicate. Finding #2 has the wrong extract (I copied line 14 instead of line 16 of `views/partials/entete.ejs`). Finding #3 is the corrected version, so discard #2.

I read all the templates (`views/index.ejs`, `views/trajet.ejs` and the two partials), `public/css/style.css`, `public/js/carte.js`, `public/img/logo.svg` and the routes that render the views (`routes/trajets.js`, `routes/compte.js`). I checked every pre-scan item against the files.

**Critical**
- **Main navigation (`entete.ejs`, lines 16–17):** the two nav links contain only an icon and have no name, so a screen reader announces them as unnamed links. This header is on both pages.

**Major**
- **Header template:** `<html>` has no `lang` attribute.
- **Style sheet:**
  - The focus outline is removed on buttons and links, with nothing to replace it.
  - The "Réserver" button text has a contrast of 2.10:1 (4.5:1 required).
  - The `.details` text in the trip list has a contrast of 2.38:1. I confirmed it sits on the white page background, since none of its parent elements has one.
- **Home page:**
  - The search fields have no labels: the city field only has a placeholder, and the filter dropdown has nothing.
  - A failed login only shows an empty 4px red bar. There is no text, nothing is announced, and it appears far from the login form.
- **Trip page:**
  - Free and taken seats are shown only by green and red dots. The green dot is also only 2.78:1 against white, below the 3:1 needed for non-text elements.
  - The script refreshes those dots every 2 seconds, but screen readers are never told about the change.
  - "Réserver" is a link with `href="#"` rather than a button.
  - After booking, the page just reloads, with no confirmation or error message.
  - The map iframe has no title.

**Minor**
- Same page title on every page.
- No skip link to the main content.
- Footer text at 12px.
- The driver avatar on the home page has no `alt`; it is redundant with the name next to it, so it needs `alt=""`.
- Heading jump from h1 to h3 in the trip list.
- Every trip has the same "Voir" link.
- The first-name field in the comment form has no `autocomplete`.

**What I checked and left out**
- The campus photo's `alt` text, the logo's `alt`, the empty `alt` on the trip-page avatar (the driver's name is written next to it), the login form labels and the comment form labels are all correct.
- The hidden Leaflet map container (`#carte-fond`, `display:none`) is hidden from everyone, so it causes no accessibility problem.
- I did not report the 2-second refresh under WCAG 2.2.2 (content that updates on its own without a pause control). It only shows live seat availability, and it stops being a problem once the update is announced in text.

**What needs a browser to confirm**
- The real size of the header icon links: at 1.4rem (about 22px) they may be under the 24 × 24 px minimum target size (WCAG 2.5.8).
- Text contrast inside the logo image and the third-party map iframe.
- How the server-side error and the reload behave in an actual screen reader.

</details>

<details><summary>Security</summary>

I logged 24 security findings. Six are critical, and four of those can be exploited by any visitor without logging in.

**Critical**
- **Secrets committed:** `.env` is tracked by git. It holds a live geocoding API key and the session secret. Both need to be revoked and replaced, not just removed from the repo.
- **Whole project folder served as static files** (`server.js:12`): anyone can download `covoit.db`, which holds members' emails, phone numbers, password hashes and reset tokens. They can also download the source code.
- **SQL injection** through the `ville` search parameter (`routes/trajets.js:18`).
- **Remote code execution:** the `filtre` query parameter is passed to `eval()` (`routes/trajets.js:23`). Any visitor can run code on the server.
- **Stored XSS:** comment text is printed without escaping (`views/trajet.ejs:22`). Because the session cookie can be read by JavaScript, this lets an attacker steal accounts.
- **Profile edits not limited to the owner** (`routes/compte.js:29`): any logged-in member can change another member's name and phone number.

**Major**
- Session settings: a hardcoded fallback secret, and a cookie with `httpOnly: false`, `secure: false` and no `sameSite`. There is also no CSRF protection.
- Passwords are hashed with SHA-1 and no salt.
- The password reset token comes from `Math.random`, which is predictable.
- No limit on login or password-reset attempts.
- The session ID is not renewed at login, and the full member row (including the password hash) is copied into the session.
- Every driver's phone number is shown on the public home page, and their email is fetched without need.
- Anyone can post comments under any name, with no input checks.
- No security headers (no helmet, CSP or anti-framing header).
- The Leaflet script and two stylesheets load from CDNs without integrity checks.
- Outdated versions with known vulnerabilities: axios, ejs, express, moment and sqlite3.

**Minor**
- There is no error handler, so stack traces and SQL errors can reach the client.
- express-session is outdated (low-severity advisories).
- No lockfile is committed.

**What I examined:** every source file (`server.js`, `db.js`, both route files, all EJS templates, `public/js/carte.js`), plus `.env`, `.gitignore`, `.gitattributes`, `package.json` and the README. There is no Dockerfile, CI or reverse-proxy config in the repo, so no hardening is handled outside the app.

**What I could not verify without running the code:**
- Whether the app runs with `NODE_ENV=production`, which decides whether stack traces are shown.
- How the reset token is used: no route reads it in this code.
- Whether the sqlite3 object-coercion bug can actually be triggered through the form parser in its current settings.
- What happens when the geocoding call fails inside the `async` database callback. An unhandled error there could crash the process.
- The `/api/reserver/:id` endpoint that `carte.js` calls does not exist on the server, so I could not review its access control.

</details>

<details><summary>Green IT</summary>

I recorded 14 Green IT findings: 4 critical, 6 major and 4 minor. I read every source file, template, the stylesheet, the client script, `db.js` and `package.json`. I didn't run anything or measure in a browser.

**Critical**
1. **Useless geocoding calls** (`routes/trajets.js:26`): every home page visit calls the external geocoding API once per trip, one after the other. No template uses the result, so the call loop can simply go, along with `coordonnees()` and axios.
2. **Hero image** (`views/index.ejs:4`): `campus.png` is a 3.25 MB PNG photo. Most of the home page's 4.47 MB of local files comes from this one image. A WebP version with `srcset` would weigh about 100–200 kB.
3. **Avatars**: 700×700 PNGs weighing 0.84–1.22 MB each are shown at 48 px, about 14.6× too large. They load once per trip in the list (`views/index.ejs:25`) and again on the trip page (`views/trajet.ejs:4`), with no lazy loading and no width/height.
4. **Polling** (`public/js/carte.js:7`): the trip page asks the server for the seat count every 2 s and never stops, even in background tabs. That is 1,800 requests and database queries per hour per open tab.

**Major**
5. **Leaflet**: the shared header loads Leaflet unminified on every page, with the script blocking rendering in `<head>`. The map it draws sits in a container hidden with `display: none`.
6. **Font Awesome**: the full stylesheet and its fonts load on every page, for 2 icons.
7. **No HTTP cache** on static files (`server.js:12`).
8. **No gzip/brotli compression** of responses.
9. **Trip list**: every trip is fetched, with no LIMIT and no pagination. The `LIKE '%…%'` search can't use an index, the filter runs in JavaScript instead of SQL, and an unused column (`m.email`) is fetched.
10. **Sessions**: a session is created and rewritten for every visitor (`resave` and `saveUninitialized` set to true) in the default in-memory store. Sessions never expire, so memory grows without limit.

**Minor**
11. No index on `commentaires.trajet_id` or `trajets.date`, and the comments query has no limit.
12. moment is used for a single date format; `Intl.DateTimeFormat` does it natively.
13. The whole page reloads after a booking, when only the seat indicators change.
14. The OpenStreetMap iframe loads with the page instead of lazily (`loading="lazy"`).

**Already fine:** the logo is a light SVG (276 B) with width/height set; the stylesheet is small (1.1 kB) with no `@import` or looping animations; there are no web fonts besides Font Awesome; there are no trackers or scheduled server jobs; and `dotenv`, `ejs` and `sqlite3` are all really used.

**Not verified:**
- Whether a reverse proxy or CDN compresses or caches responses in production. Nothing in the repository configures one, so findings 7 and 8 assume there is none.
- The exact over-the-wire sizes of the CDN files.
- Whether Leaflet still downloads map tiles while its container is hidden.
- The display size of `.avatar-grand`: the stylesheet has no rule for it, so the image probably shows at 700 px.
- The booking endpoint `/api/reserver/:id` that `carte.js` calls doesn't exist in the routes.
- There is no Dockerfile or CI configuration to review.

</details>

### Cost of the audit

71 model requests in 212 s: 775,352 input tokens (including 564,495 read from the cache) and 73,534 output tokens.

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

## gitleaks on the git history (secrets removed but still in the history)
No removed secret found in the history.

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
- routes/trajets.js:18 — "WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date"; — uses `ville` (from req.query, line 16)

### Code evaluation and deserialization
- routes/trajets.js:23 — liste = lignes.filter(function (trajet) { return eval(req.query.filtre); }); — user input on this line (req.query)

### Unescaped template output
- views/trajet.ejs:22 — <p><%- c.texte %></p>

### Weak hashing or randomness
- routes/compte.js:8 — return crypto.createHash("sha1").update(mdp).digest("hex"); — MD5/SHA-1: broken for passwords and signatures
- routes/compte.js:22 — const jeton = Math.random().toString(36).slice(2, 10); — Math.random is predictable: use crypto.randomBytes / randomUUID for secrets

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
```

</details>
