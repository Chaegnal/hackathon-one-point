# Audit report — audit-finale

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-finale` (commit `b2d17d7`) — 20 files.  
> Generated on 2026-12-04 at 12:06 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 0 | 11 | 5 | **16** |
| Security | 5 | 12 | 10 | **27** |
| Green IT | 2 | 3 | 8 | **13** |
| **Total** | **7** | **26** | **23** | **56** |

The project is in poor shape on all three axes, with 56 verified findings: 7 critical, 26 major and 23 minor. Security is the most urgent: a live geocoding key sits in a committed .env file, the trip search is vulnerable to SQL injection and to eval() on a public query parameter, and the whole project root is served statically, exposing the SQLite database. Accessibility has 11 major issues, mainly low contrast, unlabelled controls, a missing page language, generic titles and a header whose icon-only links are unusable for screen reader users. Green IT is dominated by one sequential external geocoding call per trip on every home-page request, a 3.25 MB PNG hero image and a 2-second polling loop that never stops.

**Where to start:**

1. Rotate the exposed geocoding key and add .env and covoit.db to .gitignore before any further commit (SEC-01).
2. Replace the concatenated ville query with bound parameters and remove the eval() call on filtre in routes/trajets.js (SEC-02, SEC-03).
3. Restrict express.static to the public/ directory and escape the comment body output in views/trajet.ejs (SEC-04, SEC-05).
4. Remove the per-trip geocoding call from the home-page loop, whose result is never read, and stop the 2-second polling in carte.js (GREEN-01, GREEN-03).
5. Upgrade the vulnerable ejs, express and sqlite3 packages and plan a migration away from unsalted SHA-1 password hashes (SEC-06, SEC-07, SEC-08, SEC-09).
6. Add a lang attribute and page-specific titles in the shared header, restore a visible focus style, and label the search field and filter select (A11Y-08, A11Y-09, A11Y-03, A11Y-04).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🟠 Major | Trip details text is grey on white with 2.38:1 contrast | `public/css/style.css:45` |
| A11Y-02 | 🟠 Major | Contrast of the white "Réserver" button text is 2.10:1 | `public/css/style.css:69` |
| A11Y-03 | 🟠 Major | Global focus outline removed with no replacement style | `public/css/style.css:76` |
| A11Y-04 | 🟠 Major | Search field and select have no label (placeholder only) | `views/index.ejs:9` |
| A11Y-05 | 🟠 Major | Login error message is empty; the error is shown only as a red bar | `views/index.ejs:19` |
| A11Y-06 | 🟠 Major | Driver avatar image has no alt attribute | `views/index.ejs:25` |
| A11Y-07 | 🟠 Major | Repeated link text "Voir" makes no sense out of context | `views/index.ejs:29` |
| A11Y-08 | 🟠 Major | Page language not declared (lang missing on html element) | `views/partials/entete.ejs:2` |
| A11Y-09 | 🟠 Major | Page title is generic and identical on every page | `views/partials/entete.ejs:6` |
| A11Y-10 | 🟠 Major | Header icon-only links have no accessible name (home and account) | `views/partials/entete.ejs:16` |
| A11Y-11 | 🟠 Major | Seat availability conveyed only by colour, and its live updates are not announced | `views/trajet.ejs:10` |
| A11Y-12 | 🟡 Minor | Heading level skipped: h1 directly followed by h3 | `views/index.ejs:27` |
| A11Y-13 | 🟡 Minor | No skip link before the header navigation | `views/partials/entete.ejs:13` |
| A11Y-14 | 🟡 Minor | "Réserver" action is a link with href="#" and an inline onclick | `views/trajet.ejs:14` |
| A11Y-15 | 🟡 Minor | Embedded map iframe has no title | `views/trajet.ejs:16` |
| A11Y-16 | 🟡 Minor | Comment author field lacks autocomplete for a personal first name | `views/trajet.ejs:28` |
| SEC-01 | 🔴 Critical | Live geocoding API key committed in the .env file, which is not ignored by git | `.env:3` |
| SEC-02 | 🔴 Critical | SQL injection in trip search through string concatenation | `routes/trajets.js:18` |
| SEC-03 | 🔴 Critical | Remote code execution: eval() on a user-supplied query parameter | `routes/trajets.js:23` |
| SEC-04 | 🔴 Critical | Whole project root served statically, exposing the database and source code | `server.js:12` |
| SEC-05 | 🔴 Critical | Stored XSS: unescaped comment text rendered with <%- %> | `views/trajet.ejs:22` |
| SEC-06 | 🟠 Major | Vulnerable dependency: ejs 3.1.6 (template injection, critical) | `package.json:12` |
| SEC-07 | 🟠 Major | Vulnerable dependency: express 4.17.1 (XSS in redirect, open redirect) | `package.json:13` |
| SEC-08 | 🟠 Major | Vulnerable dependency: sqlite3 5.0.2 (DoS, code execution via object coercion, tar) | `package.json:16` |
| SEC-09 | 🟠 Major | Passwords hashed with unsalted SHA-1 | `routes/compte.js:8` |
| SEC-10 | 🟠 Major | No brute-force protection on the login route | `routes/compte.js:11` |
| SEC-11 | 🟠 Major | Any logged-in member can modify another member's profile (IDOR) | `routes/compte.js:30` |
| SEC-12 | 🟠 Major | Unhandled promise rejection in the search callback can crash the server | `routes/trajets.js:26` |
| SEC-13 | 🟠 Major | Hardcoded fallback session secret | `server.js:14` |
| SEC-14 | 🟠 Major | Sessions saved for every anonymous visitor, unbounded in memory | `server.js:16` |
| SEC-15 | 🟠 Major | Session cookie without HttpOnly and Secure flags | `server.js:17` |
| SEC-16 | 🟠 Major | Driver phone numbers and member data exposed publicly on the home page | `views/index.ejs:28` |
| SEC-17 | 🟠 Major | Leaflet script loaded from a CDN without Subresource Integrity | `views/partials/entete.ejs:10` |
| SEC-18 | 🟡 Minor | No lockfile committed: dependency versions not reproducible | repository |
| SEC-19 | 🟡 Minor | Vulnerable dependency: axios 0.27.2 (SSRF, credential leakage, CSRF) | `package.json:10` |
| SEC-20 | 🟡 Minor | Vulnerable dependency: express-session 1.17.0 (cookie, on-headers) | `package.json:14` |
| SEC-21 | 🟡 Minor | Vulnerable dependency: moment 2.29.3 (ReDoS, path traversal via locale) | `package.json:15` |
| SEC-22 | 🟡 Minor | Full member row, including password hash and reset token, stored in the session | `routes/compte.js:16` |
| SEC-23 | 🟡 Minor | Password reset token generated with Math.random and stored in clear | `routes/compte.js:22` |
| SEC-24 | 🟡 Minor | No CSRF token on state-changing POST routes | `routes/compte.js:27` |
| SEC-25 | 🟡 Minor | Comments accepted without validation, length limit or trip existence check | `routes/trajets.js:46` |
| SEC-26 | 🟡 Minor | No HTTP security headers and no Content Security Policy | `server.js:8` |
| SEC-27 | 🟡 Minor | Stack traces returned to clients: no custom error handler | `server.js:25` |
| GREEN-01 | 🔴 Critical | External geocoding API called once per trip on every home-page request (N+1, no cache) | `routes/trajets.js:26` |
| GREEN-02 | 🔴 Critical | 3.25 MB PNG photo as hero image on the home page | `views/index.ejs:4` |
| GREEN-03 | 🟠 Major | Map status polling every 2 seconds, never stopped, hitting the server forever | `public/js/carte.js:7` |
| GREEN-04 | 🟠 Major | membre-2.png: 1.22 MB PNG avatar displayed at 48 px | `views/index.ejs:25` |
| GREEN-05 | 🟠 Major | Leaflet (CSS and JS) loaded on every page although the map is hidden and unused | `views/partials/entete.ejs:10` |
| GREEN-06 | 🟡 Minor | commentaires.trajet_id has no index although it is filtered on every trip page | `db.js:11` |
| GREEN-07 | 🟡 Minor | Full page reload after each reservation instead of updating the seat display | `public/js/carte.js:18` |
| GREEN-08 | 🟡 Minor | axios (a large HTTP client) used for a single GET request | `routes/trajets.js:2` |
| GREEN-09 | 🟡 Minor | moment.js (about 300 kB) imported for a single date format | `routes/trajets.js:3` |
| GREEN-10 | 🟡 Minor | No HTTP compression middleware on the Express server | `server.js:3` |
| GREEN-11 | 🟡 Minor | Static files served without any Cache-Control / max-age policy | `server.js:12` |
| GREEN-12 | 🟡 Minor | Full Font Awesome stylesheet from a CDN to display three icons | `views/partials/entete.ejs:8` |
| GREEN-13 | 🟡 Minor | Trip-page OpenStreetMap iframe loaded eagerly, without loading="lazy" | `views/trajet.ejs:16` |

## Accessibility — 16 findings

### A11Y-01 · 🟠 Major · Trip details text is grey on white with 2.38:1 contrast

- **Where:** `public/css/style.css:45`
- **Rule:** RGAA 3.2
- **Finding:** The .details paragraph (date, price, driver name and phone number of each trip, index.ejs:28) uses #a8a8a8 text, which gives 2.38:1 on white. No parent declares a background: the paragraph sits in a div inside li.trajet, which has only a border, and the body has no background, so the browser white applies. The text is 12.8px, not large, so the 4.5:1 minimum applies, and this is essential trip information.
- **Extract:**

  ```
  color: #a8a8a8;
  ```
- **Fix:** Use a darker grey that passes on white, for example color: #595959 (about 7:1), instead of #a8a8a8.
- **Verification:** confirmed by review — .details sets color #a8a8a8 with font-size 0.8rem (12.8px) and no background is declared on any ancestor (body, .trajet, li), so text sits on white at about 2.38:1. index.ejs line 28 uses this class for the date, price, driver name and phone, which is essential information.

### A11Y-02 · 🟠 Major · Contrast of the white "Réserver" button text is 2.10:1

- **Where:** `public/css/style.css:69`
- **Rule:** RGAA 3.2
- **Finding:** In the .bouton rule the text is #ffffff on background #8bc34a (line 68), a contrast of 2.10:1 (computed from the declared colours, matching the pre-scan), below the 4.5:1 required for normal text. The text is 16px and not bold, so it is not large text. The button sits directly in the main element with no coloured parent, and it is the main action of the trip page ("Réserver", trajet.ejs:14).
- **Extract:**

  ```
  color: #fff;
  ```
- **Fix:** Darken the background or the text so the pair reaches 4.5:1, for example keep color: #fff and set background: #33691e (contrast about 6.0:1).
- **Verification:** confirmed by review — .bouton sets color #fff on background #8bc34a (line 68); the relative luminance computes to about 2.10:1. The text is 16px regular (no font-size or weight override), so the 4.5:1 threshold applies, and trajet.ejs line 14 uses this class for the Réserver link.

### A11Y-03 · 🟠 Major · Global focus outline removed with no replacement style

- **Where:** `public/css/style.css:76`
- **Rule:** RGAA 10.7
- **Finding:** The rule "button:focus, .bouton:focus, a:focus" sets outline: 0 with no other focus indicator, so keyboard users cannot see which link, button or the "Réserver" action has focus across the header, trip list and login form. The pre-scan flags the same rule. Inputs and selects keep the browser default, so the inconsistency adds to the confusion.
- **Extract:**

  ```
  outline: 0;
  ```
- **Fix:** Replace the removal with a visible indicator: button:focus, .bouton:focus, a:focus { outline: 3px solid #1a237e; outline-offset: 2px; }
- **Verification:** confirmed by review — Lines 73-76 set "outline: 0" on button:focus, .bouton:focus and a:focus, and a search of all CSS and EJS files finds no other focus indicator or replacement style. Header links, the "Voir" links and the Réserver button therefore lose all visible focus.

### A11Y-04 · 🟠 Major · Search field and select have no label (placeholder only)

- **Where:** `views/index.ejs:9`
- **Rule:** RGAA 11.1
- **Finding:** The departure-city input has only a placeholder, which disappears as soon as the user types and is not a reliable accessible name. The filter select on line 10 (<select name="filtre">) also has no label, no aria-label and no aria-labelledby. The pre-scan confirms both fields have no linked label.
- **Extract:**

  ```
  <input type="text" name="ville" value="<%= ville %>" placeholder="Ville de départ">
  ```
- **Fix:** Add visible labels linked by id: <label for="ville">Ville de départ</label> <input type="text" id="ville" name="ville" value="<%= ville %>" placeholder="ex. Rennes"> and <label for="filtre">Filtrer les trajets</label> <select id="filtre" name="filtre">.
- **Verification:** confirmed by review — Line 9 input has only a placeholder and no label, aria-label or aria-labelledby; the select on line 10 has no label either (only option texts), and the only labels in the file are on lines 37 and 39 for the login form. The problem is confirmed.

### A11Y-05 · 🟠 Major · Login error message is empty; the error is shown only as a red bar

- **Where:** `views/index.ejs:19`
- **Rule:** RGAA 11.10
- **Finding:** When login fails, routes/compte.js renders this view with erreur: true, but the paragraph is empty, so no text tells the user what went wrong. The only signal is a 4px-high red bar (style.css line 79-82), which is a colour-only cue and is not announced to screen readers (no role="alert" or aria-live). Users who cannot see the bar get no feedback at all after a failed login.
- **Extract:**

  ```
  <p class="message-erreur"></p>
  ```
- **Fix:** Put a text message in the paragraph and announce it: <p class="message-erreur" role="alert">E-mail ou mot de passe incorrect.</p>, and mark the invalid fields with aria-invalid="true" and aria-describedby pointing to that message.
- **Verification:** confirmed by review — routes/compte.js line 15 renders this view with erreur: true on failed login, and the paragraph on line 19 is empty. The style (style.css lines 79-82) is only a 4px red bar with no role="alert" or aria-live, so no text or announcement reports the error.

### A11Y-06 · 🟠 Major · Driver avatar image has no alt attribute

- **Where:** `views/index.ejs:25`
- **Rule:** RGAA 1.1
- **Finding:** Each trip in the list shows the driver's photo with no alt attribute. Screen readers then read the image file name from the database (t.avatar) instead of an identifying text. The photo is informative (it identifies the driver), so it needs an alternative. Confirmed by the pre-scan.
- **Extract:**

  ```
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
  ```
- **Fix:** Give the image the driver's name: <img src="/public/img/avatars/<%= t.avatar %>" alt="Photo de <%= t.prenom %>" class="avatar">, which is the information the photo conveys.
- **Verification:** confirmed by review — Line 25 renders the driver avatar with no alt attribute, unlike the other images in the project (e.g. trajet.ejs line 4 uses alt=""). The avatar is informative, so the missing alt is a real RGAA 1.1 failure, though the driver's first name is also printed nearby, which limits the impact.

### A11Y-07 · 🟠 Major · Repeated link text "Voir" makes no sense out of context

- **Where:** `views/index.ejs:29`
- **Rule:** RGAA 6.1
- **Finding:** Every trip in the results list has a link with the same text "Voir", with the destination only in a separate heading. Out of context (links list, or screen reader navigation by links) the user cannot tell which trip each link opens. Confirmed by the pre-scan.
- **Extract:**

  ```
  <a href="/trajet/<%= t.id %>">Voir</a>
  ```
- **Fix:** Make the name self-describing: <a href="/trajet/<%= t.id %>">Voir le trajet <%= t.depart %> → <%= t.arrivee %></a>, or use aria-label on the link with the same content.
- **Verification:** confirmed by review — Each trip in the loop (lines 23-32) gets an identical "Voir" link with only the id in the href and no accessible context; the destination heading is outside the link, so the link text alone does not identify the trip. This is a real RGAA 6.1 failure.

### A11Y-08 · 🟠 Major · Page language not declared (lang missing on html element)

- **Where:** `views/partials/entete.ejs:2`
- **Rule:** RGAA 8.3
- **Finding:** The shared header partial opens the document with a bare <html> tag, so every page (index.ejs and trajet.ejs, both including this partial) has no default language. Screen readers cannot select the French voice and may pronounce the French content with the wrong language rules.
- **Extract:**

  ```
  <html>
  ```
- **Fix:** Change the opening tag to: <html lang="fr">
- **Verification:** confirmed by review — Line 2 is a bare "<html>" tag with no lang attribute, and index.ejs and trajet.ejs both include this partial as their first line, so no page declares a language. Nothing elsewhere in the repository sets lang.

### A11Y-09 · 🟠 Major · Page title is generic and identical on every page

- **Where:** `views/partials/entete.ejs:6`
- **Rule:** RGAA 8.5
- **Finding:** The shared partial hard-codes the same title for every page: the pre-scan confirms "Covoit'Campus" for index.ejs and trajet.ejs. Users with several tabs or a screen reader cannot tell which page they are on from the title, and a trip page is not identified at all. The title is set once in the shared partial, so the problem applies to all pages that include it.
- **Extract:**

  ```
  <title>Covoit'Campus</title>
  ```
- **Fix:** Pass a title from each route and use it in the partial, e.g. in the partial: <title><%= typeof titre !== "undefined" ? titre + " · Covoit'Campus" : "Covoit'Campus" %></title>, and in routes/trajets.js call res.render("trajet", { titre: trajet.depart + " → " + trajet.arrivee, ... }).
- **Verification:** confirmed by review — The title is hard-coded as "Covoit'Campus" at line 6 and no template overrides it, so index.ejs and trajet.ejs share the same title. This is a valid RGAA 8.5 issue with partial impact on multi-tab and screen reader users.

### A11Y-10 · 🟠 Major · Header icon-only links have no accessible name (home and account)

- **Where:** `views/partials/entete.ejs:16`
- **Rule:** RGAA 6.1
- **Finding:** The two links of the header navigation contain only a Font Awesome icon with no text, aria-label or title, so a screen reader announces an unnamed link. The account link (line 17, <a href="/compte"><i class="fa-solid fa-user"></i></a>) has the same problem, and it is the only way to reach the login and profile features, which are therefore unusable for screen reader users. Both links are in the shared partial, so they affect every page.
- **Extract:**

  ```
  <a href="/"><i class="fa-solid fa-car"></i></a>
  ```
- **Fix:** Add a text name and hide the decorative icon: <a href="/" aria-label="Rechercher un trajet"><i class="fa-solid fa-car" aria-hidden="true"></i></a> and <a href="/compte" aria-label="Mon compte"><i class="fa-solid fa-user" aria-hidden="true"></i></a>
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — The unnamed icon links are a real RGAA 6.1 failure, but the login form is directly on index.ejs (lines 35-42) and the home link duplicates the named logo link, so the impact is partial rather than blocking; the account link also has no GET route in routes/compte.js.

### A11Y-11 · 🟠 Major · Seat availability conveyed only by colour, and its live updates are not announced

- **Where:** `views/trajet.ejs:10`
- **Rule:** RGAA 3.1
- **Finding:** The four seats are empty spans whose only meaning is their green (.place.libre) or red (.place.prise) background, so the number of free seats is invisible to screen reader users and to people who cannot distinguish the colours. The script in public/js/carte.js (lines 7-14) changes these classes every 2 seconds with no text update and no aria-live region, so the change is never announced either.
- **Extract:**

  ```
  <span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"></span>
  ```
- **Fix:** Give the seats a text equivalent: a visually hidden sentence in the #places container, e.g. <p class="visually-hidden" id="places-texte" aria-live="polite"><%= trajet.places %> place(s) libre(s) sur 4</p>, updated by the script in carte.js together with the classes, and mark each span with aria-hidden="true".
- **Verification:** confirmed by review — The four seat spans are empty and their state is only conveyed by the classes "place libre"/"place prise" (colour). public/js/carte.js lines 11-12 swap the classes every 2 seconds with no text update, and no aria-live region exists in views/trajet.ejs.

### A11Y-12 · 🟡 Minor · Heading level skipped: h1 directly followed by h3

- **Where:** `views/index.ejs:27`
- **Rule:** RGAA 9.1
- **Finding:** The trip titles are h3 elements placed directly after the page h1, with no h2 in between, and the only h2 ("Se connecter") comes after them. The heading outline is therefore h1 → h3 → h2, which breaks the hierarchy for screen reader users who navigate by headings. Confirmed by the pre-scan.
- **Extract:**

  ```
  <h3><%= t.depart %> → <%= t.arrivee %></h3>
  ```
- **Fix:** Use <h2> for the trip titles (and keep "Se connecter" as an h2): <h2><%= t.depart %> → <%= t.arrivee %></h2>.
- **Verification:** confirmed by review — The page outline is h1 (line 5), then h3 trip titles (line 27), then the only h2 "Se connecter" (line 35); the entete partial has no headings. The skipped level is confirmed, with a minor impact.

### A11Y-13 · 🟡 Minor · No skip link before the header navigation

- **Where:** `views/partials/entete.ejs:13`
- **Rule:** RGAA 12.7
- **Finding:** The shared header is the first element of body and contains no link to the main content, so keyboard users must tab through the logo and navigation links on each page before reaching the content. The pre-scan confirms that no skip link is the first link on index.ejs and trajet.ejs.
- **Extract:**

  ```
  <header class="entete">
  ```
- **Fix:** Insert as the first child of <body>: <a href="#contenu" class="lien-evitement">Aller au contenu</a>, and add id="contenu" to the <main> element of each view (index.ejs:2 and trajet.ejs:2), with a CSS rule that shows the link on focus.
- **Verification:** confirmed by review — A search of the repository finds no skip link or "skip" anchor, and the header is the first element of body. The header is short (logo plus two links), so the impact is low, which supports minor.

### A11Y-14 · 🟡 Minor · "Réserver" action is a link with href="#" and an inline onclick

- **Where:** `views/trajet.ejs:14`
- **Rule:** RGAA 7.1
- **Finding:** An action that changes server state (a reservation) is exposed as a link, so assistive technology announces a link while the element performs a button action. The href="#" also jumps to the top of the page if the script is not running, and the inline onclick makes the action depend on JavaScript. The link is focusable and reachable with Enter, so the impact is mainly on semantics.
- **Extract:**

  ```
  <a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">Réserver</a>
  ```
- **Fix:** Use a real button in a form that works without script: <form method="post" action="/trajet/<%= trajet.id %>/reservation"><button type="submit" class="bouton">Réserver</button></form>, with the route handling the reservation, or at least <button type="button" class="bouton" data-trajet="<%= trajet.id %>">Réserver</button> bound by addEventListener in carte.js.
- **Verification:** confirmed by review — The "Réserver" action is an <a href="#"> with an inline onclick calling reserver(), which triggers a server-side POST. It is a state-changing action exposed as a link, as described, with a low impact mainly on semantics.

### A11Y-15 · 🟡 Minor · Embedded map iframe has no title

- **Where:** `views/trajet.ejs:16`
- **Rule:** RGAA 2.1
- **Finding:** The OpenStreetMap iframe has no title attribute, so screen reader users hear an unnamed frame and cannot know it is a map of the campus area. The pre-scan confirms the missing title.
- **Extract:**

  ```
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>
  ```
- **Fix:** Add a title that describes the content: <iframe title="Carte du secteur de Beaulieu" src="..." width="100%" height="300"></iframe>.
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — The OpenStreetMap iframe on line 16 has no title attribute, confirmed. The map is decorative or supplementary rather than essential content, so the impact is partial; severity lowered from major to minor.

### A11Y-16 · 🟡 Minor · Comment author field lacks autocomplete for a personal first name

- **Where:** `views/trajet.ejs:28`
- **Rule:** WCAG 1.3.5
- **Finding:** The field "Votre prénom" collects the user's first name, which is personal data, but has no autocomplete attribute, so browsers and password/autofill helpers cannot fill it in. This makes the form harder for users with motor or cognitive difficulties. The login form on index.ejs already uses autocomplete for its fields.
- **Extract:**

  ```
  <input type="text" id="auteur" name="auteur">
  ```
- **Fix:** Add the purpose token: <input type="text" id="aut***" name="aut***" autocomplete="giv*******">.
- **Verification:** confirmed by review — The input id="auteur" on line 28 has no autocomplete attribute, while views/index.ejs lines 38 and 40 do use autocomplete for their fields. The field collects a first name, so the minor severity is right.

## Security — 27 findings

### SEC-01 · 🔴 Critical · Live geocoding API key committed in the .env file, which is not ignored by git

- **Where:** `.env:3`
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Finding:** A production-looking ("gk_live_") API key is stored in the repository, together with the session secret on line 2. The .gitignore file only contains "node_modules/", so .env and the runtime database covoit.db are not excluded from commits. Anyone with read access to the repository (or to its history) can use the key and bill or abuse the account of the geocoding service.
- **Extract:**

  ```
  GEOCODAGE_CLE=gk_live_7Hq2mX9vR4tL8cW1nB6zP3sD0fJ5yK2a
  ```
- **Fix:** Revoke and rotate the key at the provider now, remove .env from the index (git rm --cached .env), add ".env" and "*.db" to .gitignore, purge the history (git filter-repo or BFG), and commit a .env.example with empty values: GEOCODAGE_CLE=, SESSION_SECRET=.
- **Verification:** confirmed by review — Line 3 of .env contains the GEOCODAGE_CLE value exactly as quoted, alongside the SESSION_SECRET on line 2. The .gitignore only lists "node_modules/" and .gitattributes does not exclude .env, so the file is not ignored and the secret is committable; this is a leak of a credential, hence critical. (The mention of covoit.db is not verifiable: no such file appears in the inventory, but the core finding holds.)

### SEC-02 · 🔴 Critical · SQL injection in trip search through string concatenation

- **Where:** `routes/trajets.js:18`
- **Rule:** OWASP A03:2021 – Injection
- **Finding:** The query parameter `ville` from GET / is concatenated into the SQL string (line 17-18) instead of being bound. Any anonymous visitor can read or alter the database (members' password hashes, reset tokens, phone numbers) with a UNION or stacked query, and the injection is reachable from the public home page.
- **Extract:**

  ```
  "WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";
  ```
- **Fix:** Bind the value as a parameter and build the pattern in JavaScript:
  const sql = "SELECT t.id, t.depart, t.arrivee, t.date, t.places, t.prix, t.conducteur_id, m.prenom, m.telephone, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id WHERE t.depart LIKE ? ORDER BY t.date";
  db.all(sql, ["%" + ville + "%"], async function (err, lignes) { ... });
  (Also select only the columns the view needs, without m.email.)
- **Verification:** confirmed by review — The `ville` query parameter is concatenated into the SQL string at lines 17-18 with no binding, and GET / is publicly mounted at "/" in server.js. A UNION read can reach the membres table (mot_de_passe, jeton_reinit, telephone) in the same covoit.db; the stacked-query part of the description is overstated since sqlite3's db.all runs only one statement, but the read-exfiltration impact holds.

### SEC-03 · 🔴 Critical · Remote code execution: eval() on a user-supplied query parameter

- **Where:** `routes/trajets.js:23`
- **Rule:** OWASP A03:2021 – Injection
- **Finding:** The `filtre` query parameter is passed to eval() for every row. Any visitor can send arbitrary JavaScript (for example through require('child_process')) and execute commands on the server. The select in views/index.ejs only offers two values, but the server trusts whatever the URL contains.
- **Extract:**

  ```
  liste = lignes.filter(function (trajet) { return eval(req.query.filtre); });
  ```
- **Fix:** Remove eval and map a whitelist of known filters to predicates:
  const FILTRES = {
    "prix3": function (t) { return t.prix <= 3; },
    "places2": function (t) { return t.places >= 2; },
  };
  if (req.query.filtre && FILTRES[req.query.filtre]) {
    liste = lignes.filter(FILTRES[req.query.filtre]);
  }
  And update the <option value> attributes in views/index.ejs to these keys.
- **Verification:** confirmed by review — Line 23 passes req.query.filtre directly to eval() inside the filter callback, with no allowlist, and the route is publicly reachable at "/". The dropdown in views/index.ejs only limits the UI, not the server, so arbitrary JavaScript (including require via module scope) can run on the server.

### SEC-04 · 🔴 Critical · Whole project root served statically, exposing the database and source code

- **Where:** `server.js:12`
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Finding:** express.static(__dirname) publishes the whole project directory, not only public/. Any anonymous user can download /covoit.db (the SQLite file created by db.js in the working directory, holding members' emails, phone numbers, SHA-1 password hashes and reset tokens), /server.js, /db.js, /routes/*.js and /node_modules/. Dotfiles such as .env are ignored by default by serve-static, but the other files are not.
- **Extract:**

  ```
  app.use(express.static(__dirname));
  ```
- **Fix:** Serve only the public folder, under the URL prefix used by the views:
  app.use("/public", express.static(path.join(__dirname, "public")));
  (with const path = require("path"); at the top of server.js). Do not serve the root directory.
- **Verification:** confirmed by review — Line 12 serves __dirname statically with no restriction, and db.js creates ./covoit.db in the working directory (the project root under npm start), so the database with member emails, phone numbers and password hashes is downloadable anonymously. Only dotfiles like .env are excluded by serve-static's default, as the finding notes.

### SEC-05 · 🔴 Critical · Stored XSS: unescaped comment text rendered with <%- %>

- **Where:** `views/trajet.ejs:22`
- **Rule:** OWASP A03:2021 – Injection (XSS)
- **Finding:** The comment body `texte`, posted without any check by an anonymous user (routes/trajets.js line 44-49), is output unescaped. Any visitor of the trip page, including a driver or an administrator, runs the attacker's script in the origin of the site. Because the session cookie is readable by JavaScript (see the cookie finding), the script can steal the session of the victim.
- **Extract:**

  ```
  <p><%- c.texte %></p>
  ```
- **Fix:** Use the escaped output tag, which is the default for the other fields:
  <p><%= c.texte %></p>
  If line breaks must be kept, escape first and then convert them with CSS (white-space: pre-line) rather than with <%- %>.
- **Verification:** confirmed by review — Line 22 outputs c.texte with <%- (unescaped). routes/trajets.js lines 44-49 store req.body.texte with no sanitisation, and no escaping or CSP is found in the repository. server.js line 17 sets httpOnly: false, so the session cookie is readable by injected script: stored XSS, critical.

### SEC-06 · 🟠 Major · Vulnerable dependency: ejs 3.1.6 (template injection, critical)

- **Where:** `package.json:12`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports ejs <=3.1.9 as vulnerable to template injection and prototype pollution protection bypass; the installed 3.1.6 is affected. The template engine renders every page of the site.
- **Extract:**

  ```
  "ejs": "3.1.6",
  ```
- **Fix:** Upgrade to the patched release: "ejs": "3.1.10", then npm install and re-run npm audit.
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Line 12 pins "ejs": "3.1.6", which is in the range of known ejs template-injection and prototype-pollution advisories. The known template-injection path (CVE-2022-29078) needs user input passed as render options, but routes/trajets.js and routes/compte.js only call res.render with fixed option objects, so it is not exploitable as is; critical is overstated and major is retained.

### SEC-07 · 🟠 Major · Vulnerable dependency: express 4.17.1 (XSS in redirect, open redirect)

- **Where:** `package.json:13`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports express <=4.21.2 as vulnerable (XSS via response.redirect(), open redirect in malformed URLs, issues inherited from body-parser, cookie and send). The application is built on this version.
- **Extract:**

  ```
  "express": "4.17.1",
  ```
- **Fix:** "express": "4.22.3" (same major, no code change expected), then npm install and npm audit.
- **Verification:** confirmed by review — Line 13 pins "express": "4.17.1", a version affected by published Express advisories (open redirect with malformed URLs, redirect XSS, inherited body-parser/send issues). The only redirects in the code (routes/trajets.js line 47, routes/compte.js lines 17 and 32) use fixed "/" prefixes, so the impact is partial, which justifies major.

### SEC-08 · 🟠 Major · Vulnerable dependency: sqlite3 5.0.2 (DoS, code execution via object coercion, tar)

- **Where:** `package.json:16`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports sqlite3 2.2.0 to 5.1.7 as vulnerable (DoS when binding invalid parameters, code execution through object coercion). The install chain also pulls transitive packages reported as critical or high (tar, node-gyp, node-pre-gyp), which run at install time.
- **Extract:**

  ```
  "sqlite3": "5.0.2"
  ```
- **Fix:** "sqlite3": "5.1.7", then rm -rf node_modules && npm install, and re-run npm audit to confirm the transitive tar and node-gyp versions are updated.
- **Verification:** confirmed by review — Line 16 pins "sqlite3": "5.0.2", which is affected by the published binding-related DoS and object-coercion advisories. The application binds request-derived values (req.body.email and others in routes/compte.js lines 12 and 29-30), so the issue is plausibly reachable; the transitive install-time tar advisories could not be verified without a lockfile, but the main finding stands at major.

### SEC-09 · 🟠 Major · Passwords hashed with unsalted SHA-1

- **Where:** `routes/compte.js:8`
- **Rule:** OWASP A02:2021 – Cryptographic Failures; OWASP Password Storage Cheat Sheet
- **Finding:** Passwords are stored as a fast, unsalted SHA-1 digest. If the database leaks (for example through the static file exposure), identical passwords share the same hash and can be cracked in bulk with precomputed tables or GPU attacks. The same function is used for login comparison, so existing hashes would have to be migrated.
- **Extract:**

  ```
  return crypto.createHash("sha1").update(mdp).digest("hex");
  ```
- **Fix:** Use a salted, slow password hash such as bcrypt or argon2 (npm i bcrypt):
  const bcrypt = require("bcrypt");
  const hash = await bcrypt.hash(mdp, 12);      // on registration
  const ok = await bcrypt.compare(mdp, membre.mot_de_passe); // on login
  Look up the account by email first, then compare the hash in JavaScript.
- **Verification:** confirmed by review — The hacher function uses unsalted crypto.createHash("sha1") and is used both at login (line 12) and for password comparison, as stated. Since express.static(__dirname) in server.js serves the project root, a database file stored there would be exposed, which makes the weak hash a realistic risk.

### SEC-10 · 🟠 Major · No brute-force protection on the login route

- **Where:** `routes/compte.js:11`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures; OWASP Authentication Cheat Sheet
- **Finding:** The login endpoint accepts unlimited attempts per account or per IP, with no delay, lockout or CAPTCHA. Campus e-mail addresses are predictable, so a password-guessing attack against all members is straightforward.
- **Extract:**

  ```
  router.post("/connexion", function (req, res, next) {
  ```
- **Fix:** Add a rate limiter on this route, for example express-rate-limit (npm i express-rate-limit):
  const rateLimit = require("express-rate-limit");
  const limiteConnexion = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });
  router.post("/connexion", limiteConnexion, function (req, res, next) { ... });
  and count failures per e-mail as well as per IP.
- **Verification:** confirmed by review — The /connexion handler at line 11 performs a direct db.get and returns 401 on failure, with no rate-limiting, lockout or CAPTCHA middleware. A search for rate, csrf, helmet and similar terms finds nothing in the repository and server.js applies none.

### SEC-11 · 🟠 Major · Any logged-in member can modify another member's profile (IDOR)

- **Where:** `routes/compte.js:30`
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Finding:** The route only checks that a session exists (line 28), then updates the row whose id comes from the URL (req.params.id). A logged-in user can post to /compte/<other id>/profil and change the first name and phone number of any other member. The session identity is never compared with the target id.
- **Extract:**

  ```
  [req.body.prenom, req.body.telephone, req.params.id], function (err) {
  ```
- **Fix:** Use the identifier of the session, not the URL one, or refuse a mismatch:
  router.post("/profil", function (req, res, next) {
    if (!req.session.membre) return res.redirect("/");
    db.run("UPDATE membres SET prenom = ?, telephone = ? WHERE id = ?",
      [req.body.prenom, req.body.telephone, req.session.membre.id], function (err) { ... });
  });
- **Verification:** confirmed by review — Line 28 only checks that req.session.membre exists, and line 29-30 runs UPDATE membres ... WHERE id = req.params.id without comparing the session user's id. Nothing else in server.js or the router restricts this, so any logged-in member can overwrite another member's prenom and telephone.

### SEC-12 · 🟠 Major · Unhandled promise rejection in the search callback can crash the server

- **Where:** `routes/trajets.js:26`
- **Rule:** OWASP A05:2021 – Security Misconfiguration (error handling)
- **Finding:** The db.all callback is an async function with no try/catch. If the geocoding call fails (network error, expired or invalid key returning 401, unexpected response shape where data.resultats is undefined), the promise rejects with nobody listening. Express 4 does not catch it, and on Node.js 15 and later the default behaviour is to terminate the process, so one public search request can take the whole site down. The sequential awaits without timeout also hold the request for as long as the geocoder is slow.
- **Extract:**

  ```
  trajet.position = await coordonnees(trajet.depart);
  ```
- **Fix:** Catch geocoding errors per trip and keep the page working, and set a timeout:
  async function coordonnees(adresse) {
    try {
      const { data } = await axios.get(process.env.GEOCODAGE_URL, { params: { q: adresse, key: process.env.GEOCODAGE_CLE }, timeout: 3000 });
      return data && data.resultats ? data.resultats[0] : null;
    } catch (e) { return null; }
  }
  Then wrap the loop body in try/catch, or use Promise.all.
- **Verification:** confirmed by review — The db.all callback at line 19 is an async function with no try/catch around the await coordonnees() at line 26, and Express 4.17.1 does not catch rejections from it. The crash requires the external geocoder to fail or return an unexpected shape, which is a particular condition, so the impact is a significant but conditional DoS, best kept at major.

### SEC-13 · 🟠 Major · Hardcoded fallback session secret

- **Where:** `server.js:14`
- **Rule:** OWASP A02:2021 – Cryptographic Failures; OWASP A07:2021 – Identification and Authentication Failures
- **Finding:** If SESSION_SECRET is absent, the application silently signs session cookies with a fixed string that is also committed in .env (line 2). Anyone who knows the code can compute valid signatures for arbitrary session IDs. The impact is limited because session data stays server-side, but the server should refuse to start without a real secret.
- **Extract:**

  ```
  secret: process.env.SESSION_SECRET || "cov************",
  ```
- **Fix:** Fail fast without a secret, and do not keep a default in the code:
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is required");
  app.use(session({ secret, ... }));
  Generate the value with: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))".
- **Verification:** confirmed by review — The fallback literal "cov************" is in server.js, and .env line 2 sets SESSION_SECRET to the same value; .gitignore only excludes node_modules/, so .env is committed. The impact is partial since sessions are server-side and session IDs are random, so major is kept.

### SEC-14 · 🟠 Major · Sessions saved for every anonymous visitor, unbounded in memory

- **Where:** `server.js:16`
- **Rule:** OWASP A04:2021 – Insecure Design (resource exhaustion); express-session documentation
- **Finding:** With saveUninitialized: true (and resave: true on line 15), every request without a session cookie creates and stores a new session in the default MemoryStore, which has no maximum size and no expiry without maxAge. A script sending requests without cookies can exhaust the server memory, a denial of service that also affects all members.
- **Extract:**

  ```
  saveUninitialized: true,
  ```
- **Fix:** Only create sessions when needed and use a persistent store with expiry:
  resave: false,
  saveUninitialized: false,
  store: new SQLiteStore(...)  // or connect-sqlite3 / connect-redis
  cookie: { maxAge: 2 * 60 * 60 * 1000, ... }
- **Verification:** confirmed by review — Line 16 sets saveUninitialized: true with resave: true on line 15 and no store or maxAge, so every cookieless request persists a new session in the default MemoryStore. This is a real memory-exhaustion vector under sustained flooding, which keeps major.

### SEC-15 · 🟠 Major · Session cookie without HttpOnly and Secure flags

- **Where:** `server.js:17`
- **Rule:** OWASP A05:2021 – Security Misconfiguration; OWASP Session Management Cheat Sheet
- **Finding:** httpOnly: false lets any script read the session cookie (document.cookie), which turns the stored XSS in views/trajet.ejs into a session hijacking. secure: false allows the cookie to travel over plain HTTP, and no sameSite attribute is set, so the browser defaults are relied upon for CSRF protection.
- **Extract:**

  ```
  cookie: { secure: false, httpOnly: false },
  ```
- **Fix:** Set the flags explicitly and behind HTTPS:
  app.set("trust proxy", 1);
  cookie: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 2 * 60 * 60 * 1000 },
- **Verification:** confirmed by review — Line 17 sets httpOnly: false and secure: false with no sameSite, and views/trajet.ejs line 22 renders comment text unescaped with <%- c.texte %>, so the stored XSS can read document.cookie. Major is kept, since the stored XSS is a real precondition-dependent path.

### SEC-16 · 🟠 Major · Driver phone numbers and member data exposed publicly on the home page

- **Where:** `views/index.ejs:28`
- **Rule:** OWASP A01:2021 – Broken Access Control; OWASP A04:2021 – Insecure Design (personal data minimisation)
- **Finding:** The phone number of every driver is rendered in the public list, visible to anonymous visitors and to any crawler. The query in routes/trajets.js line 17 also loads m.email for every row, which is not needed by the view. This is personal data exposed without need, and it feeds the scraping of contact details.
- **Extract:**

  ```
  <p class="details"><%= t.dateLisible %> · <%= t.prix %> € · <%= t.prenom %> · <%= t.telephone %></p>
  ```
- **Fix:** Do not display the phone number in the list; show it only to logged-in passengers on the trip detail page after a reservation. Remove m.telephone and m.email from the SELECT of the list query, and select only the columns used by the template.
- **Verification:** confirmed by review — Line 28 prints t.telephone for every trip on the public, unauthenticated home page, and routes/trajets.js line 17 loads it from membres. The email is selected but not rendered, so only the phone exposure is real; severity kept at major because it is personal data with partial impact.

### SEC-17 · 🟠 Major · Leaflet script loaded from a CDN without Subresource Integrity

- **Where:** `views/partials/entete.ejs:10`
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures; OWASP Third Party JavaScript Management Cheat Sheet
- **Finding:** The script is executed in the origin of the site, with no integrity attribute. If unpkg.com serves a modified file, the attacker gets full access to the pages and session. The same applies to the stylesheets on lines 7 and 8 (leaflet.css and font-awesome CSS from cdnjs), which also lack integrity attributes.
- **Extract:**

  ```
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  ```
- **Fix:** Add the SRI hash published for this exact version, and crossorigin:
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha384-<hash from leaflet release>" crossorigin=""></script>
  Or better, serve leaflet from /public/vendor/ after npm install, so no third party runs in the page.
- **Verification:** confirmed by review — Line 10 loads leaflet.js from unpkg.com with no integrity attribute, and lines 7-8 likewise load CSS from CDNs without integrity. No CSP or SRI handling exists in server.js, so exploitation requires a CDN compromise, which fits major rather than critical.

### SEC-18 · 🟡 Minor · No lockfile committed: dependency versions not reproducible

- **Where:** repository as a whole
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components; OWASP A08:2021 – Software and Data Integrity Failures
- **Finding:** The repository has a package.json but no package-lock.json. Each npm install resolves the transitive dependencies anew, so the code tested and the code deployed may differ, and a compromised transitive release would be installed silently. The npm audit results above also depend on the resolved tree.
- **Fix:** Run npm install once on a clean tree and commit package-lock.json; deploy with npm ci. Add "engines" to pin the Node.js version.
- **Verification:** confirmed by review — The repository listing and a repository-wide search confirm there is no package-lock.json, yarn.lock or pnpm-lock.yaml, and .gitignore only excludes node_modules/. package.json pins direct dependencies to exact versions, which partly mitigates drift, but transitive dependencies are still resolved anew on each install; the project README also says it is a teaching project not meant for deployment, so the impact stays low.

### SEC-19 · 🟡 Minor · Vulnerable dependency: axios 0.27.2 (SSRF, credential leakage, CSRF)

- **Where:** `package.json:10`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports axios <=0.33.0 as vulnerable to SSRF and credential leakage through absolute URLs, NO_PROXY bypass, CSRF and prototype pollution. The geocoding call (routes/trajets.js line 9) sends the API key to a URL taken from the environment.
- **Extract:**

  ```
  "axios": "0.27.2",
  ```
- **Fix:** Upgrade to axios 1.x: "axios": "^1.22.0" (major bump; the get() call on routes/trajets.js line 9 keeps the same signature), then re-run the tests and npm audit.
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Line 10 pins "axios": "0.2***", which is affected by the published SSRF and credential-leakage advisories. In routes/trajets.js line 9 the URL comes from process.env.GEOCODAGE_URL and only the query params are user-influenced, so the vulnerable absolute-URL and browser-CSRF paths are not reachable; impact is low, so severity is downgraded to minor.

### SEC-20 · 🟡 Minor · Vulnerable dependency: express-session 1.17.0 (cookie, on-headers)

- **Where:** `package.json:14`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports express-session 1.0.1 to 1.18.1 as vulnerable through its dependencies cookie and on-headers (low severity). The session middleware is the authentication mechanism of the application.
- **Extract:**

  ```
  "express-session": "1.17.0",
  ```
- **Fix:** "express-session": "1.19.0", then npm install and npm audit.
- **Verification:** confirmed by review — Line 14 pins "express-session": "1.17.0", which depends on cookie and on-headers versions with low-severity advisories. server.js line 13-18 uses the session as the login mechanism (req.session.membre), so the dependency is relevant, but the advisories are low severity, so minor is correct.

### SEC-21 · 🟡 Minor · Vulnerable dependency: moment 2.29.3 (ReDoS, path traversal via locale)

- **Where:** `package.json:15`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports moment 2.18.0 to 2.30.1 as vulnerable to inefficient regular expressions and path traversal through a crafted locale name. Moment is used in routes/trajets.js line 27 to format dates from the database.
- **Extract:**

  ```
  "moment": "2.29.3",
  ```
- **Fix:** "moment": "2.31.0" or later (no API change), then npm install. Better, consider replacing moment, which is in maintenance mode, with Intl.DateTimeFormat.
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Line 15 pins "moment": "2.29.3", which falls in the range of published ReDoS and locale-path-traversal advisories. In routes/trajets.js line 27 moment only formats trajet.date from the database with a fixed format, and no code path passes user input to moment() parsing or moment.locale(), so exploitation is not reachable as is; severity is downgraded to minor.

### SEC-22 · 🟡 Minor · Full member row, including password hash and reset token, stored in the session

- **Where:** `routes/compte.js:16`
- **Rule:** OWASP A04:2021 – Insecure Design (data minimisation); OWASP A02:2021
- **Finding:** The SELECT * row (mot_de_passe hash and jeton_reinit included) is copied into the session, and server.js line 21 exposes it to every template as res.locals.membre. Any future template or debug output would leak the hash and the token. Login also does not regenerate the session ID (session fixation).
- **Extract:**

  ```
  req.session.membre = membre;
  ```
- **Fix:** Store only what the UI needs, and regenerate the session at login:
  req.session.regenerate(function (err) {
    if (err) return next(err);
    req.session.membre = { id: membre.id, prenom: membre.prenom, avatar: membre.avatar };
    res.redirect("/");
  });
- **Verification:** confirmed by review — Line 16 stores the full SELECT * row (including mot_de_passe and jeton_reinit) in req.session.membre, and server.js line 21 exposes it as res.locals.membre. No template references membre (search of views finds nothing), and the session is server-side, so the leak is latent; the absence of req.session.regenerate on login confirms the session-fixation point.

### SEC-23 · 🟡 Minor · Password reset token generated with Math.random and stored in clear

- **Where:** `routes/compte.js:22`
- **Rule:** OWASP A02:2021 – Cryptographic Failures; OWASP Forgot Password Cheat Sheet
- **Finding:** The reset token is about 8 base-36 characters from Math.random(), which is not cryptographically secure and has a small search space; it is also stored in plain text in membres.jeton_reinit and has no expiry. Once the reset e-mail flow is wired up, an attacker could predict or brute-force tokens and take over accounts.
- **Extract:**

  ```
  const jeton = Math.random().toString(36).slice(2, 10);
  ```
- **Fix:** Generate a long random token with crypto, store only its hash and an expiry date:
  const crypto = require("crypto");
  const jeton = crypto.randomBytes(32).toString("hex");
  const empreinte = crypto.createHash("sha256").update(jeton).digest("hex");
  db.run("UPDATE membres SET jeton_reinit = ?, jeton_expire = ? WHERE email = ?", [empreinte, Date.now() + 3600e3, req.body.email]);
  Send the raw token only by e-mail.
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Line 22 does generate the token with Math.random() and line 23 stores it in clear in membres.jeton_reinit. However, no route consumes jeton_reinit (search finds it only in db.js and line 23) and no reset e-mail is sent, so the exploitation is latent; the severity is lowered from major to minor.

### SEC-24 · 🟡 Minor · No CSRF token on state-changing POST routes

- **Where:** `routes/compte.js:27`
- **Rule:** OWASP A01:2021 – Broken Access Control (CSRF); OWASP CSRF Prevention Cheat Sheet
- **Finding:** The profile update, the comment post and the login form have no anti-CSRF token. The session cookie has no explicit SameSite attribute, so the protection relies on browser defaults (Lax), which do not cover every browser or cross-site navigation case.
- **Extract:**

  ```
  router.post("/:id/profil", function (req, res, next) {
  ```
- **Fix:** Set sameSite: "lax" or "strict" on the session cookie explicitly (see the cookie finding), and add a per-session CSRF token (csurf successor, e.g. csrf-sync or csrf-csrf) to each form, checked server-side on POST.
- **Verification:** confirmed by review — The POST /:id/profil route at line 27 and the /connexion route have no CSRF token check (no csurf or similar in the repo), and the session cookie in server.js sets no sameSite attribute. Browser Lax defaults mitigate most cross-site POSTs, so the impact is low, which matches minor.

### SEC-25 · 🟡 Minor · Comments accepted without validation, length limit or trip existence check

- **Where:** `routes/trajets.js:46`
- **Rule:** OWASP A03:2021 – Injection (input validation); OWASP Input Validation Cheat Sheet
- **Finding:** The comment handler inserts req.body.auteur and req.body.texte without type or length checks, without verifying that the trip exists, and ignores the database error (the callback takes no err argument). Anonymous users can post unlimited, arbitrarily large comments, and an invalid trip id creates orphan rows.
- **Extract:**

  ```
  [req.params.id, req.body.auteur, req.body.texte], function () {
  ```
- **Fix:** Validate before inserting, and handle errors:
  const texte = String(req.body.texte || "").trim();
  const auteur = String(req.body.auteur || "").trim().slice(0, 50);
  if (!texte || texte.length > 1000) return res.status(400).send("Commentaire invalide");
  db.run("INSERT ...", [req.params.id, auteur, texte], function (err) { if (err) return next(err); res.redirect(...); });
- **Verification:** confirmed by review — Lines 44-48 insert req.body.auteur and req.body.texte with no type or length checks, no check that the trip exists, and the db.run callback ignores any error. The impact is limited to spam, oversized rows and orphan records, which fits minor.

### SEC-26 · 🟡 Minor · No HTTP security headers and no Content Security Policy

- **Where:** `server.js:8`
- **Rule:** OWASP A05:2021 – Security Misconfiguration; OWASP HTTP Headers Cheat Sheet
- **Finding:** The application sends no security headers (X-Content-Type-Options, X-Frame-Options or frame-ancestors, Referrer-Policy, Strict-Transport-Security, Content-Security-Policy). Nothing limits the impact of the injected scripts (see the stored XSS in views/trajet.ejs), and the page can be framed for clickjacking.
- **Extract:**

  ```
  const app = express();
  ```
- **Fix:** Install helmet and register it before the routes:
  const helmet = require("helmet");
  app.use(helmet());
  app.use(helmet.contentSecurityPolicy({ directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'", "https://unpkg.com"], styleSrc: ["'self'", "https://unpkg.com", "https://cdnjs.cloudflare.com"], imgSrc: ["'self'", "https://*.openstreetmap.org", "https://tile.openstreetmap.org", "data:"], frameSrc: ["https://www.openstreetmap.org"] } }));
  Note that the inline onclick in views/trajet.ejs must then be removed.
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — No helmet or manual security headers are set anywhere (search found none), so CSP, X-Frame-Options and HSTS are absent. The finding is correct but the impact is a hardening deviation (clickjacking of a student carpool page, limited CSP mitigation), so I downgrade it from major to minor.

### SEC-27 · 🟡 Minor · Stack traces returned to clients: no custom error handler

- **Where:** `server.js:25`
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Finding:** Routes forward database and runtime errors with next(err) (routes/trajets.js line 20, routes/compte.js line 14), and no error middleware is registered. Express's default handler then returns the stack trace and file paths to the client whenever NODE_ENV is not "production", which is the case here since no value is set.
- **Extract:**

  ```
  app.use("/", trajets);
  ```
- **Fix:** Register a generic error handler after the routes and set NODE_ENV=production in the deployment:
  app.use(function (err, req, res, next) {
    console.error(err);
    res.status(500).send("Une erreur est survenue.");
  });
- **Verification:** confirmed by review — routes/trajets.js line 20 and routes/compte.js line 14 call next(err), no error middleware is registered in server.js, and NODE_ENV is not set anywhere in the repository, so Express's default handler would expose stack traces. Impact is limited to information disclosure, hence minor.

## Green IT — 13 findings

### GREEN-01 · 🔴 Critical · External geocoding API called once per trip on every home-page request (N+1, no cache)

- **Where:** `routes/trajets.js:26`
- **Rule:** RGESN backend (requêtes et appels externes limités, mise en cache); CNUMR BP on avoiding redundant server requests and caching
- **Finding:** Inside the `for (const trajet of liste)` loop of GET /, each trip triggers an awaited HTTP call to the external geocoding API (GEOCODAGE_URL) for its departure, sequentially, with no cache and no pagination of the trips list. The result `trajet.position` is never read by views/index.ejs or views/trajet.ejs (verified by search), so every call is wasted: with N trips, N external requests per page view, adding N×latency to the response time.
- **Extract:**

  ```
  trajet.position = await coordonnees(trajet.depart);
  ```
- **Fix:** Delete the geocoding loop (the value is unused). If positions are really needed, store them once in the database (new column `latitude/longitude` filled at trip creation) and read them with the trips query, or cache results per departure string in memory with a TTL, and fetch missing ones in parallel once:
  const lignes = await db.all(...);  // then, only for departures not yet stored:
  // const positions = await Promise.all(departsInconnus.map(coordonnees));
- **Verification:** confirmed by review — The loop at lines 25-28 awaits an external geocoding HTTP call per trip on every GET /, with no cache and no pagination. A search for "position" finds it is never read by views/index.ejs or views/trajet.ejs, so the N calls are pure waste that scales with the number of trips; the cost explodes with volume, which matches the critical green IT criterion.

### GREEN-02 · 🔴 Critical · 3.25 MB PNG photo as hero image on the home page

- **Where:** `views/index.ejs:4`
- **Rule:** RGESN contenus (images au format et à la taille adaptés); CNUMR BP on image format and weight (WebP/AVIF for photos)
- **Finding:** public/img/campus.png weighs 3.25 MB for a 1700×900 px photograph, served as PNG and displayed with `width: 100%` (style.css:26-27). It is downloaded on every visit to the home page, and the image has no width/height attributes, causing layout shift. A photo in PNG has no reason to be this heavy; the same content in WebP or AVIF at equivalent quality is typically several times smaller.
- **Extract:**

  ```
  <img src="/public/img/campus.png" alt="Parking du campus de Beaulieu au petit matin">
  ```
- **Fix:** Convert the photo to WebP (and AVIF) at a width matching the real display, and serve it responsively with explicit dimensions:
  <picture>
    <source type="image/avif" srcset="/public/img/campus-1200.avif 1200w, /public/img/campus-1700.avif 1700w" sizes="100vw">
    <source type="image/webp" srcset="/public/img/campus-1200.webp 1200w, /public/img/campus-1700.webp 1700w" sizes="100vw">
    <img src="/public/img/campus-1700.webp" width="1700" height="900" alt="Parking du campus de Beaulieu au petit matin">
  </picture>
- **Verification:** confirmed by review — public/img/campus.png is 3.25 MB at 1700×900 px per list_files, it is displayed full width (style.css lines 26-27), and the img tag on line 4 has no width or height. It is loaded on every visit to the home page, which matches the "several megabytes on every visit" criterion for critical.

### GREEN-03 · 🟠 Major · Map status polling every 2 seconds, never stopped, hitting the server forever

- **Where:** `public/js/carte.js:7`
- **Rule:** RGESN frontend (requêtes réseau limitées, pas de polling inutile); CNUMR BP on limiting periodic requests and background processing
- **Finding:** On the trip page, a setInterval fires every 2000 ms and sends a GET /api/places/:id, which runs a database query, for as long as the tab stays open. There is no clearInterval, no check of document.hidden / visibilitychange, and the seat count only changes when a reservation is made (which already reloads the page). The file (line 14: `}, 2000);`) confirms the interval never stops; this is continuous server and network load for an unchanging value.
- **Extract:**

  ```
  setInterval(function () {
  ```
- **Fix:** Remove the polling: the page already reloads after a reservation, so the seat count is fresh. If live updates are required, poll rarely and only while visible, and stop it:
  let timer = null;
  const demarrer = () => { timer = setInterval(rafraichir, 30000); };
  const arreter = () => clearInterval(timer);
  document.addEventListener("visibilitychange", () => document.hidden ? arreter() : demarrer());
  demarrer();
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Verified in carte.js: setInterval at line 7 closes with "}, 2000);" at line 14, with no clearInterval or visibility check; it runs a GET /api/places/:id (a DB query in routes/trajets.js:51) every 2 seconds while the trip page is open, since pied.ejs loads carte.js on every page and the poll starts whenever #places exists. The problem is real, but each response is a tiny JSON payload, so the waste is systematic rather than megabytes per visit, which justifies downgrading from critical to major.

### GREEN-04 · 🟠 Major · membre-2.png: 1.22 MB PNG avatar displayed at 48 px

- **Where:** `views/index.ejs:25`
- **Rule:** RGESN contenus (images à la taille d'affichage, lazy loading); CNUMR BP on image dimensions, format and lazy loading
- **Finding:** public/img/avatars/membre-2.png is 1.22 MB for a 700×700 px image, while `.avatar` forces it to 48×48 CSS px (style.css:38-42), i.e. about 14× more pixels than displayed. Each trip in the list loads its driver's avatar with no loading="lazy" and no srcset, so the list of trips downloads this file at full size even when it is off screen. Stored as PNG for a photo.
- **Extract:**

  ```
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
  ```
- **Fix:** Replace the file with a 96×96 px WebP (about 5-10 kB) and declare the display size; lazy-load the list images:
  <img src="/public/img/avatars/<%= t.avatar %>" width="48" height="48" loading="lazy" alt="" class="avatar">
  (the avatars are stored as 96×96 WebP variants, e.g. membre-2.webp)
- **Verification:** confirmed by review — The avatar img on line 25 has no loading="lazy" or srcset, and .avatar forces 48×48 px (style.css lines 38-42), while the source files are 700×700 PNGs (list_files shows membre-2.png at 1.22 MB). This is the reference finding for the oversized avatar pattern, which also covers membre-1 and membre-3 (REJ-01, REJ-02).

### GREEN-05 · 🟠 Major · Leaflet (CSS and JS) loaded on every page although the map is hidden and unused

- **Where:** `views/partials/entete.ejs:10`
- **Rule:** RGESN frontend (dépendances tierces limitées au nécessaire); CNUMR BP on third-party resources and unused JavaScript
- **Finding:** The shared header loads leaflet.css and leaflet.js from unpkg.com on every page. The only map container, #carte-fond, is `display: none` in style.css:21-22, and the home page never uses it. On the trip page the visible map is an OpenStreetMap iframe (trajet.ejs:16), so Leaflet (about 150 kB of JS plus its CSS) is a functional duplicate of the iframe and is downloaded for nothing. carte.js also initialises a Leaflet map and tile layer on every page (carte.js:2-3). Adds a third-party origin (unpkg) on every page.
- **Extract:**

  ```
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  ```
- **Fix:** Remove the Leaflet links from entete.ejs, the `<div id="carte-fond">` and the map initialisation (carte.js lines 1-3). Keep only the reserver() function in a small script, and let the single OSM iframe be the map. If an interactive map is kept, include leaflet only in views/trajet.ejs and make the map visible.
- **Verification:** confirmed by review — The partial loads Leaflet CSS and JS on every page, and #carte-fond is display:none in style.css:21-22. carte.js is loaded on every page via pied.ejs:4 and initialises a Leaflet map there, while trajet.ejs:16 uses an OpenStreetMap iframe. The waste is about 150 kB, not several megabytes, so major fits.

### GREEN-06 · 🟡 Minor · commentaires.trajet_id has no index although it is filtered on every trip page

- **Where:** `db.js:11`
- **Rule:** RGESN backend (requêtes optimisées, index sur les colonnes filtrées); CNUMR BP on database indexes
- **Finding:** The trip page runs `SELECT * FROM commentaires WHERE trajet_id = ?` (routes/trajets.js:38) and no index exists on trajet_id, so each view scans the whole comments table. Also `SELECT *` loads every column and every comment without a limit. Impact grows with the number of comments; it is small at this scale.
- **Extract:**

  ```
  db.run(`CREATE TABLE IF NOT EXISTS commentaires (id INTEGER PRIMARY KEY, trajet_id INTEGER, auteur TEXT, texte TEXT)`);
  ```
- **Fix:** Add an index after the table creation in db.js and select only the needed columns:
  db.run("CREATE INDEX IF NOT EXISTS idx_commentaires_trajet ON commentaires (trajet_id)");
  // routes/trajets.js:38: "SELECT auteur, texte FROM commentaires WHERE trajet_id = ? ORDER BY id LIMIT 50"
- **Verification:** confirmed by review — The commentaires table is created on line 11 without any CREATE INDEX statement anywhere in the repository, while routes/trajets.js:38 runs SELECT * FROM commentaires WHERE trajet_id = ? on the trip page. The finding is accurate, and minor severity fits since the author acknowledges the impact is small at this scale.

### GREEN-07 · 🟡 Minor · Full page reload after each reservation instead of updating the seat display

- **Where:** `public/js/carte.js:18`
- **Rule:** RGESN frontend (limiter les transferts inutiles); CNUMR BP on avoiding unnecessary re-downloads
- **Finding:** After a reservation, the whole trip page (HTML, avatar, iframe, Leaflet script) is re-requested with location.reload(), even though only the seat count changes. The reload also happens when the request fails, since no status is checked. The reservation route does not exist in routes/trajets.js (functional issue for the other agent).
- **Extract:**

  ```
  fetch("/api/reserver/" + id, { method: "POST" }).then(function () { location.reload(); });
  ```
- **Fix:** Update only the seat indicator from the response instead of reloading, and check the status:
  fetch("/api/reserver/" + id, { method: "POST" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { /* update the .place spans from d.places */ });
- **Verification:** confirmed by review — Verified at line 18: after the POST, location.reload() is called unconditionally with no status check, so the whole trip page is re-requested even though only the seat count changes. The reservation route is indeed absent from routes/trajets.js (grep finds no /api/reserver handler), so the reload also happens after a failed request; this is a minor green-IT deviation as described.

### GREEN-08 · 🟡 Minor · axios (a large HTTP client) used for a single GET request

- **Where:** `routes/trajets.js:2`
- **Rule:** RGESN backend (dépendances minimales); CNUMR BP on limiting dependencies and their weight
- **Finding:** axios 0.27.2 is imported for a single `axios.get` call (routes/trajets.js:9), the geocoding request. Its weight is pulled into node_modules and the server image for one function. Node's global fetch (Node 18+) covers this need.
- **Extract:**

  ```
  const axios = require("axios");
  ```
- **Fix:** Remove axios from package.json and replace the call at routes/trajets.js:9-11 with:
  const url = new URL(process.env.GEOCODAGE_URL);
  url.search = new URLSearchParams({ q: adresse, key: process.env.GEOCODAGE_CLE });
  const data = await (await fetch(url)).json();
  (Moot once the geocoding loop itself is removed, see the N+1 finding.)
- **Verification:** confirmed by review — package.json declares axios 0.27.2 and the only usage in the repository is the single axios.get in coordonnees() at line 9. Replacing it with built-in fetch is a dependency-weight deviation with low impact, so minor is correct.

### GREEN-09 · 🟡 Minor · moment.js (about 300 kB) imported for a single date format

- **Where:** `routes/trajets.js:3`
- **Rule:** RGESN backend (dépendances minimales); CNUMR BP on limiting dependencies and their weight
- **Finding:** moment 2.29.3 is imported only to produce the label `dateLisible` with one call, `moment(trajet.date).format(...)` at routes/trajets.js:27. Moment is a large, legacy library that is not tree-shaken. The same French label can be produced with the built-in Intl API.
- **Extract:**

  ```
  const moment = require("moment");
  ```
- **Fix:** Remove moment and use Intl in routes/trajets.js:27, e.g.:
  trajet.dateLisible = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(trajet.date));
  (the output format differs slightly from "[à] HH[h]mm"; adjust the options to match the design)
- **Verification:** confirmed by review — moment is used only at line 27 for the dateLisible label (the search finds no other usage), and it is a server-side dependency that is never sent to the browser. The "about 300 kB" figure is unverified and overstated, but the low-impact dependency-weight issue stands as minor.

### GREEN-10 · 🟡 Minor · No HTTP compression middleware on the Express server

- **Where:** `server.js:3`
- **Rule:** RGESN hébergement (compression gzip/brotli des réponses textuelles); CNUMR BP on compression
- **Finding:** No compression() middleware is used and no reverse proxy configuration is in the repository (the Green IT facts found none). The HTML pages (rendered EJS, which contain the trip list) and the CSS/JS served by Express are sent uncompressed. The images are already compressed, so the gain is on text responses only: modest, but free.
- **Extract:**

  ```
  const express = require("express");
  ```
- **Fix:** Add gzip compression before the routes:
  const compression = require("compression");
  app.use(compression());
  (npm install compression), or enable gzip/brotli in the reverse proxy that fronts the app.
- **Verification:** confirmed by review — package.json lists no compression package and server.js uses no compression() middleware, and no proxy configuration exists in the repository, so text responses are sent uncompressed. The gain is modest, so minor is correct.

### GREEN-11 · 🟡 Minor · Static files served without any Cache-Control / max-age policy

- **Where:** `server.js:12`
- **Rule:** RGESN hébergement (cache HTTP des ressources statiques); CNUMR BP on HTTP caching of static assets
- **Finding:** express.static is used with default options: no maxAge or Cache-Control, so the browser must revalidate each static file (including the 3.25 MB campus.png and the avatars) on every visit. ETags are generated by default, so bodies are not resent on 304 responses, but each file still costs a round trip. Also, the static root is the whole project directory (`__dirname`), which exposes server code and .env to the public; this is a security point for the other agent.
- **Extract:**

  ```
  app.use(express.static(__dirname));
  ```
- **Fix:** Serve only the public folder with long cache lifetimes, and version the file names when they change:
  app.use("/public", express.static(path.join(__dirname, "public"), { maxAge: "7d", immutable: false }));
- **Verification:** confirmed by review — express.static is called with default options (no maxAge or Cache-Control), and public/img/campus.png (3.25 MB) is referenced by views/index.ejs, so revalidation on each visit is a real but modest cost. The security aspect belongs to SEC-04, but the Green IT point itself stands at minor.

### GREEN-12 · 🟡 Minor · Full Font Awesome stylesheet from a CDN to display three icons

- **Where:** `views/partials/entete.ejs:8`
- **Rule:** RGESN frontend (polices et bibliothèques d'icônes limitées au besoin); CNUMR BP on web fonts and icon libraries
- **Finding:** The whole Font Awesome 6.5.1 library (all styles and brands) is loaded on every page from cdnjs for only two icons (fa-car and fa-user, entete.ejs:16-17). That is a second third-party origin and a large CSS file, plus the solid icon font. The header icons could be inline SVG.
- **Extract:**

  ```
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css">
  ```
- **Fix:** Replace the two icons with inline SVG (or a small local sprite) and remove the cdnjs stylesheet:
  <a href="/"><svg width="22" height="22" aria-hidden="true">…car path…</svg></a>
- **Verification:** confirmed by review — The full all.css from cdnjs is loaded on every page, and a search for "fa-" shows only the two icons fa-car and fa-user in entete.ejs (lines 16-17) are used. The waste is real but limited in size, so minor fits.

### GREEN-13 · 🟡 Minor · Trip-page OpenStreetMap iframe loaded eagerly, without loading="lazy"

- **Where:** `views/trajet.ejs:16`
- **Rule:** RGESN contenus / tiers (ressources tierces différées hors écran); CNUMR BP on lazy loading of iframes
- **Finding:** The third-party map iframe is requested as soon as the trip page opens, even when it is below the fold on small screens. It also has no title (accessibility agent's scope). The map is heavy third-party content and a gadget for a simple need: the route is a campus, a static image or a link to the map would be enough.
- **Extract:**

  ```
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>
  ```
- **Fix:** Defer the iframe until it is near the viewport:
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300" loading="lazy" title="Carte du trajet"></iframe>
- **Verification:** confirmed by review — The iframe on line 16 has no loading="lazy", so the third-party OpenStreetMap embed is requested on page load even when below the fold. This is a real but low-impact deviation, distinct from the accessibility finding A11Y-15 on the same line.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Green IT | membre-1.png: 1.05 MB PNG avatar displayed at 48 px | `views/index.ejs:25` | Duplicate of GREEN-04: same template line 25, same rule and same issue (700×700 PNG shown at 48 px with no lazy loading or srcset); the only difference is the file name, and membre-1.png (1.05 MB) is covered by GREEN-04's pattern. The underlying problem is real but is kept only once, under GREEN-04. |
| REJ-02 | Green IT | membre-3.png: 840 kB PNG avatar displayed at 48 px | `views/index.ejs:25` | Duplicate of GREEN-04: same line 25 and same problem (oversized PNG avatar shown at 48 px, no lazy loading); only the file name differs (membre-3.png, 840 kB). The pattern is kept once, under GREEN-04. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.

- gitleaks did not run: gitleaks is not installed on this machine.

### Agent summaries

<details><summary>Accessibility</summary>

The accessibility audit is complete: I reported 16 findings, 10 of them major, 4 minor and 2 critical. I read every view, partial, the stylesheet, `carte.js`, `server.js` and both route files, and ran a pattern search for `target=`, `tabindex`, ARIA attributes, zoom restrictions and handlers on non-interactive elements, which found nothing extra.

**Findings reported**
- **Critical:** the two icon-only header links (home and account) have no accessible name. The account link is the only route to login and profile, so screen reader users cannot reach it (RGAA 6.1).
- **Major:**
  - `<html>` has no `lang` attribute (RGAA 8.3).
  - The page title is "Covoit'Campus" on every page (RGAA 8.5).
  - The search field and the filter select have no label (RGAA 11.1).
  - The driver avatar has no `alt` (RGAA 1.1).
  - Every trip link says only "Voir" (RGAA 6.1).
  - The login error paragraph is empty, so a failed login shows only a red bar. That bar is colour-only and not announced (RGAA 11.10).
  - Seat availability is conveyed only by colour, and the 2-second script update is not announced (RGAA 3.1).
  - The map iframe has no `title` (RGAA 2.1).
  - Global `outline: 0` with no replacement focus style (RGAA 10.7).
  - The white "Réserver" text on `#8bc34a` is 2.10:1 (RGAA 3.2).
  - The `#a8a8a8` trip details text on white is 2.38:1 (RGAA 3.2).
- **Minor:** no skip link (RGAA 12.7), a skipped heading level h1→h3 (RGAA 9.1), the "Réserver" action implemented as `<a href="#">` with an inline `onclick` (RGAA 7.1), and the first-name field without `autocomplete` (WCAG 1.3.5).

Shared-template problems are reported once on the partial, and repeats within a file are quoted in the description. I checked the scan's contrast figures by hand against the declared colours, and both match. The header nav pair (`#fff` on `#2e7d32`, about 5.1:1) passes.

**Checked and not reported**
- The hero image alt is meaningful.
- The logo link has a proper name.
- The driver photo on the trip page has `alt=""`, which is acceptable because the driver's name appears in the adjacent text.
- The `<h1>` is unique on each page.
- Landmarks are present, and the viewport does not block zoom.
- The login form's labels and autocomplete tokens are correct.
- The comment form's labels are linked.
- The `<img>` tags in the header and on the trip page have appropriate `alt` text.

**Not verifiable without running the code in a browser**
- The actual rendered focus behaviour, keyboard traps and tab order.
- The real screen reader output for the seat updates and the login error.
- Whether the Leaflet map (`#carte-fond`, `display: none`) is ever shown.
- Whether the Font Awesome and Leaflet CDN files load.
- Whether the `c.texte` comment HTML and the `eval` filter are reachable in practice. These are security issues outside my axis.

</details>

<details><summary>Security</summary>

The security audit is complete. I reported 27 findings: 4 critical, 9 major and 14 minor.

**Examined:** every source file on this axis (`server.js`, `db.js`, `routes/compte.js`, `routes/trajets.js`, the views and partials, `public/js/carte.js`), plus `.env`, `.gitignore`, `package.json`, `README.md` and `.gitattributes`. The CSS, images and SVG were not read because they carry no security logic. Dependency findings use the npm audit results from the inventory.

**Most serious findings:**
- **SQL injection** on the trip search (`routes/trajets.js` line 18), where the `ville` parameter is concatenated into the query.
- **`eval` on a query parameter** (`routes/trajets.js` line 23), which gives remote code execution to any visitor.
- **Stored XSS** in the comments (`views/trajet.ejs` line 22), rendered with `<%- %>`.
- **Whole project served statically** (`server.js` line 12), which exposes `covoit.db` once created, along with the source code and `node_modules`.
- **Live geocoding API key committed** in `.env` (line 3). `.gitignore` only excludes `node_modules/`, so `.env` and the database are not ignored.
- **IDOR on profile update** (`routes/compte.js` line 30): any logged-in member can edit another member's name and phone number.

**Not verified (needs running the code or git access):**
- Whether `.env` is actually tracked in git history. I inferred it from the file being present and not ignored.
- That `serve-static` ignores dotfiles by default, so `.env` itself is not reachable. I relied on the default behaviour and did not test it.
- The exact behaviour of the geocoding service on errors, and the Node.js version in use. The unhandled-rejection finding assumes Node 15 or later.
- The real npm audit tree, including the transitive critical packages (tar, request, form-data), which I could only cite from the inventory.
- gitleaks was not run, so the secret scan rests on manual review of the files.

**Outside my axis, noticed while reading:** `public/js/carte.js` line 18 calls `/api/reserver/`, which no route implements, so reservation cannot work. There is also no logout route, so a session can never be invalidated server-side. I did not report these as findings.

</details>

<details><summary>Green IT</summary>

## Green IT audit: summary

I reported 15 findings: 3 critical, 4 major and 8 minor. Every finding is anchored to a line I read, and the weights and dimensions come from the inventory.

**Critical**
- **N+1 geocoding** (`routes/trajets.js:26`): the home page calls an external geocoding API once per trip, sequentially, with no cache. The result `trajet.position` is never used by any view, so these calls are pure waste.
- **Polling every 2 s, never stopped** (`public/js/carte.js:7`): the trip page queries the database every 2 seconds for as long as it stays open, with no `clearInterval` and no visibility check.
- **3.25 MB PNG hero image** (`views/index.ejs:4`): a 1700×900 photo served as PNG on every home-page visit, with no explicit dimensions.

**Major**
- **Three avatars of 0.84 to 1.22 MB each** (`views/index.ejs:25`): 700×700 PNGs displayed at 48 px, with no `loading="lazy"` and no srcset. One finding per file.
- **Leaflet loaded on every page** (`views/partials/entete.ejs:10`): the map container is `display: none` and the trip page already uses an OpenStreetMap iframe, so Leaflet is a functional duplicate that is downloaded for nothing.

**Minor**
- Full Font Awesome CSS from a CDN for two icons; `axios` and `moment` each used once; no `Cache-Control` on static files; no compression middleware; the trip-page iframe lacks `loading="lazy"`; no index on `commentaires.trajet_id`; a full page reload after each reservation.

**Good practices noted, not reported:** `express.static` already sends ETags, so revalidation returns 304 without a body; the logo is a 276 B SVG with explicit dimensions; the trip list is ordered and the database is queried through native parameters; `ejs` is not an unused dependency since it is the view engine; `dotenv`, `express-session` and `sqlite3` are used.

**Not verified (needs running the app or a browser):**
- Which avatar files are actually referenced, since that depends on the database content.
- The real display size of `campus.png` on large screens.
- Whether Leaflet requests OSM tiles while its container is hidden.
- The Node version, which decides whether the global `fetch` replacement works.
- The exact number of comments per trip.

**Caveats:**
- I could not consult the RGESN and CNUMR texts, so the criterion references are given by theme and topic and must be checked against the official numbering.
- Some issues fall outside my axis and belong to the other agents: `eval` on the filter, the static root exposing `.env`, the nonexistent reservation route, and the 2-second polling as a security/availability matter. I mentioned them only where they touch my findings.
- The repository has no lockfile, Dockerfile or CI configuration, so the Docker image, CI cache and devDependencies checks could not be assessed.

</details>

### Cost of the audit

75 model requests in 223 s: 767,901 input tokens (including 518,324 read from the cache) and 122,767 output tokens.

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
- views/index.ejs:9 — form field without label — <input type="text" name="ville"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Ville de départ")
- views/index.ejs:10 — form field without label — <select name="filtre"> has no <label for>, wrapping label, aria-label or aria-labelledby
- views/index.ejs:25 — img without alt — <img src="/public/img/avatars/<%= t.avatar %>"> has no alt attribute
- views/index.ejs:29 — unclear link text — <a> text "Voir" does not make sense out of context
- views/partials/entete.ejs:16 — a without accessible name — <a> has no text, no image alt and no aria-label (icon only: fa-solid fa-car)
- views/partials/entete.ejs:17 — a without accessible name — <a> has no text, no image alt and no aria-label (icon only: fa-solid fa-user)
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
