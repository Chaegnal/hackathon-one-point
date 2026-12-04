# Audit report — audit-finale

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-finale` (commit `b2d17d7`) — 20 files.  
> Generated on 2026-12-04 at 12:34 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 0 | 10 | 8 | **18** |
| Security | 6 | 13 | 5 | **24** |
| Green IT | 1 | 5 | 7 | **13** |
| **Total** | **7** | **28** | **20** | **55** |

The repository has critical security holes: SQL injection, eval on a query parameter, the whole project served publicly including .env and the database, and a committed live API key. Accessibility and green IT issues are real but secondary. Fix the server-side exposure first, then the accessibility and performance items.

**Where to start:**

1. Remove eval and escape the ville parameter in the trip search queries (SEC-02, SEC-03).
2. Stop serving the project root statically and move the API key and session secret out of git (SEC-04, SEC-01, SEC-05).
3. Escape comment output and set HttpOnly, Secure and SameSite on the session cookie (SEC-06, SEC-17).
4. Fix the member profile authorization check and the broken password reset token (SEC-15, SEC-14).
5. Upgrade outdated dependencies such as express, ejs and axios, then test geocoding (SEC-07, SEC-08, SEC-09).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🟠 Major | Trip details text fails contrast (2.38:1) | `public/css/style.css:45` |
| A11Y-02 | 🟠 Major | Reserve button text fails contrast (2.10:1) | `public/css/style.css:68` |
| A11Y-03 | 🟠 Major | Focus outline removed on links and buttons | `public/css/style.css:76` |
| A11Y-04 | 🟠 Major | Search fields have no label, only a placeholder | `views/index.ejs:9` |
| A11Y-05 | 🟠 Major | Login error is an empty red bar, with no text and no alert | `views/index.ejs:19` |
| A11Y-06 | 🟠 Major | Trip avatar image has no alt attribute | `views/index.ejs:25` |
| A11Y-07 | 🟠 Major | Repeated "Voir" links with no context | `views/index.ejs:29` |
| A11Y-08 | 🟠 Major | Page language not declared on html element | `views/partials/entete.ejs:2` |
| A11Y-09 | 🟠 Major | Icon-only links have no accessible name | `views/partials/entete.ejs:16` |
| A11Y-10 | 🟠 Major | Free and taken places shown by color only | `views/trajet.ejs:10` |
| A11Y-11 | 🟡 Minor | Footer text set to 12px | `public/css/style.css:87` |
| A11Y-12 | 🟡 Minor | Seat status refreshes every 2 s with no pause control | `public/js/carte.js:7` |
| A11Y-13 | 🟡 Minor | Heading level skipped: h1 directly to h3 | `views/index.ejs:27` |
| A11Y-14 | 🟡 Minor | Same page title on every page | `views/partials/entete.ejs:6` |
| A11Y-15 | 🟡 Minor | No skip link before the header | `views/partials/entete.ejs:13` |
| A11Y-16 | 🟡 Minor | Reserve action coded as a link | `views/trajet.ejs:14` |
| A11Y-17 | 🟡 Minor | Map iframe has no title | `views/trajet.ejs:16` |
| A11Y-18 | 🟡 Minor | Author name field lacks autocomplete | `views/trajet.ejs:28` |
| SEC-01 | 🔴 Critical | Geocoding API key committed in .env, which is not ignored by git | `.env:3` |
| SEC-02 | 🔴 Critical | SQL injection in the city search | `routes/trajets.js:18` |
| SEC-03 | 🔴 Critical | Arbitrary code execution through eval() on the filter parameter | `routes/trajets.js:23` |
| SEC-04 | 🔴 Critical | Whole project folder served as static files | `server.js:12` |
| SEC-05 | 🔴 Critical | Session secret hardcoded as fallback value | `server.js:14` |
| SEC-06 | 🔴 Critical | Stored XSS in trajet comments (unescaped output) | `views/trajet.ejs:22` |
| SEC-07 | 🟠 Major | Outdated axios with known SSRF and CSRF flaws | `package.json:10` |
| SEC-08 | 🟠 Major | Outdated ejs with a critical template injection flaw | `package.json:12` |
| SEC-09 | 🟠 Major | Outdated express with open redirect and XSS flaws | `package.json:13` |
| SEC-10 | 🟠 Major | Outdated moment with ReDoS and path traversal flaws | `package.json:15` |
| SEC-11 | 🟠 Major | Outdated sqlite3 with DoS and code execution flaws | `package.json:16` |
| SEC-12 | 🟠 Major | Passwords hashed with unsalted SHA-1 | `routes/compte.js:8` |
| SEC-13 | 🟠 Major | No limit on login attempts | `routes/compte.js:11` |
| SEC-14 | 🟠 Major | Password reset token generated with Math.random | `routes/compte.js:22` |
| SEC-15 | 🟠 Major | Any logged-in member can edit another member's profile | `routes/compte.js:28` |
| SEC-16 | 🟠 Major | Unhandled async error crashes the server | `routes/trajets.js:26` |
| SEC-17 | 🟠 Major | Session cookie without HttpOnly and Secure flags | `server.js:17` |
| SEC-18 | 🟠 Major | Members' phone numbers shown publicly on the home page | `views/index.ejs:28` |
| SEC-19 | 🟠 Major | Leaflet and Font Awesome loaded from CDN without integrity check | `views/partials/entete.ejs:7` |
| SEC-20 | 🟡 Minor | No lockfile committed | repository |
| SEC-21 | 🟡 Minor | Outdated express-session with low-severity cookie flaw | `package.json:14` |
| SEC-22 | 🟡 Minor | Comment input has no type or length checks | `routes/trajets.js:45` |
| SEC-23 | 🟡 Minor | No HTTP security headers (no helmet, no CSP) | `server.js:8` |
| SEC-24 | 🟡 Minor | No error handler: stack traces returned to clients | `server.js:25` |
| GREEN-01 | 🔴 Critical | 3.25 MB PNG photo as the landing-page hero | `views/index.ejs:4` |
| GREEN-02 | 🟠 Major | Trip page polls the server every 2 s without end | `public/js/carte.js:7` |
| GREEN-03 | 🟠 Major | Geocoding API called for every trip on every index request | `routes/trajets.js:26` |
| GREEN-04 | 🟠 Major | A session is created for every anonymous visitor and kept in memory | `server.js:16` |
| GREEN-05 | 🟠 Major | 0.8–1.2 MB avatar PNGs shown as 48 px circles | `views/index.ejs:25` |
| GREEN-06 | 🟠 Major | Leaflet and a hidden map loaded on every page | `views/partials/entete.ejs:10` |
| GREEN-07 | 🟡 Minor | No index on commentaires.trajet_id | `db.js:11` |
| GREEN-08 | 🟡 Minor | Trip list loads every matching row with no LIMIT | `routes/trajets.js:17` |
| GREEN-09 | 🟡 Minor | moment.js imported for a single date format | `routes/trajets.js:27` |
| GREEN-10 | 🟡 Minor | No gzip or brotli compression on responses | `server.js:8` |
| GREEN-11 | 🟡 Minor | Static files served with no cache lifetime | `server.js:12` |
| GREEN-12 | 🟡 Minor | Full Font Awesome stylesheet loaded for two header icons | `views/partials/entete.ejs:16` |
| GREEN-13 | 🟡 Minor | Map iframe loads eagerly on every trip page | `views/trajet.ejs:16` |

## Accessibility — 18 findings

### A11Y-01 · 🟠 Major · Trip details text fails contrast (2.38:1)

- **Extract** · [`public/css/style.css:45`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L45)

  ```css
  color: #a8a8a8;
  ```
- **Finding:** #a8a8a8 on white gives 2.38:1 (needs 4.5:1). No ancestor sets a background (.trajet, body), so the page white applies. Date, price, name and phone in views/index.ejs (line 28) are hard to read.
- **Fix:**

  ```css
  color: #767676;
  ```

  #767676 on white is 4.54:1, which passes.
- **Rule:** RGAA 3.2; WCAG 1.4.3
- **Verification:** confirmed by review — Checked the luminance: #a8a8a8 on white is about 2.38:1, and .details (line 28 of index.ejs) has no background above it. #767676 gives about 4.54:1 and passes.

### A11Y-02 · 🟠 Major · Reserve button text fails contrast (2.10:1)

- **Extract** · [`public/css/style.css:68`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L68)

  ```css
  background: #8bc34a;
  ```
- **Finding:** White text (line 69) on #8bc34a gives 2.10:1 (needs 4.5:1). This is the "Réserver" action on views/trajet.ejs (line 14), hard to read for low-vision users.
- **Fix:**

  ```css
  background: #33691e;
  ```

  White on #33691e is about 6.6:1, which passes.
- **Rule:** RGAA 3.2; WCAG 1.4.3
- **Verification:** confirmed by review — White text (line 69) on #8bc34a computes to about 2.10:1, and the .bouton "Réserver" link in trajet.ejs line 14 uses this class. #33691e gives about 6.6:1.

### A11Y-03 · 🟠 Major · Focus outline removed on links and buttons

- **Extract** · [`public/css/style.css:76`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L76)

  ```css
  outline: 0;
  ```
- **Finding:** The focus ring is removed for all links and buttons, with no replacement. Keyboard users cannot see which control is focused. Affects every page.
- **Fix:**

  ```css
  outline: 3px solid #111;
  outline-offset: 2px;
  ```

  Replaces the outline line in the focus rule. The new outline is visible on white and on the green header.
- **Rule:** RGAA 10.7; WCAG 2.4.7
- **Verification:** confirmed by review — Lines 73-76 set outline: 0 on button, .bouton and a focus with no replacement, and no other stylesheet adds a focus style. However, the proposed #1565c0 ring is only about 1.1:1 against the #2e7d32 header, so the fix note is wrong; #111 gives about 3.6:1 on the header and 18.9:1 on white.

### A11Y-04 · 🟠 Major · Search fields have no label, only a placeholder

- **Extract** · [`views/index.ejs:9`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L9)

  ```html
  <input type="text" name="ville" value="<%= ville %>" placeholder="Ville de départ">
  ```
- **Finding:** The city input (line 9) and the filter select (line 10) have no linked label. The placeholder disappears once typing starts and is not a label. Screen reader users cannot tell what each field is for.
- **Fix:**

  ```html
  <label for="ville">Ville de départ</label>
  <input type="text" id="ville" name="ville" value="<%= ville %>" placeholder="Ex. Rennes">
  <label for="filtre">Filtrer les trajets</label>
  <select id="filtre" name="filtre">
  ```

  Replaces lines 9 and 10 together. The select keeps its existing options.
- **Rule:** RGAA 11.1; WCAG 1.3.1, 3.3.2
- **Verification:** confirmed by review — Lines 9 and 10 have no label element or id; the city input and filter select rely on placeholder/none, confirmed in the file.

### A11Y-05 · 🟠 Major · Login error is an empty red bar, with no text and no alert

- **Extract** · [`views/index.ejs:19`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L19)

  ```html
  <p class="message-erreur"></p>
  ```
- **Finding:** A failed login shows only a 4px red bar with no words, so users who cannot see colour get no message. The bar also sits above the trip list, far from the login form (line 36). Affects login.
- **Fix:**

  ```html
  <p class="message-erreur" role="alert">Adresse e-mail ou mot de passe incorrect.</p>
  ```

  Also remove "height: 4px" from .message-erreur in style.css (line 80), or the text will be clipped. Consider moving the message inside the login form.
- **Rule:** RGAA 7.5; RGAA 3.1; WCAG 3.3.1, 4.1.3
- **Verification:** confirmed by review — The message paragraph is empty at line 19 and compte.js:15 renders erreur:true on failed login; style.css sets height 4px, so no text is shown.

### A11Y-06 · 🟠 Major · Trip avatar image has no alt attribute

- **Extract** · [`views/index.ejs:25`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L25)

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
  ```
- **Finding:** Each trip's driver avatar has no alt attribute, so screen readers may read the file name. The driver's name is already printed in the text next to it, so the image is decorative.
- **Fix:**

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" alt="" class="avatar">
  ```

  The name is already in the text (details line), so alt="" is correct.
- **Rule:** RGAA 1.1; WCAG 1.1.1
- **Verification:** confirmed by review — The avatar img at line 25 has no alt attribute; the driver's name is printed in the adjacent text, so alt="" is the right fix.

### A11Y-07 · 🟠 Major · Repeated "Voir" links with no context

- **Extract** · [`views/index.ejs:29`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L29)

  ```html
  <a href="/trajet/<%= t.id %>">Voir</a>
  ```
- **Finding:** Every trip has a link named "Voir". In a links list, screen reader users hear many identical names and cannot tell which trip each one opens.
- **Fix:**

  ```html
  <a href="/trajet/<%= t.id %>" aria-label="Voir le trajet de <%= t.depart %> à <%= t.arrivee %>">Voir</a>
  ```

  The visible text "Voir" is kept, so the label starts with it (WCAG 2.5.3).
- **Rule:** RGAA 6.1; WCAG 2.4.4
- **Verification:** confirmed by review — Each trip has an identical "Voir" link at line 29 with no accessible context beyond the list item; the proposed aria-label keeps the visible text as a prefix.

### A11Y-08 · 🟠 Major · Page language not declared on html element

- **Extract** · [`views/partials/entete.ejs:2`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L2)

  ```html
  <html>
  ```
- **Finding:** The html tag has no lang attribute, so screen readers may read the French content with the wrong voice. Affects every page that includes this partial (views/index.ejs, views/trajet.ejs).
- **Fix:**

  ```html
  <html lang="fr">
  ```

  Set the page language on the html tag of the shared header partial.
- **Rule:** RGAA 8.3; WCAG 3.1.1
- **Verification:** confirmed by review — Line 2 is a bare `<html>` with no lang attribute, and the partial is included by index.ejs and trajet.ejs, so every page is affected.

### A11Y-09 · 🟠 Major · Icon-only links have no accessible name

- **Extract** · [`views/partials/entete.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L16)

  ```html
  <a href="/"><i class="fa-solid fa-car"></i></a>
  ```
- **Finding:** The car and user icon links have no text or label, so screen reader users hear only "link". The account link is unnamed too (line 17). Affects every page.
- **Fix:**

  ```html
  <a href="/" aria-label="Liste des trajets"><i class="fa-solid fa-car" aria-hidden="true"></i></a>
  <a href="/compte" aria-label="Mon compte"><i class="fa-solid fa-user" aria-hidden="true"></i></a>
  ```

  Replaces lines 16 and 17 together. aria-hidden keeps the icon out of the accessible name.
- **Rule:** RGAA 6.1; WCAG 2.4.4
- **Verification:** confirmed by review — Lines 16-17 contain icon-only links with no text or aria-label; the account link at /compte (routed in server.js) is unnamed for screen readers.

### A11Y-10 · 🟠 Major · Free and taken places shown by color only

- **Extract** · [`views/trajet.ejs:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L10)

  ```html
  <span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"></span>
  ```
- **Finding:** Each seat is an empty green or red dot, so free and taken seats are told apart only by colour. Users who cannot see colour, or who use a screen reader, cannot read availability.
- **Fix:**

  ```html
  In views/trajet.ejs, line 10:
        <span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>" role="img" aria-label="<%= i < trajet.places ? 'Place libre' : 'Place prise' %>"></span>

  In public/js/carte.js, replace line 12 so the label is refreshed with the class:
          points.forEach(function (p, i) { var libre = i < d.places; p.className = libre ? "place libre" : "place prise"; p.setAttribute("aria-label", libre ? "Place libre" : "Place prise"); });
  ```

  carte.js (line 12) rewrites only the class on refresh. It must also set aria-label to "Place libre" or "Place prise".
- **Rule:** RGAA 3.1; WCAG 1.4.1
- **Verification:** confirmed by review — The seat spans are empty and only their CSS background colour differs (style.css 49-63), so state is conveyed by colour alone; carte.js line 12 rewrites only className, so the reported fix would go stale after refresh.

### A11Y-11 · 🟡 Minor · Footer text set to 12px

- **Extract** · [`public/css/style.css:87`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L87)

  ```css
  font-size: 0.75rem;
  ```
- **Finding:** The footer text (views/partials/pied.ejs) is 12px, which is hard to read for users with low vision. Affects every page.
- **Fix:**

  ```css
  font-size: 0.875rem;
  ```

  14px is the minimum suggested by the pre-scan.
- **Rule:** WCAG 1.4.4
- **Verification:** confirmed by review — The .pied footer (line 87, 0.75rem, used by views/partials/pied.ejs) is 12px at default size. This is a cosmetic deviation, not a WCAG 1.4.4 failure, so minor is right; the 14px fix is fine.

### A11Y-12 · 🟡 Minor · Seat status refreshes every 2 s with no pause control

- **Extract** · [`public/js/carte.js:7`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/js/carte.js#L7)

  ```js
  setInterval(function () {
  ```
- **Finding:** Content on views/trajet.ejs refreshes on its own, indefinitely, every 2 s. No button stops, pauses or hides it. Users who need time to read or focus are disturbed.
- **Fix:**

  ```js
  var minuterie = setInterval(function () {
    fetch("/api/places/" + zonePlaces.dataset.trajet)
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var points = zonePlaces.querySelectorAll(".place");
        points.forEach(function (p, i) { p.className = i < d.places ? "place libre" : "place prise"; });
      });
  }, 2000);
  var pause = document.createElement("button");
  pause.type = "button";
  pause.textContent = "Arrêter la mise à jour des places";
  pause.onclick = function () { clearInterval(minuterie); pause.remove(); };
  zonePlaces.insertAdjacentElement("afterend", pause);
  ```

  Keep the timer id, then add a visible button in trajet.ejs that calls clearInterval(minuterie). Alternatively refresh only on user action.
- **Rule:** WCAG 2.2.2
- **Verification:** confirmed by review — Checked carte.js and trajet.ejs: the 2 s auto-refresh of the seat dots runs indefinitely with no pause control, so WCAG 2.2.2 is in scope, but only four colour-only dots change, so impact is minor.

### A11Y-13 · 🟡 Minor · Heading level skipped: h1 directly to h3

- **Extract** · [`views/index.ejs:27`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L27)

  ```html
  <h3><%= t.depart %> → <%= t.arrivee %></h3>
  ```
- **Finding:** The trip titles are h3 right after the page h1, so the h2 level is skipped. Heading navigation becomes confusing for screen reader users.
- **Fix:**

  ```html
  <h2><%= t.depart %> → <%= t.arrivee %></h2>
  ```

  Use h2 for trip titles. Keep the "Se connecter" h2 after them.
- **Rule:** RGAA 9.1; WCAG 1.3.1
- **Verification:** confirmed by review — The h1 at line 5 is followed by h3 at line 27 with no h2 in between, confirmed; the proposed h2 change is valid.

### A11Y-14 · 🟡 Minor · Same page title on every page

- **Extract** · [`views/partials/entete.ejs:6`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L6)

  ```html
  <title>Covoit'Campus</title>
  ```
- **Finding:** The title is "Covoit'Campus" on the home page and on each trip page. Users switching tabs or reading history cannot tell pages apart. Affects views/index.ejs and views/trajet.ejs.
- **Fix:**

  ```html
  <title><%= typeof titre !== "undefined" ? titre + " · Covoit'Campus" : "Covoit'Campus" %></title>
  ```

  Pass a titre variable from each route (for example "Trajets" or the trip route) to the render call.
- **Rule:** RGAA 8.6; WCAG 2.4.2
- **Verification:** confirmed by review — Line 6 hardcodes the same title; index.ejs and trajet.ejs both include this partial and no titre variable is passed anywhere, so the fallback always applies.

### A11Y-15 · 🟡 Minor · No skip link before the header

- **Extract** · [`views/partials/entete.ejs:13`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L13)

  ```html
  <header class="entete">
  ```
- **Finding:** No link lets keyboard users jump past the header and navigation to the main content. The first Tab stop is the logo link. Affects every page that includes this partial.
- **Fix:**

  ```html
  <a href="#contenu" class="lien-evitement">Aller au contenu</a>
  <header class="entete">
  ```

  Also add id="contenu" to the <main> tag in views/index.ejs and views/trajet.ejs.
- **Rule:** RGAA 12.7; WCAG 2.4.1
- **Verification:** confirmed by review — No skip link exists in the partial, index.ejs, or trajet.ejs, and no element has id "contenu"; the header has only three links, so impact is limited.

### A11Y-16 · 🟡 Minor · Reserve action coded as a link

- **Extract** · [`views/trajet.ejs:14`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L14)

  ```html
  <a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">Réserver</a>
  ```
- **Finding:** An action that books a seat is an anchor with href="#" and an onclick handler. Screen readers announce it as a link, so users expect navigation, not a booking.
- **Fix:**

  ```html
  <button type="button" class="bouton" onclick="reserver(<%= trajet.id %>)">Réserver</button>
  ```

  Add "border: 0; font: inherit; cursor: pointer;" to .bouton in style.css so the button looks the same.
- **Rule:** WCAG 4.1.2; RGAA 7.1
- **Verification:** confirmed by review — The booking action is an anchor with href="#" and onclick (line 14), announced as a link; .bouton is a class so a button with CSS reset works as proposed.

### A11Y-17 · 🟡 Minor · Map iframe has no title

- **Extract** · [`views/trajet.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L16)

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>
  ```
- **Finding:** The embedded OpenStreetMap frame has no title. Screen reader users hear only "frame" and cannot tell what it shows.
- **Fix:**

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" title="Carte de la zone de départ du trajet" width="100%" height="300"></iframe>
  ```

  Adjust the title text to the real location shown on the map.
- **Rule:** RGAA 2.1; WCAG 4.1.2
- **Verification:** confirmed by review — The iframe at line 16 has no title attribute, so screen readers get no description of the embedded map; the reported fix is valid HTML.

### A11Y-18 · 🟡 Minor · Author name field lacks autocomplete

- **Extract** · [`views/trajet.ejs:28`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L28)

  ```html
  <input type="text" id="auteur" name="auteur">
  ```
- **Finding:** The first-name field for comments is personal data but has no autocomplete token. Users cannot have it filled in automatically.
- **Fix:**

  ```html
  <input type="text" id="auteur" name="auteur" autocomplete="given-name">
  ```

  Use the same approach for other personal-data fields.
- **Rule:** WCAG 1.3.5; RGAA 11.13
- **Verification:** confirmed by review — The field at line 28 labelled "Votre prénom" has no autocomplete token, although the field collects the user's own first name, for which the given-name token applies.

## Security — 24 findings

### SEC-01 · 🔴 Critical · Geocoding API key committed in .env, which is not ignored by git

- **Extract** · [`.env:3`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/.env#L3)

  ```ini
  GEOCODAGE_CLE=gk_live_7Hq2mX9vR4tL8cW1nB6zP3sD0fJ5yK2a
  ```
- **Finding:** A live API key and the session secret are in the repo. .gitignore only lists node_modules/, so .env is not excluded. Anyone with repo access can use the key.
- **Fix:**

  ```ini
  node_modules/
  .env
  covoit.db
  ```

  Run git rm --cached .env, then revoke and replace the key at the geocoding provider. Git history still holds the old key, so rotate it.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — .env holds a live-looking GEOCODAGE_CLE on line 3 and .gitignore contains only node_modules/, so .env is not excluded from git.

### SEC-02 · 🔴 Critical · SQL injection in the city search

- **Extract** · [`routes/trajets.js:18`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L18)

  ```js
  "WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";
  ```
- **Finding:** The "ville" query parameter is concatenated into the SQL string. An attacker can read or change any table, including member passwords, with a crafted value.
- **Fix:**

  ```js
  const sql = "SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
    "WHERE t.depart LIKE ? ORDER BY t.date";
  db.all(sql, ["%" + ville + "%"], async function (err, lignes) {
  ```

  Pass the value as a bound parameter. The LIKE wildcards are added in JavaScript, not in the SQL text.
- **Rule:** OWASP A03:2021 – Injection
- **Verification:** confirmed by review — Line 18 concatenates the ville query value into the SQL LIKE clause without binding, so SQL injection reads membres, including passwords, via UNION.

### SEC-03 · 🔴 Critical · Arbitrary code execution through eval() on the filter parameter

- **Extract** · [`routes/trajets.js:23`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L23)

  ```js
  liste = lignes.filter(function (trajet) { return eval(req.query.filtre); });
  ```
- **Finding:** Any visitor can send JavaScript in the "filtre" query parameter and run it on the server, with full access to the process, files and database.
- **Fix:**

  ```js
  if (req.query.filtre) {
    const filtres = new Map([
      ["trajet.prix <= 3", function (t) { return t.prix <= 3; }],
      ["trajet.places >= 2", function (t) { return t.places >= 2; }],
    ]);
    const filtre = filtres.get(req.query.filtre);
    if (filtre) liste = lignes.filter(filtre);
  }
  ```

  Replace eval with a whitelist of known filters. Option values in index.ejs stay the same.
- **Rule:** OWASP A03:2021 – Injection
- **Verification:** confirmed by review — Line 23 passes req.query.filtre straight to eval() with no check; the module scope gives eval access to require, so arbitrary server-side code runs.

### SEC-04 · 🔴 Critical · Whole project folder served as static files

- **Extract** · [`server.js:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L12)

  ```js
  app.use(express.static(__dirname));
  ```
- **Finding:** Anyone can GET /.env, /covoit.db (member password hashes and reset tokens), /db.js and /routes/*.js. Only the public folder should be exposed.
- **Fix:**

  ```js
  app.use("/public", express.static(path.join(__dirname, "public")));
  ```

  Add const path = require("path"); at the top. Views already use /public/... URLs, so they keep working.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — express.static(__dirname) serves db.js, server.js and routes/*.js; covoit.db is opened from the project root. The claim that /.env is served is wrong: serve-static ignores dotfiles by default.

### SEC-05 · 🔴 Critical · Session secret hardcoded as fallback value

- **Extract** · [`server.js:14`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L14)

  ```js
  secret: process.env.SESSION_SECRET || "cov************",
  ```
- **Finding:** The secret is public in the repo (also in .env). Anyone who knows it can forge a session cookie and log in as any member. The app should refuse to start without a secret.
- **Fix:**

  ```js
  secret: process.env.SESSION_SECRET,
  ```

  Add before app.use(session(...)): if (!process.env.SESSION_SECRET) throw new Error("SESSION_SECRET is not set"); Then set a new random value (openssl rand -hex 32) in the environment.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — The fallback equals the SESSION_SECRET value committed in .env (not ignored by .gitignore), so the secret is public and session forgery is possible.

### SEC-06 · 🔴 Critical · Stored XSS in trajet comments (unescaped output)

- **Extract** · [`views/trajet.ejs:22`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L22)

  ```html
  <p><%- c.texte %></p>
  ```
- **Finding:** Comment text is written raw into the page. Any visitor's script runs for every user who opens the trip, and can steal session cookies or act as them.
- **Fix:**

  ```html
  <p><%= c.texte %></p>
  ```

  Use <%= %> so EJS escapes the value. Add line breaks with CSS white-space: pre-line if needed.
- **Rule:** OWASP A03:2021 – Injection (XSS)
- **Verification:** confirmed by review — Line 22 outputs c.texte unescaped with <%- %>; routes/trajets.js line 45-46 stores req.body.texte with no sanitising, and no escaping or CSP exists, so stored XSS reaches every visitor.

### SEC-07 · 🟠 Major · Outdated axios with known SSRF and CSRF flaws

- **Extract** · [`package.json:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L10)

  ```json
  "axios": "0.27.2",
  ```
- **Finding:** npm audit flags axios 0.27.2 for SSRF, credential leakage and prototype pollution. The fix is a major version jump, so test the geocoding call after upgrading.
- **Fix:**

  ```json
  "axios": "^1.7.4",
  ```

  Run npm install after the change. Axios 1.x changes some defaults, so check routes/trajets.js.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — axios is pinned to exact 0.27.2 (line 10), used in routes/trajets.js for geocoding; known published CVEs affect it, though the prototype-pollution claim is unverified.

### SEC-08 · 🟠 Major · Outdated ejs with a critical template injection flaw

- **Extract** · [`package.json:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L12)

  ```json
  "ejs": "3.1.6",
  ```
- **Finding:** npm audit rates ejs 3.1.6 critical for template injection and prototype pollution. Upgrading removes this known risk. The patch version has no breaking change.
- **Fix:**

  ```json
  "ejs": "^3.1.10",
  ```

  Run npm install, then test the pages.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — ejs is pinned to 3.1.6, affected by a published template-injection CVE, but that needs attacker-controlled render options; res.render("index", {trajets, ville}) uses fixed options, so critical is overstated.

### SEC-09 · 🟠 Major · Outdated express with open redirect and XSS flaws

- **Extract** · [`package.json:13`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L13)

  ```json
  "express": "4.17.1",
  ```
- **Finding:** npm audit flags express 4.17.1 for open redirect and XSS in redirect(). The fix stays in the 4.x line.
- **Fix:**

  ```json
  "express": "^4.21.2",
  ```

  Run npm install. Stay on 4.x to avoid breaking changes.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — express is pinned to 4.17.1, which has published CVEs (qs prototype pollution, open redirect); the "XSS in redirect()" claim is inaccurate, and 4.22.3 is an unverified version.

### SEC-10 · 🟠 Major · Outdated moment with ReDoS and path traversal flaws

- **Extract** · [`package.json:15`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L15)

  ```json
  "moment": "2.29.3",
  ```
- **Finding:** npm audit flags moment 2.29.3 for inefficient regular expressions and path traversal through the locale name. The fix is a minor patch.
- **Fix:**

  ```json
  "moment": "^2.30.1",
  ```

  Run npm install. Moment is in maintenance mode, so consider date-fns later.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — moment is pinned to 2.29.3, affected by the ReDoS CVE fixed in 2.29.4; the path traversal claim is wrong for 2.29.3, and ^2.31.0 is likely a nonexistent version, so ^2.30.1 is used.

### SEC-11 · 🟠 Major · Outdated sqlite3 with DoS and code execution flaws

- **Extract** · [`package.json:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L16)

  ```json
  "sqlite3": "5.0.2"
  ```
- **Finding:** npm audit flags sqlite3 5.0.2 for DoS on invalid bindings and code execution through object coercion. Its build chain (node-gyp, tar) also has critical flaws.
- **Fix:**

  ```json
  "sqlite3": "^5.1.7"
  ```

  Run npm install. The native module rebuilds, so check that Node versions match.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — sqlite3 is pinned to 5.0.2, which bundles an older SQLite with known CVEs; the code-execution and critical build-chain claims are overstated, since tar/node-gyp issues are install-time only.

### SEC-12 · 🟠 Major · Passwords hashed with unsalted SHA-1

- **Extract** · [`routes/compte.js:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L8)

  ```js
  return crypto.createHash("sha1").update(mdp).digest("hex");
  ```
- **Finding:** SHA-1 without salt is fast to brute-force. If the database leaks, most member passwords are recovered quickly. Existing accounts need a password reset after the change.
- **Fix:**

  ```js
  function hacher(mdp, sel = crypto.randomBytes(16).toString("hex")) {
    return sel + ":" + ************"hex");
  }

  function verifier(mdp, stocke) {
    const [sel, empreinte] = String(stocke || "").split(":");
    if (!sel || !empreinte) return false;
    const attendu = Buffer.from(empreinte, "hex");
    const calcule = crypto.scryptSync(String(mdp || ""), sel, 64);
    return attendu.length === calcule.length && crypto.timingSafeEqual(attendu, calcule);
  }

  router.post("/connexion", function (req, res, next) {
    db.get("SELECT * FROM membres WHERE email = ?", [req.body.email],
      function (err, membre) {
        if (err) return next(err);
        if (!membre || !verifier(req.body.mdp, membre.mot_de_passe)) return res.status(401).render("index", { trajets: [], ville: "", erreur: true });
        req.session.membre = membre;
        res.redirect("/");
      });
  });
  ```

  Store the whole "salt:hash" string. At login, split on ":" and compare with crypto.timingSafeEqual. Callers must pass the stored salt when verifying.
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Verification:** confirmed by review — Line 8 confirmed: unsalted SHA-1 is used for the password, and the login query compares the raw hash in SQL. The proposed hacher alone breaks login, since a random salt is generated on each call and the lookup no longer matches; the login must be rewritten too.

### SEC-13 · 🟠 Major · No limit on login attempts

- **Extract** · [`routes/compte.js:11`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L11)

  ```js
  router.post("/connexion", function (req, res, next) {
  ```
- **Finding:** The login route accepts unlimited password guesses from one client. Attackers can brute-force member accounts.
- **Fix:**

  ```js
  const rateLimit = require("express-rate-limit");
  const limiteConnexion = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 });
  router.post("/connexion", limiteConnexion, function (req, res, next) {
  ```

  Add const rateLimit = require("express-rate-limit"); at the top. Consider also a per-account limit.

  > ⚠️ **New dependency:** this fix adds `express-rate-limit` to the project.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Confirmed: the /connexion route has no rate limiting, and no rate-limit package or middleware exists in package.json or server.js. The proposed fix uses rateLimit without importing it, so the require line is added.

### SEC-14 · 🟠 Major · Password reset token generated with Math.random

- **Extract** · [`routes/compte.js:22`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L22)

  ```js
  const jeton = Math.random().toString(36).slice(2, 10);
  ```
- **Finding:** Math.random is predictable and the token is only about 40 bits. The token is also never sent to the user and no reset route uses it, so the feature is broken as well.
- **Fix:**

  ```js
  const jeton = crypto.randomBytes(32).toString("hex");
  ```

  Store only a hash of the token, add an expiry date, and send the token by email. Then add the route that checks it.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Confirmed: line 22 builds the reset token with Math.random, and it is only stored in the database. No reset route reads jeton_reinit and no email is sent, so the token is never delivered.

### SEC-15 · 🟠 Major · Any logged-in member can edit another member's profile

- **Extract** · [`routes/compte.js:28`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L28)

  ```js
  if (!req.session.membre) return res.redirect("/");
  ```
- **Finding:** The route checks that someone is logged in, but not that the id in the URL is their own. Any member can change the name and phone number of any other member.
- **Fix:**

  ```js
  if (!req.session.membre || String(req.session.membre.id) !== req.params.id) return res.redirect("/");
  ```

  Compare the URL id with the session member id. Keep the update query parameterised as it is.
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review — Confirmed: the /:id/profil route only checks that a session membre exists and then updates the row whose id comes from req.params, so any member can edit another member's profile.

### SEC-16 · 🟠 Major · Unhandled async error crashes the server

- **Extract** · [`routes/trajets.js:26`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L26)

  ```js
  trajet.position = await coordonnees(trajet.depart);
  ```
- **Finding:** If the geocoding API fails or returns an unexpected body, the error is thrown in an async callback with no catch. Node exits, so one bad response takes the site down for everyone.
- **Fix:**

  ```js
  try {
    trajet.position = await coordonnees(trajet.depart);
  } catch (e) {
    trajet.position = null;
  }
  ```

  Also add a timeout to the axios call, for example { timeout: 5000 } in the config object.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — The await in the db.all async callback has no try/catch; a geocoding failure rejects an unhandled promise, which crashes Node by default and needs a bad API response.

### SEC-17 · 🟠 Major · Session cookie without HttpOnly and Secure flags

- **Extract** · [`server.js:17`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L17)

  ```js
  cookie: { secure: false, httpOnly: false },
  ```
- **Finding:** Scripts can read the session cookie, which makes the XSS above a session theft. The cookie is also sent over plain HTTP. No SameSite attribute is set.
- **Fix:**

  ```js
  cookie: { secure: process.env.NODE_ENV === "production", httpOnly: true, sameSite: "lax" },
  ```

  secure needs HTTPS in front of the app. Without HTTPS, the cookie will not be sent back, so enable HTTPS first.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — Line 17 explicitly sets httpOnly: false and secure: false, overriding express-session's httpOnly default; the stored XSS in views/trajet.ejs line 22 (<%- c.texte %>) makes this exploitable.

### SEC-18 · 🟠 Major · Members' phone numbers shown publicly on the home page

- **Extract** · [`views/index.ejs:28`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L28)

  ```html
  <p class="details"><%= t.dateLisible %> · <%= t.prix %> € · <%= t.prenom %> · <%= t.telephone %></p>
  ```
- **Finding:** Phone numbers of drivers are shown to anonymous visitors, and can be scraped in bulk. The query also loads emails it does not need.
- **Fix:**

  ```html
  <p class="details"><%= t.dateLisible %> · <%= t.prix %> € · <%= t.prenom %></p>
  ```

  Show the phone number only when res.locals.membre is set. Also remove m.telephone and m.email from the SELECT in routes/trajets.js when not needed.
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review — The "/" route has no auth check, and line 28 prints t.telephone selected by trajets.js:17, so anonymous visitors see driver phone numbers.

### SEC-19 · 🟠 Major · Leaflet and Font Awesome loaded from CDN without integrity check

- **Extract** · [`views/partials/entete.ejs:7`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L7)

  ```html
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
  ```
- **Finding:** Scripts and styles come from unpkg and cdnjs with no SRI hash. A compromised CDN could inject code into every page. Also lines 8 (Font Awesome CSS) and 10 (Leaflet JS).
- **Fix:**

  ```html
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="anonymous">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css" crossorigin="anonymous"><!-- ajouter integrity="sha384-..." calculé sur le fichier réel -->
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin="anonymous"></script>
  ```

  Check each hash against the library's official download page, or compute it with openssl dgst -sha384 -binary file | openssl base64 -A. Replace COMPUTE-FROM-FILE with the real value.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — Lines 7, 8 and 10 load unpkg and cdnjs assets with no integrity attribute; the proposed fix contained an invalid placeholder hash, so it is corrected to keep only the known Leaflet hashes.

### SEC-20 · 🟡 Minor · No lockfile committed

- **Where:** repository as a whole
- **Finding:** There is no package-lock.json. Every install can pull different transitive versions, so audited versions are not what gets deployed.
- **Fix:**

  ```sh
  npm install --package-lock-only && git add package-lock.json
  ```

  Commit the generated lockfile and install with npm ci in CI.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — The file list shows no package-lock.json or yarn.lock, and .gitignore only excludes node_modules/. Direct dependencies are exact-pinned, which limits but does not remove transitive drift.

### SEC-21 · 🟡 Minor · Outdated express-session with low-severity cookie flaw

- **Extract** · [`package.json:14`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L14)

  ```json
  "express-session": "1.17.0",
  ```
- **Finding:** npm audit flags express-session 1.17.0 for low-severity issues through its cookie and on-headers dependencies.
- **Fix:**

  ```json
  "express-session": "^1.18.0",
  ```

  Run npm install.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — express-session is pinned to 1.17.0 and pulls older cookie/on-headers versions with low-severity advisories; the version ^1.19.0 is unverified, so ^1.18.0 is used instead.

### SEC-22 · 🟡 Minor · Comment input has no type or length checks

- **Extract** · [`routes/trajets.js:45`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L45)

  ```js
  db.run("INSERT INTO commentaires (trajet_id, auteur, texte) VALUES (?, ?, ?)",
  ```
- **Finding:** Author and text are stored as sent, with no size limit. The route also does not check that the trip exists, so orphan comments can be created.
- **Fix:**

  ```js
  const auteur = String(req.body.auteur || "").slice(0, 50);
  const texte = String(req.body.texte || "").slice(0, 1000);
  db.run("INSERT INTO commentaires (trajet_id, auteur, texte) VALUES (?, ?, ?)",
    [req.params.id, auteur, texte], function () {
  ```

  Adjust the limits to what the product needs. Keep the callback that follows unchanged.
- **Rule:** OWASP A04:2021 – Insecure Design
- **Verification:** confirmed by review — Lines 45-46 insert auteur and texte unbounded and never check that the trip exists, so orphan comments are possible; the impact is low.

### SEC-23 · 🟡 Minor · No HTTP security headers (no helmet, no CSP)

- **Extract** · [`server.js:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L8)

  ```js
  const app = express();
  ```
- **Finding:** No Content-Security-Policy, X-Frame-Options or nosniff header is sent. A CSP would limit the impact of the XSS above, and frame options block clickjacking of the reservation button.
- **Fix:**

  ```js
  const app = express();
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "https://unpkg.com"],
        scriptSrcAttr: ["'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://unpkg.com", "https://cdnjs.cloudflare.com"],
        fontSrc: ["'self'", "https://cdnjs.cloudflare.com"],
        imgSrc: ["'self'", "data:", "https://tile.openstreetmap.org"],
        frameSrc: ["https://www.openstreetmap.org"],
      },
    },
  }));
  ```

  Add const helmet = require("helmet"); at the top. Check the CSP still allows unpkg, cdnjs and OpenStreetMap.

  > ⚠️ **New dependency:** this fix adds `helmet` to the project.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — No helmet or security header middleware exists. But the proposed bare helmet() default CSP would block the inline onclick in views/trajet.ejs line 14, the unpkg/cdnjs assets and the OpenStreetMap iframe, so the fix must be configured.

### SEC-24 · 🟡 Minor · No error handler: stack traces returned to clients

- **Extract** · [`server.js:25`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L25)

  ```js
  app.use("/", trajets);
  ```
- **Finding:** No error middleware is defined and NODE_ENV is not set, so Express sends full stack traces to visitors on errors passed to next(err).
- **Fix:**

  ```js
  app.use(function (err, req, res, next) {
    console.error(err);
    res.status(500).send("Erreur interne");
  });
  ```

  Place it after the route mounts. Log the error on the server side only.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — No error middleware exists in server.js or routes, and NODE_ENV is unset, so Express's default handler returns stack traces for next(err) errors such as the db errors.

## Green IT — 13 findings

### GREEN-01 · 🔴 Critical · 3.25 MB PNG photo as the landing-page hero

- **Extract** · [`views/index.ejs:4`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L4)

  ```html
  <img src="/public/img/campus.png" alt="Parking du campus de Beaulieu au petit matin">
  ```
- **Finding:** campus.png is a 1700×900 photo saved as PNG, 3.25 MB. It is downloaded on every visit to the home page and shown at full width. No width or height attributes.
- **Fix:**

  ```html
  <img src="/public/img/campus.webp" width="1200" height="635" alt="Parking du campus de Beaulieu au petit matin">
  ```

  Create campus.webp from the PNG at about 1200 px wide, quality around 75, then delete the PNG. Keep alt unchanged.
- **Rule:** RGESN images: format and size adapted to display; CNUMR BP image weight
- **Verification:** confirmed by review — campus.png is 3.25 MB at 1700×900 and loaded on every home visit with no width/height; the critical rating fits the scale's several-MB-per-visit criterion. The fix's width/height should match the 1200 px resize in its note.

### GREEN-02 · 🟠 Major · Trip page polls the server every 2 s without end

- **Extract** · [`public/js/carte.js:7`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/js/carte.js#L7)

  ```js
  setInterval(function () {
  ```
- **Finding:** Each open trip page sends a database query every 2 seconds, with no end, even in hidden tabs. Seat counts only change on a reservation, so this is mostly wasted requests.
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

  Polls every 30 s and skips while the tab is hidden. Better: fetch once on load and refresh only after a reservation.
- **Rule:** CNUMR BP polling: reasonable frequency, stop when the tab is hidden
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Confirmed: carte.js polls /api/places every 2 s with no visibility check and no stop, hitting a DB query per open tab. Waste is real but small per request, so major rather than critical.

### GREEN-03 · 🟠 Major · Geocoding API called for every trip on every index request

- **Extract** · [`routes/trajets.js:26`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L26)

  ```js
  trajet.position = await coordonnees(trajet.depart);
  ```
- **Finding:** One sequential HTTP call to the geocoding API per trip, on every visit to the home page. The result is never read by views/index.ejs. Wasted API calls and latency that grows with the number of trips.
- **Fix:**

  ```js
  for (const trajet of liste) {
    trajet.dateLisible = moment(trajet.date).format("dddd D MMMM [à] HH[h]mm");
  }
  ```

  position is unused by the views, so the call is dropped. Then remove axios and the coordonnees() helper. If a position is needed later, geocode once and store it in the database.
- **Rule:** RGESN backend: no repeated external calls per item
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Line 26 makes one sequential geocoding call per trip on every index request, and grep shows position is never read by views/index.ejs or elsewhere; the waste is real but linear, so major rather than critical.

### GREEN-04 · 🟠 Major · A session is created for every anonymous visitor and kept in memory

- **Extract** · [`server.js:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L16)

  ```js
  saveUninitialized: true,
  ```
- **Finding:** Every visitor, bots included, gets a session stored in the default MemoryStore, which never drops them. Server memory grows with traffic. resave: true also writes on every request.
- **Fix:**

  ```js
  saveUninitialized: false,
  ```

  Anonymous visitors then get no session. Also set a cookie maxAge (line 17), and use a store with expiry for logged-in users.
- **Rule:** RGESN: limit the data kept on the server
- **Verification:** confirmed by review — saveUninitialized: true with the default MemoryStore stores a session for every anonymous request, and resave: true writes on every request, so server memory grows with traffic including bots.

### GREEN-05 · 🟠 Major · 0.8–1.2 MB avatar PNGs shown as 48 px circles

- **Extract** · [`views/index.ejs:25`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L25)

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
  ```
- **Finding:** membre-1, -2, -3 are 700×700 PNGs of 1.05, 1.22 and 0.84 MB, shown as 48 px circles. Each trip row downloads one. Also trajet.ejs:4 has no CSS for avatar-grand, so it shows at 700 px.
- **Fix:**

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar" width="48" height="48" loading="lazy">
  ```

  Also resize the avatars to 96×96 WebP (2x the display size). Lazy loading defers rows below the fold.
- **Rule:** RGESN images: format and size adapted to display
- **Verification:** confirmed by review — Avatar PNGs are 0.84–1.22 MB at 700×700 and shown at 48px via style.css:38; trajet.ejs:4 avatar-grand has no CSS, as claimed. The fix adds attributes but does not shrink files, which the note covers.

### GREEN-06 · 🟠 Major · Leaflet and a hidden map loaded on every page

- **Extract** · [`views/partials/entete.ejs:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L10)

  ```html
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  ```
- **Finding:** Leaflet CSS and JS load on every page. carte.js builds a map in #carte-fond, which style.css hides with display: none. The only visible map is an OpenStreetMap iframe. The library and map do nothing.
- **Fix:**

  ```html
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css">
  <link rel="stylesheet" href="/public/css/style.css">
  ```

  Also delete entete.ejs:7 (leaflet.css), the #carte-fond div at entete.ejs:20, and carte.js lines 2-3. Keep the polling code.
- **Rule:** RGESN third-party resources: load only what is used
- **Verification:** confirmed by review — pied.ejs loads carte.js on every page, which calls L.map on the display:none #carte-fond, so Leaflet CSS/JS on every page do nothing visible. The proposed fix alone would make carte.js throw on undefined L, so carte.js lines 2-3 must go too.

### GREEN-07 · 🟡 Minor · No index on commentaires.trajet_id

- **Extract** · [`db.js:11`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/db.js#L11)

  ```js
  db.run(`CREATE TABLE IF NOT EXISTS commentaires (id INTEGER PRIMARY KEY, trajet_id INTEGER, auteur TEXT, texte TEXT)`);
  ```
- **Finding:** Trip pages filter comments by trajet_id (routes/trajets.js:38). With no index, each lookup scans the whole comments table. Impact is small now, and grows with comments.
- **Fix:**

  ```js
  db.run("CREATE INDEX IF NOT EXISTS idx_commentaires_trajet ON commentaires(trajet_id)");
  ```

  Add it inside db.serialize, after the CREATE TABLE statement.
- **Rule:** RGESN: database index on filtered columns
- **Verification:** confirmed by review — Verified: routes/trajets.js:38 runs SELECT ... FROM commentaires WHERE trajet_id = ?, and db.js creates no index on trajet_id. Impact is small and grows with table size, so minor fits.

### GREEN-08 · 🟡 Minor · Trip list loads every matching row with no LIMIT

- **Extract** · [`routes/trajets.js:17`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L17)

  ```js
  const sql = "SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
  ```
- **Finding:** The home page fetches all matching trips and renders an avatar image for each one. No LIMIT and no page parameter, so the response grows with every trip added.
- **Fix:**

  ```js
    "WHERE t.depart LIKE ? ORDER BY t.date LIMIT 50 OFFSET ?";
  db.all(sql, ["%" + ville + "%", (Number(req.query.page) || 0) * 50], async function (err, lignes) {
  ```

  Pass ['%' + ville + '%', (Number(req.query.page) || 0) * 50] as params to db.all at line 19. This also removes the string concatenation of ville.
- **Rule:** RGESN: pagination of lists
- **Verification:** confirmed by review — The query at lines 17-18 has no LIMIT and index.ejs renders an avatar per row, so the list grows unbounded; the proposed fix is incomplete because db.all at line 19 still passes no parameters.

### GREEN-09 · 🟡 Minor · moment.js imported for a single date format

- **Extract** · [`routes/trajets.js:27`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L27)

  ```js
  trajet.dateLisible = moment(trajet.date).format("dddd D MMMM [à] HH[h]mm");
  ```
- **Finding:** The moment 2.29.3 library is loaded for one format call. The browser-independent Intl API in Node does the same job with no dependency.
- **Fix:**

  ```js
  trajet.dateLisible = new Date(trajet.date).toLocaleString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  ```

  Output reads 08:30 instead of 08h30. Then remove the moment require at line 3 and the moment entry in package.json.
- **Rule:** RGESN: lightweight dependencies
- **Verification:** confirmed by review — moment is required at line 3 and used only for the one format call at line 27; a dependency-level cosmetic waste, so minor.

### GREEN-10 · 🟡 Minor · No gzip or brotli compression on responses

- **Extract** · [`server.js:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L8)

  ```js
  const app = express();
  ```
- **Finding:** HTML pages, CSS and JS are sent uncompressed. The gain is on text only: PNG images do not shrink further. The trip list HTML grows with the number of trips.
- **Fix:**

  ```js
  const app = express();
  app.use(require("compression")());
  ```

  Install the compression package first. It must be placed before the routes and static files.

  > ⚠️ **New dependency:** this fix adds `compression` to the project.
- **Rule:** RGESN: compression of text responses
- **Verification:** confirmed by review — No compression middleware is used and compression is absent from package.json, so text responses go uncompressed; the gain is small because the CSS and JS files are tiny.

### GREEN-11 · 🟡 Minor · Static files served with no cache lifetime

- **Extract** · [`server.js:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L12)

  ```js
  app.use(express.static(__dirname));
  ```
- **Finding:** Express defaults to max-age=0 here. The 6 MB of images are revalidated on every visit instead of being reused from the browser cache.
- **Fix:**

  ```js
  app.use(express.static(__dirname, { maxAge: "7d" }));
  ```

  If avatars are replaced under the same file name, use a shorter maxAge or versioned file names.
- **Rule:** RGESN: HTTP cache on static files
- **Verification:** confirmed by review — express.static uses max-age=0 by default, so the roughly 6.4 MB of images are revalidated; the browser gets 304 responses, so bodies are not re-downloaded, which keeps the impact minor.

### GREEN-12 · 🟡 Minor · Full Font Awesome stylesheet loaded for two header icons

- **Extract** · [`views/partials/entete.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L16)

  ```html
  <a href="/"><i class="fa-solid fa-car"></i></a>
  ```
- **Finding:** The whole Font Awesome 6.5.1 CSS and its webfonts load from cdnjs on every page, for two icons (car, user). Also see line 8 and line 17.
- **Fix:**

  ```html
  <a href="/">Trajets</a>
  <a href="/compte">Mon compte</a>
  ```

  Replaces both icons with text links, which also gives them an accessible name. Then delete the stylesheet link at entete.ejs:8.
- **Rule:** RGESN third-party resources: no full icon library for a few icons
- **Verification:** confirmed by review — Font Awesome is used only for the two header icons on lines 16-17 (no other fa- usage in views), so the full cdnjs stylesheet serves two glyphs on every page.

### GREEN-13 · 🟡 Minor · Map iframe loads eagerly on every trip page

- **Extract** · [`views/trajet.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L16)

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>
  ```
- **Finding:** A full OpenStreetMap app loads with every trip page, even when the map sits below the fold. No loading="lazy" attribute, so the request starts at once.
- **Fix:**

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300" loading="lazy"></iframe>
  ```

  Defers the map until it nears the viewport. A static image linking to the map would be lighter still.
- **Rule:** RGESN: lazy-load third-party embeds
- **Verification:** confirmed by review — The third-party OpenStreetMap iframe at line 16 has no loading="lazy", so its request starts with the page; adding the attribute is a valid, low-impact optimisation.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Accessibility | Seat status container not announced when it changes | `views/trajet.ejs:8` | The seat spans contain no text, and carte.js only changes className, so a role="status" container would have nothing to announce; the fix is ineffective without the text labels of A11Y-10. |
| REJ-02 | Security | Whole member record kept in the session | `routes/compte.js:16` | The claim that every template reads res.locals.membre is false: no view references membre, and the session is server-side (express-session MemoryStore), so the hash is not sent to clients. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.

- gitleaks did not run: gitleaks is not installed on this machine.

### Agent summaries

<details><summary>Accessibility</summary>

I recorded 19 accessibility findings across the templates, the shared partials, the stylesheet and the trip-page script.

**What I examined**
- All relevant files in full: `views/index.ejs`, `views/trajet.ejs`, `views/partials/entete.ejs`, `views/partials/pied.ejs`, `public/css/style.css`, `public/js/carte.js`. I also read `routes/trajets.js`, `routes/compte.js`, `server.js` and `public/img/logo.svg` for context.
- Pattern searches for `alt=`, `tabindex`, `aria-`, `role=`, `target=`, `outline`, `lang=`, viewport zoom limits, and colour and font-size declarations. They matched my reading.
- Pre-scan items: I checked each one in the file. Contrast: `.bouton` is 2.10:1 on its own background (#8bc34a). `.details` is 2.38:1, because no ancestor sets a background, so the page white applies. Both are reported.
- Items the pre-scan did not flag but I checked by hand: no clickable `div`/`span`, no positive `tabindex`, no modal or keyboard trap, no `target="_blank"`, no media autoplay, no charts, no duplicate `id`, the logo and campus alt texts are fine, and the viewport meta allows zoom.

**Not verified (needs a browser or assistive technology)**
- Actual screen reader output for the icon links, the seat states and the login error.
- Real keyboard focus flow, including where focus lands after `location.reload()` following a reservation.
- Whether the Font Awesome script adds `aria-hidden` to the icons, which would not change the unnamed link finding.
- Rendered contrast of the seat dots (1.4.11) and of the Leaflet/OSM embeds, which load from external hosts.
- Behaviour of the 2-second refresh in a live browser, and whether the 401 login page renders as the code suggests.

</details>

<details><summary>Security</summary>

The security audit is done. I reported 25 findings: 5 critical in the code, 4 critical or major secrets and configuration issues, and dependency findings for each vulnerable direct package.

**Examined:** every server file (`server.js`, `db.js`, `routes/compte.js`, `routes/trajets.js`), all views and partials, `public/js/carte.js`, `.env`, `.gitignore`, `package.json`, `README.md`, `.gitattributes`, `logo.svg` and `style.css`. The two accessibility items in the style sheet were left to the accessibility axis.

**Most urgent:**
- **Remote code execution:** `eval(req.query.filtre)` in `routes/trajets.js`.
- **SQL injection:** the city search concatenates user input into the query.
- **Exposed files:** `express.static(__dirname)` serves `.env`, `db.js`, the routes and the SQLite database (`covoit.db`, with password hashes).
- **Stored XSS:** comments are printed with `<%- %>`.
- **Committed secrets:** the geocoding key sits in `.env`, which `.gitignore` does not exclude. The session secret also has a hardcoded fallback in `server.js`.

**Other notable issues:** SHA-1 passwords without salt, a predictable reset token that is never sent, a profile route that skips the ownership check, phone numbers shown to anonymous visitors, and a crash path when the geocoding call fails.

**Not verified (needs running the app or a tool):**
- Whether `.env` is actually tracked in git. The snapshot contains it and `.gitignore` does not exclude it, but I could not read the git index.
- gitleaks was not run, so the secret check rests on reading the files only.
- The exploitability of the eval, injection and XSS findings, and the cookie and CSP behaviour in a real browser.
- The SRI hashes in the Leaflet fix come from memory and must be checked against the official pages. The Font Awesome hash is a placeholder.
- The transitive dependency issues are only covered through the direct packages they come from.

**Outside my axis:** the `reserver()` function in `public/js/carte.js` calls `/api/reserver/:id`, which no route defines. This is a functional bug, so I did not report it.

</details>

<details><summary>Green IT</summary>

The Green IT audit is done. I reported 13 findings: 3 critical, 3 major and 7 minor. Every file on the axis was read, and each lead from the inventory was checked against the code.

**Findings by severity**
- **Critical**
  - `routes/trajets.js:26`: one geocoding API call per trip on every home-page visit. The result is never read by the views.
  - `public/js/carte.js:7`: a database query every 2 s, with no stop, including in hidden tabs.
  - `views/index.ejs:4`: a 3.25 MB PNG photo as the landing-page hero, with no WebP and no dimensions.
- **Major**
  - `views/index.ejs:25`: 0.84–1.22 MB PNG avatars shown at 48 px. The trip page's `avatar-grand` class has no CSS, so it shows at 700 px.
  - `views/partials/entete.ejs:10`: Leaflet loads on every page, and `carte.js` builds a map in a container that CSS hides.
  - `server.js:16`: a session is created for every anonymous visitor and kept in the default MemoryStore.
- **Minor**
  - Full Font Awesome stylesheet for two header icons.
  - Eager OpenStreetMap iframe on the trip page.
  - Static files with no cache lifetime.
  - No compression middleware.
  - `moment` used for one date format.
  - Trip list with no LIMIT.
  - Missing index on `commentaires.trajet_id`.

**Good practices already in place (not reported)**
- System fonts only, with no webfont download.
- The logo is an SVG with explicit dimensions.
- The places lookup is by primary key.
- The stylesheet and client script are small.
- The dependency set is modest.

**Checked, not reported**
- `ejs` has no direct `require`, but it is the Express view engine (`server.js:10`), so it is used.
- `express-session` and `dotenv` are used.
- The reload after reservation (`carte.js:18`) is not reported. The `/api/reserver` route does not exist in `routes/trajets.js`, so I could not confirm the flow.

**Not verified (needs a browser or a running server)**
- Real page weight, the number of avatars shown, the actual Leaflet and Font Awesome transfer sizes, and the geocoding latency.
- Whether the hidden Leaflet map triggers any tile requests.
- The exact MemoryStore growth under real traffic.
- The `RGESN` and `CNUMR BP` labels are given by theme, not by number, because I did not check them against the reference text.

**Outside my axis, for the security and functional agents**
- `server.js:12` serves the whole project root, which exposes `.env` and the SQLite file.
- `routes/trajets.js:18` concatenates `ville` into the SQL, and line 23 passes the filter to `eval`.
- `routes/compte.js` hashes passwords with SHA-1 and no salt.
- The lockfile is missing.

</details>

### Cost of the audit

80 model requests in 261 s: 924,016 input tokens (including 628,952 read from the cache) and 164,321 output tokens.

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
Not run: gitleaks is not installed on this machine.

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
