# Audit report — audit-finale

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-finale` (commit `b2d17d7`) — 20 files.  
> Generated on 2026-12-04 at 13:35 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 0 | 12 | 8 | **20** |
| Security | 7 | 11 | 7 | **25** |
| Green IT | 2 | 7 | 8 | **17** |
| **Total** | **9** | **30** | **23** | **62** |

The project should not be deployed as it stands: visitors can run code on the server, inject SQL, and download the database and secrets. The most serious risk is the eval call on the filter parameter, which allows server-side code execution. Accessibility and green IT issues are real but secondary.

**Where to start:**

1. Remove the eval call on the filter parameter (SEC-05).
2. Parameterise the city search query and escape comment output before rendering (SEC-04, SEC-07).
3. Stop serving the project folder statically and rotate leaked secrets (SEC-06, SEC-01).
4. Fix the profile ownership check and replace SHA-1 with a salted slow hash (SEC-03, SEC-02).
5. Upgrade vulnerable dependencies, starting with axios, express and sqlite3 (SEC-09, SEC-11, SEC-12).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🟠 Major | Grey trip details text fails contrast | `public/css/style.css:45` |
| A11Y-02 | 🟠 Major | White button text on light green fails contrast | `public/css/style.css:68` |
| A11Y-03 | 🟠 Major | Focus outline removed on links and buttons | `public/css/style.css:76` |
| A11Y-04 | 🟠 Major | Seat polling every 2 s has no pause control | `public/js/carte.js:7` |
| A11Y-05 | 🟠 Major | Search field has only a placeholder, no label | `views/index.ejs:9` |
| A11Y-06 | 🟠 Major | Filter select has no label | `views/index.ejs:10` |
| A11Y-07 | 🟠 Major | Login error is an empty coloured bar, with no text and no alert | `views/index.ejs:19` |
| A11Y-08 | 🟠 Major | html element has no lang attribute | `views/partials/entete.ejs:2` |
| A11Y-09 | 🟠 Major | Icon-only header links have no accessible name | `views/partials/entete.ejs:16` |
| A11Y-10 | 🟠 Major | Seat availability changes are not announced | `views/trajet.ejs:8` |
| A11Y-11 | 🟠 Major | Place availability shown only by colour dots | `views/trajet.ejs:10` |
| A11Y-12 | 🟠 Major | Reserve action is a link with href="#" and an onclick | `views/trajet.ejs:14` |
| A11Y-13 | 🟡 Minor | Footer text at 12px | `public/css/style.css:87` |
| A11Y-14 | 🟡 Minor | Driver avatar image has no alt attribute | `views/index.ejs:25` |
| A11Y-15 | 🟡 Minor | Trip titles jump from h1 to h3 | `views/index.ejs:27` |
| A11Y-16 | 🟡 Minor | "Voir" links do not say which trip they open | `views/index.ejs:29` |
| A11Y-17 | 🟡 Minor | Same generic page title on every page | `views/partials/entete.ejs:6` |
| A11Y-18 | 🟡 Minor | No skip link and no main target | `views/partials/entete.ejs:12` |
| A11Y-19 | 🟡 Minor | Map iframe has no title | `views/trajet.ejs:16` |
| A11Y-20 | 🟡 Minor | First-name field has no autocomplete attribute | `views/trajet.ejs:28` |
| SEC-01 | 🔴 Critical | Live geocoding API key committed in .env | `.env:3` |
| SEC-02 | 🔴 Critical | Passwords hashed with unsalted SHA-1 | `routes/compte.js:8` |
| SEC-03 | 🔴 Critical | Any logged-in member can edit another member's profile | `routes/compte.js:28` |
| SEC-04 | 🔴 Critical | SQL injection through the city search parameter | `routes/trajets.js:18` |
| SEC-05 | 🔴 Critical | Remote code execution through eval of the filter parameter | `routes/trajets.js:23` |
| SEC-06 | 🔴 Critical | Whole project folder served as static files | `server.js:12` |
| SEC-07 | 🔴 Critical | Stored XSS in trajet comments rendered unescaped | `views/trajet.ejs:22` |
| SEC-08 | 🟠 Major | .gitignore does not exclude .env or the SQLite database | `.gitignore:1` |
| SEC-09 | 🟠 Major | axios 0.27.2 has known vulnerabilities | `package.json:10` |
| SEC-10 | 🟠 Major | ejs 3.1.6 has a critical template injection flaw | `package.json:12` |
| SEC-11 | 🟠 Major | express 4.17.1 has known vulnerabilities | `package.json:13` |
| SEC-12 | 🟠 Major | sqlite3 5.0.2 has known vulnerabilities | `package.json:16` |
| SEC-13 | 🟠 Major | No rate limit on login and password reset | `routes/compte.js:11` |
| SEC-14 | 🟠 Major | Session ID not renewed at login (session fixation) | `routes/compte.js:16` |
| SEC-15 | 🟠 Major | Hardcoded fallback session secret | `server.js:14` |
| SEC-16 | 🟠 Major | Session cookie without HttpOnly, Secure or SameSite | `server.js:17` |
| SEC-17 | 🟠 Major | Driver phone numbers shown to anonymous visitors | `views/index.ejs:28` |
| SEC-18 | 🟠 Major | Leaflet and Font Awesome loaded from CDN without SRI | `views/partials/entete.ejs:10` |
| SEC-19 | 🟡 Minor | No lockfile committed | repository |
| SEC-20 | 🟡 Minor | express-session 1.17.0 has low-severity vulnerabilities | `package.json:14` |
| SEC-21 | 🟡 Minor | moment 2.29.3 has known vulnerabilities | `package.json:15` |
| SEC-22 | 🟡 Minor | Password hash copied into the session | `routes/compte.js:12` |
| SEC-23 | 🟡 Minor | Password reset token generated with Math.random | `routes/compte.js:22` |
| SEC-24 | 🟡 Minor | Internal error passed to Express default handler | `routes/trajets.js:20` |
| SEC-25 | 🟡 Minor | No security headers (CSP, frame and HSTS headers) | `server.js:8` |
| GREEN-01 | 🔴 Critical | External geocoding call for every trip on every home-page request, result never used | `routes/trajets.js:26` |
| GREEN-02 | 🔴 Critical | Hero PNG photo of 3.25 MB loaded on the home page | `views/index.ejs:4` |
| GREEN-03 | 🟠 Major | Page polls the server every 2 s forever, even when the tab is hidden | `public/js/carte.js:7` |
| GREEN-04 | 🟠 Major | Session store keeps an entry for every visitor, with no expiry | `server.js:16` |
| GREEN-05 | 🟠 Major | 700 px PNG avatars downloaded to show 48 px circles on the home page | `views/index.ejs:25` |
| GREEN-06 | 🟠 Major | Full Font Awesome library loaded for two icons | `views/partials/entete.ejs:8` |
| GREEN-07 | 🟠 Major | Leaflet map library loaded on every page for a map that is always hidden | `views/partials/entete.ejs:10` |
| GREEN-08 | 🟠 Major | Trip-page avatar shown at full 700 px size because the class has no CSS rule | `views/trajet.ejs:4` |
| GREEN-09 | 🟠 Major | Third-party OpenStreetMap iframe loaded eagerly with the trip page | `views/trajet.ejs:16` |
| GREEN-10 | 🟡 Minor | No index on comments.trajet_id, looked up on every trip page | `db.js:11` |
| GREEN-11 | 🟡 Minor | Reservation call goes to a route that does not exist, then reloads the page | `public/js/carte.js:18` |
| GREEN-12 | 🟡 Minor | axios used for one HTTP call whose result is never read | `routes/trajets.js:2` |
| GREEN-13 | 🟡 Minor | Trip list loads every trip with no LIMIT and filters in memory | `routes/trajets.js:17` |
| GREEN-14 | 🟡 Minor | moment.js (about 60 kB) imported for a single date format | `routes/trajets.js:27` |
| GREEN-15 | 🟡 Minor | Static files served without a max-age cache header | `server.js:12` |
| GREEN-16 | 🟡 Minor | No response compression on the Express server | `server.js:12` |
| GREEN-17 | 🟡 Minor | Avatars in the trip list lack width, height and lazy loading | `views/index.ejs:25` |

## Accessibility — 20 findings

### A11Y-01 · 🟠 Major · Grey trip details text fails contrast

- **Extract** · [`public/css/style.css:45`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L45)

  ```css
  color: #a8a8a8;
  ```
- **Finding:** .details text (#a8a8a8) sits on white, the page background (index.ejs line 28). Ratio is 2.38:1, below 4.5:1. Affects the date, price and phone line of every trip.
- **Fix:**

  ```css
  color: #595959;
  ```

  #595959 on white is about 7:1.
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Verification:** confirmed by review — The .details rule sets #a8a8a8 on a white card (index.ejs line 28 inside li.trajet, no background); the ratio is about 2.38:1, below 4.5:1.

### A11Y-02 · 🟠 Major · White button text on light green fails contrast

- **Extract** · [`public/css/style.css:68`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L68)

  ```css
  background: #8bc34a;
  ```
- **Finding:** .bouton uses white text (#ffffff) on #8bc34a, a 2.10:1 ratio, below 4.5:1 for normal text. Affects the "Réserver" action on trip pages.
- **Fix:**

  ```css
  background: #33691e;
  ```

  White on #33691e is about 6.6:1.
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Verification:** confirmed by review — .bouton has white text on #8bc34a (about 2.10:1) and is used as the "Réserver" link in trajet.ejs line 14 on a white main area.

### A11Y-03 · 🟠 Major · Focus outline removed on links and buttons

- **Extract** · [`public/css/style.css:76`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L76)

  ```css
  outline: 0;
  ```
- **Finding:** The rule removes the focus outline on all buttons, links and .bouton with no replacement. Keyboard users cannot see where they are on any page.
- **Fix:**

  ```css
  outline: 3px solid #111;
  outline-offset: 2px;
  ```

  #111 gives about 3.7:1 on the green header and high contrast on white.
- **Rule:** RGAA 10.7 / WCAG 2.4.7
- **Verification:** confirmed by review — Lines 73-77 set outline: 0 on button:focus, .bouton:focus and a:focus, and no other focus style exists anywhere in the repository.

### A11Y-04 · 🟠 Major · Seat polling every 2 s has no pause control

- **Extract** · [`public/js/carte.js:7`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/js/carte.js#L7)

  ```js
  setInterval(function () {
  ```
- **Finding:** Content refreshes on its own every 2 s with no way to stop it. Users cannot pause the update. Replace polling with a manual refresh button, or add a pause button.
- **Fix:**

  ```js
  var zonePlaces = document.getElementById("places");
  var boutonActualiser = document.getElementById("actualiser-places");
  function rafraichir() {
    fetch("/api/places/" + zonePlaces.dataset.trajet)
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var points = zonePlaces.querySelectorAll(".place");
        points.forEach(function (p, i) { p.className = i < d.places ? "place libre" : "place prise"; });
      });
  }
  if (zonePlaces && boutonActualiser) boutonActualiser.addEventListener("click", rafraichir);
  ```

  Replaces lines 5-15. Add <button type="button" id="actualiser-places">Actualiser les places</button> in trajet.ejs. Also update the sr-only text here.
- **Rule:** RGAA 13.8 / WCAG 2.2.2
- **Verification:** confirmed by review — Checked carte.js lines 7-14: setInterval refreshes the seat markers every 2 s with no pause or stop control; the places block in trajet.ejs has no sr-only text, and the fix's button is not yet in the template.

### A11Y-05 · 🟠 Major · Search field has only a placeholder, no label

- **Extract** · [`views/index.ejs:9`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L9)

  ```html
  <input type="text" name="ville" value="<%= ville %>" placeholder="Ville de départ">
  ```
- **Finding:** The departure city field has no label. The placeholder disappears once typing starts and is not read as a name by most screen readers. Users cannot tell what to enter.
- **Fix:**

  ```html
  <label for="ville">Ville de départ</label>
  <input type="text" id="ville" name="ville" value="<%= ville %>" placeholder="Ex. Rennes">
  ```

  Adds a visible label linked by id. The placeholder becomes an example, not the label.
- **Rule:** RGAA 11.1 / WCAG 1.3.1 and 3.3.2
- **Verification:** confirmed by review — Line 9 input has only a placeholder and no label or id; no other label for name="ville" exists in the file.

### A11Y-06 · 🟠 Major · Filter select has no label

- **Extract** · [`views/index.ejs:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L10)

  ```html
  <select name="filtre">
  ```
- **Finding:** The trip filter select has no accessible name. Screen reader users hear only the options, with no hint of what they filter.
- **Fix:**

  ```html
  <label for="filtre">Filtrer les trajets</label>
  <select id="filtre" name="filtre">
  ```

  Links a visible label to the select. The form already has a submit button, so changing the value does not submit.
- **Rule:** RGAA 11.1 / WCAG 1.3.1 and 3.3.2
- **Verification:** confirmed by review — The select at line 10 has no id, no label and no aria-label; the only label in the form belongs to the login fields.

### A11Y-07 · 🟠 Major · Login error is an empty coloured bar, with no text and no alert

- **Extract** · [`views/index.ejs:19`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L19)

  ```html
  <p class="message-erreur"></p>
  ```
- **Finding:** After a failed login (routes/compte.js sends erreur: true), the only error signal is a red 4px bar. It has no text and is not announced. Users who cannot see colour or use a screen reader do not learn the login failed.
- **Fix:**

  ```html
  <p class="message-erreur" role="alert">Adresse e-mail ou mot de passe incorrect.</p>
  ```

  role="alert" announces the text at once. Keep the bar visually if wanted, but the text must be shown too.
- **Rule:** RGAA 11.10 / WCAG 3.3.1
- **Verification:** confirmed by review — routes/compte.js line 15 renders erreur: true on 401, and line 19 is an empty paragraph with no role, so the failure is not announced in text.

### A11Y-08 · 🟠 Major · html element has no lang attribute

- **Extract** · [`views/partials/entete.ejs:2`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L2)

  ```html
  <html>
  ```
- **Finding:** The page language is not declared on any page that includes this header. Screen readers may read the French content with the wrong voice and pronunciation.
- **Fix:**

  ```html
  <html lang="fr">
  ```

  Applies to index.ejs and trajet.ejs, which both include this partial.
- **Rule:** RGAA 8.3 / WCAG 3.1.1
- **Verification:** confirmed by review — Line 2 is a bare <html> with no lang attribute, and the partial is included by index.ejs and trajet.ejs, so no page declares its language.

### A11Y-09 · 🟠 Major · Icon-only header links have no accessible name

- **Extract** · [`views/partials/entete.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L16)

  ```html
  <a href="/"><i class="fa-solid fa-car"></i></a>
  ```
- **Finding:** The car and user icon links have no text. Screen readers announce an unnamed link. Also on line 17 (fa-user, account link). Affects every page.
- **Fix:**

  ```html
  <a href="/" aria-label="Trajets"><i class="fa-solid fa-car" aria-hidden="true"></i></a>
  <a href="/compte" aria-label="Mon compte"><i class="fa-solid fa-user" aria-hidden="true"></i></a>
  ```

  aria-hidden keeps the icon out of the accessible tree. Labels are in French, matching the page.
- **Rule:** RGAA 6.2 / WCAG 2.4.4
- **Verification:** confirmed by review — Lines 16-17 are links whose only content is an icon <i> with no text or aria-label, so they have no accessible name on every page; fix is valid.

### A11Y-10 · 🟠 Major · Seat availability changes are not announced

- **Extract** · [`views/trajet.ejs:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L8)

  ```html
  <div class="places" id="places" data-trajet="<%= trajet.id %>">
  ```
- **Finding:** carte.js changes the seat state every 2 s and after a booking. The container has no live region, so screen reader users get no update.
- **Fix:**

  ```html
  <div class="places" id="places" data-trajet="<%= trajet.id %>" role="status" aria-label="Places du trajet">
  ```

  role="status" announces only real text changes. Needs the text labels from the colour finding, updated by carte.js.
- **Rule:** RGAA 7.5 / WCAG 4.1.3
- **Verification:** confirmed by review — The #places container has no live region, and carte.js polls every 2 s, changing only classes, so updates are silent to screen readers.

### A11Y-11 · 🟠 Major · Place availability shown only by colour dots

- **Extract** · [`views/trajet.ejs:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L10)

  ```html
  <span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"></span>
  ```
- **Finding:** Free and taken seats are told apart by green or red dots only, with no text. Colour-blind users and screen reader users cannot see which seats are free. The green dot is also about 2.8:1 on white.
- **Fix:**

  ```html
  <!-- views/trajet.ejs, line 10 -->
        <span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"><span class="sr-only"><%= i < trajet.places ? 'libre' : 'prise' %></span></span>

  /* public/css/style.css : add */
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  // public/js/carte.js, line 12 : keep the text in sync with the class
  points.forEach(function (p, i) { var libre = i < d.places; p.className = libre ? "place libre" : "place prise"; p.firstElementChild.textContent = libre ? "libre" : "prise"; });
  ```

  Add a visually hidden .sr-only class to style.css. carte.js must also update this text when it changes the class.
- **Rule:** RGAA 3.1 / WCAG 1.4.1
- **Verification:** confirmed by review — The seat dots are empty spans, free/taken is conveyed only by CSS colour in style.css (lines 57-63), and carte.js only swaps classes. The green dot is about 2.78:1 on white.

### A11Y-12 · 🟠 Major · Reserve action is a link with href="#" and an onclick

- **Extract** · [`views/trajet.ejs:14`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L14)

  ```html
  <a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">Réserver</a>
  ```
- **Finding:** The main booking action is announced as a link, not a button. The "#" href also jumps to the top of the page if the script fails. The action is still keyboard-reachable.
- **Fix:**

  ```html
  <button type="button" class="bouton" onclick="reserver(<%= trajet.id %>)">Réserver</button>
  ```

  Reset button styles in style.css for .bouton (border, font, cursor) so it looks the same.
- **Rule:** RGAA 7.1 / WCAG 4.1.2
- **Verification:** confirmed by review — The main booking action is an &lt;a href="#"&gt; with onclick calling reserver(), so it is announced as a link and works by keyboard. Semantic and robustness issue, not a blocker.

### A11Y-13 · 🟡 Minor · Footer text at 12px

- **Extract** · [`public/css/style.css:87`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/css/style.css#L87)

  ```css
  font-size: 0.75rem;
  ```
- **Finding:** The footer text is 12px, hard to read for users with low vision. Contrast is fine, so the impact is limited to readability. Affects every page.
- **Fix:**

  ```css
  font-size: 0.875rem;
  ```

  14px is a safer minimum for footer text.
- **Rule:** Good practice (no WCAG criterion)
- **Verification:** confirmed by review — .pied sets font-size 0.75rem (12px) on the footer text, with sufficient contrast; this is a minor readability deviation as the guide classifies 12px text.

### A11Y-14 · 🟡 Minor · Driver avatar image has no alt attribute

- **Extract** · [`views/index.ejs:25`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L25)

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
  ```
- **Finding:** Each trip card has an avatar with no alt. Screen readers fall back to the file name, such as membre-1.png. The driver's first name is shown in the text, so the alt can stay short.
- **Fix:**

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" alt="" class="avatar">
  ```

  Use alt="" instead if you consider the first name in the text sufficient.
- **Rule:** RGAA 1.1 / WCAG 1.1.1
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Line 25 avatar has no alt, but the driver's first name is already in the text, and trajet.ejs uses alt="" for the same avatar, so it is decorative: minor.

### A11Y-15 · 🟡 Minor · Trip titles jump from h1 to h3

- **Extract** · [`views/index.ejs:27`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L27)

  ```html
  <h3><%= t.depart %> → <%= t.arrivee %></h3>
  ```
- **Finding:** The trip list headings skip level 2: the page goes from h1 straight to h3. Screen reader users navigating by headings lose the outline.
- **Fix:**

  ```html
  <h2><%= t.depart %> → <%= t.arrivee %></h2>
  ```

  Use h2 for trip titles. The "Se connecter" h2 then sits at the same level.
- **Rule:** RGAA 9.1 / WCAG 1.3.1
- **Verification:** confirmed by review — Line 27 uses h3 after the only h1 (line 5) with no h2 in between; the next h2 is at line 35.

### A11Y-16 · 🟡 Minor · "Voir" links do not say which trip they open

- **Extract** · [`views/index.ejs:29`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L29)

  ```html
  <a href="/trajet/<%= t.id %>">Voir</a>
  ```
- **Finding:** Each trip has a link named "Voir". Out of context, with the links list read alone, all of them sound the same. Screen reader users cannot tell the trips apart.
- **Fix:**

  ```html
  <a href="/trajet/<%= t.id %>" aria-label="Voir le trajet <%= t.depart %> → <%= t.arrivee %>">Voir</a>
  ```

  The accessible name starts with the visible text "Voir", so voice control still matches it.
- **Rule:** RGAA 6.1 / WCAG 2.4.4
- **Verification:** confirmed by review — Line 29 link text is only "Voir" for every trip; the heading above gives some context, so this is an unclear-link issue, minor.

### A11Y-17 · 🟡 Minor · Same generic page title on every page

- **Extract** · [`views/partials/entete.ejs:6`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L6)

  ```html
  <title>Covoit'Campus</title>
  ```
- **Finding:** index.ejs and trajet.ejs both use this title. Tabs and history show the same name, so users cannot tell pages apart. Affects both pages.
- **Fix:**

  ```html
  <title><%= typeof titre !== "undefined" ? titre + " · Covoit'Campus" : "Covoit'Campus" %></title>
  ```

  Pass a titre from each route, for example res.render("trajet", { titre: trajet.depart + " → " + trajet.arrivee, ... }).
- **Rule:** RGAA 8.6 / WCAG 2.4.2
- **Verification:** confirmed by review — Line 6 has the same fixed title "Covoit'Campus" for every page that includes this partial (index.ejs, trajet.ejs); a generic title on every page is minor.

### A11Y-18 · 🟡 Minor · No skip link and no main target

- **Extract** · [`views/partials/entete.ejs:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L12)

  ```html
  <body>
  ```
- **Finding:** Keyboard users must tab through the header links on every page before reaching the content. There is no skip link to jump to the main area.
- **Fix:**

  ```html
  <body>
    <a href="#contenu" class="lien-evitement">Aller au contenu</a>
  ```

  Also add id="contenu" to each <main> in index.ejs and trajet.ejs. Add CSS to show the link on focus (.lien-evitement:not(:focus) visually hidden).
- **Rule:** RGAA 12.7 / WCAG 2.4.1
- **Verification:** confirmed by review — No skip link exists in the header or body; index.ejs and trajet.ejs have a main without id, so keyboard users tab through the header on every page.

### A11Y-19 · 🟡 Minor · Map iframe has no title

- **Extract** · [`views/trajet.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L16)

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>
  ```
- **Finding:** The embedded OpenStreetMap frame has no title. Screen reader users hear an unnamed frame and cannot tell what it shows.
- **Fix:**

  ```html
  <iframe title="Carte de la zone du trajet" src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>
  ```

  Adjust the title wording to the place shown on the map.
- **Rule:** RGAA 2.1 / WCAG 4.1.2
- **Verification:** confirmed by review — The OpenStreetMap iframe on line 16 has no title attribute, so it is an unnamed frame for screen reader users.

### A11Y-20 · 🟡 Minor · First-name field has no autocomplete attribute

- **Extract** · [`views/trajet.ejs:28`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L28)

  ```html
  <input type="text" id="auteur" name="auteur">
  ```
- **Finding:** The comment form asks for a first name, which is personal data, but the browser cannot autofill it. Users with motor or memory difficulties must type it each time.
- **Fix:**

  ```html
  <input type="text" id="auteur" name="auteur" autocomplete="given-name">
  ```

  Use autocomplete="name" if the field is meant to hold the full name.
- **Rule:** RGAA 11.13 / WCAG 1.3.5
- **Verification:** confirmed by review — The auteur input (line 28) has a proper label but no autocomplete attribute, so the browser cannot autofill the first name.

## Security — 25 findings

### SEC-01 · 🔴 Critical · Live geocoding API key committed in .env

- **Extract** · [`.env:3`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/.env#L3)

  ```ini
  GEOCODAGE_CLE=gk_live_7Hq2mX9vR4tL8cW1nB6zP3sD0fJ5yK2a
  ```
- **Finding:** A live API key sits in a file that is in the repository, so anyone with repo access can use it. Line 2 also holds the session secret (flagged by gitleaks). gitleaks missed line 3.
- **Fix:**

  ```ini
  GEOCODAGE_CLE=
  ```

  Revoke and rotate the key and the session secret now. Then run git rm --cached .env and purge it from history. Inject the values through the environment in deployment.
- **Rule:** OWASP A05:2021 – Security Misconfiguration (secrets in source control, CWE-798)
- **Verification:** confirmed by review — Line 3 holds a live-looking GEOCODAGE_CLE value in .env; .gitignore only lists node_modules/, so the file is not excluded from version control and the key is exposed.

### SEC-02 · 🔴 Critical · Passwords hashed with unsalted SHA-1

- **Extract** · [`routes/compte.js:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L8)

  ```js
  return crypto.createHash("sha1").update(mdp).digest("hex");
  ```
- **Finding:** SHA-1 without salt is fast to brute-force. Equal passwords give equal hashes. With the database download above, member passwords can be recovered.
- **Fix:**

  ```js
  function hacher(mdp, sel) {
    return crypto.scryptSync(mdp, sel, 64).toString("hex");
  }

  router.post("/connexion", function (req, res, next) {
    db.get("SELECT * FROM membres WHERE email = ?", [req.body.email], function (err, membre) {
      if (err) return next(err);
      const valide = membre && crypto.timingSafeEqual(
        Buffer.from(hacher(req.body.mdp, membre.sel), "hex"),
        Buffer.from(membre.mot_de_passe, "hex"));
      if (!valide) return res.status(401).render("index", { trajets: [], ville: "", erreur: true });
      req.session.membre = membre;
      res.redirect("/");
    });
  });
  ```

  Give each member a random salt stored in a new column. Compare with crypto.timingSafeEqual after fetching the user by email. Existing hashes must be reset or migrated.
- **Rule:** OWASP A02:2021 – Cryptographic Failures (OWASP Password Storage Cheat Sheet)
- **Verification:** confirmed by review — hacher uses unsalted SHA-1 (line 8) and the login compares it directly to the stored value; the proposed helper alone would break login, since hacher is called with one argument and no salt column exists.

### SEC-03 · 🔴 Critical · Any logged-in member can edit another member's profile

- **Extract** · [`routes/compte.js:28`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L28)

  ```js
  if (!req.session.membre) return res.redirect("/");
  ```
- **Finding:** The route checks that someone is logged in, not that the id in the URL is their own. Any member can change the name and phone of any other member by changing :id.
- **Fix:**

  ```js
  if (!req.session.membre || String(req.session.membre.id) !== req.params.id) return res.status(403).send("Interdit");
  ```

  Compare the URL id with the session member id. Refusing anonymous calls is already done by the first check.
- **Rule:** OWASP A01:2021 – Broken Access Control (IDOR)
- **Verification:** confirmed by review — The route only checks that a session member exists, never that req.params.id matches it; the UPDATE uses req.params.id directly, so any member can edit others.

### SEC-04 · 🔴 Critical · SQL injection through the city search parameter

- **Extract** · [`routes/trajets.js:18`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L18)

  ```js
  "WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";
  ```
- **Finding:** The ville value from req.query goes straight into the SQL string. Any visitor can read other tables or alter the query. Used by the home page.
- **Fix:**

  ```js
  const sql = "SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
    "WHERE t.depart LIKE ? ORDER BY t.date";
  db.all(sql, ["%" + ville + "%"], async function (err, lignes) {
  ```

  On line 19, pass the value as a parameter: db.all(sql, ["%" + ville + "%"], async function (err, lignes) {
- **Rule:** OWASP A03:2021 – Injection
- **Verification:** confirmed by review — Line 18 concatenates req.query.ville straight into the SQL string with no parameter binding, and the home route in index.js reaches it unauthenticated.

### SEC-05 · 🔴 Critical · Remote code execution through eval of the filter parameter

- **Extract** · [`routes/trajets.js:23`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L23)

  ```js
  liste = lignes.filter(function (trajet) { return eval(req.query.filtre); });
  ```
- **Finding:** The filtre query string is run with eval on the server. Any visitor can execute code on the server, for example to read files or run commands.
- **Fix:**

  ```js
  const filtres = Object.assign(Object.create(null), {
    prix3: (t) => t.prix <= 3,
    places2: (t) => t.places >= 2,
  });
        liste = lignes.filter(filtres[req.query.filtre] || (() => true));
  ```

  Put the filtres object above the route. In index.ejs lines 12-13, set the option values to prix3 and places2.
- **Rule:** OWASP A03:2021 – Injection (code injection)
- **Verification:** confirmed by review — Line 23 passes req.query.filtre to eval inside a Node module scope, where require is reachable, so any visitor can run server code.

### SEC-06 · 🔴 Critical · Whole project folder served as static files

- **Extract** · [`server.js:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L12)

  ```js
  app.use(express.static(__dirname));
  ```
- **Finding:** Anyone can download server.js, routes/, db.js and covoit.db from the web root. The database holds emails, password hashes and reset tokens. .env is hidden only by the dotfile default.
- **Fix:**

  ```js
  app.use("/public", express.static(path.join(__dirname, "public")));
  ```

  Add const path = require("path"); at the top. Move covoit.db out of the project folder.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — express.static(__dirname) exposes server.js, routes/ and db.js; views use /public/ URLs, so the proposed /public mount keeps assets working. covoit.db is not yet in the folder but db.js creates it there.

### SEC-07 · 🔴 Critical · Stored XSS in trajet comments rendered unescaped

- **Extract** · [`views/trajet.ejs:22`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L22)

  ```html
  <p><%- c.texte %></p>
  ```
- **Finding:** Comment text is saved from a public form and printed without escaping. Any visitor's script runs in the browser of everyone who opens the trip page.
- **Fix:**

  ```html
  <p><%= c.texte %></p>
  ```

  Use <%= %> for all user text. Add a Content-Security-Policy (see the headers finding).
- **Rule:** OWASP A03:2021 – Injection (XSS)
- **Verification:** confirmed by review — routes/trajets.js stores req.body.texte unchanged via INSERT, and line 22 prints c.texte with unescaped &lt;%- %>, with no sanitising or CSP. Stored XSS confirmed.

### SEC-08 · 🟠 Major · .gitignore does not exclude .env or the SQLite database

- **Extract** · [`.gitignore:1`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/.gitignore#L1)

  ```
  node_modules/
  ```
- **Finding:** Only node_modules is ignored. The .env file and covoit.db (member emails and password hashes) can be committed by mistake.
- **Fix:**

  ```
  node_modules/
  .env
  *.db
  ```

  Also remove .env from the index with git rm --cached .env.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — .gitignore only contains node_modules/, while .env (with SESSION_SECRET and a GEOCODAGE_CLE key) and the SQLite file ./covoit.db from db.js are not excluded; no .git directory is present to confirm whether they are already tracked.

### SEC-09 · 🟠 Major · axios 0.27.2 has known vulnerabilities

- **Extract** · [`package.json:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L10)

  ```json
  "axios": "0.27.2",
  ```
- **Finding:** npm audit reports CSRF, SSRF and credential leakage, and prototype pollution bypass for this version. The fix is a major version bump.
- **Fix:**

  ```json
  "axios": "1.7.9",
  ```

  Major bump. Check the breaking changes, then run npm install.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — axios 0.27.2 is pinned at line 10 and is used server-side in routes/trajets.js for geocoding calls, so the old vulnerable version is reachable.

### SEC-10 · 🟠 Major · ejs 3.1.6 has a critical template injection flaw

- **Extract** · [`package.json:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L12)

  ```json
  "ejs": "3.1.6",
  ```
- **Finding:** npm audit rates this version critical. Exploit needs user-controlled render options, which the code does not use, so the impact here is lower. Update anyway.
- **Fix:**

  ```json
  "ejs": "3.1.10",
  ```

  Run npm install after the change.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — ejs 3.1.6 is pinned at line 12 and used as the view engine in server.js; res.render options in routes are not user-controlled, so exploitability is limited but the update is still needed.

### SEC-11 · 🟠 Major · express 4.17.1 has known vulnerabilities

- **Extract** · [`package.json:13`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L13)

  ```json
  "express": "4.17.1",
  ```
- **Finding:** npm audit reports XSS through response.redirect() and open redirect in malformed URLs for this version. Fixed in 4.22.3, a patch within the 4.x line.
- **Fix:**

  ```json
  "express": "4.22.3",
  ```

  Same major line, so the change is low-risk. Run npm install.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — express 4.17.1 is pinned at line 13 and is the core server framework used by server.js and routes, so its known advisories apply.

### SEC-12 · 🟠 Major · sqlite3 5.0.2 has known vulnerabilities

- **Extract** · [`package.json:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L16)

  ```json
  "sqlite3": "5.0.2"
  ```
- **Finding:** npm audit reports denial of service when binding invalid parameters and code execution through object coercion for this version.
- **Fix:**

  ```json
  "sqlite3": "5.1.7"
  ```

  Run npm install after the change. Native module: rebuild on the target machine.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — sqlite3 5.0.2 is pinned at line 16 and used by db.js for all queries; it is an old native module with known advisories, and the 5.1.7 bump is a native rebuild.

### SEC-13 · 🟠 Major · No rate limit on login and password reset

- **Extract** · [`routes/compte.js:11`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L11)

  ```js
  router.post("/connexion", function (req, res, next) {
  ```
- **Finding:** Passwords can be guessed without limit on the login route. The reset route at line 21 has the same gap.
- **Fix:**

  ```js
  const rateLimit = require("express-rate-limit");
  const limiteConnexion = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });
  router.post("/connexion", limiteConnexion, function (req, res, next) {
  router.post("/mot-de-passe-oublie", limiteConnexion, function (req, res) {
  ```

  Add const rateLimit = require("express-rate-limit"); at the top, and apply a limiter to the reset route too.

  > ⚠️ **New dependency:** this fix adds `express-rate-limit` to the project.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — No rate limiting exists in server.js or the route; login (line 11) and reset (line 21) accept unlimited attempts.

### SEC-14 · 🟠 Major · Session ID not renewed at login (session fixation)

- **Extract** · [`routes/compte.js:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L16)

  ```js
  req.session.membre = membre;
  ```
- **Finding:** The same session ID stays after login. Someone who knows a pre-login session ID gets the member session once the victim logs in.
- **Fix:**

  ```js
  req.session.regenerate(function (err) {
    if (err) return next(err);
    req.session.membre = membre;
    res.redirect("/");
  });
  ```

  Replaces lines 16 and 17. Calls session.regenerate before storing the member.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures; OWASP Session Management Cheat Sheet
- **Verification:** confirmed by review — Line 16 stores the member in the existing session with no req.session.regenerate call anywhere in the repo, and the cookie is not httpOnly or secure, so fixation is plausible.

### SEC-15 · 🟠 Major · Hardcoded fallback session secret

- **Extract** · [`server.js:14`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L14)

  ```js
  secret: process.env.SESSION_SECRET || "cov************",
  ```
- **Finding:** If SESSION_SECRET is unset, the app signs sessions with a value published in the repository. Anyone can then forge signed session cookies.
- **Fix:**

  ```js
  secret: process.env.SESSION_SECRET,
  ```

  Before app.use(session(...)), add: if (!process.env.SESSION_SECRET) throw new Error("SESSION_SECRET is not set"); Rotate the current secret.
- **Rule:** OWASP A05:2021 – Security Misconfiguration (CWE-798)
- **Verification:** confirmed by review — The fallback literal "cov************" is used when SESSION_SECRET is unset, and the same value is committed in .env, so forged session signatures are feasible.

### SEC-16 · 🟠 Major · Session cookie without HttpOnly, Secure or SameSite

- **Extract** · [`server.js:17`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L17)

  ```js
  cookie: { secure: false, httpOnly: false },
  ```
- **Finding:** Scripts can read the session cookie, so the stored XSS can steal sessions. No SameSite is set, so cross-site form posts to profile and comment routes are not blocked by the cookie policy.
- **Fix:**

  ```js
  cookie: { secure: process.env.NODE_ENV === "production", httpOnly: true, sameSite: "lax" },
  ```

  Secure only works over HTTPS, so set NODE_ENV=production on the deployed server.
- **Rule:** OWASP A05:2021 – Security Misconfiguration; OWASP Session Management Cheat Sheet
- **Verification:** confirmed by review — Line 17 sets httpOnly:false and secure:false with no sameSite; trajet.ejs line 22 renders c.texte unescaped, so the stored XSS can read the cookie. Session is server-side, so httpOnly:true breaks nothing.

### SEC-17 · 🟠 Major · Driver phone numbers shown to anonymous visitors

- **Extract** · [`views/index.ejs:28`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L28)

  ```html
  <p class="details"><%= t.dateLisible %> · <%= t.prix %> € · <%= t.prenom %> · <%= t.telephone %></p>
  ```
- **Finding:** The home page shows each driver's phone number to everyone, with no login. Bots can collect them in bulk.
- **Fix:**

  ```html
  <p class="details"><%= t.dateLisible %> · <%= t.prix %> € · <%= t.prenom %></p>
  ```

  Remove telephone from the SELECT in routes/trajets.js line 17. Show it only to logged-in members.
- **Rule:** OWASP A01:2021 – Broken Access Control (personal data exposure)
- **Verification:** confirmed by review — The home route selects m.telephone (routes/trajets.js:17) and line 28 prints it to all visitors without login, while the trip detail route does not select it.

### SEC-18 · 🟠 Major · Leaflet and Font Awesome loaded from CDN without SRI

- **Extract** · [`views/partials/entete.ejs:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L10)

  ```html
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  ```
- **Finding:** Scripts and CSS come from unpkg and cdnjs with no integrity attribute. If a CDN file changes, the page runs the new code. Also lines 7 and 8 (leaflet CSS, Font Awesome CSS).
- **Fix:**

  ```html
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
  ```

  Check the hash on the official Leaflet download page before deploying. Add integrity and crossorigin to the CSS links on lines 7 and 8 with their own hashes.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — Leaflet JS on line 10 and the CSS/Font Awesome links on lines 7-8 are loaded from unpkg/cdnjs with no integrity attribute; the SRI hash in the fix is unverified but the fix is valid.

### SEC-19 · 🟡 Minor · No lockfile committed

- **Where:** repository as a whole
- **Finding:** No package-lock.json exists. Installs can pull different transitive versions, including the vulnerable ones reported by npm audit.
- **Fix:**

  ```sh
  npm install --package-lock-only
  ```

  Commit the generated package-lock.json.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — No package-lock.json, yarn.lock or pnpm-lock.yaml exists in the repo; direct deps are exact-pinned but transitive versions still float. Severity minor is appropriate.

### SEC-20 · 🟡 Minor · express-session 1.17.0 has low-severity vulnerabilities

- **Extract** · [`package.json:14`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L14)

  ```json
  "express-session": "1.17.0",
  ```
- **Finding:** npm audit reports low-severity issues through cookie and on-headers in this version.
- **Fix:**

  ```json
  "express-session": "1.19.0",
  ```

  Run npm install after the change.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — express-session 1.17.0 is pinned at line 14 and used in server.js with low-severity advisories as described; the impact is minor.

### SEC-21 · 🟡 Minor · moment 2.29.3 has known vulnerabilities

- **Extract** · [`package.json:15`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/package.json#L15)

  ```json
  "moment": "2.29.3",
  ```
- **Finding:** npm audit reports inefficient regex and path traversal through the locale name for this version.
- **Fix:**

  ```json
  "moment": "2.31.0",
  ```

  Run npm install after the change.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — moment 2.29.3 is used in routes/trajets.js only on dates read from the database, so the ReDoS needs attacker-controlled input; the path traversal claim is inaccurate (fixed in 2.29.2), but the old version is still affected by ReDoS.

### SEC-22 · 🟡 Minor · Password hash copied into the session

- **Extract** · [`routes/compte.js:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L12)

  ```js
  db.get("SELECT * FROM membres WHERE email = ? AND mot_de_passe = ?", [req.body.email, hacher(req.body.mdp)],
  ```
- **Finding:** SELECT * loads the password hash and reset token. They are kept in the session and in res.locals, which the views can read. Only the id, name and avatar are needed.
- **Fix:**

  ```js
  db.get("SELECT id, prenom, avatar FROM membres WHERE email = ? AND mot_de_passe = ?", [req.body.email, hacher(req.body.mdp)],
  ```

  Keep the hash check in the WHERE clause. Only the listed columns go into the session.
- **Rule:** OWASP A02:2021 – Cryptographic Failures (sensitive data kept without need)
- **Verification:** confirmed by review — SELECT * copies the hash and reset token into req.session.membre; the listed columns exist in db.js. No view currently reads membre, so the impact is latent.

### SEC-23 · 🟡 Minor · Password reset token generated with Math.random

- **Extract** · [`routes/compte.js:22`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/compte.js#L22)

  ```js
  const jeton = Math.random().toString(36).slice(2, 10);
  ```
- **Finding:** Math.random output is predictable and an 8-character token is short. The token is also stored in clear. No reset route consumes it yet.
- **Fix:**

  ```js
  const jeton = crypto.randomBytes(32).toString("hex");
  ```

  Store only a hash of the token, with an expiry date, when the reset route is built.
- **Rule:** OWASP A02:2021 – Cryptographic Failures; OWASP Forgot Password Cheat Sheet
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Math.random is used and the token is stored in clear, but the token is never sent or consumed, so no current exploit exists; it is a latent weakness.

### SEC-24 · 🟡 Minor · Internal error passed to Express default handler

- **Extract** · [`routes/trajets.js:20`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L20)

  ```js
  if (err) return next(err);
  ```
- **Finding:** Database errors go to Express's default handler. It shows stack traces unless NODE_ENV is production, which is not set here. Also routes/compte.js lines 14 and 31.
- **Fix:**

  ```js
  if (err) { console.error(err); return res.status(500).send("Erreur serveur"); }
  ```

  Log the error on the server and send a generic message. Also set NODE_ENV=production on deployment.
- **Rule:** OWASP A05:2021 – Security Misconfiguration (error handling)
- **Verification:** confirmed by review — server.js defines no error-handling middleware, so next(err) reaches Express's default handler, which prints stack traces outside production.

### SEC-25 · 🟡 Minor · No security headers (CSP, frame and HSTS headers)

- **Extract** · [`server.js:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L8)

  ```js
  const app = express();
  ```
- **Finding:** No CSP, X-Frame-Options or HSTS header is sent. A CSP would limit the impact of the stored XSS and clickjacking.
- **Fix:**

  ```js
  const helmet = require("helmet");
  const app = express();
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://unpkg.com"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://unpkg.com", "https://cdnjs.cloudflare.com"],
        imgSrc: ["'self'", "data:", "https://unpkg.com", "https://tile.openstreetmap.org"],
        fontSrc: ["'self'", "https://cdnjs.cloudflare.com"],
        frameSrc: ["https://www.openstreetmap.org"],
        connectSrc: ["'self'"],
      },
    },
  }));
  ```

  The inline onclick in views/trajet.ejs line 14 will need a CSP exception or a move to a script file.

  > ⚠️ **New dependency:** this fix adds `helmet` to the project.
- **Rule:** OWASP A05:2021 – Security Misconfiguration (OWASP HTTP Headers Cheat Sheet)
- **Verification:** confirmed by review — No security headers are set anywhere. The proposed helmet() default CSP would block the unpkg Leaflet scripts, the cdnjs CSS, the OSM iframe and tiles, and the inline onclick, so the fix must carry explicit directives.

## Green IT — 17 findings

### GREEN-01 · 🔴 Critical · External geocoding call for every trip on every home-page request, result never used

- **Extract** · [`routes/trajets.js:26`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L26)

  ```js
  trajet.position = await coordonnees(trajet.depart);
  ```
- **Finding:** Each trip triggers a sequential HTTP call to the geocoding API on every visit to "/". No cache. views/index.ejs never reads trajet.position, so the calls are wasted and slow the page.
- **Fix:**

  ```js
  for (const trajet of liste) {
    trajet.dateLisible = moment(trajet.date).format("dddd D MMMM [à] HH[h]mm");
  }
  ```

  Delete the await call, since no view reads position. If coordinates are needed later, geocode once when the trip is saved and store them in the trajets table.
- **Rule:** CNUMR BP (avoid N+1 and repeated external calls; cache results)
- **Verification:** confirmed by review — Line 26 awaits a geocoding HTTP call per trip, sequentially, on every home request; search shows trajet.position is never read by any view.

### GREEN-02 · 🔴 Critical · Hero PNG photo of 3.25 MB loaded on the home page

- **Extract** · [`views/index.ejs:4`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L4)

  ```html
  <img src="/public/img/campus.png" alt="Parking du campus de Beaulieu au petit matin">
  ```
- **Finding:** campus.png is a 3.25 MB PNG of 1700×900 px for a photo, shown full width on every visit to the home page. No width/height, so the layout shifts while it loads.
- **Fix:**

  ```html
  <img src="/public/img/campus.webp" alt="Parking du campus de Beaulieu au petit matin" width="1700" height="900">
  ```

  Convert the photo to WebP (or AVIF) at a width suited to the screen, and add a srcset. Keep width and height to avoid layout shift.
- **Rule:** RGESN (reduce the weight of images; use suitable formats); CNUMR BP (image formats)
- **Verification:** confirmed by review — public/img/campus.png is 3.25 MB and shown full width (.accroche img width 100%) on every home visit; the fix references campus.webp, which does not exist yet.

### GREEN-03 · 🟠 Major · Page polls the server every 2 s forever, even when the tab is hidden

- **Extract** · [`public/js/carte.js:7`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/js/carte.js#L7)

  ```js
  setInterval(function () {
  ```
- **Finding:** Every open trip page sends a request each 2 seconds with no end, no clearInterval and no check of document.hidden. Seat counts change only on a reservation, so most requests return the same data.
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

  Poll every 30 s and skip while the tab is hidden. Better: refresh the seats only after a reservation.
- **Rule:** CNUMR BP (limit periodic requests; stop timers when not needed)
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Confirmed at carte.js line 7-14: unbounded 2 s setInterval with no clearInterval and no document.hidden check; each request is a tiny JSON call, so impact is real but not critical.

### GREEN-04 · 🟠 Major · Session store keeps an entry for every visitor, with no expiry

- **Extract** · [`server.js:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L16)

  ```js
  saveUninitialized: true,
  ```
- **Finding:** With saveUninitialized true and the default in-memory store, each anonymous visitor creates a session that stays in server memory. No maxAge is set, so entries never expire. Memory grows with traffic.
- **Fix:**

  ```js
  saveUninitialized: false,
  ```

  Also set cookie maxAge on line 17, for example 2 * 60 * 60 * 1000. For production, use a persistent store with expiry.
- **Rule:** CNUMR BP (bounded memory on the server; purge stored data)
- **Verification:** confirmed by review — saveUninitialized:true with default MemoryStore and no maxAge means each anonymous page visitor creates an in-memory session that is never purged. Static assets are mounted before the session, so they do not create one.

### GREEN-05 · 🟠 Major · 700 px PNG avatars downloaded to show 48 px circles on the home page

- **Extract** · [`views/index.ejs:25`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L25)

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
  ```
- **Finding:** The avatars are PNG files of 700×700 px, 0.84 to 1.22 MB each (membre-1, -2, -3). The CSS shows them at 48×48 px (style.css:39). Up to 3.1 MB is downloaded for a small thumbnail.
- **Fix:**

  ```html
  <img src="/public/img/avatars/96/<%= t.avatar.replace(/\.png$/, '.webp') %>" class="avatar" alt="">
  ```

  Export 96×96 WebP copies of each avatar into public/img/avatars/96/ and point src to them.
- **Rule:** RGESN (reduce the weight of images; serve images at display size)
- **Verification:** confirmed by review — Avatars are 700×700 PNGs (1.05, 1.22, 0.84 MB, about 3.1 MB total) while style.css:39 displays them at 48px; the 96/ WebP copies must be created first.

### GREEN-06 · 🟠 Major · Full Font Awesome library loaded for two icons

- **Extract** · [`views/partials/entete.ejs:8`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L8)

  ```html
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css">
  ```
- **Finding:** The whole icon library CSS is fetched from a CDN on every page, to show two icons in the header (fa-car, fa-user). The page depends on a third-party host for them.
- **Fix:**

  ```html
  <a href="/" aria-label="Trajets"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11v6h-2v2h-2v-2H9v2H7v-2H5z" fill="currentColor"/></svg></a>
  <a href="/compte" aria-label="Mon compte"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" fill="currentColor"/></svg></a>
  ```

  Delete the cdnjs link on line 8. Replace the two icon links on lines 16-17 with these inline SVGs.
- **Rule:** RGESN (limit third-party resources; load only the needed code)
- **Verification:** confirmed by review — The full Font Awesome CSS on line 8 is loaded from cdnjs on every page, yet the only icons in the repo are fa-car and fa-user in entete.ejs lines 16-17.

### GREEN-07 · 🟠 Major · Leaflet map library loaded on every page for a map that is always hidden

- **Extract** · [`views/partials/entete.ejs:10`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/partials/entete.ejs#L10)

  ```html
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  ```
- **Finding:** Leaflet JS and CSS load on every page. The map container #carte-fond is display: none in style.css and nothing shows it. carte.js builds the hidden map anyway. This is pure waste on each visit.
- **Fix:** Delete this script, the leaflet.css link (line 7), the map div (line 20), and carte.js lines 2-3. Keep the seat polling only.
- **Rule:** CNUMR BP (load only what the page uses; avoid unused third-party scripts)
- **Verification:** confirmed by review — Confirmed: carte.js is included on every page via pied.ejs, runs L.map on #carte-fond which style.css hides with display:none, so Leaflet JS and CSS are downloaded for nothing.

### GREEN-08 · 🟠 Major · Trip-page avatar shown at full 700 px size because the class has no CSS rule

- **Extract** · [`views/trajet.ejs:4`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L4)

  ```html
  <img src="/public/img/avatars/<%= trajet.avatar %>" alt="" class="avatar-grand">
  ```
- **Finding:** The class avatar-grand has no rule in style.css, so a 700×700 px PNG (up to 1.22 MB) is displayed at its natural size. The page is much heavier than it needs to be.
- **Fix:**

  ```html
  .avatar-grand {
    width: 120px;
    height: 120px;
    border-radius: 50%;
  }
  ```

  Add this rule to style.css. Also serve a 240 px WebP copy instead of the 700 px PNG.
- **Rule:** RGESN (serve images at display size); CNUMR BP (image sizing)
- **Verification:** confirmed by review — style.css has no avatar-grand rule, and the avatars are 700×700 PNGs of 0.84–1.22 MB. The proposed CSS fixes the display size only, not the bytes downloaded.

### GREEN-09 · 🟠 Major · Third-party OpenStreetMap iframe loaded eagerly with the trip page

- **Extract** · [`views/trajet.ejs:16`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/trajet.ejs#L16)

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>
  ```
- **Finding:** A 300 px interactive map iframe from another domain loads on every trip page view, even if the user never scrolls to it. It is a costly gadget for a simple location need.
- **Fix:**

  ```html
  <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300" loading="lazy"></iframe>
  ```

  loading="lazy" defers the request. A click-to-load placeholder with a static link saves more.
- **Rule:** CNUMR BP (third-party widgets on demand); RGESN (limit third-party resources)
- **Verification:** confirmed by review — The third-party OSM iframe on line 16 has no loading attribute, so it fetches on every trip page view. loading="lazy" is a valid deferral.

### GREEN-10 · 🟡 Minor · No index on comments.trajet_id, looked up on every trip page

- **Extract** · [`db.js:11`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/db.js#L11)

  ```js
  db.run(`CREATE TABLE IF NOT EXISTS commentaires (id INTEGER PRIMARY KEY, trajet_id INTEGER, auteur TEXT, texte TEXT)`);
  ```
- **Finding:** routes/trajets.js:38 runs SELECT * FROM commentaires WHERE trajet_id = ? on each trip page view. No index covers trajet_id, so the table is scanned in full. Comments are also loaded without a limit.
- **Fix:**

  ```js
  db.run("CREATE INDEX IF NOT EXISTS idx_commentaires_trajet ON commentaires (trajet_id)");
  ```

  Add this line inside the db.serialize block, after the CREATE TABLE statements.
- **Rule:** CNUMR BP (index the columns used in filters)
- **Verification:** confirmed by review — Verified that routes/trajets.js:38 runs SELECT * FROM commentaires WHERE trajet_id = ? on each trip page, with no index on trajet_id in db.js and no LIMIT; the impact is small for a student-scale app, so minor fits.

### GREEN-11 · 🟡 Minor · Reservation call goes to a route that does not exist, then reloads the page

- **Extract** · [`public/js/carte.js:18`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/public/js/carte.js#L18)

  ```js
  fetch("/api/reserver/" + id, { method: "POST" }).then(function () { location.reload(); });
  ```
- **Finding:** No route POST /api/reserver/:id exists in routes/trajets.js, so the call returns 404. The page then reloads in full, which re-downloads all its assets for one small change.
- **Fix:** Either add the route and the reservations insert, or remove reserver(). After a successful reply, refresh only the seat markers instead of calling location.reload().
- **Rule:** CNUMR BP (avoid dead code; avoid full page reloads after a small update)
- **Verification:** confirmed by review — Verified no POST /api/reserver route exists in routes/trajets.js or elsewhere; line 18 calls it and then reloads the page unconditionally. The main defect is functional, the green impact is one request and a reload per click.

### GREEN-12 · 🟡 Minor · axios used for one HTTP call whose result is never read

- **Extract** · [`routes/trajets.js:2`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L2)

  ```js
  const axios = require("axios");
  ```
- **Finding:** axios is only used in coordonnees(), a single GET call. Its result is never read by any view. The dependency adds weight, and axios 0.27.2 has known vulnerabilities.
- **Fix:** Delete the coordonnees() helper and this require together with the loop finding. If the call is kept, use the built-in fetch (Node 18+) instead.
- **Rule:** CNUMR BP (avoid heavy libraries for one function; use native APIs)
- **Verification:** confirmed by review — axios 0.27.2 is used only by the coordonnees() helper (line 9) whose result is never read, so the dependency is removable.

### GREEN-13 · 🟡 Minor · Trip list loads every trip with no LIMIT and filters in memory

- **Extract** · [`routes/trajets.js:17`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L17)

  ```js
  const sql = "SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +
  ```
- **Finding:** All matching trips come back at once, with no LIMIT. The price and seat filters run in JS after the fetch (line 23). The LIKE with a leading % cannot use an index. m.email is loaded but the view never shows it.
- **Fix:**

  ```js
  const sql = "SELECT t.id, t.depart, t.arrivee, t.date, t.prix, t.places, m.prenom, m.telephone, m.avatar " +
    "FROM trajets t JOIN membres m ON m.id = t.conducteur_id WHERE t.depart LIKE ? ORDER BY t.date LIMIT 50";
  db.all(sql, ["%" + ville + "%"], async function (err, lignes) {
  ```

  Bind the search value as a parameter, add the price and seat filters as SQL conditions, and add OFFSET for the next page. This also removes the eval on line 23.
- **Rule:** CNUMR BP (paginate lists; filter in the database, not in memory)
- **Verification:** confirmed by review — The query has no LIMIT, the price and seat filters run in memory via eval, and m.email is selected but index.ejs never displays it.

### GREEN-14 · 🟡 Minor · moment.js (about 60 kB) imported for a single date format

- **Extract** · [`routes/trajets.js:27`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/routes/trajets.js#L27)

  ```js
  trajet.dateLisible = moment(trajet.date).format("dddd D MMMM [à] HH[h]mm");
  ```
- **Finding:** moment is a large dependency for one formatting call. It also carries known vulnerabilities (see npm audit). Node's built-in Intl does the same job.
- **Fix:**

  ```js
  trajet.dateLisible = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(trajet.date));
  ```

  Remove line 3 and the moment entry in package.json. The output format differs slightly from the old one, so check the rendered text.
- **Rule:** CNUMR BP (avoid heavy libraries for one function; use native APIs)
- **Verification:** confirmed by review — moment is pinned at 2.29.3 in package.json and used only for this one format call on line 27; Intl would replace it, with a slightly different output.

### GREEN-15 · 🟡 Minor · Static files served without a max-age cache header

- **Extract** · [`server.js:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L12)

  ```js
  app.use(express.static(__dirname));
  ```
- **Finding:** With no maxAge, the browser revalidates the 6.3 MB of images and CSS on every visit. Each file costs a round trip even when unchanged. Use a cache lifetime for the static assets.
- **Fix:**

  ```js
  app.use("/public", express.static(path.join(__dirname, "public"), { maxAge: "1d" }));
  ```

  Set a longer lifetime if assets get versioned file names. Note that this line also serves the whole project folder, which the security axis covers.
- **Rule:** RGESN (HTTP cache for static resources)
- **Verification:** confirmed by review — Without maxAge, express.static sends max-age=0 with ETag, so assets are revalidated on each visit. The proposed fix keeps serving __dirname, so it is corrected to mount only public/ with the /public prefix used by the views.

### GREEN-16 · 🟡 Minor · No response compression on the Express server

- **Extract** · [`server.js:12`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/server.js#L12)

  ```js
  app.use(express.static(__dirname));
  ```
- **Finding:** HTML, CSS and JS are sent uncompressed. Their size is small here (about 1 to 2 kB each), so the gain is modest. No compression middleware or proxy setting was found.
- **Fix:**

  ```js
  const compression = require("compression");
  app.use(compression());
  ```

  Place app.use(compression()) before the static middleware on line 12. Run npm install compression first.

  > ⚠️ **New dependency:** this fix adds `compression` to the project.
- **Rule:** RGESN (compress text resources: gzip or brotli)
- **Verification:** confirmed by review — No compression middleware is present in server.js or package.json, and the EJS HTML and CSS/JS responses are uncompressed. The gain is small, as the finding itself says, so minor is right.

### GREEN-17 · 🟡 Minor · Avatars in the trip list lack width, height and lazy loading

- **Extract** · [`views/index.ejs:25`](https://github.com/RoxaneGall/audit-finale/blob/b2d17d7e7a46486c75c47cd8ca1350858c561af0/views/index.ejs#L25)

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
  ```
- **Finding:** Each list avatar has no width/height and no loading="lazy". Images further down the list load at once, and the layout may shift while they load.
- **Fix:**

  ```html
  <img src="/public/img/avatars/<%= t.avatar %>" class="avatar" loading="lazy" alt="">
  ```

  Use this with or instead of the WebP change in the avatar finding above.
- **Rule:** RGESN (lazy loading of images below the fold; set image dimensions)
- **Verification:** confirmed by review — No loading="lazy" on line 25 is a valid minor point, but the layout-shift claim is wrong because style.css:38-42 already fixes .avatar at 48×48px.

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.


### Agent summaries

<details><summary>Accessibility</summary>

The accessibility audit is done. I recorded 20 findings: 8 major, 11 minor and 1 minor good-practice item, all from the templates, the stylesheet and `carte.js`.

**What I examined:** `views/index.ejs`, `views/trajet.ejs`, both partials, `public/css/style.css`, `public/js/carte.js`, `public/img/logo.svg`, and the routes that render these views (`routes/trajets.js`, `routes/compte.js`) to see which template states are reachable. I checked each pre-scan item in the file before reporting it.

**Main issues:**
- **Forms:** the search field has only a placeholder, and the filter select has no label (both on `index.ejs`).
- **Login error:** the error is an empty red bar with no text and no `role="alert"`.
- **Reserve action:** the main booking action on the trip page is an `<a href="#">` with an `onclick`, not a button.
- **Seat availability:** shown only by green and red dots, with no text and no live region. The script also refreshes it every 2 s with no pause control.
- **Page level:** no `lang` on `<html>`, the same title on both pages, icon-only header links with no name, and no skip link.
- **Keyboard focus:** the stylesheet removes the focus outline on all links and buttons.
- **Contrast:** the grey trip details text is 2.38:1 on white, and the white text on the "Réserver" button is 2.10:1.

**Pre-scan items I did not report as written:**
- The `.bouton` contrast failure is reported on `style.css` line 68 (the background line that the fix changes), not line 69.
- The green place dot is about 2.8:1 on white. I put this in the colour finding's description rather than as a separate non-text contrast finding.

**Not verified (needs a browser or screen reader):**
- Whether the header icon links and the other small controls reach 24×24 px (WCAG 2.5.8).
- Whether the hero image and the avatars match their alt text. I could not see the images.
- Whether the focus lost on the full-page reload after a booking is noticeable in practice.
- Whether the map iframe and the Leaflet map on the trip page are reachable by keyboard.

**Outside my axis, not reported:** `trajet.ejs` line 22 prints comment text unescaped (`<%- c.texte %>`), and `routes/trajets.js` line 23 runs `eval` on a query parameter. Both are security issues for the security agent.

</details>

<details><summary>Security</summary>

I reported 25 findings: 8 critical, 11 major and 6 minor. Nothing was run, so the exploit paths below are established from code reading only.

**What I examined:** `server.js`, `db.js`, `routes/compte.js`, `routes/trajets.js`, all the EJS views and partials, `public/js/carte.js`, `package.json`, `.gitignore`, `.gitattributes`, `.env` and `README.md`. I also grepped the repo for `eval`, `<%-`, `Math.random`, `sha1` and similar calls to confirm there were no other occurrences.

**Critical findings:**
- A live geocoding API key is committed in `.env`. gitleaks flagged only line 2 (the session secret), so it missed this one.
- The SQL injection on the city search (`routes/trajets.js:18`).
- `eval` on the `filtre` query parameter (`routes/trajets.js:23`), which allows server-side code execution.
- Stored XSS from comments printed with `<%- %>` (`views/trajet.ejs:22`).
- Any logged-in member can edit another member's profile (`routes/compte.js:28`).
- The whole project root is served statically, which exposes `covoit.db` (`server.js:12`).
- Passwords are stored as unsalted SHA-1.

**Could not verify without running the code:**
- Whether `covoit.db` exists in the deployed folder and is downloadable. The exposure is established from the static-serving line, not from a request.
- Whether `.env` is actually tracked by git. I can only infer this from `.gitignore` and the gitleaks hit; I could not run `git ls-files`.
- The SRI hash I gave for `leaflet.js` 1.9.4 comes from memory. It must be checked against the official download page before use. I gave no hash for Font Awesome.
- The reset flow: the token is stored but no route consumes it. I did not report the missing reset route as a functional issue.
- `ejs` is rated critical by npm audit, but I rated it major because the code never passes user-controlled render options. This judgement should be confirmed.

**Not reported:** transitive vulnerable packages (`request`, `tar`, `form-data`) because the rules ask for direct dependencies only. The `/api/reserver/` call in `carte.js` targets a route that does not exist; that is a functional issue for another axis.

</details>

<details><summary>Green IT</summary>

The Green IT audit is complete: 17 findings are recorded (3 critical, 5 major, 9 minor). The rule references are descriptive labels such as "RGESN (reduce the weight of images)", not numbered criteria, because I could not check the exact numbers against the referential here. Please map them to the official numbers before publishing.

**What I examined:** `server.js`, `db.js`, `routes/trajets.js`, `routes/compte.js`, `package.json`, `public/js/carte.js`, `public/css/style.css`, `views/index.ejs`, `views/trajet.ejs`, `views/partials/entete.ejs` and `pied.ejs`, plus the image sizes and the inventory facts. Each lead from the facts was checked in the code.

**Main problems, in order of impact:**
- **Home page:** a 3.25 MB PNG hero, plus avatars of 700 px shown at 48 px.
- **Trip page:** a 700 px avatar with no CSS rule, and an eager OpenStreetMap iframe.
- **Every page:** the Leaflet library, for a map that is always hidden, and the full Font Awesome CSS, for two icons.
- **Trip page:** a 2-second polling loop that never stops.
- **Home page request path:** one external geocoding call per trip, and its result is never read by any view.
- **Server:** the session store keeps an entry per visitor with no expiry.

**Leads I checked and did not report:**
- `ejs` is not imported in the code, but Express loads it as the view engine, so it is in use.
- `ejs`, `dotenv` and `express-session` are used.
- No CI, Docker or build step exists, so there is nothing to report on those axes.

**Good practices already in place:**
- System fonts only, with no web font to download.
- The logo is an SVG with explicit dimensions.
- `/api/places/:id` returns only the seat count.
- Queries are parameterised, except the search filter.
- Static files do get ETag and conditional requests.

**Out of my axis, for the other agents:**
- `eval(req.query.filtre)` in `routes/trajets.js:23`, and the concatenated `LIKE` search.
- The gitleaks hit in `.env`.
- `httpOnly: false` and `secure: false` on the session cookie.
- `express.static(__dirname)` serves `server.js` and `.env`.
- `moment` never sets the French locale, so day names are probably in English.

**Could not verify without running the app:**
- The real download size of Leaflet and Font Awesome, since the inventory gives no size for them.
- Whether Leaflet requests map tiles while its container is hidden.
- The real latency of the geocoding calls.
- Memory growth of the session store under real traffic.
- The rendered size of `campus.png` at each screen width.
- The absence of a lockfile, which affects reproducible builds but not the eco-design axis.

</details>

### Cost of the audit

80 model requests in 262 s: 921,552 input tokens (including 601,594 read from the cache) and 171,815 output tokens.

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
