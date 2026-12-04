# Audit report — audit-finale

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-finale` (commit `b2d17d7`) — 20 files.  
> Generated on 2026-12-04 at 15:12 UTC by `claude-opus-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 0 | 11 | 8 | **19** |
| Security | 6 | 13 | 5 | **24** |
| Green IT | 3 | 4 | 8 | **15** |
| **Total** | **9** | **28** | **21** | **58** |

The application is exposed to full compromise by anonymous visitors: eval() on a query parameter allows remote code execution, the search is SQL-injectable, and the project root is served statically, exposing .env and the member database. Accessibility barriers affect keyboard and screen reader users, and oversized images weigh down the home page.

**Where to start:**

1. Remove eval() on the filtre parameter and whitelist allowed filters (SEC-04).
2. Stop serving the project root; serve only the public directory (SEC-05).
3. Use bound parameters for the ville search query (SEC-03).
4. Remove .env from the repository, ignore it and rotate the exposed secrets (SEC-01, SEC-16).
5. Escape comment text and verify profile ownership before updates (SEC-06, SEC-02).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🟠 Major | Ride details in light grey: contrast 2.38:1 | `public/css/style.css:45` |
| A11Y-02 | 🟠 Major | White text on light green button: contrast 2.10:1 | `public/css/style.css:68` |
| A11Y-03 | 🟠 Major | Focus outline removed on buttons and links | `public/css/style.css:76` |
| A11Y-04 | 🟠 Major | Seat display refreshes every 2 s with no way to pause it | `public/js/carte.js:7` |
| A11Y-05 | 🟠 Major | Search fields have no label (placeholder only for the city) | `views/index.ejs:9` |
| A11Y-06 | 🟠 Major | Login error shown only as an empty red bar | `views/index.ejs:19` |
| A11Y-07 | 🟠 Major | No lang attribute on <html> in the shared header | `views/partials/entete.ejs:2` |
| A11Y-08 | 🟠 Major | Header navigation links are icons with no accessible name | `views/partials/entete.ejs:16` |
| A11Y-09 | 🟠 Major | Seat updates made by script are not announced | `views/trajet.ejs:8` |
| A11Y-10 | 🟠 Major | Seat availability shown only by green/red dots | `views/trajet.ejs:10` |
| A11Y-11 | 🟠 Major | Map iframe has no title | `views/trajet.ejs:16` |
| A11Y-12 | 🟡 Minor | Footer text set to 12px | `public/css/style.css:87` |
| A11Y-13 | 🟡 Minor | Driver avatar has no alt attribute | `views/index.ejs:25` |
| A11Y-14 | 🟡 Minor | Heading level skipped: h1 followed by h3 in the ride list | `views/index.ejs:27` |
| A11Y-15 | 🟡 Minor | "Voir" link text is unclear out of context | `views/index.ejs:29` |
| A11Y-16 | 🟡 Minor | Same <title> on every page | `views/partials/entete.ejs:6` |
| A11Y-17 | 🟡 Minor | No skip link to the main content | `views/partials/entete.ejs:13` |
| A11Y-18 | 🟡 Minor | "Réserver" action is a link with href="#" instead of a button | `views/trajet.ejs:14` |
| A11Y-19 | 🟡 Minor | First-name field has no autocomplete | `views/trajet.ejs:28` |
| SEC-01 | 🔴 Critical | Secrets committed in .env (live geocoding API key, session secret) | `.env:3` |
| SEC-02 | 🔴 Critical | IDOR: any logged-in user can change another member's profile | `routes/compte.js:29` |
| SEC-03 | 🔴 Critical | SQL injection through the "ville" search parameter | `routes/trajets.js:18` |
| SEC-04 | 🔴 Critical | eval() on a query-string parameter: remote code execution | `routes/trajets.js:23` |
| SEC-05 | 🔴 Critical | Project root served as static files: .env, database and source code downloadable | `server.js:12` |
| SEC-06 | 🔴 Critical | Stored XSS: comment text rendered without escaping | `views/trajet.ejs:22` |
| SEC-07 | 🟠 Major | Vulnerable axios 0.27.2 (SSRF, credential leakage, CSRF) | `package.json:10` |
| SEC-08 | 🟠 Major | Vulnerable ejs 3.1.6 (template injection) | `package.json:12` |
| SEC-09 | 🟠 Major | Vulnerable express 4.17.1 (open redirect, XSS in redirect, body-parser/qs/path-to-regexp DoS) | `package.json:13` |
| SEC-10 | 🟠 Major | Vulnerable moment 2.29.3 (ReDoS, path traversal via locale) | `package.json:15` |
| SEC-11 | 🟠 Major | Vulnerable sqlite3 5.0.2 (code execution via object coercion, DoS, vulnerable build chain) | `package.json:16` |
| SEC-12 | 🟠 Major | Passwords hashed with unsalted SHA-1 | `routes/compte.js:8` |
| SEC-13 | 🟠 Major | No rate limit on login and password reset | `routes/compte.js:11` |
| SEC-14 | 🟠 Major | Session fixation and full member row (password hash) stored in session | `routes/compte.js:16` |
| SEC-15 | 🟠 Major | Anonymous comments with free author name and no input validation | `routes/trajets.js:44` |
| SEC-16 | 🟠 Major | Hardcoded fallback session secret | `server.js:14` |
| SEC-17 | 🟠 Major | Session cookie readable by JavaScript, sent over HTTP, no SameSite (CSRF) | `server.js:17` |
| SEC-18 | 🟠 Major | Drivers' phone numbers and emails exposed to anonymous visitors | `views/index.ejs:28` |
| SEC-19 | 🟠 Major | CDN script and stylesheets loaded without Subresource Integrity | `views/partials/entete.ejs:10` |
| SEC-20 | 🟡 Minor | No lockfile committed | `package.json:9` |
| SEC-21 | 🟡 Minor | Outdated express-session 1.17.0 (vulnerable cookie, on-headers) | `package.json:14` |
| SEC-22 | 🟡 Minor | Password reset token generated with Math.random | `routes/compte.js:22` |
| SEC-23 | 🟡 Minor | No security headers (CSP, X-Frame-Options, HSTS) | `server.js:8` |
| SEC-24 | 🟡 Minor | No error handler: stack traces sent to the client | `server.js:26` |
| GREEN-01 | 🔴 Critical | Geocoding API called once per trip on every home page request, result never used | `routes/trajets.js:26` |
| GREEN-02 | 🔴 Critical | 3.25 MB PNG hero image on the home page | `views/index.ejs:4` |
| GREEN-03 | 🔴 Critical | 700×700 PNG avatars (0.84–1.22 MB each) displayed at 48×48 px in the trip list | `views/index.ejs:25` |
| GREEN-04 | 🟠 Major | Seat polling every 2 s that never stops, even when the tab is hidden | `public/js/carte.js:7` |
| GREEN-05 | 🟠 Major | Home page lists every trip with no limit, extra columns and a leading-wildcard LIKE | `routes/trajets.js:17` |
| GREEN-06 | 🟠 Major | Full Font Awesome stylesheet and fonts loaded on every page for two icons | `views/partials/entete.ejs:8` |
| GREEN-07 | 🟠 Major | Leaflet loaded on every page, render-blocking, for a map that is hidden | `views/partials/entete.ejs:10` |
| GREEN-08 | 🟡 Minor | No index on commentaires.trajet_id | `db.js:11` |
| GREEN-09 | 🟡 Minor | Full page reload after a reservation | `public/js/carte.js:18` |
| GREEN-10 | 🟡 Minor | axios imported for a single GET request | `routes/trajets.js:2` |
| GREEN-11 | 🟡 Minor | moment imported for a single date format | `routes/trajets.js:3` |
| GREEN-12 | 🟡 Minor | No HTTP compression of responses | `server.js:8` |
| GREEN-13 | 🟡 Minor | Static files served without a cache lifetime | `server.js:12` |
| GREEN-14 | 🟡 Minor | A session is created and rewritten for every visitor and request | `server.js:16` |
| GREEN-15 | 🟡 Minor | OpenStreetMap iframe loaded with the page, not on demand | `views/trajet.ejs:16` |

## Accessibility — 19 findings

### A11Y-01 · 🟠 Major · Ride details in light grey: contrast 2.38:1

- **Extract** · [`public/css/style.css:45`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L45)

  ```css
  color: #a8a8a8;
  ```
- **Finding:** The date, price, driver and phone of each ride (#a8a8a8) sit on the page's white background (no background on .trajet, ul or body): 2.38:1, below 4.5:1.
- **Fix:**

  ```css
  color: #666666;
  ```

  #666666 on white gives about 5.7:1.
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Why it holds:** .details uses #a8a8a8 on the default white background (computed 2.38:1), applied to the ride details in views/index.ejs:28.

### A11Y-02 · 🟠 Major · White text on light green button: contrast 2.10:1

- **Extract** · [`public/css/style.css:68`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L68)

  ```css
  background: #8bc34a;
  ```
- **Finding:** The "Réserver" button label (#ffffff on #8bc34a) has a 2.10:1 contrast, below the required 4.5:1. Users with low vision struggle to read it.
- **Fix:**

  ```css
  background: #2e7d32;
  ```

  #2e7d32 is the header green already used in the project; white on it is about 5.1:1.
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Why it holds:** .bouton has white text on #8bc34a (computed 2.10:1), and the "Réserver" link in views/trajet.ejs:14 uses it; #2e7d32 gives about 5.1:1.

### A11Y-03 · 🟠 Major · Focus outline removed on buttons and links

- **Extract** · [`public/css/style.css:76`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L76)

  ```css
  outline: 0;
  ```
- **Finding:** Every link and button loses its focus indicator and nothing replaces it. Keyboard users cannot see where they are on any page.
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

  The white outline keeps the indicator visible on the green header.
- **Rule:** RGAA 10.7 / WCAG 2.4.7
- **Why it holds:** Lines 73-77 set outline: 0 on button, .bouton and a :focus, and no other focus style exists anywhere in the repository.

### A11Y-04 · 🟠 Major · Seat display refreshes every 2 s with no way to pause it

- **Extract** · [`public/js/carte.js:7`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/js/carte.js#L7)

  ```js
  setInterval(function () {
  ```
- **Finding:** The seat dots on views/trajet.ejs update by themselves every 2 seconds, indefinitely, with no pause or stop control. This distracts users with attention or cognitive impairments.
- **Fix:**

  ```js
  var enPause = false;
  var boutonPause = document.getElementById("pause-places");
  boutonPause.addEventListener("click", function () {
    enPause = !enPause;
    boutonPause.setAttribute("aria-pressed", String(enPause));
  });
  setInterval(function () {
    if (enPause) return;
  ```

  Add <button type="button" id="pause-places" aria-pressed="false">Mettre en pause la mise à jour</button> next to #places in trajet.ejs. The rest of the interval body stays unchanged.
- **Rule:** RGAA 13.8 / WCAG 2.2.2
- **Why it holds:** setInterval at line 7 updates the #places dots every 2 s with no end, and trajet.ejs has no pause or stop control.

### A11Y-05 · 🟠 Major · Search fields have no label (placeholder only for the city)

- **Extract** · [`views/index.ejs:9`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L9)

  ```html
  <input type="text" name="ville" value="<%= ville %>" placeholder="Ville de départ">
  ```
- **Finding:** The city field relies on a placeholder that vanishes when typing, and the filter select on line 10 has no label at all. Screen reader users do not know what to enter.
- **Fix:**

  ```html
  <label for="ville">Ville de départ</label>
  <input type="text" id="ville" name="ville" value="<%= ville %>">
  <label for="filtre">Filtrer les trajets</label>
  <select id="filtre" name="filtre">
  ```
- **Rule:** RGAA 11.1 / WCAG 1.3.1 and 3.3.2
- **Why it holds:** Line 9 input has only a placeholder and the select on line 10 has no label, aria-label or title.

### A11Y-06 · 🟠 Major · Login error shown only as an empty red bar

- **Extract** · [`views/index.ejs:19`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L19)

  ```html
  <p class="message-erreur"></p>
  ```
- **Finding:** After a failed login (routes/compte.js:15) the only feedback is a 4px red bar with no text. Screen reader and color-blind users are never told the login failed or why.
- **Fix:**

  ```html
  <p class="message-erreur" role="alert">Connexion impossible : e-mail ou mot de passe incorrect.</p>
  ```

  Remove height: 4px from .message-erreur so the text shows, and add aria-invalid="true" aria-describedby on the fields when erreur is set.
- **Rule:** RGAA 11.10 / WCAG 3.3.1
- **Why it holds:** The error paragraph is empty and styled as a 4px red bar (style.css .message-erreur); compte.js:15 renders it on failed login with no text.

### A11Y-07 · 🟠 Major · No lang attribute on <html> in the shared header

- **Extract** · [`views/partials/entete.ejs:2`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L2)

  ```html
  <html>
  ```
- **Finding:** Screen readers do not know the pages are in French and may read them with the wrong voice and pronunciation. Affects views/index.ejs and views/trajet.ejs.
- **Fix:**

  ```html
  <html lang="fr">
  ```
- **Rule:** RGAA 8.3 / WCAG 3.1.1
- **Why it holds:** Line 2 is a bare <html> with no lang attribute in the shared header that index.ejs and trajet.ejs include; their content is in French.

### A11Y-08 · 🟠 Major · Header navigation links are icons with no accessible name

- **Extract** · [`views/partials/entete.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L16)

  ```html
  <a href="/"><i class="fa-solid fa-car"></i></a>
  ```
- **Finding:** Both main navigation links contain only a Font Awesome icon, so screen readers announce "link" with no destination. Also line 17 (account link). Affects views/index.ejs and views/trajet.ejs.
- **Fix:**

  ```html
  <a href="/" aria-label="Trajets"><i class="fa-solid fa-car" aria-hidden="true"></i></a>
  <a href="/compte" aria-label="Mon compte"><i class="fa-solid fa-user" aria-hidden="true"></i></a>
  ```
- **Rule:** RGAA 6.2 / WCAG 2.4.4
- **Why it holds:** Lines 16-17 are links that contain only an <i> Font Awesome icon, with no text, aria-label or title, so they have no accessible name.

### A11Y-09 · 🟠 Major · Seat updates made by script are not announced

- **Extract** · [`views/trajet.ejs:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L8)

  ```html
  <div class="places" id="places" data-trajet="<%= trajet.id %>">
  ```
- **Finding:** public/js/carte.js:12 changes the seat state every 2 seconds, but the zone has no live region. Screen reader users are not told when seats get taken.
- **Fix:**

  ```html
  <div class="places" id="places" data-trajet="<%= trajet.id %>">
    <% for (let i = 0; i < 4; i++) { %>
      <span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"></span>
    <% } %>
  </div>
  <p id="places-texte" aria-live="polite"><%= trajet.places %> place(s) libre(s) sur 4</p>
  ```

  Keep the dots inside the div. In carte.js, update #places-texte only when d.places actually changes, so the message is not repeated every 2 s.
- **Rule:** RGAA 7.5 / WCAG 4.1.3
- **Why it holds:** carte.js setInterval every 2s rewrites the .place classes inside #places, and the page has no aria-live region or status role.

### A11Y-10 · 🟠 Major · Seat availability shown only by green/red dots

- **Extract** · [`views/trajet.ejs:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L10)

  ```html
  <span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"></span>
  ```
- **Finding:** Empty spans colored green (#4caf50) or red (#e53935) are the only way to know how many seats are free. Screen reader users and color-blind users cannot get this information.
- **Fix:**

  ```html
  <span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>" role="img" aria-label="<%= i < trajet.places ? 'Place libre' : 'Place prise' %>"></span>
  ```

  Better still, also write the count as text ("2 places libres sur 4"); public/js/carte.js line 12 must update that text or the aria-label too.
- **Rule:** RGAA 3.1 / WCAG 1.4.1
- **Why it holds:** The seat spans are empty and only the libre/prise classes (colors) convey availability; no text gives the count anywhere on the page.

### A11Y-11 · 🟠 Major · Map iframe has no title

- **Extract** · [`views/trajet.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L16)

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>
  ```
- **Finding:** Screen readers announce an unnamed frame, so users do not know it holds the campus map.
- **Fix:**

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300" title="Carte du campus de Beaulieu (OpenStreetMap)"></iframe>
  ```
- **Rule:** RGAA 2.1 / WCAG 4.1.2
- **Why it holds:** The iframe on line 16 has no title attribute, so screen readers announce an unnamed frame.

### A11Y-12 · 🟡 Minor · Footer text set to 12px

- **Extract** · [`public/css/style.css:87`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L87)

  ```css
  font-size: 0.75rem;
  ```
- **Finding:** The footer text is 12px with the default base size. Contrast is sufficient, but it is hard to read for people with low vision.
- **Fix:**

  ```css
  font-size: 0.875rem;
  ```
- **Rule:** Good practice (no WCAG criterion)
- **Why it holds:** .pied sets font-size 0.75rem (12px by default) on the footer, and its text is #222 on white, so contrast is sufficient: a minor deviation.

### A11Y-13 · 🟡 Minor · Driver avatar has no alt attribute

- **Extract** · [`views/index.ejs:25`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L25)

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
  ```
- **Finding:** The avatar repeats the driver's first name written next to it, but without alt screen readers may read the file name (e.g. "membre-1.png") for every ride.
- **Fix:**

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" alt="" class="avatar">
  ```
- **Rule:** RGAA 1.2 / WCAG 1.1.1
- **Why it holds:** The avatar img has no alt, and the driver's first name appears next to it on line 28, so it is decorative and needs alt="".

### A11Y-14 · 🟡 Minor · Heading level skipped: h1 followed by h3 in the ride list

- **Extract** · [`views/index.ejs:27`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L27)

  ```html
  <h3><%= t.depart %> → <%= t.arrivee %></h3>
  ```
- **Finding:** Ride titles are h3 directly under the h1, with no h2 for the list. Screen reader users navigating by headings get a broken outline.
- **Fix:**

  ```html
  <h2>Trajets proposés</h2>
  <ul class="trajets">
  ```

  Insert the h2 just before the list on line 22; the h3 ride titles then sit correctly under it.
- **Rule:** RGAA 9.1 / WCAG 1.3.1
- **Why it holds:** The h1 on line 5 is followed directly by the h3 ride titles on line 27; the only h2 ("Se connecter") comes after the list.

### A11Y-15 · 🟡 Minor · "Voir" link text is unclear out of context

- **Extract** · [`views/index.ejs:29`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L29)

  ```html
  <a href="/trajet/<%= t.id %>">Voir</a>
  ```
- **Finding:** In a screen reader's links list, every ride shows up as an identical "Voir" link.
- **Fix:**

  ```html
  <a href="/trajet/<%= t.id %>">Voir le trajet <%= t.depart %> → <%= t.arrivee %></a>
  ```
- **Rule:** RGAA 6.1 / WCAG 2.4.4
- **Why it holds:** Every ride has an identical "Voir" link with no aria-label, so the links cannot be told apart out of context.

### A11Y-16 · 🟡 Minor · Same <title> on every page

- **Extract** · [`views/partials/entete.ejs:6`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L6)

  ```html
  <title>Covoit'Campus</title>
  ```
- **Finding:** The home page and every ride page share the title "Covoit'Campus", so screen reader and tab users cannot tell which page they are on. Affects views/index.ejs and views/trajet.ejs.
- **Fix:**

  ```html
  <title><%= typeof titre !== "undefined" ? titre + " – " : "" %>Covoit'Campus</title>
  ```

  Pass a titre variable from each route, e.g. include("partials/entete", { titre: trajet.depart + " → " + trajet.arrivee }).
- **Rule:** RGAA 8.6 / WCAG 2.4.2
- **Why it holds:** The title is hard-coded as "Covoit'Campus" in the shared partial, and index.ejs and trajet.ejs both include it without passing any variable.

### A11Y-17 · 🟡 Minor · No skip link to the main content

- **Extract** · [`views/partials/entete.ejs:13`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L13)

  ```html
  <header class="entete">
  ```
- **Finding:** Keyboard users must tab through the header links on every page before reaching the content. Affects views/index.ejs and views/trajet.ejs.
- **Fix:**

  ```html
  <a href="#contenu" class="lien-evitement">Aller au contenu</a>
  <header class="entete">
  ```

  Add id="contenu" to <main> in index.ejs and trajet.ejs; the link can be visually hidden until it gets focus.
- **Rule:** RGAA 12.7 / WCAG 2.4.1
- **Why it holds:** The header, with its logo and two nav links, comes before <main> and there is no skip link in the partial or in the pages, whose <main> has no id.

### A11Y-18 · 🟡 Minor · "Réserver" action is a link with href="#" instead of a button

- **Extract** · [`views/trajet.ejs:14`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L14)

  ```html
  <a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">Réserver</a>
  ```
- **Finding:** The page's main action is announced as a link, so screen reader users expect navigation, not a booking. It also does not respond to the Space key like a button.
- **Fix:**

  ```html
  <button type="button" class="bouton" onclick="reserver(<%= trajet.id %>)">Réserver</button>
  ```
- **Rule:** RGAA 7.1 / WCAG 4.1.2
- **Severity revised by the review:** 🟠 Major → 🟡 Minor
- **Why it holds:** The link with href="#" and onclick still works with Enter and has a name, so the action is usable; the wrong role only misleads users and does not block them.

### A11Y-19 · 🟡 Minor · First-name field has no autocomplete

- **Extract** · [`views/trajet.ejs:28`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L28)

  ```html
  <input type="text" id="auteur" name="auteur">
  ```
- **Finding:** The field asks for the user's first name but the browser cannot fill it in, which slows down users with motor or cognitive impairments.
- **Fix:**

  ```html
  <input type="text" id="auteur" name="auteur" autocomplete="given-name">
  ```
- **Rule:** RGAA 11.13 / WCAG 1.3.5
- **Why it holds:** The input labelled "Votre prénom" has no autocomplete attribute; given-name is the right token.

## Security — 24 findings

### SEC-01 · 🔴 Critical · Secrets committed in .env (live geocoding API key, session secret)

- **Extract** · [`.env:3`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/.env#L3)

  ```ini
  GEOCODAGE_CLE=gk_live_7Hq2mX9vR4tL8cW1nB6zP3sD0fJ5yK2a
  ```
- **Finding:** .gitignore does not exclude .env, so the live API key and the session secret (line 2) are in the repository. Anyone with read access can use the key or forge session cookies.
- **Fix:**

  ```sh
  git rm --cached .env && echo ".env" >> .gitignore
  ```

  Rotate both secrets: they stay in the git history. Commit a .env.example with empty values instead.
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Why it holds:** .env holds a live geocoding key (used in routes/trajets.js:10) and the session secret (server.js:14), and .gitignore only excludes node_modules/.

### SEC-02 · 🔴 Critical · IDOR: any logged-in user can change another member's profile

- **Extract** · [`routes/compte.js:29`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L29)

  ```js
  db.run("UPDATE membres SET prenom = ?, telephone = ? WHERE id = ?",
  ```
- **Finding:** The handler only checks that a session exists, then updates the member whose id is in the URL. Any member can rewrite the name and phone of any other member.
- **Fix:**

  ```js
  router.post("/:id/profil", function (req, res, next) {
    if (!req.session.membre) return res.redirect("/");
    if (Number(req.params.id) !== req.session.membre.id) return res.status(403).send("Accès refusé");
    db.run("UPDATE membres SET prenom = ?, telephone = ? WHERE id = ?",
      [String(req.body.prenom || ""), String(req.body.telephone || ""), req.session.membre.id], function (err) {
        if (err) return next(err);
        res.redirect("/");
      });
  });
  ```
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Why it holds:** The handler only checks that a session exists, then updates membres WHERE id = req.params.id, with no ownership check, so any member can edit any profile.

### SEC-03 · 🔴 Critical · SQL injection through the "ville" search parameter

- **Extract** · [`routes/trajets.js:18`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L18)

  ```js
  "WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";
  ```
- **Finding:** req.query.ville is concatenated into the query. An anonymous visitor can UNION SELECT the membres table and read every email, password hash and reset token.
- **Fix:**

  ```js
  const sql = "SELECT t.*, m.prenom, m.telephone, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
    "WHERE t.depart LIKE ? ORDER BY t.date";
  db.all(sql, ["%" + String(ville) + "%"], async function (err, lignes) {
  ```

  Replaces lines 17-19; the callback body stays the same.
- **Rule:** OWASP A03:2021 – Injection
- **Why it holds:** ville is concatenated into the SQL string at line 18, so a UNION can read the membres table. The proposed fix drops m.telephone, which views/index.ejs line 28 displays.

### SEC-04 · 🔴 Critical · eval() on a query-string parameter: remote code execution

- **Extract** · [`routes/trajets.js:23`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L23)

  ```js
  liste = lignes.filter(function (trajet) { return eval(req.query.filtre); });
  ```
- **Finding:** Any anonymous visitor can send ?filtre=require('child_process').execSync(...) and run arbitrary code on the server. The select options in the form are only a client-side suggestion.
- **Fix:**

  ```js
  const FILTRES = {
    "prix-max-3": function (trajet) { return trajet.prix <= 3; },
    "places-min-2": function (trajet) { return trajet.places >= 2; },
  };
  if (req.query.filtre && FILTRES[req.query.filtre]) {
    liste = lignes.filter(FILTRES[req.query.filtre]);
  }
  ```

  Replaces lines 22-24. Change the option values in views/index.ejs to "prix-max-3" and "places-min-2".
- **Rule:** OWASP A03:2021 – Injection
- **Why it holds:** Line 23 runs eval(req.query.filtre) on an unauthenticated GET route. The values in views/index.ejs are only client-side suggestions, so anyone can run code on the server.

### SEC-05 · 🔴 Critical · Project root served as static files: .env, database and source code downloadable

- **Extract** · [`server.js:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L12)

  ```js
  app.use(express.static(__dirname));
  ```
- **Finding:** Anyone can fetch /.env (session secret, geocoding API key), /covoit.db (all members, emails, phones, password hashes, reset tokens) and /routes/*.js.
- **Fix:**

  ```js
  const path = require("path");
  app.use("/public", express.static(path.join(__dirname, "public")));
  ```

  Templates already reference /public/..., so only the public folder needs to be served. Rotate the secrets and reset passwords after the fix.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Why it holds:** express.static(__dirname) serves /covoit.db (db.js line 3: emails, phones, password hashes, reset tokens) and /routes/*.js; /.env itself is blocked by default dotfiles "ignore".

### SEC-06 · 🔴 Critical · Stored XSS: comment text rendered without escaping

- **Extract** · [`views/trajet.ejs:22`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L22)

  ```html
  <p><%- c.texte %></p>
  ```
- **Finding:** Anyone can post a comment holding a script that runs for every visitor of the trip page. The session cookie is not HttpOnly, so the script can steal sessions.
- **Fix:**

  ```html
  <p><%= c.texte %></p>
  ```
- **Rule:** OWASP A03:2021 – Injection
- **Why it holds:** The POST /trajet/:id/commentaire route stores req.body.texte raw, the view prints it unescaped with <%-, and server.js sets httpOnly: false on the session cookie.

### SEC-07 · 🟠 Major · Vulnerable axios 0.27.2 (SSRF, credential leakage, CSRF)

- **Extract** · [`package.json:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L10)

  ```json
  "axios": "0.27.2",
  ```
- **Finding:** npm audit rates it high (SSRF via absolute URL, NO_PROXY bypass, prototype pollution gadget). It also pulls form-data with a critical flaw. It is used to call the geocoding API with the secret key.
- **Fix:**

  ```json
  "axios": "^1.22.0",
  ```

  Major version bump: check the call in routes/trajets.js:9 still works.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Why it holds:** axios 0.27.2 is pinned at line 10, and npm audit reports it high and fixed in 1.22.0. It is used in routes/trajets.js:9 with the geocoding key.

### SEC-08 · 🟠 Major · Vulnerable ejs 3.1.6 (template injection)

- **Extract** · [`package.json:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L12)

  ```json
  "ejs": "3.1.6",
  ```
- **Finding:** npm audit rates it critical: template injection to code execution and missing pollution protection. The current render calls do not pass request objects, which limits exposure today.
- **Fix:**

  ```json
  "ejs": "^3.1.10",
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Why it holds:** ejs 3.1.6 is pinned, and npm audit reports it critical with a fix in 3.1.10. The render calls pass no raw request objects, so major fits.

### SEC-09 · 🟠 Major · Vulnerable express 4.17.1 (open redirect, XSS in redirect, body-parser/qs/path-to-regexp DoS)

- **Extract** · [`package.json:13`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L13)

  ```json
  "express": "4.17.1",
  ```
- **Finding:** npm audit rates it high. Its body-parser, qs and path-to-regexp versions allow denial of service on public routes, and res.redirect is used with URL input (routes/trajets.js:47).
- **Fix:**

  ```json
  "express": "^4.22.3",
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Why it holds:** express 4.17.1 is pinned, and npm audit reports it high (redirect XSS, open redirect, body-parser/qs/path-to-regexp) with a fix in 4.22.3. res.redirect builds its URL from req.params at trajets.js:47.

### SEC-10 · 🟠 Major · Vulnerable moment 2.29.3 (ReDoS, path traversal via locale)

- **Extract** · [`package.json:15`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L15)

  ```json
  "moment": "2.29.3",
  ```
- **Finding:** npm audit rates it high: inefficient regular expression on long date strings and path traversal through a crafted locale name. It parses trip dates on the home page.
- **Fix:**

  ```json
  "moment": "^2.31.0",
  ```

  moment is in maintenance mode; consider Intl.DateTimeFormat, which Node already provides.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Why it holds:** moment 2.29.3 is pinned, and npm audit reports it high (ReDoS, path traversal) with a fix in 2.31.0. It parses trip dates in trajets.js:27.

### SEC-11 · 🟠 Major · Vulnerable sqlite3 5.0.2 (code execution via object coercion, DoS, vulnerable build chain)

- **Extract** · [`package.json:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L16)

  ```json
  "sqlite3": "5.0.2",
  ```
- **Finding:** npm audit rates it high: crafted objects bound as parameters can crash or run code. express.urlencoded({ extended: true }) lets clients send objects in req.body to bound queries. It also pulls critical tar, request and form-data.
- **Fix:**

  ```json
  "sqlite3": "^5.1.7",
  ```

  Also switch to express.urlencoded({ extended: false }) and convert bound values with String().
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Why it holds:** sqlite3 5.0.2 is pinned, and npm audit reports it high. server.js:11 sets extended:true and req.body values are bound in trajets.js:46 and compte.js:12/30.

### SEC-12 · 🟠 Major · Passwords hashed with unsalted SHA-1

- **Extract** · [`routes/compte.js:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L8)

  ```js
  return crypto.createHash("sha1").update(mdp).digest("hex");
  ```
- **Finding:** SHA-1 is fast and unsalted. Once the database leaks (it is downloadable today), most passwords can be cracked in minutes with rainbow tables or a GPU.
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
    db.get("SELECT * FROM membres WHERE email = ?", [req.body.email],
      function (err, membre) {
        if (err) return next(err);
        if (!membre || !verifier(req.body.mdp || "", membre.mot_de_passe)) {
          return res.status(401).render("index", { trajets: [], ville: "", erreur: true });
        }
        req.session.membre = membre;
        res.redirect("/");
      });
  });
  ```

  Login must then load the member by email only and call verifier(). Existing SHA-1 hashes need a migration (rehash at next login or forced reset).
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Why it holds:** hacher() uses unsalted SHA-1, and login compares hashes in SQL. The proposed salted hacher alone would break login, so the login route is adapted in the fix.

### SEC-13 · 🟠 Major · No rate limit on login and password reset

- **Extract** · [`routes/compte.js:11`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L11)

  ```js
  router.post("/connexion", function (req, res, next) {
  ```
- **Finding:** Unlimited login attempts allow password brute force. The reset route (line 21) can be called endlessly to overwrite tokens or flood users.
- **Fix:**

  ```js
  const rateLimit = require("express-rate-limit");
  const limiteAuth = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });

  router.post("/connexion", limiteAuth, function (req, res, next) {
  ```

  Apply limiteAuth to /mot-de-passe-oublie as well.

  > ⚠️ **New dependency:** this fix adds `express-rate-limit` to the project.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Why it holds:** No rate limiting exists anywhere in the repo (search found no rateLimit), so login and reset can be called without limit.

### SEC-14 · 🟠 Major · Session fixation and full member row (password hash) stored in session

- **Extract** · [`routes/compte.js:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L16)

  ```js
  req.session.membre = membre;
  ```
- **Finding:** The session id is not renewed at login, so a planted pre-login id becomes authenticated. The whole row, including password hash and reset token, is kept in session and passed to every template (server.js:21).
- **Fix:**

  ```js
  req.session.regenerate(function (err) {
    if (err) return next(err);
    req.session.membre = { id: membre.id, prenom: membre.prenom };
    res.redirect("/");
  });
  ```

  Replaces lines 16-17.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Why it holds:** Login never calls session.regenerate and stores the full SELECT * row (hash, token), which server.js:21 exposes to every template via res.locals.

### SEC-15 · 🟠 Major · Anonymous comments with free author name and no input validation

- **Extract** · [`routes/trajets.js:44`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L44)

  ```js
  router.post("/trajet/:id/commentaire", function (req, res) {
  ```
- **Finding:** Anyone, without logging in, can post on any trip under any name, impersonating members. Body fields are not type- or length-checked, and the database error is ignored.
- **Fix:**

  ```js
  router.post("/trajet/:id/commentaire", function (req, res, next) {
    if (!req.session.membre) return res.status(401).send("Connexion requise");
    const texte = typeof req.body.texte === "string" ? req.body.texte.trim() : "";
    if (!texte || texte.length > 1000) return res.status(400).send("Commentaire invalide");
    db.run("INSERT INTO commentaires (trajet_id, auteur, texte) VALUES (?, ?, ?)",
      [Number(req.params.id), req.session.membre.prenom, texte], function (err) {
        if (err) return next(err);
        res.redirect("/trajet/" + Number(req.params.id));
      });
  });
  ```

  The author name now comes from the session; remove the "auteur" field from the form.
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Why it holds:** The POST route has no session check, takes auteur from the body and ignores the DB error. The session sets req.session.membre in compte.js, so the fix works with existing code.

### SEC-16 · 🟠 Major · Hardcoded fallback session secret

- **Extract** · [`server.js:14`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L14)

  ```js
  secret: process.env.SESSION_SECRET || "cov************",
  ```
- **Finding:** If SESSION_SECRET is missing, the app signs session cookies with a secret that is public in the code. The value is also short and guessable.
- **Fix:**

  ```js
  if (!process.env.SESSION_SECRET) throw new Error("SESSION_SECRET manquant");
  // in the session options:
    secret: process.env.SESSION_SECRET,
  ```

  Generate the secret with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))".
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Why it holds:** Fallback secret is hardcoded, and .env sets SESSION_SECRET to the same public value "cov************", so session cookies can be forged.

### SEC-17 · 🟠 Major · Session cookie readable by JavaScript, sent over HTTP, no SameSite (CSRF)

- **Extract** · [`server.js:17`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L17)

  ```js
  cookie: { secure: false, httpOnly: false },
  ```
- **Finding:** httpOnly: false lets XSS steal the session. secure: false sends it in clear. With no sameSite and no CSRF token, other sites can post to /compte/:id/profil and /trajet/:id/commentaire as the user.
- **Fix:**

  ```js
  name: "covoit.sid",
  cookie: { secure: true, httpOnly: true, sameSite: "lax", maxAge: 2 * 60 * 60 * 1000 },
  ```

  Behind a proxy, add app.set("trust proxy", 1). Also set resave: false and saveUninitialized: false.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Why it holds:** Cookie options set httpOnly: false and secure: false with no sameSite, and the POST routes such as /trajet/:id/commentaire have no CSRF token.

### SEC-18 · 🟠 Major · Drivers' phone numbers and emails exposed to anonymous visitors

- **Extract** · [`views/index.ejs:28`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L28)

  ```html
  <p class="details"><%= t.dateLisible %> · <%= t.prix %> € · <%= t.prenom %> · <%= t.telephone %></p>
  ```
- **Finding:** The public home page prints every driver's phone number to anyone, logged in or not. The query (routes/trajets.js:17) also loads emails without need.
- **Fix:**

  ```html
  <p class="details"><%= t.dateLisible %> · <%= t.prix %> € · <%= t.prenom %><% if (membre) { %> · <%= t.telephone %><% } %></p>
  ```

  Better: show the phone only to passengers with a reservation, and drop m.email from the SELECT.
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Why it holds:** The GET / route has no authentication and renders t.telephone for every ride; the SELECT also loads m.email. res.locals.membre (server.js:21) makes the fix valid.

### SEC-19 · 🟠 Major · CDN script and stylesheets loaded without Subresource Integrity

- **Extract** · [`views/partials/entete.ejs:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L10)

  ```html
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  ```
- **Finding:** If unpkg or cdnjs is compromised, modified code runs on every page with the user's session. Also lines 7 and 8 (stylesheets).
- **Fix:**

  ```html
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
  ```

  Add integrity and crossorigin to the two <link> tags too, with hashes from the official Leaflet and cdnjs pages, or self-host the files.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Why it holds:** The unpkg script (line 10) and the unpkg and cdnjs stylesheets (lines 7-8) have no integrity attribute; exploiting this requires the CDN to be compromised.

### SEC-20 · 🟡 Minor · No lockfile committed

- **Extract** · [`package.json:9`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L9)

  ```json
  "dependencies": {
  ```
- **Finding:** Without package-lock.json, transitive versions are not pinned or integrity-checked. Each install can pull different, possibly compromised, packages.
- **Fix:**

  ```sh
  npm install && git add package-lock.json
  ```

  Use npm ci in deployment.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Why it holds:** The repository has no package-lock.json, npm-shrinkwrap.json or yarn.lock, so transitive versions are not pinned or integrity-checked.

### SEC-21 · 🟡 Minor · Outdated express-session 1.17.0 (vulnerable cookie, on-headers)

- **Extract** · [`package.json:14`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L14)

  ```json
  "express-session": "1.17.0",
  ```
- **Finding:** npm audit rates it low, through its cookie and on-headers dependencies.
- **Fix:**

  ```json
  "express-session": "^1.19.0",
  ```
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Why it holds:** express-session 1.17.0 is pinned, and npm audit reports it low through cookie and on-headers, with a fix in 1.19.0.

### SEC-22 · 🟡 Minor · Password reset token generated with Math.random

- **Extract** · [`routes/compte.js:22`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L22)

  ```js
  const jeton = Math.random().toString(36).slice(2, 10);
  ```
- **Finding:** The 8-character token comes from a predictable generator and has no expiry. An attacker can guess it and take over the account of any member.
- **Fix:**

  ```js
  const jeton = crypto.randomBytes(32).toString("hex");
  ```

  Store only a hash of the token with an expiry date (e.g. 30 minutes) and invalidate it after use.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Severity revised by the review:** 🟠 Major → 🟡 Minor
- **Why it holds:** The token comes from Math.random with no expiry, but no route in the repo consumes jeton_reinit, so account takeover is not currently possible.

### SEC-23 · 🟡 Minor · No security headers (CSP, X-Frame-Options, HSTS)

- **Extract** · [`server.js:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L8)

  ```js
  const app = express();
  ```
- **Finding:** No helmet or equivalent: no CSP to limit XSS impact, pages can be framed (clickjacking), and X-Powered-By reveals Express.
- **Fix:**

  ```js
  const helmet = require("helmet");
  const app = express();
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        "script-src": ["'self'", "https://unpkg.com"],
        "script-src-attr": ["'unsafe-inline'"],
        "style-src": ["'self'", "https://unpkg.com", "https://cdnjs.cloudflare.com"],
        "img-src": ["'self'", "data:", "https://*.tile.openstreetmap.org", "https://tile.openstreetmap.org"],
        "frame-src": ["https://www.openstreetmap.org"],
        "font-src": ["'self'", "https://cdnjs.cloudflare.com"],
      },
    },
  }));
  ```

  Remove 'unsafe-inline' once the inline onclick in views/trajet.ejs:14 is moved to carte.js.

  > ⚠️ **New dependency:** this fix adds `helmet` to the project.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Why it holds:** No helmet or header middleware exists; the proposed CSP keeps helmet's default script-src-attr 'none', which would break the inline onclick in trajet.ejs:14.

### SEC-24 · 🟡 Minor · No error handler: stack traces sent to the client

- **Extract** · [`server.js:26`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L26)

  ```js
  app.use("/compte", compte);
  ```
- **Finding:** Routes call next(err) and the default Express handler prints the full stack when NODE_ENV is not "production", which the start script never sets. SQL errors from the injectable search leak paths and query details.
- **Fix:**

  ```js
  app.use("/compte", compte);
  app.use(function (err, req, res, next) {
    console.error(err);
    res.status(500).send("Une erreur est survenue.");
  });
  ```
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Why it holds:** Routes call next(err) and no error handler is defined. The start script "node server.js" never sets NODE_ENV, so Express's default handler sends stack traces.

## Green IT — 15 findings

### GREEN-01 · 🔴 Critical · Geocoding API called once per trip on every home page request, result never used

- **Extract** · [`routes/trajets.js:26`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L26)

  ```js
  trajet.position = await coordonnees(trajet.depart);
  ```
- **Finding:** Each home page view makes one external HTTP call per listed trip, one after the other, with no cache. trajet.position is never read by any template or script.
- **Fix:**

  ```js
  for (const trajet of liste) {
    trajet.dateLisible = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(trajet.date));
  }
  ```

  Remove the geocoding call. If coordinates are needed later, store them in the trajets table when the trip is created.
- **Rule:** RGESN 6.5 / CNUMR BP 021
- **Why it holds:** The loop awaits one external geocoding call per trip on every home page request. A repository search finds 'position' read nowhere: not in the templates or carte.js.

### GREEN-02 · 🔴 Critical · 3.25 MB PNG hero image on the home page

- **Extract** · [`views/index.ejs:4`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L4)

  ```html
  <img src="/public/img/campus.png" alt="Parking du campus de Beaulieu au petit matin">
  ```
- **Finding:** public/img/campus.png is a 1700×900 photo stored as PNG (3.25 MB). It accounts for most of the 4.47 MB home page. As WebP or AVIF, with srcset, it would be about 100–200 kB. It also has no width/height.
- **Fix:**

  ```html
  <img src="/public/img/campus-1200.webp" srcset="/public/img/campus-800.webp 800w, /public/img/campus-1200.webp 1200w, /public/img/campus-1700.webp 1700w" sizes="100vw" width="1700" height="900" alt="Parking du campus de Beaulieu au petit matin">
  ```

  Export campus.png to WebP (quality ~75) at 800, 1200 and 1700 px wide, then delete the PNG.
- **Rule:** RGESN 5.1 / CNUMR BP 080
- **Why it holds:** public/img/campus.png is a 3.25 MB, 1700×900 PNG photo loaded on every visit to the home page, with no srcset and no dimensions.

### GREEN-03 · 🔴 Critical · 700×700 PNG avatars (0.84–1.22 MB each) displayed at 48×48 px in the trip list

- **Extract** · [`views/index.ejs:25`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L25)

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
  ```
- **Finding:** Avatars are 700×700 PNG files (membre-1 1.05 MB, membre-2 1.22 MB, membre-3 840 kB). .avatar shows them at 48 px, about 14.6× too large. That is about 1 MB per listed trip. views/trajet.ejs:4 also loads one with no display size set.
- **Fix:**

  ```html
  <img src="/public/img/avatars/<%= t.avatar.replace(/\.png$/, '-96.webp') %>" width="48" height="48" loading="lazy" alt="" class="avatar">
  ```

  Generate 96×96 WebP avatars (a few kB each). On trajet.ejs, use a 2× copy of the displayed size with width/height.
- **Rule:** RGESN 5.1 / CNUMR BP 034
- **Why it holds:** The avatars are 700×700 PNG files of 0.84 to 1.22 MB each, shown at 48px by .avatar in style.css, so the waste grows with each ride listed.

### GREEN-04 · 🟠 Major · Seat polling every 2 s that never stops, even when the tab is hidden

- **Extract** · [`public/js/carte.js:7`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/js/carte.js#L7)

  ```js
  setInterval(function () {
  ```
- **Finding:** Every open trip page sends one request and one DB query every 2 s, with no end. There is no clearInterval and no document.hidden check, even though seat counts change rarely.
- **Fix:**

  ```js
  var minuteur = setInterval(function () {
    if (document.hidden) return;
    fetch("/api/places/" + zonePlaces.dataset.trajet)
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var points = zonePlaces.querySelectorAll(".place");
        points.forEach(function (p, i) { p.className = i < d.places ? "place libre" : "place prise"; });
      });
  }, 60000);
  window.addEventListener("pagehide", function () { clearInterval(minuteur); });
  ```

  Refresh once a minute, only when the tab is visible. Better still, refresh only after the user's own reservation.
- **Rule:** RGESN 6.3 / CNUMR BP 041
- **Severity revised by the review:** 🔴 Critical → 🟠 Major
- **Why it holds:** The 2 s fetch polling never stops and has no clearInterval or document.hidden check, but each small JSON request is not megabytes of waste, so major rather than critical.

### GREEN-05 · 🟠 Major · Home page lists every trip with no limit, extra columns and a leading-wildcard LIKE

- **Extract** · [`routes/trajets.js:17`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L17)

  ```js
  const sql = "SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
  ```
- **Finding:** All trips, past ones included, are read and rendered with no LIMIT. Each one adds an avatar and, today, a geocoding call. m.email is never shown, and LIKE '%…%' prevents any index use.
- **Fix:**

  ```js
  const sql = "SELECT t.id, t.depart, t.arrivee, t.date, t.prix, t.places, m.prenom, m.telephone, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
    "WHERE t.depart LIKE ? AND t.date >= datetime('now') ORDER BY t.date LIMIT 20 OFFSET ?";
  ```

  Pass [ville + "%", page * 20] as parameters to db.all and add pagination links. Index trajets(date).
- **Rule:** RGESN 4.3 / CNUMR BP 072
- **Why it holds:** The query has no LIMIT, uses a leading-wildcard LIKE and selects m.email, which index.ejs never displays. The fix keeps telephone and avatar, which the template uses.

### GREEN-06 · 🟠 Major · Full Font Awesome stylesheet and fonts loaded on every page for two icons

- **Extract** · [`views/partials/entete.ejs:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L8)

  ```html
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css">
  ```
- **Finding:** all.css (non-minified, every icon) and its web fonts are downloaded from a third CDN on every page. Only fa-car and fa-user are used (lines 16-17).
- **Fix:**

  ```html
  <a href="/" aria-label="Trajets"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M5 11l1.5-4.5h11L19 11v6h-2v2h-2v-2H9v2H7v-2H5zm2.5 3a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm9 0a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM7 10h10l-1-3H8z"/></svg></a>
  <a href="/compte" aria-label="Mon compte"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 12a5 5 0 100-10 5 5 0 000 10zm0 2c-4 0-8 2-8 5v3h16v-3c0-3-4-5-8-5z"/></svg></a>
  ```

  Remove the link on line 8 and inline the two SVG icons instead.
- **Rule:** RGESN 2.1 / CNUMR BP 030
- **Why it holds:** Every page loads the non-minified Font Awesome all.css and its webfont from cdnjs, while only fa-car and fa-user are used (lines 16-17).

### GREEN-07 · 🟠 Major · Leaflet loaded on every page, render-blocking, for a map that is hidden

- **Extract** · [`views/partials/entete.ejs:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L10)

  ```html
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  ```
- **Finding:** Every page loads the non-minified leaflet.js (in the head, with no defer) and leaflet.css (line 7). It only feeds the #carte-fond map, which is display: none (style.css:21). carte.js:2-3 still creates that map and its tile layer.
- **Fix:**

  ```html
    <title>Covoit'Campus</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css">
    <link rel="stylesheet" href="/public/css/style.css">
  </head>
  ```

  Delete lines 7 and 10 here, the #carte-fond div (line 20), lines 2-3 of carte.js and the .carte-fond rule.
- **Rule:** RGESN 2.1 / CNUMR BP 007
- **Why it holds:** leaflet.js is render-blocking in <head> and leaflet.css loads on every page, only to feed #carte-fond, which style.css:22 hides. dist/leaflet.js is already minified.

### GREEN-08 · 🟡 Minor · No index on commentaires.trajet_id

- **Extract** · [`db.js:11`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/db.js#L11)

  ```js
  db.run(`CREATE TABLE IF NOT EXISTS commentaires (id INTEGER PRIMARY KEY, trajet_id INTEGER, auteur TEXT, texte TEXT)`);
  ```
- **Finding:** Every trip page runs SELECT * FROM commentaires WHERE trajet_id = ? (routes/trajets.js:38) with no LIMIT. Without an index, that is a full table scan that grows with all comments.
- **Fix:**

  ```js
  db.run(`CREATE TABLE IF NOT EXISTS commentaires (id INTEGER PRIMARY KEY, trajet_id INTEGER, auteur TEXT, texte TEXT)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_commentaires_trajet ON commentaires (trajet_id)`);
  ```

  Also add ORDER BY id DESC LIMIT 50 to the query in routes/trajets.js:38.
- **Rule:** RGESN 4.3 / CNUMR BP 072
- **Why it holds:** The repository has no CREATE INDEX, and routes/trajets.js:38 filters commentaires by trajet_id, so each trip page scans the whole table.

### GREEN-09 · 🟡 Minor · Full page reload after a reservation

- **Extract** · [`public/js/carte.js:18`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/js/carte.js#L18)

  ```js
  fetch("/api/reserver/" + id, { method: "POST" }).then(function () { location.reload(); });
  ```
- **Finding:** After booking, the whole page is downloaded again (HTML, styles, avatar, OSM iframe) just to update the seat dots.
- **Fix:**

  ```js
  fetch("/api/reserver/" + id, { method: "POST" })
    .then(function () { return fetch("/api/places/" + id); })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      zonePlaces.querySelectorAll(".place").forEach(function (p, i) { p.className = i < d.places ? "place libre" : "place prise"; });
    });
  ```
- **Rule:** CNUMR BP 041
- **Why it holds:** reserver() calls location.reload() after the POST, which reloads the HTML and the OSM iframe just to update the seat dots.

### GREEN-10 · 🟡 Minor · axios imported for a single GET request

- **Extract** · [`routes/trajets.js:2`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L2)

  ```js
  const axios = require("axios");
  ```
- **Finding:** axios and its dependencies are installed for one call (line 9). Native fetch in Node.js 18+ is enough.
- **Fix:**

  ```js
  async function coordonnees(adresse) {
    const url = new URL(process.env.GEOCODAGE_URL);
    url.search = new URLSearchParams({ q: adresse, key: process.env.GEOCODAGE_CLE });
    const data = await (await fetch(url)).json();
    return data.resultats[0];
  }
  ```

  Remove axios from package.json. The function can go entirely if the unused geocoding call is dropped.
- **Rule:** RGESN 2.2 / CNUMR BP 023
- **Why it holds:** axios is used only for the single GET at line 9. Native fetch with URLSearchParams does the same job in Node 18+.

### GREEN-11 · 🟡 Minor · moment imported for a single date format

- **Extract** · [`routes/trajets.js:3`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L3)

  ```js
  const moment = require("moment");
  ```
- **Finding:** moment (heavy, in maintenance mode) is used once, at line 27. Intl.DateTimeFormat is built into Node.js and does the same job.
- **Fix:**

  ```js
  const formatDate = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  ```

  Use formatDate.format(new Date(trajet.date)) at line 27 and remove moment from package.json.
- **Rule:** RGESN 2.2 / CNUMR BP 023
- **Why it holds:** moment is used only once, at line 27, to format a date. Built-in Intl.DateTimeFormat can produce an equivalent format.

### GREEN-12 · 🟡 Minor · No HTTP compression of responses

- **Extract** · [`server.js:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L8)

  ```js
  const app = express();
  ```
- **Finding:** No compression middleware and no reverse proxy config in the repo. HTML, CSS, JS and JSON responses are sent uncompressed.
- **Fix:**

  ```js
  const compression = require("compression");
  const app = express();
  app.use(compression());
  ```

  Or enable gzip/brotli on the reverse proxy if one is used in production.

  > ⚠️ **New dependency:** this fix adds `compression` to the project.
- **Rule:** RGESN 6.2 / CNUMR BP 078
- **Severity revised by the review:** 🟠 Major → 🟡 Minor
- **Why it holds:** There is no compression middleware, but the local text assets are tiny (style.css 1.1 kB, carte.js 748 B) and the heavy PNGs are not compressible, so the gain is low.

### GREEN-13 · 🟡 Minor · Static files served without a cache lifetime

- **Extract** · [`server.js:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L12)

  ```js
  app.use(express.static(__dirname));
  ```
- **Finding:** express.static has no maxAge, so browsers revalidate every image, CSS and JS file on each visit. That includes the multi-MB images.
- **Fix:**

  ```js
  app.use("/public", express.static(__dirname + "/public", { maxAge: "30d" }));
  ```

  Serve only the public folder. Use versioned file names if assets change often.
- **Rule:** RGESN 6.1 / CNUMR BP 079
- **Severity revised by the review:** 🟠 Major → 🟡 Minor
- **Why it holds:** There is no maxAge, so every asset is revalidated, but express.static sends ETag/Last-Modified and the multi-MB images come back as 304 rather than a full download, so the impact is limited.

### GREEN-14 · 🟡 Minor · A session is created and rewritten for every visitor and request

- **Extract** · [`server.js:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L16)

  ```js
  saveUninitialized: true,
  ```
- **Finding:** With saveUninitialized and resave (line 15) true, each anonymous visitor or bot gets a stored session that is rewritten on every request. The default MemoryStore keeps them in RAM with no expiry.
- **Fix:**

  ```js
  resave: false,
  saveUninitialized: false,
  ```

  Also set cookie.maxAge, and use a persistent store with expiry in production.
- **Rule:** RGESN 6.5 / CNUMR BP 069
- **Why it holds:** resave: true and saveUninitialized: true are set, with no store and no cookie maxAge, so every visitor gets a MemoryStore session that is rewritten on each request.

### GREEN-15 · 🟡 Minor · OpenStreetMap iframe loaded with the page, not on demand

- **Extract** · [`views/trajet.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L16)

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>
  ```
- **Finding:** Each trip page loads a full third-party map page (its own scripts and tiles) right away. It sits below the reservation button and shows a fixed area that is the same for every trip.
- **Fix:**

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300" loading="lazy" title="Carte du campus de Beaulieu"></iframe>
  ```

  Better: replace it with a static image or a link to the map, loaded only on click.
- **Rule:** RGESN 4.1 / CNUMR BP 036
- **Why it holds:** The third-party OSM embed iframe has no loading="lazy" and shows the same fixed bbox on every trip page, below the main content.

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` (current files and git history), `semgrep` (static analysis) and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.


### Agent summaries

<details><summary>Accessibility</summary>

I recorded 19 accessibility findings: 12 major and 7 minor. None is critical, but on the ride page, screen reader users can't tell how many seats are free.

**Main problems (major)**
- **Shared header** (`entete.ejs`, used by both pages): `<html>` has no `lang`, so screen readers don't know the pages are in French. The two navigation links are icons with no name.
- **Focus outline removed** (`style.css`): it is removed on every link and button and nothing replaces it. Keyboard users can't see where they are.
- **Text contrast too low:**
  - "Réserver" button: white on light green, 2.10:1.
  - Ride details (date, price, driver, phone): grey on the page's white background, 2.38:1. I checked that no parent element sets a different background.
  - Both are below the required 4.5:1.
- **Home page:** the city search field is labelled only by its placeholder, and the filter list has no label at all. A failed login shows only an empty 4 px red bar, with no text and no announcement.
- **Ride page:**
  - Free and taken seats are shown only as green or red dots.
  - `carte.js` refreshes the seats every 2 seconds. The changes are not announced to screen readers, and there is no way to pause them (two separate findings).
  - "Réserver", the page's main action, is a link with `href="#"` instead of a button.
  - The map frame has no title.

**Minor problems**
- Both pages have the same `<title>`, and there is no skip link.
- The home page jumps from h1 to h3, the driver photo has no `alt`, and the link text "Voir" is unclear on its own.
- The first-name field has no `autocomplete`, and the footer text is 12 px.

**Checked and fine:** the login form fields are labelled and have `autocomplete`, the campus photo's `alt` makes sense, the logo link has a name, and the ride page avatar is correctly marked as decorative. Zoom is not blocked, the landmarks (`header`, `nav`, `main`, `footer`) are present, and there is a single h1 per page. The Leaflet map container is hidden (`display: none`), so it doesn't affect accessibility.

**What I could not check without a browser:**
- **Header icon sizes:** they may fall under the 24 × 24 px minimum, but the space between them probably makes up for it. Not reported.
- **Ride page after "Réserver":** the page reloads with no confirmation, so it needs testing with a screen reader.
- **Map frame:** the keyboard behaviour inside the OpenStreetMap frame.
- **Seat dots:** the green dot is 2.78:1 against white, below 3:1. I didn't report this separately, because once the seats are written out as text the colour no longer carries the information.

</details>

<details><summary>Security</summary>

I recorded 24 security findings: 6 critical, 15 major and 3 minor. Six of them let anyone take over the server, read the whole database or hijack sessions with no special access.

**Critical**
- **Whole project folder is downloadable** (`server.js:12`): the app serves its own root folder. Anyone can download `.env`, the `covoit.db` database and the source code. The fix serves only `/public`.
- **Remote code execution** (`routes/trajets.js:23`): the search filter `req.query.filtre` goes straight into `eval()`. An anonymous visitor can run any code on the server.
- **SQL injection** (`routes/trajets.js:18`): the `ville` search field is pasted into the SQL query. An attacker can read every member's email, password hash and reset token.
- **Stored XSS** (`views/trajet.ejs:22`): comment text is shown without escaping. The session cookie is readable by JavaScript, so a script in a comment can steal sessions.
- **Any member can edit any other member's profile** (`routes/compte.js:29`): the handler checks that a session exists, but not that the profile belongs to it.
- **Secrets committed** (`.env`): `.gi*******` does not exclude `.env`, so the live geocoding API key and the session secret are in the repository. Both need to be rotated.

**Major**
- **Session secret:** if `SESSION_SECRET` is missing, the code falls back to a guessable secret written in the source.
- **Cookies:** the session cookie is readable by JavaScript and sent over plain HTTP. It has no `sameSite` and there is no CSRF token, so other sites can submit forms as the user.
- **Passwords:** they are hashed with unsalted SHA-1.
- **Password reset:** the token comes from `Math.random` and never expires.
- **Login and reset routes:** neither has a limit on attempts.
- **Login session:** the session ID is not renewed at login (session fixation). The full member row, including the password hash, is stored in the session.
- **Personal data:** drivers' phone numbers are shown on the public home page, and the query also loads emails it does not need.
- **Comments:** anyone can post without logging in, under any name, with no input checks.
- **CDN files:** Leaflet and Font Awesome are loaded without an integrity hash.
- **Vulnerable dependencies (one finding each):** axios, ejs, express, moment and sqlite3.

**Minor**
- There are no security headers.
- express-session is outdated.
- There is no `package-lock.json`.
- There is no error handler, so stack traces reach the client.

**What I covered:** I read every source, template and config file in full. I checked each semgrep and gitleaks lead, the npm audit results and the security facts. The semgrep cookie warnings and the session-secret lead turned out to be one problem each, and I reported them that way. I did not open the images (binaries) or the CSS, which are outside my axis.

**What I could not verify:**
- Whether `.env` and `covoit.db` were actually committed in past commits. Only the git history can show this; `.gitignore` excludes neither.
- Whether the sqlite3 object-coercion flaw can really be exploited through the form parser. That needs a runtime test.
- Whether stack traces actually show in production; that depends on `NODE_ENV` on the server.
- The page's JavaScript calls `/api/reserver/:id`, but that route does not exist, so I could not check its access control.

</details>

<details><summary>Green IT</summary>

I found 15 eco-design problems: 4 critical, 6 major and 5 minor. The two biggest are images, which make one home page visit weigh up to 4.47 MB, and a homepage that calls an outside service once per trip.

I read every file except the binaries: the server, both route files, the database setup, the three templates, the stylesheet, the client script and `package.json`. I then checked each lead from the automatic inventory against the code.

**Critical**
- **Hero image (`views/index.ejs:4`):** `campus.png` is a 1700×900 photo saved as PNG, 3.25 MB. As WebP with several sizes (`srcset`) it would be about 100–200 kB.
- **Member photos (`views/index.ejs:25`):** they are 700×700 PNGs (840 kB to 1.22 MB each) shown at 48 px, about 14.6× too large. That is about 1 MB per trip in the list. The trip page (`views/trajet.ejs:4`) loads one at full size too.
- **Geocoding calls (`routes/trajets.js:26`):** every home page view calls an outside geocoding service once per trip, one call after the other, with no cache. The result is never used anywhere.
- **Seat refresh (`public/js/carte.js:7`):** each open trip page asks the server for the seat count every 2 seconds. It never stops, even when the tab is hidden.

**Major**
- **Leaflet map library:** loaded on every page, unminified and blocking the page render, for a map that the stylesheet hides.
- **Font Awesome:** the full icon set is loaded on every page for just 2 icons.
- **No compression:** pages, CSS, JS and JSON are sent uncompressed.
- **No browser cache:** static files have no cache lifetime, so browsers check every image again on each visit.
- **Home page query (`routes/trajets.js:17`):** it reads every trip, past ones included, with no limit and no pagination. It also reads a column (`m.email`) the page never shows, and its `LIKE '%…%'` search can't use an index.

**Minor**
- `moment` and `axios` are each installed for a single use; built-in date formatting (`Intl.DateTimeFormat`) and `fetch` would do.
- The whole page reloads after a reservation just to update the seat display.
- The OpenStreetMap map on the trip page loads with the page instead of on demand.
- The comments table has no index on `trajet_id`, and the comments query has no limit.
- A session is created and rewritten for every visitor and bot, and kept in memory with no expiry.

**Already fine:** the logo is a small SVG (276 B) with width and height set, the client script sits at the end of the page, and the stylesheet is small with no web fonts or animations. There is no Docker setup, CI or committed build output to review.

**Not checked:** I couldn't confirm a few things without running the site in a browser:
- the real weight of the third-party files and of the OpenStreetMap map;
- whether Leaflet still downloads map tiles into its hidden container;
- whether a reverse proxy compresses or caches responses in production.

`/api/reserver`, which the reservation button calls, has no matching route in the code. I report this as a fact only; it is not an eco-design finding.

</details>

### Cost of the audit

70 model requests in 219 s: 791,912 input tokens (including 577,401 read from the cache) and 71,923 output tokens.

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

## semgrep (static analysis of the code)
Leads to check in the code, not findings: a rule can match safe code, and several rules can match the same line for one problem. semgrep misses what its rules do not describe (it follows no data across files). Each line gives the place, the rule and what it is about: read the code there.
- routes/trajets.js:23 — code-string-concat (ERROR, confidence HIGH; OWASP A03:2021 - Injection, CWE-95)
- routes/trajets.js:23 — eval-detected (WARNING, confidence LOW; OWASP A03:2021 - Injection, CWE-95)
- server.js:8 — express-check-csurf-middleware-usage (INFO, confidence LOW; OWASP A01:2021 - Broken Access Control, CWE-352)
- server.js:13 — express-cookie-session-default-name (WARNING, confidence MEDIUM; OWASP A04:2021 - Insecure Design, CWE-522)
- server.js:13 — express-cookie-session-no-domain (WARNING, confidence MEDIUM; OWASP A04:2021 - Insecure Design, CWE-522)
- server.js:13 — express-cookie-session-no-expires (WARNING, confidence MEDIUM; OWASP A04:2021 - Insecure Design, CWE-522)
- server.js:13 — express-cookie-session-no-httponly (WARNING, confidence MEDIUM; OWASP A04:2021 - Insecure Design, CWE-522)
- server.js:13 — express-cookie-session-no-path (WARNING, confidence MEDIUM; OWASP A04:2021 - Insecure Design, CWE-522)
- server.js:13 — express-cookie-session-no-secure (WARNING, confidence MEDIUM; OWASP A04:2021 - Insecure Design, CWE-522)
- views/trajet.ejs:22 — template-explicit-unescape (WARNING, confidence LOW; OWASP A03:2021 - Injection, CWE-79)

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
- routes/trajets.js:17 — const sql = "SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " + — uses `ville` (from req.query, line 16)

### Code evaluation and deserialization
- routes/trajets.js:23 — liste = lignes.filter(function (trajet) { return eval(req.query.filtre); }); — user input on this line (req.query)

### Unescaped template output
- views/trajet.ejs:22 — <p><%- c.texte %></p>

### Weak hashing or randomness
- routes/compte.js:8 — return crypto.createHash("sha1").update(mdp).digest("hex"); — MD5/SHA-1: broken for passwords and signatures
- routes/compte.js:22 — const jeton = Math.random().toString(36).slice(2, 10); — Math.random is predictable: use crypto.randomBytes / randomUUID for secrets

### Credentials written in the files (gitleaks does not see them all)
- .env:2 — SESSION_SECRET=cov************ — .env is not excluded by .gitignore: if it is committed, the secret is public, rotate it
- server.js:14 — secret: process.env.SESSION_SECRET || "cov************", — fallback `SESSION_SECRET` || literal: the service starts with a value anyone can read in the code; fail at startup when the variable is missing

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
