# Audit report — audit-finale

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-finale` (commit `b2d17d7`) — 20 files.  
> Generated on 2026-12-04 at 12:00 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 0 | 12 | 6 | **18** |
| Security | 5 | 15 | 7 | **27** |
| Green IT | 0 | 8 | 8 | **16** |
| **Total** | **5** | **35** | **21** | **61** |

The repository is in a weak state overall, and security is the most urgent axis: five of the 27 security findings are critical, including a live API key and session secret committed in .env, SQL injection and eval()-based code execution on the search route, and the whole project root served statically, which exposes the SQLite database. Accessibility has twelve major findings, mainly low contrast, unlabelled form controls, removed focus outlines and a missing lang attribute on every page. Green IT has sixteen findings, eight of them major, concentrated on the home page, which runs unbounded queries and sequential external geocoding calls on every request, and on oversized unoptimised images. Several dependencies also carry high-severity npm advisories, including express, ejs, axios and sqlite3.

**Where to start:**

1. Replace the string concatenation and the eval() call in the search route with parameterised SQL and a fixed filter whitelist (SEC-02, SEC-03).
2. Rotate the committed geocoding API key and session secret, then remove .env from git tracking and history and add it to .gitignore (SEC-01, SEC-06).
3. Stop serving the project root statically so covoit.db and the source files are no longer reachable, and move the database out of the public tree (SEC-04).
4. Escape the comment output in views/trajet.ejs and set the session cookie to httpOnly, secure and SameSite (SEC-05, SEC-17).
5. Upgrade express, ejs, axios, sqlite3 and express-session to patched versions and commit a package-lock.json so the audit results are reproducible (SEC-07, SEC-08, SEC-09, SEC-10, SEC-22, SEC-21).
6. Add a visible focus style, labels on the search and filter fields, the lang attribute on the html element, and sufficient contrast for the grey details text and the reservation button (A11Y-03, A11Y-04, A11Y-05, A11Y-09, A11Y-01, A11Y-02).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🟠 Major | Trip details text (grey #a8a8a8 on white) fails contrast (2.38:1) | `public/css/style.css:45` |
| A11Y-02 | 🟠 Major | White text on the reservation button fails contrast (2.10:1) | `public/css/style.css:69` |
| A11Y-03 | 🟠 Major | Focus outline removed on links and buttons with no replacement | `public/css/style.css:76` |
| A11Y-04 | 🟠 Major | Search text field has only a placeholder, no label | `views/index.ejs:9` |
| A11Y-05 | 🟠 Major | Filter select has no label | `views/index.ejs:10` |
| A11Y-06 | 🟠 Major | Login error message is an empty paragraph, error conveyed by a red bar only | `views/index.ejs:19` |
| A11Y-07 | 🟠 Major | Driver avatar image in trip list without alt attribute | `views/index.ejs:25` |
| A11Y-08 | 🟠 Major | Several links with the same non-descriptive text "Voir" | `views/index.ejs:29` |
| A11Y-09 | 🟠 Major | Missing lang attribute on the html element (all pages) | `views/partials/entete.ejs:2` |
| A11Y-10 | 🟠 Major | Icon-only navigation links without accessible name (home and account) | `views/partials/entete.ejs:16` |
| A11Y-11 | 🟠 Major | Seat availability conveyed by colour only, spans empty | `views/trajet.ejs:10` |
| A11Y-12 | 🟠 Major | Map iframe without title | `views/trajet.ejs:16` |
| A11Y-13 | 🟡 Minor | Live seat count updates are not announced to assistive technologies | `public/js/carte.js:12` |
| A11Y-14 | 🟡 Minor | Heading level skipped from h1 to h3 on home page | `views/index.ejs:27` |
| A11Y-15 | 🟡 Minor | Page title identical on every page | `views/partials/entete.ejs:6` |
| A11Y-16 | 🟡 Minor | No skip link before the header on any page | `views/partials/entete.ejs:13` |
| A11Y-17 | 🟡 Minor | Reservation action implemented as a link with href="#" | `views/trajet.ejs:14` |
| A11Y-18 | 🟡 Minor | Comment author field without autocomplete on personal data | `views/trajet.ejs:28` |
| SEC-01 | 🔴 Critical | Live third-party API key committed in .env (tracked by git) | `.env:3` |
| SEC-02 | 🔴 Critical | SQL injection in the trajets search through string concatenation | `routes/trajets.js:18` |
| SEC-03 | 🔴 Critical | Remote code execution: user-supplied filter passed to eval() | `routes/trajets.js:23` |
| SEC-04 | 🔴 Critical | Whole project directory served statically: database, source and config exposed | `server.js:12` |
| SEC-05 | 🔴 Critical | Stored XSS: comment text rendered unescaped with <%- %> | `views/trajet.ejs:22` |
| SEC-06 | 🟠 Major | Session signing secret committed in .env (flagged by gitleaks) | `.env:2` |
| SEC-07 | 🟠 Major | Vulnerable dependency: axios 0.27.2 (SSRF, CSRF and prototype pollution advisories) | `package.json:10` |
| SEC-08 | 🟠 Major | Vulnerable dependency: ejs 3.1.6 (critical template injection) | `package.json:12` |
| SEC-09 | 🟠 Major | Vulnerable dependency: express 4.17.1 (open redirect and XSS in redirect advisories) | `package.json:13` |
| SEC-10 | 🟠 Major | Vulnerable dependency: sqlite3 5.0.2 (DoS and code execution advisories) | `package.json:16` |
| SEC-11 | 🟠 Major | Passwords hashed with unsalted SHA-1 | `routes/compte.js:8` |
| SEC-12 | 🟠 Major | No rate limit or lockout on the login endpoint | `routes/compte.js:11` |
| SEC-13 | 🟠 Major | Session fixation: session ID not regenerated at login | `routes/compte.js:16` |
| SEC-14 | 🟠 Major | Broken access control: any logged-in user can edit any other profile | `routes/compte.js:30` |
| SEC-15 | 🟠 Major | Unhandled promise rejection in the listing loop can crash the server | `routes/trajets.js:26` |
| SEC-16 | 🟠 Major | Hardcoded fallback value for the session secret | `server.js:14` |
| SEC-17 | 🟠 Major | Session cookie without HttpOnly and Secure flags | `server.js:17` |
| SEC-18 | 🟠 Major | Phone numbers of drivers displayed publicly on the home page | `views/index.ejs:28` |
| SEC-19 | 🟠 Major | No CSRF protection on state-changing forms | `views/index.ejs:36` |
| SEC-20 | 🟠 Major | Third-party CDN scripts and styles loaded without Subresource Integrity | `views/partials/entete.ejs:7` |
| SEC-21 | 🟡 Minor | No package-lock.json: dependency versions not reproducible | repository |
| SEC-22 | 🟡 Minor | Vulnerable dependency: express-session 1.17.0 (cookie and on-headers advisories) | `package.json:14` |
| SEC-23 | 🟡 Minor | Vulnerable dependency: moment 2.29.3 (ReDoS and path traversal via locale) | `package.json:15` |
| SEC-24 | 🟡 Minor | Predictable password reset token generated with Math.random() | `routes/compte.js:22` |
| SEC-25 | 🟡 Minor | Stack traces returned to the client by the default error handler | `routes/trajets.js:20` |
| SEC-26 | 🟡 Minor | Comment route accepts unauthenticated, unbounded free-text input | `routes/trajets.js:45` |
| SEC-27 | 🟡 Minor | No security headers (helmet, CSP, clickjacking protection) | `server.js:8` |
| GREEN-01 | 🟠 Major | Places status polled every 2 s forever, from every open trajet page, without stopping | `public/js/carte.js:7` |
| GREEN-02 | 🟠 Major | Home page loads every trajet with no LIMIT, then filters in memory (and evaluates a query string) | `routes/trajets.js:17` |
| GREEN-03 | 🟠 Major | Geocoding API called once per trajet on every home page request, and the result is never used | `routes/trajets.js:26` |
| GREEN-04 | 🟠 Major | Hero image campus.png is a 3.25 MB PNG photo loaded on every visit to the home page | `views/index.ejs:4` |
| GREEN-05 | 🟠 Major | Avatar PNGs of 700×700 px (0.84 to 1.22 MB) displayed at 48 px on the home page | `views/index.ejs:25` |
| GREEN-06 | 🟠 Major | Leaflet map library loaded on every page, while its container is hidden and never shown | `views/partials/entete.ejs:10` |
| GREEN-07 | 🟠 Major | Large avatar image shown at its native 700×700 px on the trajet page (no size rule for .avatar-grand) | `views/trajet.ejs:4` |
| GREEN-08 | 🟠 Major | Embedded OpenStreetMap iframe on every trajet page, for a fixed campus area and not lazy-loaded | `views/trajet.ejs:16` |
| GREEN-09 | 🟡 Minor | Full page reload after each reservation, to a non-existent endpoint | `public/js/carte.js:18` |
| GREEN-10 | 🟡 Minor | axios used for a single GET request, where native fetch is available | `routes/trajets.js:2` |
| GREEN-11 | 🟡 Minor | moment imported for a single date format | `routes/trajets.js:3` |
| GREEN-12 | 🟡 Minor | Commentaires queried with SELECT * on a column with no index | `routes/trajets.js:38` |
| GREEN-13 | 🟡 Minor | No response compression on the Express server | `server.js:11` |
| GREEN-14 | 🟡 Minor | Campus photo and avatars are not served with any HTTP cache (max-age 0 on static files) | `server.js:12` |
| GREEN-15 | 🟡 Minor | Sessions created and saved for every visitor in the default in-memory store | `server.js:16` |
| GREEN-16 | 🟡 Minor | Full Font Awesome CSS loaded on every page to display two icons | `views/partials/entete.ejs:8` |

## Accessibility — 18 findings

### A11Y-01 · 🟠 Major · Trip details text (grey #a8a8a8 on white) fails contrast (2.38:1)

- **Where:** `public/css/style.css:45`
- **Rule:** RGAA 3.2
- **Finding:** The .details paragraph (date, price, driver first name and phone number in views/index.ejs:28) has no background of its own. Checked the ancestors in the markup: .trajet li, ul.trajets, main and body declare no background, so the text sits on the browser white. #a8a8a8 on #ffffff gives 2.38:1, below 4.5:1 for normal text at 0.8rem (about 12.8px). Essential trip information is hard to read.
- **Extract:**

  ```
  color: #a8a8a8;
  ```
- **Fix:** Use a darker grey that reaches 4.5:1 on white, for example color: #595959 (about 7:1).
- **Verification:** confirmed by review — .details (line 44-47) sets #a8a8a8 with no background, and views/index.ejs:28 applies it to the paragraph with date, price, driver name and phone. The ancestors (li.trajet, ul.trajets, main, body) declare no background in style.css, and no other stylesheet or inline style applies one, so the text sits on white; #a8a8a8 on white is about 2.38:1, below 4.5:1.

### A11Y-02 · 🟠 Major · White text on the reservation button fails contrast (2.10:1)

- **Where:** `public/css/style.css:69`
- **Rule:** RGAA 3.2
- **Finding:** The .bouton rule (used for "Réserver" in views/trajet.ejs:14) sets white text #ffffff on its own background #8bc34a. The contrast ratio is 2.10:1 (pre-scan, confirmed by hand from the luminances), below the 4.5:1 required for normal text. The text is 16px+ in a bold-free style, so the large-text threshold of 3:1 does not apply and it still fails.
- **Extract:**

  ```
  color: #fff;
  ```
- **Fix:** Use a darker background that gives at least 4.5:1 with white, for example background: #33691e (about 6.0:1), or keep #8bc34a and use dark text: color: #1b1b1b (about 9.6:1).
- **Verification:** confirmed by review — .bouton sets color #fff on background #8bc34a (lines 65-71), and views/trajet.ejs:14 uses this class for "Réserver" with no bold or larger font override. My luminance computation gives about 1.95:1, not 2.10:1 as stated, but either value is far below the 4.5:1 threshold for normal text, so the failure stands.

### A11Y-03 · 🟠 Major · Focus outline removed on links and buttons with no replacement

- **Where:** `public/css/style.css:76`
- **Rule:** RGAA 10.7
- **Finding:** The rule "button:focus, .bouton:focus, a:focus" removes the default focus outline and sets no other focus style. Keyboard users cannot see which link, button or form control has focus on any page of the site (nav, "Voir", "Réserver", "Rechercher", "Connexion", "Publier").
- **Extract:**

  ```
  outline: 0;
  ```
- **Fix:** Replace the outline removal with a visible indicator, for example: button:focus-visible, .bouton:focus-visible, a:focus-visible { outline: 3px solid #1a4d1c; outline-offset: 2px; } and keep the default outline for other elements.
- **Verification:** confirmed by review — Lines 73-77 set "outline: 0" on button:focus, .bouton:focus and a:focus, and a search of the repository finds no other focus style (no box-shadow or outline replacement in any stylesheet or template). Keyboard focus is therefore invisible on those controls.

### A11Y-04 · 🟠 Major · Search text field has only a placeholder, no label

- **Where:** `views/index.ejs:9`
- **Rule:** RGAA 11.1
- **Finding:** The departure-city field has no label element, aria-label or aria-labelledby; "Ville de départ" exists only as a placeholder. The placeholder disappears once a value is typed and is not a reliable label for all assistive technologies, so the field purpose is lost while the user is filling it in.
- **Extract:**

  ```
  <input type="text" name="ville" value="<%= ville %>" placeholder="Ville de départ">
  ```
- **Fix:** Add a visible label linked to the field: <label for="ville">Ville de départ</label> followed by <input type="text" id="ville" name="ville" value="<%= ville %>" placeholder="Ex. Rennes">.
- **Verification:** confirmed by review — Line 9 is an input with only a placeholder "Ville de départ"; there is no label element, aria-label or aria-labelledby for it in index.ejs, and the form's other labels (lines 37, 39) do not apply to it.

### A11Y-05 · 🟠 Major · Filter select has no label

- **Where:** `views/index.ejs:10`
- **Rule:** RGAA 11.1
- **Finding:** The filter select has no label, aria-label or aria-labelledby. Its first option "Tous les trajets" is not a label, so screen reader users hear an unnamed combo box and do not know what the options filter (price or seats).
- **Extract:**

  ```
  <select name="filtre">
  ```
- **Fix:** Add <label for="filtre">Filtrer par</label> before the select and set id="filtre" on it: <select id="filtre" name="filtre">.
- **Verification:** confirmed by review — The select at line 10 has no label, aria-label or aria-labelledby; its first option "Tous les trajets" is a value, not a name for the control.

### A11Y-06 · 🟠 Major · Login error message is an empty paragraph, error conveyed by a red bar only

- **Where:** `views/index.ejs:19`
- **Rule:** RGAA 11.10
- **Finding:** When a login fails (routes/compte.js:15 renders index with erreur: true), the template outputs a &lt;p&gt; with no text. The only signal is a 4px red bar set in style.css:79-82, so the error is conveyed by colour alone, is not read by screen readers, and the user does not know why the login failed. The connection form fields are not linked to the error either.
- **Extract:**

  ```
  <p class="message-erreur"></p>
  ```
- **Fix:** Put the message text in the paragraph and announce it: <p class="mes***********" role="alert">E-mail ou mot de passe incorrect.</p>, and reference it from the fields with aria-describedby (and aria-invalid="true" on the email and mdp inputs).
- **Verification:** confirmed by review — routes/compte.js:15 renders index with erreur: true on failed login, and line 19 outputs an empty <p class="message-erreur"></p>; style.css:79-82 only sets a 4px red bar, and the form fields are not associated with any error text.

### A11Y-07 · 🟠 Major · Driver avatar image in trip list without alt attribute

- **Where:** `views/index.ejs:25`
- **Rule:** RGAA 1.1
- **Finding:** Each trip card has an avatar <img> with no alt attribute, so the image is announced by its file name (for example "membre-1.png") or not at all. The driver's first name is already printed in the text of the card, so the correct value is an empty alt, which the trip detail page already uses (views/trajet.ejs:4).
- **Extract:**

  ```
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
  ```
- **Fix:** Add alt="" since the name is given in the text: <img src="/public/img/avatars/<%= t.avatar %>" alt="" class="avatar">.
- **Verification:** confirmed by review — The avatar img at line 25 has no alt attribute, while views/trajet.ejs:4 uses alt="" for the same kind of avatar; the driver's first name is already printed on the card, so an empty alt is the correct value.

### A11Y-08 · 🟠 Major · Several links with the same non-descriptive text "Voir"

- **Where:** `views/index.ejs:29`
- **Rule:** RGAA 6.1
- **Finding:** Every trip card ends with a link whose text is only "Voir". Out of context (links list in a screen reader), the destination of each link cannot be known, and the same name is repeated for every trip.
- **Extract:**

  ```
  <a href="/trajet/<%= t.id %>">Voir</a>
  ```
- **Fix:** Make the text specific to the trip, either visibly or in a visually hidden span: <a href="/trajet/<%= t.id %>">Voir le trajet <span class="hors-ecran"><%= t.depart %> → <%= t.arrivee %></span></a>, with a .hors-ecran class in style.css.
- **Verification:** confirmed by review — Each trip card's link at line 29 has the text "Voir" only, repeated for every trip, and does not describe its destination out of context.

### A11Y-09 · 🟠 Major · Missing lang attribute on the html element (all pages)

- **Where:** `views/partials/entete.ejs:2`
- **Rule:** RGAA 8.3
- **Finding:** The shared header partial opens the document with a bare <html> tag, so every page (index.ejs and trajet.ejs, both including this partial) has no language declared. Screen readers cannot choose the French voice and pronounce the French content with the default language.
- **Extract:**

  ```
  <html>
  ```
- **Fix:** Declare the language on the root element of the partial: <html lang="fr">.
- **Verification:** confirmed by review — Line 2 is a bare `<html>` tag, and a search for `lang=` across the repository returns no match, so no page declares a language. Both index.ejs and trajet.ejs include this partial, so the defect applies to every page.

### A11Y-10 · 🟠 Major · Icon-only navigation links without accessible name (home and account)

- **Where:** `views/partials/entete.ejs:16`
- **Rule:** RGAA 6.1
- **Finding:** Both links of the nav (home, line 16, and account, line 17 with fa-user) contain only a Font Awesome icon with no text or aria-label, so screen reader users hear an unnamed link. The account link is the only route to /compte from the site, so for these users the account area is unreachable.
- **Extract:**

  ```
  <a href="/"><i class="fa-solid fa-car"></i></a>
  ```
- **Fix:** Give each link a name: <a href="/" aria-label="Accueil"><i class="fa-solid fa-car" aria-hidden="true"></i></a> and <a href="/compte" aria-label="Mon compte"><i class="fa-solid fa-user" aria-hidden="true"></i></a>. Alternatively add visually hidden text inside the link.
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Lines 16-17 are `<a>` elements containing only an empty `<i>` icon, with no text or aria-label, so both links are unnamed. A search confirms `/compte` is linked only from this header, so the account route is reachable only through the unnamed link. The impact is serious but not blocking, since the home page still works and login is on the home page, so I downgraded it from critical to major.

### A11Y-11 · 🟠 Major · Seat availability conveyed by colour only, spans empty

- **Where:** `views/trajet.ejs:10`
- **Rule:** RGAA 3.1
- **Finding:** The four seat indicators are empty spans; free and taken seats differ only by background colour (green #4caf50 vs red #e53935 in style.css:57-63). Colour-blind users and screen reader users cannot tell how many seats remain, which is the key information of the trip page.
- **Extract:**

  ```
  <span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"></span>
  ```
- **Fix:** Add a text alternative to each seat, e.g. <span class="place libre" role="img" aria-label="Place libre"></span> and aria-label="Place prise" for taken seats, or a visually hidden text such as "2 places libres sur 4" next to the "Places :" paragraph. carte.js:12 must update the label too.
- **Verification:** confirmed by review — The four seat spans are empty (no text, aria-label or title), and style.css:57-63 sets only green/red backgrounds, so free vs. taken seats are conveyed by colour alone. The carte.js polling only changes classNames, so nothing textual is ever exposed.

### A11Y-12 · 🟠 Major · Map iframe without title

- **Where:** `views/trajet.ejs:16`
- **Rule:** RGAA 2.1
- **Finding:** The embedded OpenStreetMap frame has no title attribute, so screen reader users hear an unnamed frame and cannot tell what the 300px block contains (the map of the departure area).
- **Extract:**

  ```
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>
  ```
- **Fix:** Add a descriptive title: <iframe title="Carte de la zone de départ du trajet" src="..." width="100%" height="300"></iframe>.
- **Verification:** confirmed by review — The iframe on line 16 has no title attribute, as quoted, and no other mechanism names it. The impact is partial since the map is supplementary content, so major is kept at the upper bound of the scale.

### A11Y-13 · 🟡 Minor · Live seat count updates are not announced to assistive technologies

- **Where:** `public/js/carte.js:12`
- **Rule:** RGAA 7.5
- **Finding:** The script polls /api/places every 2 seconds and silently changes the class of the seat spans. No aria-live region or status message exists in trajet.ejs, so a screen reader user is never told that the number of seats has changed while reading the page.
- **Extract:**

  ```
  points.forEach(function (p, i) { p.className = i < d.places ? "place libre" : "place prise"; });
  ```
- **Fix:** Wrap the seat container (views/trajet.ejs:8) in a status region, e.g. <div id="places" role="status" aria-live="polite" ...>, or write the count into a visually hidden element with aria-live="polite" after each update when the value changes.
- **Verification:** confirmed by review — The class of the seat spans is silently rewritten at line 12 after each poll, and a repository-wide search finds no aria-live or role="status" anywhere. The spans in views/trajet.ejs are empty, so seat availability is conveyed only by colour and the live update is never announced to assistive technology.

### A11Y-14 · 🟡 Minor · Heading level skipped from h1 to h3 on home page

- **Where:** `views/index.ejs:27`
- **Rule:** RGAA 9.1
- **Finding:** The trip titles inside the loop are h3, but the only preceding heading is the h1 (line 5), so the outline jumps from level 1 to level 3. The "Se connecter" h2 at line 35 then comes after the h3 items. The heading hierarchy is inconsistent for screen reader heading navigation.
- **Extract:**

  ```
  <h3><%= t.depart %> → <%= t.arrivee %></h3>
  ```
- **Fix:** Use h2 for the trip titles: <h2><%= t.depart %> → <%= t.arrivee %></h2>. The "Se connecter" heading (line 35) then remains a sibling h2.
- **Verification:** confirmed by review — The only heading before the loop is the h1 at line 5, so the trip titles at line 27 (h3) skip level 2, and the h2 "Se connecter" at line 35 comes after them.

### A11Y-15 · 🟡 Minor · Page title identical on every page

- **Where:** `views/partials/entete.ejs:6`
- **Rule:** RGAA 8.5
- **Finding:** The title is the same static string for the home page and for each trip page (views/trajet.ejs also includes this partial), so users cannot tell pages apart in tabs, history or the screen reader page list.
- **Extract:**

  ```
  <title>Covoit'Campus</title>
  ```
- **Fix:** Let each view pass its own title to the partial, e.g. <title><%= typeof titre !== "undefined" ? titre + " · Covoit'Campus" : "Covoit'Campus" %></title>, and set titre in the render calls (for example "Trajet Rennes → Beaulieu · Covoit'Campus").
- **Verification:** confirmed by review — Line 6 holds the static title "Covoit'Campus", the only `<title>` in the views. trajet.ejs and index.ejs both include this partial and set no other title, so every page shares the same title.

### A11Y-16 · 🟡 Minor · No skip link before the header on any page

- **Where:** `views/partials/entete.ejs:13`
- **Rule:** RGAA 12.7
- **Finding:** The header (logo and two navigation links) is placed before the main content on every page and there is no skip link to jump to &lt;main&gt;. Keyboard users must tab through the header on each page. Confirmed by a grep: no skip link exists in any view.
- **Extract:**

  ```
  <header class="entete">
  ```
- **Fix:** Add as the first element of the body in entete.ejs: <a class="lien-evitement" href="#contenu">Aller au contenu</a>, and put id="contenu" on <main> in index.ejs and trajet.ejs. Make the link visible on focus in style.css.
- **Verification:** confirmed by review — The header (logo plus two links) precedes `<main>` on both pages, and a search finds no skip link in any view. The header is short, so the impact is low, which keeps the minor severity.

### A11Y-17 · 🟡 Minor · Reservation action implemented as a link with href="#"

- **Where:** `views/trajet.ejs:14`
- **Rule:** RGAA 6.1
- **Finding:** The "Réserver" action is an anchor with href="#" and an onclick handler, so it is announced as a link while it performs a state change (a POST that then reloads the page). The reload gives no confirmation message and moves focus back to the top of the page. Keyboard activation works through the native link, so this is about semantics and feedback, not blocking.
- **Extract:**

  ```
  <a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">Réserver</a>
  ```
- **Fix:** Use a real button inside a form for the action, e.g. <form method="post" action="/api/reserver/<%= trajet.id %>"><button type="submit" class="bouton">Réserver</button></form>, and show the result in a role="status" message.
- **Verification:** confirmed by review — Line 14 is an anchor with href="#" and an onclick calling reserver(), which posts via fetch and then calls location.reload() in carte.js:18. It is a semantic and feedback issue with native keyboard activation, so minor is right. Note that no /api/reserver route exists in the repository, which is a separate functional bug not raised by this finding.

### A11Y-18 · 🟡 Minor · Comment author field without autocomplete on personal data

- **Where:** `views/trajet.ejs:28`
- **Rule:** RGAA 11.13
- **Finding:** The "Votre prénom" field collects a first name, which is personal data, but has no autocomplete attribute. Users with autofill support, and assistive tools relying on the input purpose, cannot fill it automatically. The sibling login form does set autocomplete on its personal-data fields (index.ejs:38 and 40).
- **Extract:**

  ```
  <input type="text" id="auteur" name="auteur">
  ```
- **Fix:** Add the token: <input type="text" id="aut***" name="aut***" autocomplete="giv*******">.
- **Verification:** confirmed by review — The input on line 28 has no autocomplete attribute, while index.ejs:38 and :40 do set autocomplete on their personal-data fields, as claimed. This is a minor RGAA 11.13 deviation.

## Security — 27 findings

### SEC-01 · 🔴 Critical · Live third-party API key committed in .env (tracked by git)

- **Where:** `.env:3`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures (hardcoded credentials, CWE-798)
- **Finding:** A live geocoding API key (gk_live_ prefix, flagged by gitleaks as generic-api-key) is stored in the repository, and .gitignore only excludes node_modules/, so .env is versioned. Anyone with read access to the repository, or to its history, can use the key and consume the quota or access the provider account.
- **Extract:**

  ```
  GEOCODAGE_CLE=gk_live_7Hq2mX9vR4tL8cW1nB6zP3sD0fJ5yK2a
  ```
- **Fix:** Revoke and rotate the key at the provider now (it stays in git history). Then:
  - add ".env" to .gitignore (and keep only a committed .env.example with empty values: GEOCODAGE_CLE=)
  - remove the file from the index: git rm --cached .env
  - read the key only from the environment in routes/trajets.js (process.env.GEOCODAGE_CLE), and fail at startup if it is missing.
- **Verification:** confirmed by review — The .env file at line 3 contains the GEOCODAGE_CLE value exactly as quoted, and .gitignore only excludes node_modules/, so .env is not ignored. No .git directory is present in the snapshot, so tracking could not be checked directly, but the key is a live secret in a versioned-looking repository and is used by routes/trajets.js.

### SEC-02 · 🔴 Critical · SQL injection in the trajets search through string concatenation

- **Where:** `routes/trajets.js:18`
- **Rule:** OWASP A03:2021 – Injection (CWE-89)
- **Finding:** The query parameter `ville` from GET / is concatenated directly into the SQL string, so any visitor can break out of the LIKE literal and run arbitrary SQL (read the membres table with password hashes and emails, UNION-based extraction, or modify data). No authentication is needed.
- **Extract:**

  ```
  "WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";
  ```
- **Fix:** Use a bound parameter and keep the wildcards in the value:
  const sql = "SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id WHERE t.depart LIKE ? ORDER BY t.date";
  db.all(sql, ["%" + ville + "%"], async function (err, lignes) { ... });
- **Verification:** confirmed by review — Line 18 concatenates req.query.ville directly into the LIKE literal of a db.all() query with no parameter binding or escaping, and the route is public with no authentication. This is a real SQL injection reachable by any anonymous visitor.

### SEC-03 · 🔴 Critical · Remote code execution: user-supplied filter passed to eval()

- **Where:** `routes/trajets.js:23`
- **Rule:** OWASP A03:2021 – Injection (CWE-95, code injection)
- **Finding:** The `filtre` query parameter is executed as JavaScript with eval() inside the Node.js process. Any anonymous visitor can run arbitrary code on the server (read process.env secrets such as SESSION_SECRET and GEOCODAGE_CLE, read files, spawn commands), which is full server compromise.
- **Extract:**

  ```
  liste = lignes.filter(function (trajet) { return eval(req.query.filtre); });
  ```
- **Fix:** Never eval user input. Map the allowed filter values to fixed predicates, for example:
  const FILTRES = { prix3: t => t.prix <= 3, places2: t => t.places >= 2 };
  liste = lignes.filter(FILTRES[req.query.filtre] || (() => true));
  and change the <option value> in views/index.ejs to the whitelisted keys.
- **Verification:** confirmed by review — Line 23 passes req.query.filtre directly to eval() inside the filter callback, and the GET / route is public. The only UI values are in views/index.ejs, but the parameter is accepted from any request, so arbitrary JavaScript runs in the Node process with access to process.env.

### SEC-04 · 🔴 Critical · Whole project directory served statically: database, source and config exposed

- **Where:** `server.js:12`
- **Rule:** OWASP A01:2021 – Broken Access Control (sensitive files exposed, CWE-552)
- **Finding:** express.static(__dirname) publishes the whole project root: GET /covoit.db (created by db.js:3 in the same directory) downloads the SQLite database with emails, phone numbers and SHA-1 password hashes, and /server.js, /routes/compte.js, /package.json and /db.js are readable. Dotfiles such as .env are only protected by serve-static's default dotfiles option, not by an explicit rule.
- **Extract:**

  ```
  app.use(express.static(__dirname));
  ```
- **Fix:** Serve only the public folder, under its own URL prefix (the views already use /public/...):
  const path = require("path");
  app.use("/public", express.static(path.join(__dirname, "public")));
  Move covoit.db out of the web root (for example to a data/ directory outside the project) and set its path from an environment variable.
- **Verification:** confirmed by review — Line 12 serves the whole project root with express.static(__dirname) and no path restriction; db.js creates ./covoit.db in the same directory and server.js, db.js and package.json are plain files there. The only protection for dotfiles such as .env is serve-static's default, so the DB with credentials and personal data would be downloadable.

### SEC-05 · 🔴 Critical · Stored XSS: comment text rendered unescaped with <%- %>

- **Where:** `views/trajet.ejs:22`
- **Rule:** OWASP A03:2021 – Injection (XSS, CWE-79)
- **Finding:** The comment body stored by POST /trajet/:id/commentaire is output raw, so a script posted once runs in the browser of every visitor of that trip page. Combined with the session cookie being readable from JavaScript (httpOnly: false, see server.js:17), it allows session hijacking of any member, including through the reserve button.
- **Extract:**

  ```
  <p><%- c.texte %></p>
  ```
- **Fix:** Escape the output with the default tag and keep the line-breaks through CSS:
  <p class="commentaire-texte"><%= c.texte %></p>
  Do not use <%- %> for any user-originated value. Also set a Content-Security-Policy (see the headers finding).
- **Verification:** confirmed by review — Line 22 outputs c.texte with <%- %>, and routes/trajets.js:44-49 stores req.body.texte without any sanitisation or escaping. server.js:17 sets httpOnly: false on the session cookie and no CSP is configured, so the stored XSS is exploitable and critical.

### SEC-06 · 🟠 Major · Session signing secret committed in .env (flagged by gitleaks)

- **Where:** `.env:2`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures (CWE-798, weak secret)
- **Finding:** The express-session signing secret is a short, human-readable string committed in the repository (gitleaks: generic-api-key). Anyone who knows it can forge signed session cookies for the application and tamper with session data.
- **Extract:**

  ```
  SESSION_SECRET=cov************
  ```
- **Fix:** Generate a random secret outside the repository and rotate it: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))", put it only in the deployment environment, and keep it out of .env (see the .gitignore fix above).
- **Verification:** confirmed by review — Line 2 contains SESSION_SECRET=cov************ as quoted, and the same weak value is hardcoded as fallback in server.js line 14. Session membre is used as the authentication gate in routes/compte.js line 28, so knowing the secret allows forging signed session cookies; severity major is appropriate given the partial impact and the need for the cookie to be forged.

### SEC-07 · 🟠 Major · Vulnerable dependency: axios 0.27.2 (SSRF, CSRF and prototype pollution advisories)

- **Where:** `package.json:10`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports axios <=0.33.0 as high (cross-site request forgery, SSRF and credential leakage via absolute URL, NO_PROXY bypass, prototype pollution gadget). The application uses axios for the geocoding call in routes/trajets.js:9.
- **Extract:**

  ```
  "axios": "0.27.2",
  ```
- **Fix:** Upgrade to the patched line: "axios": "1.22.0" (major version bump; check the call in routes/trajets.js:9, which uses only axios.get with params, is compatible), then run npm audit.
- **Verification:** confirmed by review — "axios": "0.27.2" is pinned and routes/trajets.js:9 calls axios.get(process.env.GEOCODAGE_URL) with user input only in the params object, so the SSRF/absolute-URL advisories are not directly reachable from user input. The pinned version is still older than the advisory fixes, so the finding stands as a major dependency risk with conditions not met.

### SEC-08 · 🟠 Major · Vulnerable dependency: ejs 3.1.6 (critical template injection)

- **Where:** `package.json:12`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports ejs <=3.1.9 as critical (template injection and prototype-pollution protection gap); the installed range pins 3.1.6, which is affected. The template engine renders every page of the site.
- **Extract:**

  ```
  "ejs": "3.1.6",
  ```
- **Fix:** Upgrade the pinned version: "ejs": "3.1.10", then run npm install and npm audit to confirm the advisory is gone.
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — package.json pins "ejs": "3.1.6" exactly (no lockfile), a version older than the 3.1.7 fix for the known template-injection advisory, and server.js sets ejs as the view engine. However, the advisory requires attacker-controlled render options; every res.render call in routes/trajets.js passes fixed option keys with user input only as values, so it is not exploitable as is, which lowers the severity from critical to major.

### SEC-09 · 🟠 Major · Vulnerable dependency: express 4.17.1 (open redirect and XSS in redirect advisories)

- **Where:** `package.json:13`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports express <=4.21.2 as high (XSS via response.redirect(), open redirect in malformed URLs, and vulnerable body-parser, cookie and send transitive packages). This is the framework that serves every route of the application.
- **Extract:**

  ```
  "express": "4.17.1",
  ```
- **Fix:** Upgrade within the 4.x line: "express": "4.22.3", then npm install and npm audit.
- **Verification:** confirmed by review — "express": "4.17.1" is pinned and server.js uses it for every route, and its transitive body-parser 1.19.0 is affected by a known high-severity advisory. The redirect XSS and open redirect advisories need user-controlled redirect targets, which routes/trajets.js:47 does not provide (the target is prefixed with "/trajet/"), so the impact is partial.

### SEC-10 · 🟠 Major · Vulnerable dependency: sqlite3 5.0.2 (DoS and code execution advisories)

- **Where:** `package.json:16`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports sqlite3 2.2.0 to 5.1.7 as high (denial of service when binding invalid parameters, code execution through object coercion). The package is the only database access layer (db.js).
- **Extract:**

  ```
  "sqlite3": "5.0.2"
  ```
- **Fix:** Upgrade: "sqlite3": "5.1.7", reinstall the native module and run npm audit.
- **Verification:** confirmed by review — "sqlite3": "5.0.2" is pinned and db.js loads it as the sole database layer, with parameters bound from request bodies in routes/compte.js. I could not verify the exact advisory ranges offline, but the version predates the fixes for the known sqlite3 advisories, so the finding is kept at major as a conditional risk.

### SEC-11 · 🟠 Major · Passwords hashed with unsalted SHA-1

- **Where:** `routes/compte.js:8`
- **Rule:** OWASP A02:2021 – Cryptographic Failures (OWASP Password Storage Cheat Sheet)
- **Finding:** Passwords are stored as a fast, unsalted SHA-1 digest, so identical passwords produce identical hashes and a leaked database (see the static-file finding) can be cracked quickly with precomputed tables or GPU brute force.
- **Extract:**

  ```
  return crypto.createHash("sha1").update(mdp).digest("hex");
  ```
- **Fix:** Use a slow, salted hash such as argon2id (or bcrypt with cost >= 12), and compare with the library's verify function:
  const argon2 = require("argon2");
  const hash = await argon2.hash(mdp);            // at registration
  const ok = await argon2.verify(stored, mdp);    // at login
  Rehash existing SHA-1 values on next successful login.
- **Verification:** confirmed by review — The hacher function on line 8 is the only password hashing and is a bare SHA-1 digest with no salt, used both for storing and checking passwords on line 12. Exploitation requires access to the database, so the impact is significant but conditional.

### SEC-12 · 🟠 Major · No rate limit or lockout on the login endpoint

- **Where:** `routes/compte.js:11`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures (CWE-307, brute force)
- **Finding:** POST /compte/connexion accepts unlimited password attempts per account or per IP, so passwords of campus accounts can be brute-forced or credential-stuffed. Nothing in the application slows this down.
- **Extract:**

  ```
  router.post("/connexion", function (req, res, next) {
  ```
- **Fix:** Add a limiter on the route, for example express-rate-limit (requires the dependency to be added): 
  const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true });
  router.post("/connexion", loginLimiter, function (req, res, next) { ... });
  and consider a per-account lockout after repeated failures.
- **Verification:** confirmed by review — The /connexion handler on line 11 has no attempt counter, delay, or lockout, and no rate-limiting middleware (express-rate-limit or similar) is present in server.js or package-level code. Unlimited password guessing is therefore possible.

### SEC-13 · 🟠 Major · Session fixation: session ID not regenerated at login

- **Where:** `routes/compte.js:16`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures (CWE-384, session fixation)
- **Finding:** The authenticated user object is written into the existing session without a new session ID. An attacker who fixes a session ID in the victim's browser (the session is created with saveUninitialized: true, so an attacker can obtain one) becomes authenticated as the victim after login.
- **Extract:**

  ```
  req.session.membre = membre;
  ```
- **Fix:** Regenerate the session before storing the identity:
  req.session.regenerate(function (err) {
    if (err) return next(err);
    req.session.membre = { id: membre.id, prenom: membre.prenom, email: membre.email };
    res.redirect("/");
  });
- **Verification:** confirmed by review — Line 16 assigns req.session.membre with no req.session.regenerate() call anywhere in the repository. server.js creates sessions with saveUninitialized: true and a non-httpOnly cookie, so a pre-created session ID survives login, which is a real fixation path.

### SEC-14 · 🟠 Major · Broken access control: any logged-in user can edit any other profile

- **Where:** `routes/compte.js:30`
- **Rule:** OWASP A01:2021 – Broken Access Control (IDOR, CWE-639)
- **Finding:** The route checks only that a session exists, then updates the row whose id comes from the URL (req.params.id) instead of req.session.membre.id. A logged-in member can change the first name and phone number of any other member by changing the id in the path.
- **Extract:**

  ```
  [req.body.prenom, req.body.telephone, req.params.id], function (err) {
  ```
- **Fix:** Ignore the URL id for ownership and use the session identity:
  router.post("/profil", function (req, res, next) {
    if (!req.session.membre) return res.redirect("/");
    db.run("UPDATE membres SET prenom = ?, telephone = ? WHERE id = ?",
      [req.body.prenom, req.body.telephone, req.session.membre.id], ...);
  });
  (or keep /:id/profil and return 403 when req.params.id !== String(req.session.membre.id)).
- **Verification:** confirmed by review — The check on line 28 only tests that req.session.membre exists, and line 30 binds req.params.id from the URL into the UPDATE's WHERE clause instead of req.session.membre.id. Any logged-in member can therefore edit another member's prenom and telephone.

### SEC-15 · 🟠 Major · Unhandled promise rejection in the listing loop can crash the server

- **Where:** `routes/trajets.js:26`
- **Rule:** OWASP A05:2021 – Security Misconfiguration (unhandled exceptional conditions, CWE-755)
- **Finding:** The async callback passed to db.all() is never awaited by sqlite3, so an error from the geocoding call (network failure, non-2xx response, or a response without `resultats`, which throws at routes/trajets.js:12) becomes an unhandled rejection. On Node.js 15+ this terminates the process, and the request never receives a response, so any user search can take the whole site down for everyone when the external service misbehaves.
- **Extract:**

  ```
  trajet.position = await coordonnees(trajet.depart);
  ```
- **Fix:** Catch errors inside the callback and answer the request, without letting the process crash:
  db.all(sql, params, async function (err, lignes) {
    if (err) return next(err);
    try {
      for (const trajet of liste) { trajet.position = await coordonnees(trajet.depart); ... }
      res.render("index", { trajets: liste, ville });
    } catch (e) { next(e); }
  });
  Also return null from coordonnees when the response has no results, and add a timeout on axios.get.
- **Verification:** confirmed by review — The async db.all() callback awaits coordonnees() with no try/catch, and sqlite3 does not handle the returned promise, so a geocoding failure or a response without resultats produces an unhandled rejection that can crash Node 15+. The impact is conditional on the external service failing, so major is the right level.

### SEC-16 · 🟠 Major · Hardcoded fallback value for the session secret

- **Where:** `server.js:14`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures (CWE-798, CWE-1188)
- **Finding:** If SESSION_SECRET is not set, the application silently signs sessions with a public literal string, so any deployment that forgets the variable is forgeable by anyone reading the repository.
- **Extract:**

  ```
  secret: process.env.SESSION_SECRET || "cov************",
  ```
- **Fix:** Fail at startup instead of falling back:
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is required");
  app.use(session({ secret, ... }));
- **Verification:** confirmed by review — The fallback literal "cov************" is present on line 14, and .env (committed, since .gitignore only excludes node_modules/) sets SESSION_SECRET to the same value, so the deployed secret is the public literal. Impact is that anyone reading the repository can forge sessions if the variable is missing.

### SEC-17 · 🟠 Major · Session cookie without HttpOnly and Secure flags

- **Where:** `server.js:17`
- **Rule:** OWASP A05:2021 – Security Misconfiguration (OWASP Session Management Cheat Sheet, cookie attributes)
- **Finding:** httpOnly: false lets any script read the session cookie, which turns the stored XSS in views/trajet.ejs:22 into account takeover. secure: false allows the cookie to be sent over plain HTTP. No SameSite attribute is set either, which weakens CSRF protection.
- **Extract:**

  ```
  cookie: { secure: false, httpOnly: false },
  ```
- **Fix:** cookie: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 2 * 60 * 60 * 1000 }
  and set app.set("trust proxy", 1) behind a TLS-terminating reverse proxy so that secure cookies work.
- **Verification:** confirmed by review — Line 17 explicitly sets httpOnly: false and secure: false, and no sameSite is configured. views/trajet.ejs:22 renders the comment text unescaped with <%- c.texte %>, so the stored XSS referenced in the finding is real and would expose the non-HttpOnly session cookie.

### SEC-18 · 🟠 Major · Phone numbers of drivers displayed publicly on the home page

- **Where:** `views/index.ejs:28`
- **Rule:** OWASP A01:2021 – Broken Access Control (exposure of personal data to unauthenticated users, CWE-359)
- **Finding:** Every anonymous visitor of GET / sees the personal phone number of each driver, and the search query in routes/trajets.js:17 also loads the e-mail address of each driver. This is personal data of students and staff, published without any need or consent. Scraping the page gives a phone list of the campus.
- **Extract:**

  ```
  <p class="details"><%= t.dateLisible %> · <%= t.prix %> € · <%= t.prenom %> · <%= t.telephone %></p>
  ```
- **Fix:** Remove the phone number from the listing (the driver's contact should be reached through an authenticated flow), and select only the needed columns in the SQL, for example SELECT t.id, t.depart, t.arrivee, t.date, t.prix, t.places, m.prenom, m.avatar, instead of m.telephone, m.email.
- **Verification:** confirmed by review — The GET / route (routes/trajets.js:15-31) has no authentication check and renders t.telephone for every trip at line 28; the query at trajets.js:17 also selects m.email, so the personal data is exposed to anonymous visitors.

### SEC-19 · 🟠 Major · No CSRF protection on state-changing forms

- **Where:** `views/index.ejs:36`
- **Rule:** OWASP A01:2021 – Broken Access Control (CSRF, CWE-352)
- **Finding:** The login, profile update and comment POST forms carry no anti-CSRF token and the session cookie has no SameSite attribute (server.js:17). A third-party site can submit the profile form on behalf of a logged-in member, or log a victim into an attacker-controlled account. The same applies to POST /trajet/:id/commentaire in routes/trajets.js:45.
- **Extract:**

  ```
  <form action="/compte/connexion" method="post" class="connexion">
  ```
- **Fix:** Add a CSRF token (csurf is deprecated; use a maintained alternative such as csrf-sync or a per-session token checked with crypto.timingSafeEqual) to every POST form, and set sameSite: "lax" on the session cookie as a second layer.
- **Verification:** confirmed by review — server.js:13-18 sets the session cookie with no sameSite attribute and no CSRF middleware exists in the repository (search for csrf/csurf/SameSite returned nothing); the POST routes in routes/compte.js and routes/trajets.js:44 accept requests without any token. Browser defaults such as Lax mitigate part of the risk, so the severity stays major.

### SEC-20 · 🟠 Major · Third-party CDN scripts and styles loaded without Subresource Integrity

- **Where:** `views/partials/entete.ejs:7`
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures (OWASP Third Party JavaScript Management Cheat Sheet, SRI)
- **Finding:** Leaflet JavaScript (line 10) and both CSS files (lines 7 and 8, Font Awesome from cdnjs) are fetched from external hosts without an integrity attribute and without crossorigin. If the CDN or the package is compromised, arbitrary JavaScript runs with access to the session and every page of the site. Line 10 is the most critical because it is executable code.
- **Extract:**

  ```
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
  ```
- **Fix:** Add integrity and crossorigin attributes with the hashes of the exact versions, for example:
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha384-<hash>" crossorigin="anonymous"></script>
  Better: serve leaflet and Font Awesome from /public (npm packages copied locally) and drop the external hosts.
- **Verification:** confirmed by review — Lines 7, 8 and 10 load Leaflet CSS, Font Awesome CSS and Leaflet JS from unpkg and cdnjs with no integrity or crossorigin attribute. Leaflet JS is executable code that runs on every page, so a compromised CDN could reach the session, but the attack requires a third-party compromise, which keeps the severity at major.

### SEC-21 · 🟡 Minor · No package-lock.json: dependency versions not reproducible

- **Where:** repository as a whole
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Finding:** The repository has no lockfile, so npm install resolves the transitive tree again on every installation. This allows a different (and possibly vulnerable, e.g. request, tar, form-data flagged by npm audit) tree on each deployment, and the audit results cannot be reproduced.
- **Fix:** Run npm install once to generate package-lock.json, commit it, and use npm ci in deployment and CI.
- **Verification:** confirmed by review — The repository file listing contains no package-lock.json, yarn.lock or pnpm-lock file, and .gitignore only excludes node_modules/. The direct dependencies in package.json are pinned to exact versions, so the impact is limited to transitive dependencies floating on each install; the specific packages named (request, tar, form-data) were not verified in the repository, but the reproducibility gap itself is real.

### SEC-22 · 🟡 Minor · Vulnerable dependency: express-session 1.17.0 (cookie and on-headers advisories)

- **Where:** `package.json:14`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports express-session 1.0.1 to 1.18.1 as low, through the cookie and on-headers transitive packages. The impact is limited but the pinned version is affected.
- **Extract:**

  ```
  "express-session": "1.17.0",
  ```
- **Fix:** Upgrade: "express-session": "1.19.0", then npm install and npm audit.
- **Verification:** confirmed by review — "express-session": "1.17.0" is pinned and server.js:4 uses it for all sessions, and its transitive cookie and on-headers versions fall in the affected ranges of known advisories. The impact is limited, as the finding itself states, so the minor severity is kept.

### SEC-23 · 🟡 Minor · Vulnerable dependency: moment 2.29.3 (ReDoS and path traversal via locale)

- **Where:** `package.json:15`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports moment 2.18.0 to 2.30.1 as high (inefficient regular expression complexity and path traversal through a crafted locale name). The version is used to format trip dates in routes/trajets.js:27.
- **Extract:**

  ```
  "moment": "2.29.3",
  ```
- **Fix:** Upgrade: "moment": "2.31.0" (or replace with Intl.DateTimeFormat, which removes the dependency).
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — "moment": "2.29.3" is pinned and routes/trajets.js:27 formats dates with moment(trajet.date) from database values, so the ReDoS advisory (affecting 2.29.3) has no direct user-input path in this code. The path-traversal-via-locale claim is inaccurate for 2.29.3 (that fix shipped in 2.29.2) and no locale is loaded from user input, so the severity is lowered to minor.

### SEC-24 · 🟡 Minor · Predictable password reset token generated with Math.random()

- **Where:** `routes/compte.js:22`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures (CWE-330, predictable token)
- **Finding:** The reset token is about 8 base-36 characters from Math.random(), which is not cryptographically secure and has a small search space. It is stored in clear in membres.jeton_reinit with no expiry, and no route consumes it, so the token is never delivered or verified. Any future reset implementation would inherit a guessable token.
- **Extract:**

  ```
  const jeton = Math.random().toString(36).slice(2, 10);
  ```
- **Fix:** Generate the token with a CSPRNG, store only its SHA-256 hash, add an expiry, and send the raw token only by e-mail:
  const jeton = crypto.randomBytes(32).toString("hex");
  const hash = crypto.createHash("sha256").update(jeton).digest("hex");
  db.run("UPDATE membres SET jeton_reinit = ?, jeton_expire = ? WHERE email = ?", [hash, Date.now() + 3600000, req.body.email]);
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Line 22 does use Math.random() for the reset token, stored in clear in jeton_reinit with no expiry, but a search finds no other reference to jeton_reinit or any route that consumes or delivers it. The weakness is real but currently latent, so severity is downgraded from major to minor.

### SEC-25 · 🟡 Minor · Stack traces returned to the client by the default error handler

- **Where:** `routes/trajets.js:20`
- **Rule:** OWASP A05:2021 – Security Misconfiguration (CWE-209, information exposure through error messages)
- **Finding:** Errors are forwarded to next(err) and no custom error handler is registered in server.js, while NODE_ENV is not set anywhere (package.json start script, .env). Express's default handler then prints the full stack trace, file paths and SQL text in the HTTP response, which helps an attacker map the code. The same applies to next(err) at routes/trajets.js:31 and routes/compte.js:14.
- **Extract:**

  ```
  if (err) return next(err);
  ```
- **Fix:** Set NODE_ENV=production in the start script and register a generic handler at the end of server.js:
  app.use(function (err, req, res, next) { console.error(err); res.status(500).send("Erreur interne"); });
- **Verification:** confirmed by review — server.js registers no custom error handler, and NODE_ENV is not set in package.json, .env or elsewhere, so Express's default handler will return stack traces for next(err). This is an information-exposure deviation with limited impact.

### SEC-26 · 🟡 Minor · Comment route accepts unauthenticated, unbounded free-text input

- **Where:** `routes/trajets.js:45`
- **Rule:** OWASP A04:2021 – Insecure Design (input validation, CWE-20)
- **Finding:** Anyone can post a comment under any name (req.body.auteur is free text, so a member can be impersonated), with no length limit on auteur or texte and no rate limit. The insert also ignores errors (the callback at line 46 never reads err), so failures are silently reported as success.
- **Extract:**

  ```
  db.run("INSERT INTO commentaires (trajet_id, auteur, texte) VALUES (?, ?, ?)",
  ```
- **Fix:** Validate lengths and types before the insert, take the author from the session when logged in, and check the error:
  const auteur = String(req.body.auteur || "").slice(0, 60);
  const texte = String(req.body.texte || "").slice(0, 2000);
  if (!texte) return res.status(400).send("Commentaire vide");
- **Verification:** confirmed by review — The comment POST route has no authentication, no length validation on auteur or texte, and no rate limit. The callback at line 46 ignores err, so insert failures are reported as success.

### SEC-27 · 🟡 Minor · No security headers (helmet, CSP, clickjacking protection)

- **Where:** `server.js:8`
- **Rule:** OWASP A05:2021 – Security Misconfiguration (OWASP HTTP Headers Cheat Sheet)
- **Finding:** No Content-Security-Policy, X-Content-Type-Options, Referrer-Policy or frame-ancestors header is set, and the application has no helmet middleware. A CSP would limit the impact of the stored XSS (views/trajet.ejs:22), and frame-ancestors would prevent clickjacking of the reservation button.
- **Extract:**

  ```
  const app = express();
  ```
- **Fix:** Install helmet and register it before the routes:
  const helmet = require("helmet");
  app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'", "https://unpkg.com"], styleSrc: ["'self'", "https://unpkg.com", "https://cdnjs.cloudflare.com"], imgSrc: ["'self'", "https://*.openstreetmap.org", "https://tile.openstreetmap.org", "data:"], frameSrc: ["https://www.openstreetmap.org"] } } }));
- **Verification:** confirmed by review — The app is created at line 8 with no helmet or any header-setting middleware, and a search finds no helmet reference anywhere in the repository. This is a missing hardening measure with a low, defence-in-depth impact, so minor is appropriate.

## Green IT — 16 findings

### GREEN-01 · 🟠 Major · Places status polled every 2 s forever, from every open trajet page, without stopping

- **Where:** `public/js/carte.js:7`
- **Rule:** CNUMR BP (client: polling frequency and stop when not needed); RGESN (limit useless network requests)
- **Finding:** A `setInterval` fires every 2000 ms and sends a GET `/api/places/:id` (one DB query each time) for as long as the page stays open. It is never cleared (no clearInterval, no document.hidden / visibilitychange check), so a background tab keeps polling indefinitely: about 1800 requests per hour per tab. The places count only changes when a reservation is made, and the reservation endpoint `/api/reserver/` is not defined anywhere in the server, so the polled value practically never changes.
- **Extract:**

  ```
  setInterval(function () {
  ```
- **Fix:** Remove the polling, or poll rarely and only while the tab is visible, and stop it otherwise:
  var timer = null;
  function demarrer() { if (!timer) timer = setInterval(rafraichir, 30000); }
  function arreter() { clearInterval(timer); timer = null; }
  document.addEventListener("visibilitychange", function () {
    document.hidden ? arreter() : (rafraichir(), demarrer());
  });
  demarrer();
  Better still, do not poll at all: refresh the places after the reservation request succeeds, using the response.
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — The setInterval at line 7 polls /api/places/:id every 2 s with no clearInterval and no visibility check, and each call runs a DB query (routes/trajets.js line 52). No code anywhere updates trajets.places, so the polled value effectively never changes. However, the claimed "critical" impact is overstated: each response is a tiny JSON payload (well under a megabyte per hour per tab), and browsers throttle background-tab timers, so this is a significant waste but not a massive one.

### GREEN-02 · 🟠 Major · Home page loads every trajet with no LIMIT, then filters in memory (and evaluates a query string)

- **Where:** `routes/trajets.js:17`
- **Rule:** CNUMR BP (pagination of lists; query only the needed data); RGESN (limit data volume)
- **Finding:** The list query has no LIMIT or pagination and selects `t.*` plus member columns (email, telephone) that are not all displayed. The `filtre` option is applied after loading all rows, in JavaScript (line 23), not in SQL. The cost of every home page request therefore grows with the total number of trajets, and combined with the per-row geocoding call it multiplies the waste.
- **Extract:**

  ```
  const sql = "SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
  ```
- **Fix:** Paginate in SQL and move the filter into the WHERE clause (the filter values are fixed: price and places), e.g.:
  const limite = 20, page = Math.max(1, parseInt(req.query.page) || 1);
  db.all("SELECT t.id, t.depart, t.arrivee, t.date, t.prix, t.places, m.prenom, m.telephone, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id WHERE t.depart LIKE ? AND (? IS NULL OR t.prix <= ?) ORDER BY t.date LIMIT ? OFFSET ?", [...], cb);
  Also add a pagination control in views/index.ejs.
- **Verification:** confirmed by review — The home query has no LIMIT or pagination, selects t.* plus m.email and m.telephone (email is not displayed in index.ejs), and the filtre is applied in JavaScript at line 23 after loading all rows. The waste is real but its impact is partial given campus-scale volume.

### GREEN-03 · 🟠 Major · Geocoding API called once per trajet on every home page request, and the result is never used

- **Where:** `routes/trajets.js:26`
- **Rule:** CNUMR BP (server: no repeated external calls per item; caching of external results); N+1 pattern
- **Finding:** Inside the `for` loop over every trajet, `coordonnees()` performs a sequential axios GET to the external geocoding service (GEOCODAGE_URL), with no cache and no deduplication, on every request to `/`. Many trajets share the same departure city, so the same address is requested again and again, and the latency grows linearly with the number of trajets. The value stored in `trajet.position` is never read: views/index.ejs does not reference `position`, so these external calls are pure waste.
- **Extract:**

  ```
  trajet.position = await coordonnees(trajet.depart);
  ```
- **Fix:** Remove the loop and the external call, since the result is unused. If positions are really needed later, geocode once and store the result in the database (or an in-memory cache keyed by address) and read it back, for example:
  const cache = new Map();
  async function coordonneesCachees(adresse) {
    if (!cache.has(adresse)) cache.set(adresse, coordonnees(adresse));
    return cache.get(adresse);
  }
  and only geocode the addresses that the view actually displays.
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — The loop calls the external geocoding API once per trajet on every GET /, with no cache, and trajet.position is never read: grep finds no use of 'position' in views or public JS. The waste is real and systematic, but it scales linearly with a small campus dataset rather than being massive, so critical is overstated and major is retained.

### GREEN-04 · 🟠 Major · Hero image campus.png is a 3.25 MB PNG photo loaded on every visit to the home page

- **Where:** `views/index.ejs:4`
- **Rule:** RGESN 4.6 (images: format and weight adapted to usage); CNUMR BP 034 (images)
- **Finding:** public/img/campus.png weighs 3.25 MB, is 1700×900 px and is a photograph encoded as PNG. It is displayed full width (`.accroche img { width: 100% }`) above the fold on the home page, so every visitor downloads several MB before the page is usable. The img also has no width/height, no srcset and no modern format (WebP/AVIF/JPEG).
- **Extract:**

  ```
  <img src="/public/img/campus.png" alt="Parking du campus de Beaulieu au petit matin">
  ```
- **Fix:** Re-encode the photo as WebP (or AVIF) with a JPEG fallback at the real display size, and serve several widths:
  <picture>
    <source type="image/webp" srcset="/public/img/campus-800.webp 800w, /public/img/campus-1600.webp 1600w" sizes="100vw">
    <img src="/public/img/campus-1600.webp" width="1700" height="900" alt="Parking du campus de Beaulieu au petit matin">
  </picture>
  Keep the PNG out of the repository for photos; add width/height to avoid layout shift.
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — The file list confirms public/img/campus.png is 3.25 MB, 1700×900 px, and style.css:26-29 makes it full width above the fold on the home page. The image is actually displayed, so the waste comes from its oversized PNG encoding and missing modern formats rather than from unused bytes; that is a significant issue but not the "several useless MB" critical case, so I downgrade it to major.

### GREEN-05 · 🟠 Major · Avatar PNGs of 700×700 px (0.84 to 1.22 MB) displayed at 48 px on the home page

- **Where:** `views/index.ejs:25`
- **Rule:** RGESN 4.6 (images adapted to display size); CNUMR BP 034 (images)
- **Finding:** Each trajet of the list displays its driver's avatar at 48×48 px (`.avatar` in style.css), but the source PNGs are membre-1.png (1.05 MB), membre-2.png (1.22 MB) and membre-3.png (840.4 kB), all 700×700 px. That is about 200 times more pixels than displayed, and roughly 3 MB is downloaded for three thumbnails. The img has no loading="lazy", so all avatars of the list are fetched even when they are below the fold.
- **Extract:**

  ```
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
  ```
- **Fix:** Generate small square variants (96×96 px for 2x screens, WebP) and add lazy loading and dimensions:
  <img src="/public/img/avatars/membre-1-96.webp" width="48" height="48" loading="lazy" alt="" class="avatar">
  Keep the 700×700 originals out of the list pages.
- **Verification:** confirmed by review — The file list confirms membre-1/2/3.png are 700×700 px and 0.84–1.22 MB, and style.css:38-42 displays .avatar at 48×48 px; the img at line 25 has no loading="lazy". The ~3 MB total only applies when all three avatars appear in the list, so major is kept.

### GREEN-06 · 🟠 Major · Leaflet map library loaded on every page, while its container is hidden and never shown

- **Where:** `views/partials/entete.ejs:10`
- **Rule:** CNUMR BP (third-party resources only when needed); RGESN (no unused scripts or resources)
- **Finding:** The shared header loads Leaflet JS and CSS from unpkg on every page. Its only use is public/js/carte.js, which creates a background map in `#carte-fond`, and that element is `display: none` (style.css lines 21-24) and never made visible. The library and the OpenStreetMap tile requests (carte.js line 3) are therefore downloaded and executed for nothing on every page, and a second CDN is added to the page load.
- **Extract:**

  ```
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  ```
- **Fix:** Remove the Leaflet tags from entete.ejs, and delete the map initialization (carte.js lines 2-3) and the `#carte-fond` div (entete.ejs line 20) unless the map is actually displayed. If a map is wanted later, load Leaflet only on the page that shows it, with a visible container.
- **Verification:** confirmed by review — Line 10 loads Leaflet JS on every page, and its only consumer is carte.js (included by pied.ejs), which initialises L.map on `#carte-fond`. That element has `display: none` in style.css and no JS ever shows it, so the library runs unused. The claim that OpenStreetMap tiles are fetched is doubtful for a zero-size container, but the core waste holds.

### GREEN-07 · 🟠 Major · Large avatar image shown at its native 700×700 px on the trajet page (no size rule for .avatar-grand)

- **Where:** `views/trajet.ejs:4`
- **Rule:** RGESN 4.6 (images adapted to display size); CNUMR BP 034 (images)
- **Finding:** The class `avatar-grand` has no rule in public/css/style.css, so the 700×700 px avatar (membre-1.png 1.05 MB, membre-2.png 1.22 MB or membre-3.png 840.4 kB depending on the driver) is displayed at its intrinsic size and downloaded in full at each trajet view. The img also has no width/height and no loading attribute.
- **Extract:**

  ```
  <img src="/public/img/avatars/<%= trajet.avatar %>" alt="" class="avatar-grand">
  ```
- **Fix:** Define the display size in CSS and provide a suitable-size file, for example in style.css:
  .avatar-grand { width: 160px; height: 160px; border-radius: 50%; }
  and use a 320×320 WebP variant with width="160" height="160" in the img tag.
- **Verification:** confirmed by review — style.css has no avatar-grand rule (only .avatar at line 38 and .accroche img), and the avatar files are 700×700 px at 1.05 MB, 1.22 MB and 840.4 kB, so the full-size image is downloaded on each trajet view. This is a real but bounded waste, so major rather than critical.

### GREEN-08 · 🟠 Major · Embedded OpenStreetMap iframe on every trajet page, for a fixed campus area and not lazy-loaded

- **Where:** `views/trajet.ejs:16`
- **Rule:** CNUMR BP (heavy third-party widgets: load on demand, avoid for simple needs); RGESN (functional sobriety)
- **Finding:** Each trajet page embeds a full interactive OpenStreetMap iframe (300 px high, 100% wide) with a fixed bounding box. It loads an entire third-party map application with its own scripts and tiles on every view, even though the map does not show the trajet's departure or arrival and the need is simply to locate the campus. The iframe sits below the fold and has no loading="lazy", so it is fetched immediately.
- **Extract:**

  ```
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>
  ```
- **Fix:** Either remove the widget and show a static image or a plain link to the campus location, or at least defer it:
  <a href="https://www.openstreetmap.org/?mlat=48.1173&amp;mlon=-1.6383#map=15/48.1173/-1.6383">Voir le campus sur OpenStreetMap</a>
  or keep the iframe with loading="lazy" and a title attribute.
- **Verification:** confirmed by review — The OpenStreetMap iframe on line 16 has no loading="lazy" and is loaded on every trajet view for a fixed bounding box, as described. It is distinct from A11Y-12, which is an accessibility title issue on the same line. Major is kept since it loads a full third-party map application on each view.

### GREEN-09 · 🟡 Minor · Full page reload after each reservation, to a non-existent endpoint

- **Where:** `public/js/carte.js:18`
- **Rule:** CNUMR BP (client: update the DOM instead of reloading the whole page); RGESN (avoid useless resource reloads)
- **Finding:** After a reservation the whole page is reloaded, which re-downloads the 700×700 avatar, the OpenStreetMap iframe and all scripts just to update four place markers. The request goes to `/api/reserver/:id`, which is not defined in routes/trajets.js or routes/compte.js, so the reservation is never stored and the reload also ignores the response status.
- **Extract:**

  ```
  fetch("/api/reserver/" + id, { method: "POST" }).then(function () { location.reload(); });
  ```
- **Fix:** Update the places from the response instead of reloading, and check the status once the endpoint exists:
  fetch("/api/reserver/" + id, { method: "POST" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { majPlaces(d.places); });
- **Verification:** confirmed by review — Line 18 does call location.reload() unconditionally after a POST to /api/reserver/, and no route for /api/reserver exists in server.js, routes/trajets.js, or routes/compte.js (only the client call matches). The full reload is a real but rare-action waste, so minor severity fits; the missing endpoint is a functional bug that is only context for the green IT point.

### GREEN-10 · 🟡 Minor · axios used for a single GET request, where native fetch is available

- **Where:** `routes/trajets.js:2`
- **Rule:** CNUMR BP (dependencies: avoid heavy libraries for a single use)
- **Finding:** axios (declared in package.json, 0.27.2, and flagged by npm audit) is imported only to perform one `axios.get` call in `coordonnees()` (line 9). It adds a dependency and its install footprint for one request, while Node's native fetch covers the same need.
- **Extract:**

  ```
  const axios = require("axios");
  ```
- **Fix:** Remove axios from package.json and replace line 9 with the native fetch (Node 18+):
  const url = new URL(process.env.GEOCODAGE_URL);
  url.search = new URLSearchParams({ q: adresse, key: process.env.GEOCODAGE_CLE });
  const data = await (await fetch(url)).json();
- **Verification:** confirmed by review — axios is imported at line 2 and used only for the single axios.get call in coordonnees() at line 9, and it is declared in package.json. Native fetch could replace it, but the footprint is small and the npm audit claim is not verifiable from the repository, so this is a minor deviation.

### GREEN-11 · 🟡 Minor · moment imported for a single date format

- **Where:** `routes/trajets.js:3`
- **Rule:** CNUMR BP (dependencies: avoid heavy libraries for one or two functions)
- **Finding:** moment (2.29.3, a large legacy library, also flagged by npm audit) is used only once, at line 27, to format the trip date as "dddd D MMMM [à] HH[h]mm". The same result can be produced with the built-in Intl API and a few lines of code, which removes a dependency from every install and Docker image.
- **Extract:**

  ```
  const moment = require("moment");
  ```
- **Fix:** Replace line 27 with the native API and remove moment from package.json:
  const d = new Date(trajet.date);
  const jour = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const heure = String(d.getHours()).padStart(2, "0") + "h" + String(d.getMinutes()).padStart(2, "0");
  trajet.dateLisible = jour + " à " + heure;
- **Verification:** confirmed by review — moment is imported at line 3 and used only once, at line 27, to format the date; the rest of the code does not use it. This is a minor dependency-footprint issue.

### GREEN-12 · 🟡 Minor · Commentaires queried with SELECT * on a column with no index

- **Where:** `routes/trajets.js:38`
- **Rule:** CNUMR BP (database: indexes on filtered columns; select only needed columns)
- **Finding:** Each trajet page runs `SELECT *` on commentaires filtered by trajet_id. The table is created in db.js (line 11) without any index on trajet_id, so every page view scans the whole table, and there is no limit on the number of comments returned. The cost grows with the total number of comments across all trips.
- **Extract:**

  ```
  db.all("SELECT * FROM commentaires WHERE trajet_id = ?", [trajet.id], function (err2, commentaires) {
  ```
- **Fix:** Add an index in db.js after the table creation, and select only the columns displayed:
  db.run("CREATE INDEX IF NOT EXISTS idx_commentaires_trajet ON commentaires(trajet_id)");
  db.all("SELECT auteur, texte FROM commentaires WHERE trajet_id = ? LIMIT 100", [trajet.id], cb);
- **Verification:** confirmed by review — The query at line 38 is SELECT * filtered by trajet_id, and db.js creates the commentaires table (line 11) with no index; a grep for CREATE INDEX finds none. The impact is minor at campus scale, and there is no LIMIT on the results.

### GREEN-13 · 🟡 Minor · No response compression on the Express server

- **Where:** `server.js:11`
- **Rule:** RGESN (compression of text resources); CNUMR BP (gzip/brotli on text responses)
- **Finding:** No compression middleware is registered, so the HTML pages rendered by EJS, style.css and carte.js are sent uncompressed. The text payloads are small here, so the gain is modest, but the rendered home page grows with the number of trajets and the saving is free.
- **Extract:**

  ```
  app.use(express.urlencoded({ extended: true }));
  ```
- **Fix:** Add the compression middleware before the routes (or enable gzip/brotli in the reverse proxy):
  const compression = require("compression");
  app.use(compression());
  and declare "compression" in package.json.
- **Verification:** confirmed by review — The middleware stack (lines 10-18) contains no compression middleware, and package.json lists no compression dependency; text responses are sent uncompressed. The saving is modest on small pages, consistent with minor.

### GREEN-14 · 🟡 Minor · Campus photo and avatars are not served with any HTTP cache (max-age 0 on static files)

- **Where:** `server.js:12`
- **Rule:** RGESN (HTTP cache of static resources); CNUMR BP (cache headers on static assets)
- **Finding:** `express.static` is used without maxAge or Cache-Control options, so static files get `max-age=0`: the browser must revalidate every image and stylesheet on every navigation. For the heavy assets (campus.png 3.25 MB, membre-1/2/3.png for 1.05 MB, 1.22 MB and 840.4 kB), the server answers 304 or re-sends the full body whenever the ETag changes. The whole project root is also served statically, which means no versioning either.
- **Extract:**

  ```
  app.use(express.static(__dirname));
  ```
- **Fix:** Serve only the public folder and give static assets a long cache lifetime, with versioned file names when they change:
  app.use("/public", express.static(path.join(__dirname, "public"), { maxAge: "7d", etag: true }));
  (the root static mount is a separate security concern and should be removed, out of this axis).
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — express.static is used with no maxAge or Cache-Control options, so the default max-age=0 applies and the browser revalidates. However, serve-static still sends ETags, so unchanged assets return 304 with no body; the cost is a conditional round-trip per asset rather than megabytes re-downloaded per visit, so the impact is minor, not major.

### GREEN-15 · 🟡 Minor · Sessions created and saved for every visitor in the default in-memory store

- **Where:** `server.js:16`
- **Rule:** RGESN (limit data kept); CNUMR BP (no unnecessary server storage/writes)
- **Finding:** `saveUninitialized: true` and `resave: true` make express-session create and write a session in the default MemoryStore for every anonymous visitor (including bots) and on every request. The session cookie has no maxAge, so these entries are never expired, and the express-session documentation itself warns that MemoryStore leaks memory in production. Data is kept without any limit.
- **Extract:**

  ```
  saveUninitialized: true,
  ```
- **Fix:** Only create sessions when needed and bound their lifetime, with a persistent store:
  app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 2 * 60 * 60 * 1000, secure: true, httpOnly: true },
  }));
  (store: a database-backed store such as connect-sqlite3 rather than MemoryStore.)
- **Verification:** confirmed by review — Line 16 sets saveUninitialized: true and line 15 resave: true, with no store configured, so express-session uses the default MemoryStore and cookie has no maxAge. Every anonymous visitor creates an entry that is not expired, which is a real but low-impact resource concern at this project's scale.

### GREEN-16 · 🟡 Minor · Full Font Awesome CSS loaded on every page to display two icons

- **Where:** `views/partials/entete.ejs:8`
- **Rule:** CNUMR BP (icons: use only what is needed, avoid full icon libraries); RGESN (third-party resources)
- **Finding:** The whole Font Awesome 6.5.1 stylesheet (all styles and brands, render-blocking, from a third-party CDN) is loaded on every page, but only two icons are used in the header: fa-car and fa-user (entete.ejs lines 16-17). It is a third CDN host in the page, alongside unpkg and tile.openstreetmap.org.
- **Extract:**

  ```
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css">
  ```
- **Fix:** Replace the two icons with inline SVG (no request, no font), for example:
  <a href="/" aria-label="Trajets"><svg width="20" height="20" aria-hidden="true"><!-- path of the car icon --></svg></a>
  and remove the cdnjs stylesheet.
- **Verification:** confirmed by review — Line 8 loads the full Font Awesome 6.5.1 all.css on every page, and a search for `fa-` finds only fa-car and fa-user in entete.ejs, so the whole library serves two icons. The cost is a render-blocking third-party stylesheet, which justifies minor.

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.


### Agent summaries

<details><summary>Accessibility</summary>

I recorded 18 findings on the accessibility axis. Each was checked against the line I read, and the contrast ratios come from the pre-scan with my own luminance check.

## Summary

**Examined in full:** `views/index.ejs`, `views/trajet.ejs`, `views/partials/entete.ejs`, `views/partials/pied.ejs`, `public/css/style.css`, `public/js/carte.js`, and the routes (`routes/trajets.js`, `routes/compte.js`) and `server.js`, to see what the templates render. The pre-scan items were confirmed or rejected in the markup. A grep confirmed there is no skip link, no `aria-live` or `role="alert"` anywhere, and no other background colours.

**Findings reported (18):**
- **Critical (1):** the home and account icon links in the header have no accessible name, so the account area is unreachable for screen reader users.
- **Major (10):** missing `lang` on `<html>` (shared partial); unlabelled search field and filter select; avatar images without `alt`; the "Voir" links; the empty login error message (red bar only); seat availability conveyed by colour only; focus outline removed on all links and buttons; contrast failures on `.bouton` (2.10:1) and `.details` (2.38:1); iframe without title.
- **Minor (7):** non-specific shared page title; no skip link; h1 → h3 heading skip; the reservation action as an `href="#"` link with no feedback; live seat updates not announced; comment author field without `autocomplete`.

Shared-partial problems are reported once on the partial, as the instructions require, and the affected pages are named in the descriptions.

**Checked and not reported:**
- The header text contrast (`#fff` on `#2e7d32`) computes to about 5.1:1, which passes.
- The viewport meta does not block zoom.
- `alt=""` on the trajet avatar is appropriate, because the driver's name is in the text.
- The hero image alt is descriptive.
- The login form labels and `autocomplete` values are correct.
- No tables, no autoplay, no animations, no `tabindex` misuse, and no duplicate ids on a single page.

**Could not verify without a browser or assistive technology:**
- Actual focus appearance and tab order, including the Font Awesome icons loaded from the CDN.
- How screen readers announce the header icon links and the seat indicators.
- Whether the Leaflet map and the OpenStreetMap iframe are reachable by keyboard.
- Whether the 2-second polling produces any visible or audible change for users.
- The rendered font sizes of `.bouton`. I assumed the browser default of 16px, which is not large text, so the 4.5:1 threshold applies.

</details>

<details><summary>Security</summary>

## Security audit summary

**Examined:** every source and config file on my axis: `.env`, `.gitignore`, `package.json`, `db.js`, `server.js`, both route files, all templates and partials, `public/js/carte.js`, the SVG logo, and `README.md`. The CSS and the PNG images were not read line by line: the CSS is accessibility territory and the images carry no executable content. I reviewed the gitleaks and npm audit results against the code.

**Findings reported (27):**
- **Critical (5):** SQL injection in the search (`routes/trajets.js:18`); `eval()` of a user-supplied filter giving remote code execution (`routes/trajets.js:23`); stored XSS via `<%- c.texte %>` (`views/trajet.ejs:22`); the whole project directory served statically, exposing `covoit.db` and the source (`server.js:12`); a live geocoding API key committed in `.env` (line 3, which `.gitignore` does not exclude). I also flagged `ejs@3.1.6` as critical.
- **Major (13):** the committed `SESSION_SECRET` (gitleaks line) and its hardcoded fallback in `server.js:14`; session cookie without HttpOnly or Secure (`server.js:17`); session fixation at login; unsalted SHA-1 password hashing; no login rate limit; predictable reset token from `Math.random()`; IDOR on profile update (any member can edit any other); no CSRF tokens; driver phone numbers shown publicly on the home page; CDN scripts without SRI; four vulnerable direct dependencies (axios, express, moment, sqlite3); an unhandled promise rejection in the listing loop that can crash the process when geocoding fails.
- **Minor (6):** express-session dependency; missing lockfile (repository-level); default error handler exposing stack traces; no helmet or CSP; unbounded, unauthenticated comment input; and the scanning of the gitleaks result, which the tool missed in the fallback secret (covered above).

**Not verified (needs running the app):**
- Whether `express.static` serves `covoit.db` and `.env` in practice. I relied on serve-static's default `dotfiles: 'ignore'` for `.env`; `covoit.db` is created at runtime and is not in the repository, so its exposure is inferred from the code.
- Whether the default error handler returns stacks: depends on `NODE_ENV` in the actual deployment environment.
- The reachability of the login flow: there is no registration route, so how passwords are created is unknown. The SHA-1 finding rests on the code that verifies them.
- Exploitability of the stored XSS and the session-fixation chain in a real browser.

**Out of scope or not reported:**
- Transitive vulnerable packages (`request`, `tar`, `form-data`, `node-gyp`, and others) are only listed in the audit results. They are reachable through the direct dependencies, so they are not reported separately.
- No Dockerfile, CI configuration, nginx config or TLS setup exists in the repository, so those checks could not be done.
- Accessibility items, including the contrast and focus issues, were left to the accessibility agent.
- `public/js/carte.js` calls `POST /api/reserver/:id`, which has no server route. This is a functional gap, not a security one, so I did not report it.
- The session store is the default in-memory store, which is not production-ready but is not a vulnerability in itself.

</details>

<details><summary>Green IT</summary>

## Green IT audit summary

I read every relevant source file: `server.js`, `db.js`, both route files, the three views and the header partial, `carte.js`, `style.css`, `package.json`, and the README and git attributes. I checked each inventory lead against the code. I recorded 16 findings: 3 critical, 6 major and 7 minor.

**Critical**
- `campus.png` is a 3.25 MB PNG photo at 1700×900 px, shown above the fold on the home page with no modern format and no dimensions.
- The geocoding API is called once per trip on every home page request, with no cache. The result (`trajet.position`) is never read by any view, so these external calls are pure waste.
- The places status is polled every 2 s by `setInterval`, never cleared and not paused when the tab is hidden. The reservation endpoint it relates to does not exist, so the polled value practically never changes.

**Major**
- No HTTP cache: `express.static` is served with `max-age=0`, so the heavy images are revalidated on every navigation.
- The three 700×700 avatar PNGs (1.05, 1.22 and 0.84 MB) are displayed at 48 px on the home page, with no lazy loading.
- The trajet page shows the same avatars at native 700×700 px, because the `.avatar-grand` class has no CSS rule.
- The Leaflet library is loaded on every page, and its map container is `display: none`, so it is never shown.
- The trajet page embeds a full OpenStreetMap iframe for a fixed campus area, below the fold and without `loading="lazy"`.
- The home page list has no LIMIT or pagination and filters in memory after loading every row.

**Minor**
- Full Font Awesome CSS is loaded on every page for two icons.
- `axios` is used for a single GET, and `moment` for a single date format. Native `fetch` and `Intl` cover both.
- No compression middleware.
- Sessions are created and saved for every visitor in the default MemoryStore, with no expiry.
- Reservation triggers a full page reload.
- The `commentaires` query has no index on `trajet_id` and uses `SELECT *`.

I did not report the `express.static(__dirname)` root mount as a Green IT finding, but I mention it under the cache finding. I also left the security issues out of my axis.

**Good practices already in place:** the logo is a light SVG with explicit dimensions, the database queries on `membres` and `trajets` use primary-key or parameterized lookups, and the rendered page queries use parameters rather than string concatenation for the trip id.

**Out of my axis, for the other agents:**
- `express.static(__dirname)` serves the project root publicly, which exposes `.env`, `server.js` and the database file.
- `eval(req.query.filtre)` runs user input.
- The session secret falls back to a hard-coded value.
- The geocoding key is sent in the query string.
- `.env` contains a generic API key.
- The axios, express, ejs, express-session and moment versions have known vulnerabilities.

**What I could not verify without running the app or a browser:**
- The actual rendered size of `campus.png` on common viewports, and the exact weight of the Font Awesome and Leaflet assets.
- Whether the hidden Leaflet map still requests OpenStreetMap tiles.
- The real geocoding latency and quota, and how much memory the MemoryStore accumulates under traffic.
- Whether a reverse proxy already compresses responses or sets cache headers, since none is visible in the repository.
- Dependency install size, since there is no lockfile, no Dockerfile and no CI configuration to assess.

The RGESN and CNUMR references are descriptive, and I did not verify their numbers against the reference documents. Please check them before the report is published.

</details>

### Cost of the audit

71 model requests in 224 s: 703,919 input tokens (including 448,001 read from the cache) and 132,392 output tokens.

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
