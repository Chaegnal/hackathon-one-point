# Audit report — audit-01-vitrine

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-01-vitrine` (commit `a56095f`) — 21 files.  
> Generated on 2026-12-04 at 14:41 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 1 | 20 | 12 | **33** |
| Security | 4 | 13 | 9 | **26** |
| Green IT | 1 | 11 | 5 | **17** |
| **Total** | **6** | **44** | **26** | **76** |

The site is not safe to run as is: secrets ship to every browser, the volunteer area has no server-side check, and a search term can run script. Keyboard users cannot reach the mobile menu, and the gallery alone downloads over 10 MB per visit.

**Where to start:**

1. Rotate the exposed Brevo API key and remove the volunteer password from config.js (SEC-02, SEC-03, SEC-19).
2. Escape the ?q= search term and API titles before writing them as HTML (SEC-04, SEC-13).
3. Enforce volunteer access on the server instead of a browser flag (SEC-01).
4. Make the mobile menu button a real keyboard-operable button (A11Y-01).
5. Convert gallery photos to compressed JPEG or WebP sized for display (GREEN-01).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🔴 Critical | Mobile menu button is a clickable div, unusable by keyboard | `index.html:19` |
| A11Y-02 | 🟠 Major | Google Maps iframe has no title | `contact.html:32` |
| A11Y-03 | 🟠 Major | Focus outline removed on every element | `css/style.css:15` |
| A11Y-04 | 🟠 Major | Subscribe button text contrast 2.03:1 | `css/style.css:101` |
| A11Y-05 | 🟠 Major | Live scores text contrast 2.32:1 | `css/style.css:143` |
| A11Y-06 | 🟠 Major | Field placeholder text contrast 1.61:1 | `css/style.css:181` |
| A11Y-07 | 🟠 Major | Footer legal text contrast about 1.7:1 | `css/style.css:239` |
| A11Y-08 | 🟠 Major | Gallery photos have no alt text | `galerie.html:28` |
| A11Y-09 | 🟠 Major | Page language attribute missing on home page | `index.html:2` |
| A11Y-10 | 🟠 Major | Zoom blocked by viewport meta tag | `index.html:5` |
| A11Y-11 | 🟠 Major | Logo link has no accessible name | `index.html:18` |
| A11Y-12 | 🟠 Major | Autoplaying hero video has no pause control | `index.html:31` |
| A11Y-13 | 🟠 Major | Search result message not announced to screen readers | `index.html:47` |
| A11Y-14 | 🟠 Major | Carousel arrows are clickable divs, unusable by keyboard | `index.html:50` |
| A11Y-15 | 🟠 Major | Match table headers not declared as table headers | `index.html:60` |
| A11Y-16 | 🟠 Major | Registration page declared as English | `inscription.html:2` |
| A11Y-17 | 🟠 Major | Required fields marked by red color only | `inscription.html:28` |
| A11Y-18 | 🟠 Major | Form fields labelled only by placeholders | `inscription.html:33` |
| A11Y-19 | 🟠 Major | Registration message not announced to screen readers | `inscription.html:62` |
| A11Y-20 | 🟠 Major | Empty required fields flagged by border color only | `js/inscription.js:19` |
| A11Y-21 | 🟠 Major | Score refresh every 2 s has no pause control | `js/main.js:105` |
| A11Y-22 | 🟡 Minor | No skip link on contact page | `contact.html:11` |
| A11Y-23 | 🟡 Minor | Name and email fields lack autocomplete | `contact.html:39` |
| A11Y-24 | 🟡 Minor | Card hover motion ignores reduced-motion preference | `css/style.css:159` |
| A11Y-25 | 🟡 Minor | Footer legal text set at 12px | `css/style.css:238` |
| A11Y-26 | 🟡 Minor | No skip link on gallery page | `galerie.html:11` |
| A11Y-27 | 🟡 Minor | Link opens a new tab without saying so | `galerie.html:38` |
| A11Y-28 | 🟡 Minor | No skip link on home page | `index.html:17` |
| A11Y-29 | 🟡 Minor | Second h1 on home page | `index.html:40` |
| A11Y-30 | 🟡 Minor | Heading levels skipped on home page | `index.html:57` |
| A11Y-31 | 🟡 Minor | Repeated "En savoir plus" links with no context | `index.html:76` |
| A11Y-32 | 🟡 Minor | No skip link on registration page | `inscription.html:14` |
| A11Y-33 | 🟡 Minor | Name field lacks autocomplete on registration form | `inscription.html:33` |
| SEC-01 | 🔴 Critical | Volunteer access decided only in the browser, and forgeable | `js/admin.js:6` |
| SEC-02 | 🔴 Critical | Brevo API key hardcoded in client-side JavaScript | `js/config.js:5` |
| SEC-03 | 🔴 Critical | Volunteer password stored in plain text in public JavaScript | `js/config.js:9` |
| SEC-04 | 🔴 Critical | DOM XSS: search term from the URL written with innerHTML | `js/main.js:27` |
| SEC-05 | 🟠 Major | Contact form posts name, e-mail and message over plain HTTP | `contact.html:37` |
| SEC-06 | 🟠 Major | Registration page loads jQuery 3.4.1 from CDN without SRI | `index.html:11` |
| SEC-07 | 🟠 Major | Lodash 4.17.15 loaded from CDN without SRI | `index.html:13` |
| SEC-08 | 🟠 Major | Moment 2.29.1 loaded from CDN without SRI | `index.html:14` |
| SEC-09 | 🟠 Major | Registration page loads jQuery 3.4.1 from CDN without SRI | `inscription.html:10` |
| SEC-10 | 🟠 Major | Moment 2.29.1 loaded from CDN without SRI on the form page | `inscription.html:11` |
| SEC-11 | 🟠 Major | Personal and health data sent to the API over plain HTTP | `js/config.js:3` |
| SEC-12 | 🟠 Major | Full registration data, including health notes, logged to the browser console | `js/inscription.js:23` |
| SEC-13 | 🟠 Major | Carousel title and image URL inserted as HTML with jQuery .html() | `js/main.js:67` |
| SEC-14 | 🟠 Major | Site served only over HTTP, no TLS | `nginx.conf:2` |
| SEC-15 | 🟠 Major | No security headers (CSP, nosniff, frame and referrer policy) | `nginx.conf:11` |
| SEC-16 | 🟠 Major | Vulnerable lodash 4.17.15 declared in package.json | `package.json:11` |
| SEC-17 | 🟠 Major | Vulnerable moment 2.29.1 declared in package.json | `package.json:12` |
| SEC-18 | 🟡 Minor | Unused Bootstrap 3.3.7 JavaScript loaded from CDN | `index.html:12` |
| SEC-19 | 🟡 Minor | Google Maps key hardcoded and shipped to all visitors | `js/config.js:4` |
| SEC-20 | 🟡 Minor | nginx version shown in every response | `nginx.conf:8` |
| SEC-21 | 🟡 Minor | Directory listing enabled | `nginx.conf:9` |
| SEC-22 | 🟡 Minor | Open CORS policy on the whole static site | `nginx.conf:12` |
| SEC-23 | 🟡 Minor | Dev server exposes the whole project on all network interfaces | `package.json:6` |
| SEC-24 | 🟡 Minor | Deprecated, vulnerable bootstrap 3.3.7 declared in package.json | `package.json:9` |
| SEC-25 | 🟡 Minor | Deprecated, vulnerable jquery 3.4.1 declared in package.json | `package.json:10` |
| SEC-26 | 🟡 Minor | No lockfile, so installs can pull different dependency versions | `package.json:15` |
| GREEN-01 | 🔴 Critical | Gallery photos are 2.1–2.8 MB PNG files each (10.9 MB per visit) | `galerie.html:28` |
| GREEN-02 | 🟠 Major | Google Maps iframe loaded with the page, not on demand | `contact.html:32` |
| GREEN-03 | 🟠 Major | Google Fonts: four families loaded on every page, repeated on four pages | `index.html:8` |
| GREEN-04 | 🟠 Major | Full Bootstrap 3 CSS and JS loaded for one .container class | `index.html:9` |
| GREEN-05 | 🟠 Major | jQuery loaded on the home page for one .html() call | `index.html:11` |
| GREEN-06 | 🟠 Major | Lodash loaded on every home page for three array helpers | `index.html:13` |
| GREEN-07 | 🟠 Major | Moment.js with all locales loaded for one date format | `index.html:14` |
| GREEN-08 | 🟠 Major | Logo is an 800×800 PNG of 858 kB shown at 56 px, on every page | `index.html:18` |
| GREEN-09 | 🟠 Major | 4K hero video autoplays on the home page, with no poster or preload control | `index.html:31` |
| GREEN-10 | 🟠 Major | Same API list fetched once per category (five identical requests) | `js/main.js:34` |
| GREEN-11 | 🟠 Major | Scores polled every 2 seconds forever, even in hidden tabs | `js/main.js:105` |
| GREEN-12 | 🟠 Major | Images served with Cache-Control no-store, so they reload on every visit | `nginx.conf:17` |
| GREEN-13 | 🟡 Minor | Gallery images have no dimensions and load eagerly | `galerie.html:28` |
| GREEN-14 | 🟡 Minor | Dead carousel script still loaded on every home page | `index.html:97` |
| GREEN-15 | 🟡 Minor | Scroll listener runs unthrottled and reads layout for each card | `js/main.js:96` |
| GREEN-16 | 🟡 Minor | gzip turned off: HTML, CSS and JS sent uncompressed | `nginx.conf:20` |
| GREEN-17 | 🟡 Minor | npm runtime dependencies never used: the site loads the same libraries from a CDN | `package.json:8` |

## Accessibility — 33 findings

### A11Y-01 · 🔴 Critical · Mobile menu button is a clickable div, unusable by keyboard

- **Extract** · [`index.html:19`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L19)

  ```html
  <div class="burger" onclick="basculerMenu()">☰</div>
  ```
- **Finding:** Below 700px the only way to reach the site menu is this div. It has no role, no tabindex, no name and no aria-expanded, so keyboard and screen reader users cannot open the menu.
- **Fix:**

  ```html
  <button type="button" class="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu" onclick="basculerMenu()">☰</button>
  ```

  Reset the button look in .burger (background none, border 0, padding 0), and set aria-expanded in basculerMenu() in js/main.js.
- **Rule:** RGAA 7.3 / WCAG 2.1.1
- **Verification:** confirmed by review — Below 700px style.css hides #menu and shows only the .burger div at line 19, which has no role, tabindex or name, so the menu cannot be opened by keyboard.

### A11Y-02 · 🟠 Major · Google Maps iframe has no title

- **Extract** · [`contact.html:32`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/contact.html#L32)

  ```html
  <iframe class="carte"
  ```
- **Finding:** The map iframe has no title, so screen reader users hear an unnamed frame and cannot tell what it shows.
- **Fix:**

  ```html
  <iframe class="carte" title="Carte d'accès au club, Montreuil"
  ```

  Keep the other attributes (src, width, height) on the following lines.
- **Rule:** RGAA 2.1 / WCAG 4.1.2
- **Verification:** confirmed by review — The iframe at lines 32-34 has no title attribute, and nothing else names it; the map is informative content, so the missing name is a real barrier.

### A11Y-03 · 🟠 Major · Focus outline removed on every element

- **Extract** · [`css/style.css:15`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/css/style.css#L15)

  ```css
  outline: none;
  ```
- **Finding:** The "*:focus" rule removes the focus outline on all links, buttons and fields, with no replacement. Keyboard users cannot see where they are on any page.
- **Fix:**

  ```css
  outline: 3px solid #1f6f43;
  ```

  Use this in "*:focus"; the green gives about 6:1 on white. Give the header links a light outline too, since green on the green header is hard to see.
- **Rule:** RGAA 10.7 / WCAG 2.4.7
- **Verification:** confirmed by review — Line 15 sets outline: none on *:focus and no other focus style exists in the CSS, so the focus indicator is removed everywhere.

### A11Y-04 · 🟠 Major · Subscribe button text contrast 2.03:1

- **Extract** · [`css/style.css:101`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/css/style.css#L101)

  ```css
  color: #fff;
  ```
- **Finding:** White text on the orange background (#f5a623) of .btn-secondaire is 2.03:1, below 4.5:1. It is the "Je m'inscris" call to action on the home page.
- **Fix:**

  ```css
  color: var(--texte);
  ```

  Dark text #222 on orange gives about 7.8:1.
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Verification:** confirmed by review — #fff on #f5a623 computes to about 2.03:1; the link is the "Je m'inscris" call to action at index.html:35. var(--texte) is defined in :root.

### A11Y-05 · 🟠 Major · Live scores text contrast 2.32:1

- **Extract** · [`css/style.css:143`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/css/style.css#L143)

  ```css
  color: #aaa;
  ```
- **Finding:** The scores text is #aaa on the white page background, 2.32:1, below 4.5:1 for 14.4px text. Users with low vision will struggle to read the scores.
- **Fix:**

  ```css
  color: #595959;
  ```

  #595959 on white gives about 7:1.
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Verification:** confirmed by review — #aaa on the white body background is about 2.3:1; .scores is used by index.html:69 at 14.4px, so it fails 4.5:1.

### A11Y-06 · 🟠 Major · Field placeholder text contrast 1.61:1

- **Extract** · [`css/style.css:181`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/css/style.css#L181)

  ```css
  color: #ccc;
  ```
- **Finding:** Placeholder text is #ccc on white, 1.61:1. On the registration form these placeholders are the only labels, including the date format hint, so they are hard to read.
- **Fix:**

  ```css
  color: #595959;
  ```

  #595959 on white gives about 7:1.
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Verification:** confirmed by review — #ccc placeholder on white is about 1.6:1, and inscription.html lines 33-49 use placeholders as the only labels for several inputs.

### A11Y-07 · 🟠 Major · Footer legal text contrast about 1.7:1

- **Extract** · [`css/style.css:239`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/css/style.css#L239)

  ```css
  color: #555;
  ```
- **Finding:** ".mentions" text #555 sits on the footer background #333 (.pied, style.css:233): about 1.7:1. The link at line 243 (#666 on #333) is about 2.2:1, also failing.
- **Fix:**

  ```css
  color: #ddd;
  ```

  Apply the same colour to .mentions a at line 243 (replace #666 with #ddd, underlined). #ddd on #333 gives about 9:1.
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Verification:** confirmed by review — .mentions (#555) sits in the .pied footer (#333) at index.html:93, about 1.7:1; the .mentions a link #666 is about 2.2:1, both failing.

### A11Y-08 · 🟠 Major · Gallery photos have no alt text

- **Extract** · [`galerie.html:28`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/galerie.html#L28)

  ```html
  <img src="img/galerie-1.png">
  ```
- **Finding:** The four season photos are the content of the page, and no text describes them. Screen reader users get only a file name, or nothing. Also lines 29 to 31.
- **Fix:**

  ```html
  <img src="img/galerie-1.png" alt="Photo 1 de la saison : décrire la scène">
  <img src="img/galerie-2.png" alt="Photo 2 de la saison : décrire la scène">
  <img src="img/galerie-3.png" alt="Photo 3 de la saison : décrire la scène">
  <img src="img/galerie-4.png" alt="Photo 4 de la saison : décrire la scène">
  ```

  Replace each placeholder with a short description of the photo, one per image.
- **Rule:** RGAA 1.1 / WCAG 1.1.1
- **Verification:** confirmed by review — The four season photos are the page's content, and nearby text does not describe them; lines 28-31 have no alt attribute.

### A11Y-09 · 🟠 Major · Page language attribute missing on home page

- **Extract** · [`index.html:2`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L2)

  ```html
  <html>
  ```
- **Finding:** The home page has no lang attribute, so screen readers may read the French content with the wrong voice and pronunciation.
- **Fix:**

  ```html
  <html lang="fr">
  ```
- **Rule:** RGAA 8.3 / WCAG 3.1.1
- **Verification:** confirmed by review — Line 2 is a bare &lt;html&gt; tag, while contact, galerie and admin declare lang="fr"; the attribute is indeed missing.

### A11Y-10 · 🟠 Major · Zoom blocked by viewport meta tag

- **Extract** · [`index.html:5`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L5)

  ```html
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  ```
- **Finding:** maximum-scale=1 and user-scalable=no stop low-vision users from zooming the home page. Other pages do not block zoom.
- **Fix:**

  ```html
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ```
- **Rule:** RGAA 10.4 / WCAG 1.4.4
- **Verification:** confirmed by review — Line 5 has maximum-scale=1 and user-scalable=no; the other pages use a plain width/initial-scale viewport, so zoom is blocked only here.

### A11Y-11 · 🟠 Major · Logo link has no accessible name

- **Extract** · [`index.html:18`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L18)

  ```html
  <a href="index.html"><img src="img/logo.png" class="logo"></a>
  ```
- **Finding:** The logo is the only content of this link and has no alt, so the link is announced with no name. The other pages give it the name "Club Omnisport des Tilleuls, accueil".
- **Fix:**

  ```html
  <a href="index.html"><img src="img/logo.png" alt="Club Omnisport des Tilleuls, accueil" class="logo"></a>
  ```
- **Rule:** RGAA 6.2 / WCAG 2.4.4
- **Verification:** confirmed by review — The logo link at line 18 has an img with no alt, and it is its only content; contact.html and galerie.html give the same logo an alt.

### A11Y-12 · 🟠 Major · Autoplaying hero video has no pause control

- **Extract** · [`index.html:31`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L31)

  ```html
  <video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" autoplay loop muted playsinline></video>
  ```
- **Finding:** The video plays on its own and loops forever, with no controls to pause or stop it. Users who are distracted or have vestibular disorders cannot stop the motion.
- **Fix:**

  ```html
  <video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" loop muted playsinline controls></video>
  ```

  Removing autoplay stops the motion on load; controls let the user play and pause it.
- **Rule:** RGAA 13.8 / WCAG 2.2.2
- **Verification:** confirmed by review — Line 31 has autoplay loop with no controls, and the video sits beside the hero text for longer than 5 seconds, so WCAG 2.2.2 applies with no pause control.

### A11Y-13 · 🟠 Major · Search result message not announced to screen readers

- **Extract** · [`index.html:47`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L47)

  ```html
  <p id="resultat-recherche"></p>
  ```
- **Finding:** js/main.js:27 writes the "N résultat(s)" message into this paragraph, but it has no live region. Screen reader users get no feedback on their search.
- **Fix:**

  ```html
  <p id="resultat-recherche" role="status"></p>
  ```
- **Rule:** RGAA 7.5 / WCAG 4.1.3
- **Verification:** confirmed by review — js/main.js:27 injects the result into #resultat-recherche, which has no role or aria-live attribute, so the update is not announced to screen readers.

### A11Y-14 · 🟠 Major · Carousel arrows are clickable divs, unusable by keyboard

- **Extract** · [`index.html:50`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L50)

  ```html
  <div class="fleche gauche" onclick="carrouselPrecedent()">‹</div>
  ```
- **Finding:** The previous and next arrows are divs with onclick only. They cannot be reached or activated by keyboard, and have no name. Also line 52 (next arrow).
- **Fix:**

  ```html
  <button type="button" class="fleche gauche" aria-label="Actualité précédente" onclick="carrouselPrecedent()">‹</button>
  ```

  Reset the button look in .fleche. Use the same pattern for the arrow at line 52 with "Actualité suivante".
- **Rule:** RGAA 7.3 / WCAG 2.1.1
- **Verification:** confirmed by review — Both carousel arrows (lines 50 and 52) are divs with onclick only, with no name and no keyboard access; the carousel is secondary since articles are also listed below, so major.

### A11Y-15 · 🟠 Major · Match table headers not declared as table headers

- **Extract** · [`index.html:60`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L60)

  ```html
  <td><b>Date</b></td>
  ```
- **Finding:** The column titles of the "Prochains matchs" table are bold td cells, not th. Screen readers do not link cells to their headers. The table also has no caption (RGAA 5.4). Also lines 61-63.
- **Fix:**

  ```html
  <th scope="col">Date</th>
  ```

  Use th scope="col" for the other three titles, and add <caption>Prochains matchs</caption> under the table tag.
- **Rule:** RGAA 5.6 / WCAG 1.3.1
- **Verification:** confirmed by review — The match table's column titles at lines 60-63 are bold td cells, not th, and the table has no caption, so headers are not associated with data cells.

### A11Y-16 · 🟠 Major · Registration page declared as English

- **Extract** · [`inscription.html:2`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/inscription.html#L2)

  ```html
  <html lang="en">
  ```
- **Finding:** The page is written in French but declares lang="en". Screen readers will pronounce the whole form with English rules.
- **Fix:**

  ```html
  <html lang="fr">
  ```
- **Rule:** RGAA 8.3 / WCAG 3.1.1
- **Verification:** confirmed by review — Line 2 declares lang="en" on a page whose content is in French, so screen readers use English pronunciation.

### A11Y-17 · 🟠 Major · Required fields marked by red color only

- **Extract** · [`inscription.html:28`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/inscription.html#L28)

  ```html
  <p>Les champs en <span class="rouge">rouge</span> sont obligatoires.</p>
  ```
- **Finding:** Required fields are shown only by a red border (style.css:189), and the text says "en rouge". Colour-blind users and screen reader users cannot tell which fields are required.
- **Fix:**

  ```html
      <p>Les champs marqués d'un astérisque (*) sont obligatoires.</p>

  <!-- Each required field: add the asterisk to its visible label and aria-required, e.g. -->
          <label for="inscription-nom">Nom *</label>
          <input type="text" id="inscription-nom" name="nom" class="obligatoire" aria-required="true">
  ```

  Add "*" to each required label, and aria-required="true" to each required field.
- **Rule:** RGAA 3.1 / WCAG 1.4.1
- **Verification:** confirmed by review — Required status is conveyed only by the red border (style.css line 189) and the word "rouge"; no asterisk or aria-required exists on the fields.

### A11Y-18 · 🟠 Major · Form fields labelled only by placeholders

- **Extract** · [`inscription.html:33`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/inscription.html#L33)

  ```html
  <input type="text" name="nom" placeholder="Nom" class="obligatoire">
  ```
- **Finding:** Name, first name, birth date, email, phone and address fields have no label, only a placeholder that vanishes when typing. Also lines 34, 35, 47, 48 and 49.
- **Fix:**

  ```html
  <label for="inscription-nom">Nom</label>
  <input type="text" id="inscription-nom" name="nom" class="obligatoire">
  ```

  Add a visible label with a matching id to every field. Keep the placeholder only as an example, such as the date format.
- **Rule:** RGAA 11.1 / WCAG 1.3.1 and 3.3.2
- **Verification:** confirmed by review — Fields at lines 33-35, 47-49 have only placeholders and no label element or aria-label; the placeholder disappears on typing.

### A11Y-19 · 🟠 Major · Registration message not announced to screen readers

- **Extract** · [`inscription.html:62`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/inscription.html#L62)

  ```html
  <p id="message-formulaire"></p>
  ```
- **Finding:** js/inscription.js writes the success or error message here after submit, but the paragraph has no live region. Screen reader users get no result of their submission.
- **Fix:**

  ```html
  <p id="message-formulaire" role="status"></p>
  ```
- **Rule:** RGAA 7.5 / WCAG 4.1.3
- **Verification:** confirmed by review — js/inscription.js sets the result with .text() after fetch on the empty #message-formulaire paragraph, which has no role or aria-live, so the result is not announced.

### A11Y-20 · 🟠 Major · Empty required fields flagged by border color only

- **Extract** · [`js/inscription.js:19`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/js/inscription.js#L19)

  ```js
  $(".obligatoire").css("border-color", "#d0021b");
  ```
- **Finding:** On a failed submit, the only feedback is a red border. No text says what is missing, and focus does not move to the first empty field. Screen reader users get nothing.
- **Fix:**

  ```js
  $(".obligatoire").css("border-color", "#d0021b");
  $("#message-formulaire").text("Certains champs obligatoires sont vides. Complétez-les puis réessayez.");
  $(".obligatoire").filter(function () { return !this.value; }).first().trigger("focus");
  ```

  The message is read through the role="status" added to #message-formulaire in inscription.html.
- **Rule:** RGAA 11.10 / WCAG 3.3.1
- **Verification:** confirmed by review — On failed submit only the border color changes (line 19); no text is written and focus is not moved. The #message-formulaire <p> at inscription.html:62 has no role, so the fix's text is not announced without the HTML role="status" it relies on.

### A11Y-21 · 🟠 Major · Score refresh every 2 s has no pause control

- **Extract** · [`js/main.js:105`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/js/main.js#L105)

  ```js
  setInterval(rafraichirScores, CONFIG.rafraichissementScores);
  ```
- **Finding:** The live scores text in index.html (line 69) is replaced every 2 seconds, with no way to pause it. Adding aria-live would make screen readers repeat it constantly, so a pause control is needed.
- **Fix:**

  ```js
  var minuteurScores = setInterval(rafraichirScores, CONFIG.rafraichissementScores);
  document.getElementById("pause-scores").addEventListener("click", function (e) {
    var enPause = e.currentTarget.getAttribute("aria-pressed") === "true";
    if (enPause) minuteurScores = setInterval(rafraichirScores, CONFIG.rafraichissementScores);
    else clearInterval(minuteurScores);
    e.currentTarget.setAttribute("aria-pressed", String(!enPause));
  });
  ```

  Add <button type="button" id="pause-scores" aria-pressed="false">Mettre en pause les scores</button> after line 69 of index.html.
- **Rule:** RGAA 13.8 / WCAG 2.2.2
- **Verification:** confirmed by review — The scores paragraph is refreshed every 2 s by setInterval, and no pause control exists anywhere in the repo (no "pause" match, no aria-live).

### A11Y-22 · 🟡 Minor · No skip link on contact page

- **Extract** · [`contact.html:11`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/contact.html#L11)

  ```html
  <header class="entete">
  ```
- **Finding:** The header menu comes before the main content and there is no skip link to reach the form directly.
- **Fix:**

  ```html
    <a href="#contenu" class="sr-only">Aller au contenu</a>
    <header class="entete">
    ...
    <main class="container" id="contenu">

  /* css/style.css, after .sr-only */
  .sr-only:focus {
    position: static;
    width: auto;
    height: auto;
    margin: 0;
    overflow: visible;
    clip: auto;
    white-space: normal;
    padding: 0.5rem 1rem;
    background: #fff;
    color: #000;
  }
  ```

  Add id="contenu" to the main tag, and make .sr-only visible on focus in css/style.css.
- **Rule:** RGAA 12.7 / WCAG 2.4.1
- **Verification:** confirmed by review — Checked contact.html: no skip link precedes the header, and the header has four nav links before <main>. The sr-only class in style.css has no :focus rule, so the proposed link would stay invisible when focused.

### A11Y-23 · 🟡 Minor · Name and email fields lack autocomplete

- **Extract** · [`contact.html:39`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/contact.html#L39)

  ```html
  <input type="text" id="contact-nom" name="nom">
  ```
- **Finding:** Personal data fields cannot be filled in by the browser. Also line 41, the email field, which needs autocomplete="email".
- **Fix:**

  ```html
  <input type="text" id="contact-nom" name="nom" autocomplete="name">
  <label for="contact-email">E-mail</label>
  <input type="email" id="contact-email" name="email" autocomplete="email">
  ```

  On line 41, add autocomplete="email" to the email input.
- **Rule:** RGAA 11.13 / WCAG 1.3.5
- **Verification:** confirmed by review — Inputs at lines 39 and 41 have no autocomplete attribute, confirmed in the file; the proposed fix only covers line 39, so the email line is added to the fix.

### A11Y-24 · 🟡 Minor · Card hover motion ignores reduced-motion preference

- **Extract** · [`css/style.css:159`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/css/style.css#L159)

  ```css
  transition: transform 0.2s;
  ```
- **Finding:** Section cards move up on hover with a transition, and no prefers-reduced-motion rule turns it off for users sensitive to motion.
- **Fix:**

  ```css
  @media (prefers-reduced-motion: reduce) {
    .section-carte, .section-carte:hover { transition: none; transform: none; }
  }
  ```
- **Rule:** Good practice (no WCAG criterion)
- **Verification:** confirmed by review — .section-carte has a transform transition on hover (lines 159-163) and no prefers-reduced-motion rule exists anywhere in the CSS; the proposed media query is valid.

### A11Y-25 · 🟡 Minor · Footer legal text set at 12px

- **Extract** · [`css/style.css:238`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/css/style.css#L238)

  ```css
  font-size: 0.75rem;
  ```
- **Finding:** The legal line is 12px, which is hard to read for users with low vision. Use at least 14px.
- **Fix:**

  ```css
  font-size: 0.875rem;
  ```
- **Rule:** Good practice (no WCAG criterion)
- **Verification:** confirmed by review — .mentions sets font-size 0.75rem (12px) on the footer legal line at index.html:93, a minor readability deviation as the finding states.

### A11Y-26 · 🟡 Minor · No skip link on gallery page

- **Extract** · [`galerie.html:11`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/galerie.html#L11)

  ```html
  <header class="entete">
  ```
- **Finding:** The header menu comes before the gallery and there is no skip link to jump to the main content.
- **Fix:**

  ```html
  <a href="#contenu" class="skip-link">Aller au contenu</a>
  <header class="entete">
  ```

  Add id="contenu" to the main tag, and make .sr-only visible on focus in css/style.css.
- **Rule:** RGAA 12.7 / WCAG 2.4.1
- **Verification:** confirmed by review — Checked galerie.html: the header with four nav links precedes main, with no skip link. The .sr-only class has no :focus rule, so the proposed link would stay invisible on focus.

### A11Y-27 · 🟡 Minor · Link opens a new tab without saying so

- **Extract** · [`galerie.html:38`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/galerie.html#L38)

  ```html
  <a href="https://www.facebook.com/" target="_blank">Toutes les photos sur notre page Facebook</a>
  ```
- **Finding:** The link opens a new tab, and its text does not say so. Screen reader and some low-vision users are surprised by the context change.
- **Fix:**

  ```html
  <a href="https://www.facebook.com/" target="_blank">Toutes les photos sur notre page Facebook (nouvel onglet)</a>
  ```
- **Rule:** Good practice (no WCAG criterion)
- **Verification:** confirmed by review — Line 38 has target="_blank" with link text that does not mention the new tab; a minor deviation with no WCAG criterion.

### A11Y-28 · 🟡 Minor · No skip link on home page

- **Extract** · [`index.html:17`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L17)

  ```html
  <header class="entete">
  ```
- **Finding:** The four-link menu and the hero come before the main content, and there is no link to skip them. Keyboard users must tab through every block on each visit.
- **Fix:**

  ```html
  <a href="#contenu" class="sr-only">Aller au contenu</a>
  ```

  Add id="contenu" to the main tag, and a rule ".sr-only:focus { position: static; width: auto; height: auto; clip: auto; }" so the link shows on focus.
- **Rule:** RGAA 12.7 / WCAG 2.4.1
- **Verification:** confirmed by review — No skip link exists before the header menu and hero; the main element at line 39 has no id, so keyboard users must tab through the menu on each visit.

### A11Y-29 · 🟡 Minor · Second h1 on home page

- **Extract** · [`index.html:40`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L40)

  ```html
  <h1>Actualités du club</h1>
  ```
- **Finding:** The page has two h1 elements: the hero title at line 33 and this one. A page should have a single h1 that names its main topic.
- **Fix:**

  ```html
  <h2>Actualités du club</h2>
  ```

  Then shift the headings below by one level (see line 57).
- **Rule:** RGAA 9.1 / WCAG 1.3.1
- **Verification:** confirmed by review — The page has h1 at line 33 (hero) and h1 at line 40, so two h1 elements exist; a minor structural deviation.

### A11Y-30 · 🟡 Minor · Heading levels skipped on home page

- **Extract** · [`index.html:57`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L57)

  ```html
  <h3>Prochains matchs</h3>
  ```
- **Finding:** The outline jumps from h1 to h3, skipping h2. Also at line 74, where h3 is followed by h5. Screen reader users navigating by headings get a wrong structure.
- **Fix:**

  ```html
  <h2>Prochains matchs</h2>
  ```

  Use h3 for the section names (lines 74, 79, 84) and h4 for the news titles built in js/main.js:53.
- **Rule:** RGAA 9.1 / WCAG 1.3.1
- **Verification:** confirmed by review — The outline goes from h1 (line 40) to h3 at line 57, and from h3 (line 71) to h5 at line 74; levels are skipped as stated.

### A11Y-31 · 🟡 Minor · Repeated "En savoir plus" links with no context

- **Extract** · [`index.html:76`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L76)

  ```html
  <a href="contact.html">En savoir plus</a>
  ```
- **Finding:** Three links read "En savoir plus" and go to the same page. Out of context, users cannot tell which section each one is about. Also lines 81 and 86.
- **Fix:**

  ```html
  <a href="contact.html">En savoir plus<span class="sr-only"> sur la section Basket</span></a>
  ```

  Give each card its own section name in the sr-only span (Handball, Volley-ball on lines 81 and 86).
- **Rule:** RGAA 6.1 / WCAG 2.4.4
- **Verification:** confirmed by review — Three identical "En savoir plus" links at lines 76, 81 and 86 all point to contact.html with no section context in the link text.

### A11Y-32 · 🟡 Minor · No skip link on registration page

- **Extract** · [`inscription.html:14`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/inscription.html#L14)

  ```html
  <header class="entete">
  ```
- **Finding:** The header menu comes before the registration form and there is no skip link to reach it directly.
- **Fix:**

  ```html
    <a href="#contenu" class="sr-only">Aller au contenu</a>   (insert before line 14, after <body>)

    <main id="contenu" class="container">   (replace line 26)

  /* css/style.css: make the skip link visible when focused */
  .sr-only:focus {
    position: static;
    width: auto;
    height: auto;
    margin: 0;
    overflow: visible;
    clip: auto;
    white-space: normal;
  }
  ```

  Add id="contenu" to the main tag, and make .sr-only visible on focus in css/style.css.
- **Rule:** RGAA 12.7 / WCAG 2.4.1
- **Verification:** confirmed by review — The page has no skip link before the header nav, and main (line 26) has no id to target; the proposed .sr-only link would stay invisible on focus.

### A11Y-33 · 🟡 Minor · Name field lacks autocomplete on registration form

- **Extract** · [`inscription.html:33`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/inscription.html#L33)

  ```html
  <input type="text" name="nom" placeholder="Nom" class="obligatoire">
  ```
- **Finding:** Personal data fields have no autocomplete, so users must retype them. Also lines 34 (given-name), 35 (bday), 47 (email), 48 (tel) and 49 (street-address).
- **Fix:**

  ```html
  <input type="text" name="nom" placeholder="Nom" class="obligatoire" autocomplete="family-name">
  ```

  Add the matching autocomplete value on each personal data field listed above.
- **Rule:** RGAA 11.13 / WCAG 1.3.5
- **Verification:** confirmed by review — The personal data inputs (name, first name, birth date, email, phone, address) carry no autocomplete attribute, as the grep and file read show.

## Security — 26 findings

### SEC-01 · 🔴 Critical · Volunteer access decided only in the browser, and forgeable

- **Extract** · [`js/admin.js:6`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/js/admin.js#L6)

  ```js
  if (saisie === CONFIG.motDePasseBenevoles) {
  ```
- **Finding:** The check runs in the browser and the result is kept in localStorage ("benevole"). Anyone can set that flag in the console and open the dashboard. No server check exists.
- **Fix:** Move the login to the API: verify the password there, set an HttpOnly, Secure, SameSite session cookie, and check it on every protected route. Remove the localStorage flag (js/admin.js:7 and :14).
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review — Confirmed: the password check and the localStorage flag are purely client-side, no server session exists, and admin.html links to member and medical-certificate exports; the password is also shipped in js/config.js.

### SEC-02 · 🔴 Critical · Brevo API key hardcoded in client-side JavaScript

- **Extract** · [`js/config.js:5`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/js/config.js#L5)

  ```js
  brevoApiKey: "xke************",
  ```
- **Finding:** A live Brevo API key is shipped to every visitor's browser. Anyone can read it and send e-mail or read contact data as the club. Unused in code, but still public.
- **Fix:** Delete this line and revoke the key in Brevo now. Call Brevo only from the server, with the key read from an environment variable.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures (CWE-798)
- **Verification:** confirmed by review — Line 5 holds a full Brevo-style API key in a file loaded by index.html, inscription.html and admin.html; no code uses it, but it is publicly readable.

### SEC-03 · 🔴 Critical · Volunteer password stored in plain text in public JavaScript

- **Extract** · [`js/config.js:9`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/js/config.js#L9)

  ```js
  motDePasseBenevoles: "Til********",
  ```
- **Finding:** The volunteer password is in the public config.js, readable by anyone who opens the site. It is the only secret guarding the volunteer area. Change it and remove it from the front end.
- **Fix:** Delete the line. Check the password on the API against a salted hash (bcrypt or argon2) and change the password, since it is already public.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures (CWE-798, CWE-256)
- **Verification:** confirmed by review — js/admin.js line 6 compares the typed password against CONFIG.motDePasseBenevoles, so the plain-text password in config.js is the sole client-side guard of the volunteer area.

### SEC-04 · 🔴 Critical · DOM XSS: search term from the URL written with innerHTML

- **Extract** · [`js/main.js:27`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/js/main.js#L27)

  ```js
  document.getElementById("resultat-recherche").innerHTML =
  ```
- **Finding:** The ?q= value from the URL is inserted as raw HTML. A link such as index.html?q=<img src=x onerror=...> runs script on the club's site when a visitor opens it.
- **Fix:**

  ```js
  var resultat = document.getElementById("resultat-recherche");
  var mise = document.createElement("strong");
  mise.textContent = q;
  resultat.textContent = trouvees.length + " résultat(s) pour ";
  resultat.appendChild(mise);
  ```

  Replaces lines 27-28. Build the text nodes with textContent so the query is never parsed as HTML.
- **Rule:** OWASP A03:2021 – Injection (OWASP XSS Prevention Cheat Sheet)
- **Verification:** confirmed by review — The query q read from location.search is concatenated into innerHTML on lines 27-28 with no escaping, so a crafted ?q= link executes script.

### SEC-05 · 🟠 Major · Contact form posts name, e-mail and message over plain HTTP

- **Extract** · [`contact.html:37`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/contact.html#L37)

  ```html
  <form id="form-contact" action="http://api.club-tilleuls.example/contact" method="post">
  ```
- **Finding:** The form sends personal data in clear text. Browsers may also block it when the page is served over HTTPS.
- **Fix:**

  ```html
  <form id="form-contact" action="https://api.club-tilleuls.example/contact" method="post">
  ```

  Use HTTPS, as in js/config.js.
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Verification:** confirmed by review — The form action at line 37 is http://, so name, email and message are sent unencrypted. The note "as in js/config.js" is wrong, since config.js also uses http://, but the https fix is still valid.

### SEC-06 · 🟠 Major · Registration page loads jQuery 3.4.1 from CDN without SRI

- **Extract** · [`index.html:11`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L11)

  ```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>
  ```
- **Finding:** jQuery 3.4.1 has known XSS flaws in .html(), which main.js:67 uses. The script has no integrity hash, so a CDN compromise runs in the site.
- **Fix:**

  ```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js" integrity="sha384-REMPLACER_PAR_LE_HASH_SHA384" crossorigin="anonymous"></script>)
  ```

  Add integrity="sha384-..." with the hash of this exact file from cdnjs. The hash was not computed here.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components; OWASP A08:2021 – Software and Data Integrity Failures (SRI)
- **Verification:** confirmed by review — Line 11 loads jQuery 3.4.1 from cdnjs with no integrity attribute, and main.js:67 calls .html() on API data; the proposed fix bumps the version but adds no SRI, so a hash placeholder is added.

### SEC-07 · 🟠 Major · Lodash 4.17.15 loaded from CDN without SRI

- **Extract** · [`index.html:13`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L13)

  ```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.15/lodash.js"></script>
  ```
- **Finding:** Lodash 4.17.15 has known prototype pollution, ReDoS and code injection flaws. The script has no integrity hash.
- **Fix:**

  ```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.21/lodash.min.js" integrity="sha384-REMPLACER_PAR_LE_HASH_SHA384" crossorigin="anonymous"></script>
  ```

  The version comes from the npm audit fix. Check it exists on cdnjs, then add the SRI hash.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components; OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — Line 13 loads lodash 4.17.15 from cdnjs without integrity; the proposed 4.18.1 could not be verified, so 4.17.21, the last known lodash release, is used with an SRI placeholder.

### SEC-08 · 🟠 Major · Moment 2.29.1 loaded from CDN without SRI

- **Extract** · [`index.html:14`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L14)

  ```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.1/moment-with-locales.js"></script>
  ```
- **Finding:** Moment 2.29.1 has known path traversal (locale) and ReDoS flaws. The script has no integrity hash.
- **Fix:**

  ```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.30.1/moment-with-locales.min.js" integrity="sha384-REMPLACER_PAR_LE_HASH_SHA384" crossorigin="anonymous"></script>
  ```

  Check the version exists on cdnjs, then add integrity="sha384-..." from the file hash.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components; OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — Line 14 loads moment 2.29.1 from cdnjs with no integrity attribute; the proposed fix lacks SRI, so an integrity placeholder to be replaced with the real hash is added.

### SEC-09 · 🟠 Major · Registration page loads jQuery 3.4.1 from CDN without SRI

- **Extract** · [`inscription.html:10`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/inscription.html#L10)

  ```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>
  ```
- **Finding:** The form page loads the same vulnerable jQuery 3.4.1 with no integrity hash. Registrations pass through this page, so the risk is high here.
- **Fix:**

  ```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js" crossorigin="anonymous"></script>
  ```

  Add integrity="sha384-..." with the hash of this exact file from cdnjs. The hash was not computed here.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components; OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — Line 10 loads jQuery 3.4.1 from cdnjs with no integrity attribute, on the page that receives registrations; the fix_code upgrades the version but still lacks the SRI hash.

### SEC-10 · 🟠 Major · Moment 2.29.1 loaded from CDN without SRI on the form page

- **Extract** · [`inscription.html:11`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/inscription.html#L11)

  ```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.1/moment-with-locales.js"></script>
  ```
- **Finding:** The form page runs the vulnerable Moment 2.29.1 on user-entered birth dates, with no integrity hash.
- **Fix:**

  ```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.30.1/moment-with-locales.min.js" crossorigin="anonymous"></script>
  ```

  Check the version exists on cdnjs, then add integrity="sha384-..." from the file hash.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components; OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — Line 11 loads moment 2.29.1 without integrity, and js/inscription.js line 31 uses it to parse user-entered birth dates, so the unverified script runs on this form.

### SEC-11 · 🟠 Major · Personal and health data sent to the API over plain HTTP

- **Extract** · [`js/config.js:3`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/js/config.js#L3)

  ```js
  apiUrl: "http://api.club-tilleuls.example",
  ```
- **Finding:** Registrations (birth date, address, medical notes, certificate) and the contact form go to the API without TLS. Anyone on the network path can read or alter them.
- **Fix:**

  ```js
  apiUrl: "https://api.club-tilleuls.example",
  ```

  The API must serve HTTPS with a valid certificate before this change works.
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Verification:** confirmed by review — apiUrl on line 3 is http://, and js/inscription.js line 25 and js/main.js send registration and other requests to it, so the data travels unencrypted.

### SEC-12 · 🟠 Major · Full registration data, including health notes, logged to the browser console

- **Extract** · [`js/inscription.js:23`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/js/inscription.js#L23)

  ```js
  console.log("Inscription :", Object.fromEntries(donnees));
  ```
- **Finding:** The whole form is logged: birth date, e-mail, phone, address and health notes. Anyone with the console open, or a shared computer, can read it.
- **Fix:** Delete this line. Logs should not hold personal or health data.
- **Rule:** OWASP A09:2021 – Security Logging and Monitoring Failures (OWASP Logging Cheat Sheet: exclude sensitive data)
- **Verification:** confirmed by review — Line 23 unconditionally logs the whole FormData (birth date, email, phone, address, allergies/health notes) to the console on every valid submit; the data is exposed to anyone with console access, though not to remote parties.

### SEC-13 · 🟠 Major · Carousel title and image URL inserted as HTML with jQuery .html()

- **Extract** · [`js/main.js:67`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/js/main.js#L67)

  ```js
  $("#carrousel-contenu").html(
  ```
- **Finding:** Titles and image paths from the API go into HTML with .html(). A malicious title stored in the API runs script for every visitor. Titles elsewhere use textContent, so this is inconsistent.
- **Fix:**

  ```js
  var image = document.createElement("img");
  image.src = a.image;
  image.alt = "";
  var legende = document.createElement("p");
  legende.textContent = a.titre + " — " + formaterDate(a.date);
  $("#carrousel-contenu").empty().append(image, legende);
  ```

  Replaces lines 67-70. The title is set as text, and the image source as a property, never as markup.
- **Rule:** OWASP A03:2021 – Injection (OWASP DOM based XSS Prevention Cheat Sheet)
- **Verification:** confirmed by review — API titles and image paths are concatenated into HTML and passed to jQuery .html() at lines 67-70, while other titles use textContent.

### SEC-14 · 🟠 Major · Site served only over HTTP, no TLS

- **Extract** · [`nginx.conf:2`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/nginx.conf#L2)

  ```nginx
  listen 80;
  ```
- **Finding:** The only listener is port 80 with no certificate and no redirect. Pages, the volunteer login and downloads travel in clear text, and can be altered in transit.
- **Fix:**

  ```nginx
  listen 443 ssl;
  ssl_certificate /etc/ssl/certs/club-tilleuls.crt;
  ssl_certificate_key /etc/ssl/private/club-tilleuls.key;
  ```

  Add a separate port 80 server block that returns 301 to https. Then add Strict-Transport-Security in the 443 block.
- **Rule:** OWASP A02:2021 – Cryptographic Failures (OWASP Transport Layer Security Cheat Sheet)
- **Verification:** confirmed by review — nginx.conf has only "listen 80;" with no ssl directive or redirect, and no other server config exists in the repo.

### SEC-15 · 🟠 Major · No security headers (CSP, nosniff, frame and referrer policy)

- **Extract** · [`nginx.conf:11`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/nginx.conf#L11)

  ```nginx
  location / {
  ```
- **Finding:** No CSP, anti-framing or nosniff header is sent. This leaves the XSS sinks in main.js with no browser-side backstop, and allows clickjacking of the forms.
- **Fix:**

  ```nginx
  location / {
      add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com; img-src 'self' data: https: http:; media-src https://media.club-tilleuls.example; frame-src https://www.google.com; connect-src 'self' https://api.club-tilleuls.example http://api.club-tilleuls.example" always;
      add_header X-Content-Type-Options "nosniff" always;
      add_header X-Frame-Options "SAMEORIGIN" always;
      add_header Referrer-Policy "strict-origin-when-cross-origin" always;
      try_files $uri $uri/ =404;
  }
  ```

  In nginx, add_header inside a location replaces the server-level ones, so put the headers here. 'unsafe-inline' is needed until the onclick attributes in index.html are removed.
- **Rule:** OWASP A05:2021 – Security Misconfiguration (OWASP HTTP Headers Cheat Sheet)
- **Verification:** confirmed by review — No security headers are sent anywhere in nginx.conf, and main.js:27 uses innerHTML with a URL parameter. The proposed CSP breaks bootstrap CSS and fonts from cdnjs and the http API URL.

### SEC-16 · 🟠 Major · Vulnerable lodash 4.17.15 declared in package.json

- **Extract** · [`package.json:11`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/package.json#L11)

  ```json
  "lodash": "4.17.15",
  ```
- **Finding:** npm audit flags high-severity lodash flaws (prototype pollution, command injection, ReDoS). The site uses the CDN copy, but npm install still pulls this version.
- **Fix:**

  ```json
  "lodash": "4.18.1",
  ```

  Or remove the dependency, since the CDN copy is what the pages load.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — npm audit lists lodash <=4.17.23 with high-severity advisories, and package.json line 11 pins 4.17.15, so the installed version is affected.

### SEC-17 · 🟠 Major · Vulnerable moment 2.29.1 declared in package.json

- **Extract** · [`package.json:12`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/package.json#L12)

  ```json
  "moment": "2.29.1"
  ```
- **Finding:** npm audit flags high-severity moment flaws (path traversal in moment.locale, ReDoS). The pages use a CDN copy of the same version.
- **Fix:**

  ```json
  "moment": "2.31.0"
  ```

  Or remove the dependency, since the CDN copy is what the pages load.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — npm audit lists moment <=2.29.3 as high severity and package.json line 12 pins 2.29.1; the report's fix version 2.30.1 differs from the audit's stated fix 2.31.0.

### SEC-18 · 🟡 Minor · Unused Bootstrap 3.3.7 JavaScript loaded from CDN

- **Extract** · [`index.html:12`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L12)

  ```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/js/bootstrap.js"></script>
  ```
- **Finding:** Bootstrap 3.3.7 has a known XSS flaw and is no longer supported. No Bootstrap JavaScript component is used on the page, so the script only adds risk.
- **Fix:** Delete this line. Keep the CSS only if it is needed, and move to a supported Bootstrap release.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — Bootstrap 3.3.7 JS is loaded at line 12 but no data-toggle, modal, tooltip or other Bootstrap JS hook exists in any page, so the script is unused.

### SEC-19 · 🟡 Minor · Google Maps key hardcoded and shipped to all visitors

- **Extract** · [`js/config.js:4`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/js/config.js#L4)

  ```js
  googleMapsKey: "AIzaSyB7c2Wq9Kd0Lm4Np8Rt1Xv6Yz3Hj5Fg2Ds",
  ```
- **Finding:** The same key is also in the map iframe at contact.html:33, where it must be public. Unused in code here, so remove it from config. Restrict the key by HTTP referrer in Google Cloud.
- **Fix:** Delete this line. In Google Cloud, limit the key to the site's referrer and to the Maps Embed API only.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures (CWE-798)
- **Verification:** confirmed by review — Line 4 duplicates the Maps key that contact.html line 33 already exposes publicly in its embed URL; the key is unused in config, so the impact is a minor hygiene issue.

### SEC-20 · 🟡 Minor · nginx version shown in every response

- **Extract** · [`nginx.conf:8`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/nginx.conf#L8)

  ```nginx
  server_tokens on;
  ```
- **Finding:** The Server header shows the exact nginx version. This helps an attacker pick known exploits.
- **Fix:**

  ```nginx
  server_tokens off;
  ```

  None.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — "server_tokens on;" at line 8 exposes the nginx version in the Server header, as described.

### SEC-21 · 🟡 Minor · Directory listing enabled

- **Extract** · [`nginx.conf:9`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/nginx.conf#L9)

  ```nginx
  autoindex on;
  ```
- **Finding:** Any folder without an index file lists its contents. Any file later dropped in the web root becomes visible to everyone.
- **Fix:**

  ```nginx
  autoindex off;
  ```

  None.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — "autoindex on;" is at line 9, and folders such as js/, css/ and img/ have no index file, so listings are served.

### SEC-22 · 🟡 Minor · Open CORS policy on the whole static site

- **Extract** · [`nginx.conf:12`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/nginx.conf#L12)

  ```nginx
  add_header Access-Control-Allow-Origin *;
  ```
- **Finding:** Every origin may read the static files. The site has no cookies or credentials, so the impact is low, but the header serves no purpose here.
- **Fix:** Delete this line. Set CORS only on the API, and only for the front-end origin.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — Line 12 sets Access-Control-Allow-Origin * on location /, and the site has no cross-origin need that requires it.

### SEC-23 · 🟡 Minor · Dev server exposes the whole project on all network interfaces

- **Extract** · [`package.json:6`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/package.json#L6)

  ```json
  "start": "http-server -p 8080 .",
  ```
- **Finding:** http-server listens on 0.0.0.0 by default and serves the whole folder, including package.json and node_modules. Anyone on the local network can reach it.
- **Fix:**

  ```json
  "start": "http-server -p 8080 -a 127.0.0.1 .",
  ```

  Bind to localhost. The README says the project is not for deployment, so keep this server out of production.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — The start script runs http-server without -a, so it binds to all interfaces by default and serves the whole folder; the -a 127.0.0.1 fix is a valid option.

### SEC-24 · 🟡 Minor · Deprecated, vulnerable bootstrap 3.3.7 declared in package.json

- **Extract** · [`package.json:9`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/package.json#L9)

  ```json
  "bootstrap": "3.3.7",
  ```
- **Finding:** The npm registry marks bootstrap 3.3.7 as no longer supported, and npm audit flags an XSS flaw with no fix in 3.x. The pages use the CDN copy.
- **Fix:** Remove the dependency. Move to a supported Bootstrap release only if the CSS is still needed.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — npm audit lists bootstrap <=3.4.1 with a moderate XSS advisory, and line 9 pins 3.3.7; the flaw needs attacker-controlled input, so minor severity is kept.

### SEC-25 · 🟡 Minor · Deprecated, vulnerable jquery 3.4.1 declared in package.json

- **Extract** · [`package.json:10`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/package.json#L10)

  ```json
  "jquery": "3.4.1",
  ```
- **Finding:** The npm registry marks jquery 3.4.1 as deprecated, and npm audit flags XSS in .html(). The pages use the CDN copy, which has the same flaw.
- **Fix:**

  ```json
  "jquery": "3.8.0",
  ```

  Or remove the dependency, since the CDN copy is what the pages load.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — npm audit lists jquery <=3.4.1 with a moderate XSS advisory and the audit fix is 3.8.0; line 10 pins 3.4.1, so the report's 3.7.1 fix should match the audit's stated version.

### SEC-26 · 🟡 Minor · No lockfile, so installs can pull different dependency versions

- **Extract** · [`package.json:15`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/package.json#L15)

  ```json
  "http-server": "^14.1.1"
  ```
- **Finding:** The repository has no package-lock.json. Each npm install can resolve the caret range to a newer, untested dependency tree, and the audit cannot see what was installed.
- **Fix:** Run npm install once and commit package-lock.json. Then use npm ci in the build.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — list_files shows no package-lock.json in the repository, and package.json uses caret ranges for http-server, so installs can resolve different trees.

## Green IT — 17 findings

### GREEN-01 · 🔴 Critical · Gallery photos are 2.1–2.8 MB PNG files each (10.9 MB per visit)

- **Extract** · [`galerie.html:28`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/galerie.html#L28)

  ```html
  <img src="img/galerie-1.png">
  ```
- **Finding:** Four 1200×900 PNG photos (2.10, 2.78, 2.78, 2.43 MB) load on every gallery visit: 10.93 MB in total. They show at half the page width (.galerie, css/style.css:194-202). PNG is a poor format for photos.
- **Fix:**

  ```html
  <img src="img/galerie-1.webp" width="1000" height="750">
  ```

  Convert the four photos to WebP at about 1000 px wide (about 2× the displayed width), then update the four src attributes at lines 28-31. Measure the result.
- **Rule:** CNUMR BP — use suitable image formats and compress images
- **Verification:** confirmed by review — img/ lists the four galerie PNGs at 2.10–2.78 MB each, 1200×900, shown at half width via .galerie img; about 10.9 MB per visit, matching the critical scale.

### GREEN-02 · 🟠 Major · Google Maps iframe loaded with the page, not on demand

- **Extract** · [`contact.html:32`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/contact.html#L32)

  ```html
  <iframe class="carte"
  ```
- **Finding:** An embedded Google Maps widget (600×400) starts loading with the contact page, before the user asks for it. It has no loading attribute and no click-to-load placeholder. It is a heavy third-party widget for one address.
- **Fix:**

  ```html
  <iframe class="carte" loading="lazy"
  ```

  loading="lazy" defers the map until it nears the viewport. A click-to-load placeholder saves more: keep the link to the map as a plain anchor and inject the iframe on click.
- **Rule:** CNUMR BP — load third-party widgets on demand
- **Verification:** confirmed by review — The Google Maps iframe at lines 32-34 has no loading attribute and loads with the page. loading="lazy" is valid but may not help if the map is above the fold, which the fix note acknowledges.

### GREEN-03 · 🟠 Major · Google Fonts: four families loaded on every page, repeated on four pages

- **Extract** · [`index.html:8`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L8)

  ```html
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico&display=swap">
  ```
- **Finding:** Four families are loaded on every page: Montserrat (full 100–900 range), Open Sans (300–800), Bebas Neue and Pacifico. The same stylesheet link is also at contact.html:7, galerie.html:7 and inscription.html:7. Bebas Neue is used only for h5, Pacifico only for the hero text.
- **Fix:**

  ```html
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700&family=Open+Sans:wght@400;600;700&family=Bebas+Neue&family=Pacifico&display=swap">
  ```

  Request only the weights the CSS uses: h1–h3 (Montserrat 700), body and #menu a (Open Sans 400/600). Apply the same change to the other three pages. Self-hosting WOFF2 is an option.
- **Rule:** CNUMR BP — limit web fonts and their weights
- **Verification:** confirmed by review — Line 8 loads four families, and the same link is on contact, galerie and inscription. The proposed Open Sans weights omit 700, which main.js h4 and the b cells need by default, so 700 is added.

### GREEN-04 · 🟠 Major · Full Bootstrap 3 CSS and JS loaded for one .container class

- **Extract** · [`index.html:9`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L9)

  ```html
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/css/bootstrap.css">
  ```
- **Finding:** The whole Bootstrap 3.3.7 CSS (unminified) and JS load on index.html and inscription.html. The markup uses only class="container". No data-toggle, modal, tooltip or other Bootstrap JS hook exists, so bootstrap.js (line 12) does nothing.
- **Fix:**

  ```html
  .container {
    max-width: 1170px;
    margin: 0 auto;
    padding: 0 15px;
  }
  ```

  Add this rule to css/style.css and remove the Bootstrap CSS and JS tags at index.html:9 and :12 and inscription.html:8 and :11. Check the page layout after the change.
- **Rule:** CNUMR BP — do not load a whole framework for a few components
- **Verification:** confirmed by review — Only class="container" is used from Bootstrap CSS and no Bootstrap JS hook exists, so line 9 and line 12 are waste. Inaccuracy: inscription.html:11 is moment, not Bootstrap JS, which that page does not load.

### GREEN-05 · 🟠 Major · jQuery loaded on the home page for one .html() call

- **Extract** · [`index.html:11`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L11)

  ```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>
  ```
- **Finding:** jQuery 3.4.1 (about 87 kB min) runs on every home page for one call: $("#carrousel-contenu").html(...) at js/main.js:67. It is also blocking, sitting in head without defer. inscription.html:10 loads it again for form handling.
- **Fix:**

  ```html
  document.getElementById("carrousel-contenu").innerHTML =
    '<img src="' + a.image + '" alt="">' +
    "<p>" + a.titre + " — " + formaterDate(a.date) + "</p>";
  ```

  This replaces main.js:67-70. Then remove this script tag. Rewrite js/inscription.js with addEventListener and fetch, then remove inscription.html:10.
- **Rule:** CNUMR BP — avoid heavy libraries for simple needs
- **Verification:** confirmed by review — main.js:67 is the only jQuery call on index.html, the script is blocking in head, and inscription.html:10 loads it again for inscription.js; the snippet correctly replaces lines 67-70.

### GREEN-06 · 🟠 Major · Lodash loaded on every home page for three array helpers

- **Extract** · [`index.html:13`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L13)

  ```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.15/lodash.js"></script>
  ```
- **Finding:** Full lodash 4.17.15 (about 70 kB min) is loaded for three calls: _.filter (main.js:24), _.flatten (main.js:41), _.sortBy (main.js:51). The script also blocks rendering from head.
- **Fix:**

  ```html
  var trouvees = actualites.filter(function (a) {
  ```

  Replace _.filter with Array.filter (main.js:24), _.flatten with parCategorie.flat() (main.js:41), and _.sortBy with actualites.slice().sort(...) (main.js:51). Then remove this script tag.
- **Rule:** CNUMR BP — avoid heavy libraries for simple needs
- **Verification:** confirmed by review — main.js uses _.filter (line 24), _.flatten (line 41) and _.sortBy (line 51), and nothing else from lodash; the script is loaded in head without defer.

### GREEN-07 · 🟠 Major · Moment.js with all locales loaded for one date format

- **Extract** · [`index.html:14`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L14)

  ```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.1/moment-with-locales.js"></script>
  ```
- **Finding:** moment-with-locales 2.29.1 (unminified, all locales) is loaded on the home page and on inscription.html:11. It is used once: moment(a.date).format("dddd D MMMM YYYY") at main.js:56 and once in inscription.js:31. Moment is in maintenance mode.
- **Fix:**

  ```html
  // js/main.js ligne 3 : supprimer la ligne  moment.locale("fr");
  date.textContent = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(a.date));
  ```

  This replaces main.js:56. In inscription.js:31-34 use Intl.DateTimeFormat or a Date split. Then remove this script tag and inscription.html:11.
- **Rule:** CNUMR BP — avoid heavy libraries for simple needs
- **Verification:** confirmed by review — Moment is used only at main.js:56 and inscription.js:31, but main.js:3 calls moment.locale("fr"); the proposed fix would throw ReferenceError, so that line must also be removed.

### GREEN-08 · 🟠 Major · Logo is an 800×800 PNG of 858 kB shown at 56 px, on every page

- **Extract** · [`index.html:18`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L18)

  ```html
  <a href="index.html"><img src="img/logo.png" class="logo"></a>
  ```
- **Finding:** img/logo.png is 857.9 kB at 800×800 px, but .logo sets height 56px (style.css:45). It is about 14× too large. The same file is in the header of contact, galerie, inscription (lines 12, 12, 15): 858 kB per page.
- **Fix:**

  ```html
  <a href="index.html"><img src="img/logo.webp" class="logo" width="112" height="112" alt="Club Omnisport des Tilleuls, accueil"></a>
  ```

  Export the logo as WebP at 112×112 px (2× the 56 px display). Update the same img on the other four pages. The alt text was missing; the fix adds it.
- **Rule:** CNUMR BP — size images to their display size
- **Verification:** confirmed by review — img/logo.png is 857.9 kB at 800×800 and .logo sets height 56px in style.css; the same img is used on contact, galerie and inscription.

### GREEN-09 · 🟠 Major · 4K hero video autoplays on the home page, with no poster or preload control

- **Extract** · [`index.html:31`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L31)

  ```html
  <video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" autoplay loop muted playsinline></video>
  ```
- **Finding:** A 4K video starts on every home page view (autoplay loop, no poster, no preload="none"). The file size is not measured here. The hero box is only 70vh high, so 4K adds bytes that are not seen.
- **Fix:**

  ```html
  <video src="https://media.club-tilleuls.example/video/presentation-saison-720p.mp4" poster="img/hero.webp" preload="none" loop muted playsinline></video>
  ```

  Encode a 720p copy and add a poster image. Removing autoplay saves the most. If autoplay is kept, the poster still avoids a blank first frame.
- **Rule:** CNUMR BP — no autoplay video; serve media at the display size
- **Verification:** confirmed by review — Line 31 autoplays a 4K-named video with no poster or preload control on every home visit, inside a 70vh box; the file size is unmeasured but the waste pattern is real. Not a duplicate of A11Y-12 (different axis).

### GREEN-10 · 🟠 Major · Same API list fetched once per category (five identical requests)

- **Extract** · [`js/main.js:34`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/js/main.js#L34)

  ```js
  return fetch(CONFIG.apiUrl + "/actualites")
  ```
- **Finding:** Inside a map over the five categories, the same /actualites URL is fetched five times per visit. Each response is the full list, filtered in memory to one category. Five requests replace one.
- **Fix:**

  ```js
  function chargerActualites() {
    return fetch(CONFIG.apiUrl + "/actualites")
      .then(function (r) { return r.json(); })
      .then(function (toutes) {
        var parCategorie = CONFIG.categories.map(function (categorie) {
          return toutes.filter(function (a) { return a.categorie === categorie; });
        });
        actualites = _.flatten(parCategorie);
        afficherActualites();
        afficherCarrousel();
        afficherRecherche();
      });
  }
  ```

  One request, filtered by the configured categories. Article order follows the API, not the category order, so the carousel order can change.
- **Rule:** CNUMR BP — avoid repeated requests for the same resource
- **Verification:** confirmed by review — The same /actualites URL is fetched inside the five-category map at line 34, so each visit makes five identical full-list requests; the proposed fix would however change article order and thus the carousel.

### GREEN-11 · 🟠 Major · Scores polled every 2 seconds forever, even in hidden tabs

- **Extract** · [`js/main.js:105`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/js/main.js#L105)

  ```js
  setInterval(rafraichirScores, CONFIG.rafraichissementScores);
  ```
- **Finding:** The home page calls /scores/direct every 2 s (config.js:7) with no stop condition. It keeps running when the tab is hidden. Each call costs a request and a server load, for scores that change far less often.
- **Fix:**

  ```js
  setInterval(function () { if (!document.hidden) rafraichirScores(); }, CONFIG.rafraichissementScores);
  ```

  Also set rafraichissementScores to 30000 in js/config.js line 7. Skip polling while the tab is hidden.
- **Rule:** CNUMR BP — limit polling frequency and stop background requests
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — The 2 s interval polls /scores/direct with no visibility check, but each response is a small JSON list, so the waste is significant rather than massive; critical is overstated.

### GREEN-12 · 🟠 Major · Images served with Cache-Control no-store, so they reload on every visit

- **Extract** · [`nginx.conf:17`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/nginx.conf#L17)

  ```nginx
  add_header Cache-Control "no-store";
  ```
- **Finding:** Every file under /img/ is sent with no-store, so the browser downloads the 858 kB logo and the 10.9 MB gallery again on each page view. Images never change between visits.
- **Fix:**

  ```nginx
  add_header Cache-Control "public, max-age=604800";
  ```

  Use a long max-age for images. Use a versioned filename when an image changes.
- **Rule:** CNUMR BP — set HTTP cache headers on static assets
- **Verification:** confirmed by review — no-store is set on /img/; logo.png (857.9 kB) is loaded on every page, but the gallery (about 10.1 MB total, not 10.9) is only on galerie.html.

### GREEN-13 · 🟡 Minor · Gallery images have no dimensions and load eagerly

- **Extract** · [`galerie.html:28`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/galerie.html#L28)

  ```html
  <img src="img/galerie-1.png">
  ```
- **Finding:** The four gallery images (lines 28-31) have no width, height or loading attribute. All four download at once, and the layout shifts as each one arrives. Images below the first row load for nothing if the visitor stops early.
- **Fix:**

  ```html
  <img src="img/galerie-1.png" width="1200" height="900" loading="lazy">
  ```

  Apply to all four images. The first row can drop loading="lazy" if it is always above the fold.
- **Rule:** CNUMR BP — lazy-load images and set their dimensions
- **Verification:** confirmed by review — Lines 28-31 have no width, height or loading attributes, and style.css sets width:100% with no height, so layout shifts and all four images load eagerly.

### GREEN-14 · 🟡 Minor · Dead carousel script still loaded on every home page

- **Extract** · [`index.html:97`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/index.html#L97)

  ```html
  <script src="js/ancien-carrousel.js"></script>
  ```
- **Finding:** js/ancien-carrousel.js declares CarrouselEquipes, but nothing calls demarrer or arreter. Its images are never preloaded. The file is loaded for nothing on every home page visit (885 B).
- **Fix:** Delete this line and the file js/ancien-carrousel.js. If the 2022 carousel is needed later, restore it from git history.
- **Rule:** CNUMR BP — do not ship unused code
- **Verification:** confirmed by review — CarrouselEquipes.demarrer and arreter are defined in ancien-carrousel.js but never called anywhere in the repository, so line 97 loads dead code on every home visit.

### GREEN-15 · 🟡 Minor · Scroll listener runs unthrottled and reads layout for each card

- **Extract** · [`js/main.js:96`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/js/main.js#L96)

  ```js
  window.addEventListener("scroll", function () {
  ```
- **Finding:** Every scroll event re-queries the cards and reads getBoundingClientRect, then writes style, for each card. There is no throttling. Cost is small with three cards, but it runs on every scroll tick.
- **Fix:**

  ```js
  var cartes = document.querySelectorAll(".section-carte");
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      cartes.forEach(function (carte) {
        var rect = carte.getBoundingClientRect();
        carte.style.opacity = rect.top < window.innerHeight ? 1 : 0.3;
      });
      ticking = false;
    });
  }, { passive: true });
  ```

  Runs at most once per frame, with the query moved out of the handler. Replaces lines 96-101.
- **Rule:** CNUMR BP — throttle scroll handlers
- **Verification:** confirmed by review — The scroll handler at lines 96-101 runs unthrottled and queries cards and reads layout on every event; the cards exist at load since the script is at the end of body.

### GREEN-16 · 🟡 Minor · gzip turned off: HTML, CSS and JS sent uncompressed

- **Extract** · [`nginx.conf:20`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/nginx.conf#L20)

  ```nginx
  gzip off;
  ```
- **Finding:** Text files (pages, css/style.css, js/main.js, js/inscription.js, the svg) are sent uncompressed on every request. Compression is off for the whole server, so every text response pays full size.
- **Fix:**

  ```nginx
  gzip on;
  gzip_types text/css application/javascript image/svg+xml application/json;
  ```

  text/html is compressed by default and needs no entry in gzip_types. Keep gzip_comp_level at its default.
- **Rule:** CNUMR BP — compress text resources (gzip/brotli)
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — "gzip off;" is confirmed, but the text assets are small (about 1 to 4 kB each), so the saving per visit is low, not major.

### GREEN-17 · 🟡 Minor · npm runtime dependencies never used: the site loads the same libraries from a CDN

- **Extract** · [`package.json:8`](https://github.com/RoxaneGall/audit-01-vitrine/blob/a56095fa67224949543b76de28c0deceb7744206/package.json#L8)

  ```json
  "dependencies": {
  ```
- **Finding:** bootstrap, jquery, lodash and moment are installed by npm install, but no page or script loads them from node_modules. The pages use the cdnjs copies. The install fetches four unused packages.
- **Fix:**

  ```json
  "dependencies": {},
  ```

  Remove the four entries, or serve the libraries from node_modules and drop the cdnjs tags. Choose one source. The libraries should be removed in any case (see the findings above).
- **Rule:** CNUMR BP — keep only the dependencies the project uses
- **Verification:** confirmed by review — The four runtime dependencies are declared, but search finds no node_modules reference; the pages load bootstrap, jquery, lodash and moment from cdnjs, so the installs are unused.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Accessibility | Hero title and text are white over video with no overlay | `css/style.css:93` | The contrast failure is speculative: the hero video is remote and its frames are unknown, so no measured failing contrast is demonstrated, as the finding itself admits. |
| REJ-02 | Security | Member list and medical certificates linked without any server-side check | `admin.html:21` | The quoted link exists at line 21, but the export endpoints live on an external API that is not in the repository, so the missing server-side check is speculative; the client-side gate is a separate concern. |
| REJ-03 | Security | External link opens a new tab without rel="noopener" | `galerie.html:38` | Line 38 links to a fixed, trusted facebook.com URL; modern browsers imply noopener for target="_blank", so reverse tabnabbing has no practical impact here. |
| REJ-04 | Green IT | Whole registration payload, including personal data, logged to the console | `js/inscription.js:23` | Duplicate of SEC-12 on the same line: its only real concern is personal data in logs, already covered there; a single console.log per submit has negligible processing cost, so it is not a Green IT waste. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` (current files and git history) and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.

- gitleaks did not run: gitleaks is not installed on this machine.

### Agent summaries

<details><summary>Accessibility</summary>

## Accessibility audit: summary

I reviewed the five HTML pages, `css/style.css`, `js/main.js`, `js/inscription.js`, `js/admin.js` and `js/ancien-carrousel.js`, and checked every pre-scan item against the source. I recorded 34 findings: 1 critical, 20 major and 13 minor.

**Main problems**
- **Critical:** the mobile menu button on the home page is a `<div onclick>` with no role, name or keyboard access, so the site menu is unreachable below 700px.
- **Keyboard:** the carousel arrows on the home page are also clickable divs. `*:focus { outline: none }` removes the focus indicator everywhere.
- **Forms:** the registration form has placeholder-only fields, required fields shown only in red, and a failed submit that gives only a red border. Its result message is not announced. The page declares `lang="en"`.
- **Contrast:** the "Je m'inscris" button is 2.03:1, the scores text 2.32:1, the placeholders 1.61:1, and the footer legal text about 1.7:1. The hero text sits on a video with no overlay.
- **Motion and time:** the scores refresh every 2 seconds with no pause control, and the hero video autoplays with no controls.

**Pre-scan items I dropped or changed**
- The `.burger` (line 52) and `#menu a` (line 65) contrast leads: both sit on the green header (`#1f6f43`), which gives about 6.2:1, so they pass.
- The `.scores` and `input::placeholder` pairs were kept, because the page background is white.
- The `.hero-texte` pair is reported as a text-over-video case, not as a white-on-white one.
- The footer `.mentions` text (#555 on #333, about 1.7:1) was not in the pre-scan list. I added it.
- `js/ancien-carrousel.js:27`: its `setInterval` is never started, since `CarrouselEquipes.demarrer` is never called. It is dead code, so I did not report it.
- `js/main.js:96`: the scroll listener only changes opacity, which is not motion, so I did not report it.
- `admin.html:15` (password autocomplete): the password is not on the WCAG 1.3.5 personal-data list, so I did not report it.
- The `<img alt="">` in the carousel (`js/main.js:68`) is not reported: the title sits next to it, so the alt is redundant.
- The live regions for the carousel and news list (`index.html:51` and `:55`) are not reported: they are content loads, not status messages.

**Not verified (needs a browser or a screen reader)**
- The actual colours of the video frames behind the hero text, and whether the video has an audio track (which would make captions relevant).
- Real focus order and focus loss after the burger, carousel and form actions.
- How the `index.html` pages behave when opened with `?q=` (search results).
- The real behaviour of the Google Maps iframe and the external fonts and scripts, since they load from CDNs.

</details>

<details><summary>Security</summary>

I recorded 28 security findings on the axis. The site is a static front end, and the API it calls is not in the repository, so most server-side checks could not be done.

**What I examined:** every JavaScript file, all five HTML pages, `nginx.conf`, `package.json`, `README.md` and `.gitattributes`. I also ran targeted searches for secrets, `innerHTML`/`.html()`, `eval`, external URLs and `localStorage`. No `.env`, Express server or lockfile is in the repository.

**Main problems:**
- **Secrets in public JavaScript (critical):** a live Brevo API key and the volunteer password are in `js/config.js`, which every visitor downloads. The Google Maps key is there too. The Brevo key and the password should be revoked or changed.
- **Volunteer area (critical):** the only gate is a browser check, and the flag is a plain `localStorage` value anyone can set. The member CSV and medical-certificate ZIP are linked directly from that page. The repository does not show whether the API protects them.
- **DOM XSS (critical):** the `?q=` search term is written with `innerHTML` (`js/main.js:27`). One crafted link runs script on the site.
- **Other XSS and data in transit (major):** API data goes into `.html()` (`js/main.js:67`). Registrations and the contact form use plain HTTP, and nginx serves only port 80.
- **Vulnerable libraries (major):** jQuery 3.4.1, Lodash 4.17.15, Moment 2.29.1 and Bootstrap 3.3.7 are loaded from a CDN without integrity hashes, on both pages. Their npm entries in `package.json` are flagged as well.
- **Hygiene (minor to major):** registration data including health notes is logged to the browser console, there are no security headers, and directory listing and server version are exposed.

**Not verified (needs the API or a running environment):**
- Whether the API checks sessions on `/export/*`, validates uploads (medical certificate PDF), applies rate limits on login, or enforces CSRF or CORS rules.
- Whether the Brevo and Google keys are still valid.
- Git history: gitleaks was not run, so older commits may hold secrets I could not see.
- The SRI hashes and the exact cdnjs versions I proposed. The fixes say to check these before use.
- Whether `http-server` also serves dotfiles such as `.git`.

</details>

<details><summary>Green IT</summary>

The Green IT audit is done: 18 findings, 2 critical, 11 major, 5 minor. Each finding is anchored on a line I read.

**Examined:** all five HTML pages, `js/main.js`, `js/inscription.js`, `js/admin.js`, `js/config.js`, `js/ancien-carrousel.js`, `css/style.css`, `nginx.conf`, `package.json`, `README.md`, and the SVG. I confirmed the timers, the missing `defer`/`loading`, and the Bootstrap, jQuery, lodash and moment usages with searches.

**Main points:**
- **Gallery page (critical):** four 1200×900 PNG photos total 10.9 MB per visit.
- **Score polling (critical):** `/scores/direct` is called every 2 s, forever, including in hidden tabs.
- **Logo:** an 858 kB PNG, shown at 56 px, is on every page.
- **Delivery:** `gzip off`, and `Cache-Control: no-store` on `/img/`, so images are re-downloaded each visit.
- **Front-end libraries:** jQuery, lodash, moment and Bootstrap 3 are loaded in full for a few calls, or one class. The CDN copies are not minified.
- **Other:** a 4K autoplay video, an eager Google Maps iframe, four font families repeated on four pages, five identical API calls per home page load, and smaller issues.

**Good practices already in place (no finding):**
- Fonts use `display=swap`.
- The separator is a 199 B SVG.
- Text is set with `textContent`, and the DOM is built without loops over layout reads.
- `.gitattributes` keeps line endings consistent.
- There are no committed build outputs, source maps, Dockerfile or CI config to audit.
- The CSS has no infinite animations, and the scroll effect only changes opacity.
- Dates use `moment` and the list is not paginated, but the data set is small, so I did not report that.

**Not verified (needs running or measuring):**
- The real download size of the 4K video and of the Google Maps embed.
- The real size of the CDN files, since the inventory only gives jQuery (~87 kB) and lodash (~70 kB) sizes.
- The rendered width of the gallery images at real screen sizes; I used the CSS grid rule.
- Whether the API returns all categories in one call, which the `fetch` fix relies on.

**Outside my axis, for the other agents:** `js/inscription.js` loads moment without setting the `fr` locale, so the dates there are likely in English. `js/config.js` holds API and map keys, and the admin password is in the client code. Both belong to the security/functional audit.

</details>

### Cost of the audit

76 model requests in 313 s: 1,262,059 input tokens (including 871,730 read from the cache) and 199,657 output tokens.

## Appendix — repository inventory

<details><summary>Inventory given to the agents</summary>

```
Repository: audit-01-vitrine (commit a56095f)
21 files, 10.95 MB in total (excluding .git and node_modules).

## Files
- .gitattributes — 32 B, 3 lines
- admin.html — 956 B, 30 lines
- contact.html — 2.0 kB, 53 lines
- css/style.css — 3.2 kB, 245 lines
- galerie.html — 1.6 kB, 46 lines
- img/galerie-1.png — 2.10 MB, binary, image 1200×900 px
- img/galerie-2.png — 2.78 MB, binary, image 1200×900 px
- img/galerie-3.png — 2.78 MB, binary, image 1200×900 px
- img/galerie-4.png — 2.43 MB, binary, image 1200×900 px
- img/logo.png — 857.9 kB, binary, image 800×800 px
- img/vague.svg — 199 B, 2 lines
- index.html — 3.9 kB, 101 lines
- inscription.html — 2.9 kB, 74 lines
- js/admin.js — 522 B, 17 lines
- js/ancien-carrousel.js — 885 B, 39 lines
- js/config.js — 433 B, 11 lines
- js/inscription.js — 1.3 kB, 41 lines
- js/main.js — 3.3 kB, 106 lines
- nginx.conf — 363 B, 22 lines
- package.json — 349 B, 18 lines
- README.md — 733 B, 29 lines

## npm manifests
- package.json (site-club-tilleuls) — lockfile MISSING
  - dependencies: bootstrap@3.3.7, jquery@3.4.1, lodash@4.17.15, moment@2.29.1
  - devDependencies: http-server@^14.1.1

## gitleaks (secret detection)
Not run: gitleaks is not installed on this machine.

## gitleaks on the git history (secrets removed but still in the history)
Not run: gitleaks is not installed on this machine.

## npm audit (known vulnerabilities of the dependencies)
Direct dependencies (declared in the package.json):
- bootstrap <=3.4.1 — moderate — XSS vulnerability that affects bootstrap; bootstrap Cross-site Scripting vulnerability; Bootstrap vulnerable to Cross-Site Scripting (XSS); Bootstrap Cross-site Scripting vulnerability — fix: bootstrap@5.3.9 (major version bump) [package.json]
- jquery <=3.4.1 — moderate — Potential XSS vulnerability in jQuery — fix: jquery@3.8.0 [package.json]
- lodash <=4.17.23 — high — Command Injection in lodash; Prototype Pollution in lodash; Regular Expression Denial of Service (ReDoS) in lodash; lodash vulnerable to Code Injection via `_.template` imports key names — fix: lodash@4.18.1 [package.json]
- moment <=2.29.3 — high — Path Traversal: 'dir/../../filename' in moment.locale; Moment.js vulnerable to Inefficient Regular Expression Complexity — fix: moment@2.31.0 [package.json]

## Dependency health (npm registry, deps.dev and OSV: deprecated, abandoned, and libraries outside package.json)
### Deprecated packages (npm registry)
- bootstrap 3.3.7 — package.json:9 — deprecated: "This version of Bootstrap is no longer supported. Please upgrade to the latest version."
- jquery 3.4.1 — package.json:10 — deprecated: "This version is deprecated. Please upgrade to the latest version or find support at https://www.herodevs.com/support/jquery-nes or https://tuxcare.com/lp/click-"

### Possibly abandoned: no release for 5 years or more (npm registry and deps.dev; a lead to confirm, not a finding: a stable package can go years without a release)
None.

### Libraries loaded outside package.json (CDN or copied into the repository; npm audit does not see them)
None found.

## Accessibility pre-scan
Static pre-scan computed by code, for the accessibility agent. These are starting points: check each one in the file before reporting it, and look for what a static scan cannot see. Headings inside a template loop are counted once.

### Pages (templates assembled with their includes)
- admin.html
  - <html lang>: "fr" (admin.html:2)
  - <title>: "Espace bénévoles — COT"
  - landmarks: main
  - headings: h1 → h2; 1 h1
  - skip link as first link: no
- contact.html
  - <html lang>: "fr" (contact.html:2)
  - <title>: "Contact — COT"
  - landmarks: header, nav, main, footer
  - headings: h1 → h2; 1 h1
  - skip link as first link: no
- galerie.html
  - <html lang>: "fr" (galerie.html:2)
  - <title>: "Galerie — COT"
  - landmarks: header, nav, main, footer
  - headings: h1 → h2; 1 h1
  - skip link as first link: no
- index.html
  - <html lang>: MISSING (index.html:2)
  - <title>: "COT — Club Omnisport des Tilleuls"
  - landmarks: header, nav, main, footer, role=search
  - headings: h1 → h1 → h3 → h3 → h5 → h5 → h5; 2 h1; skipped levels: h1 → h3 at index.html:57; h3 → h5 at index.html:74
  - skip link as first link: no
- inscription.html
  - <html lang>: "en" (inscription.html:2)
  - <title>: "Inscriptions — COT"
  - landmarks: header, nav, main, footer
  - headings: h1; 1 h1
  - skip link as first link: no

### Elements and focus
- admin.html:15 — personal data field without autocomplete — <input name="mot*********"> asks for personal data but has no autocomplete attribute: add autocomplete="cur************" so that it can be filled in automatically
- contact.html:32 — iframe without title — <iframe src="https://www.google.com/maps/embed/v1/place?…"> has no title
- contact.html:39 — personal data field without autocomplete — <input name="nom"> asks for personal data but has no autocomplete attribute: add autocomplete="name" so that it can be filled in automatically
- contact.html:41 — personal data field without autocomplete — <input name="email"> asks for personal data but has no autocomplete attribute: add autocomplete="email" so that it can be filled in automatically
- css/style.css:15 — focus indicator removed — "*:focus" sets outline: none with no replacement style in the same rule
- css/style.css:159 — motion without prefers-reduced-motion — 1 CSS transition/animation declaration(s) (css/style.css:159) and no @media (prefers-reduced-motion) in the project
- css/style.css:238 — small text — ".mentions" sets a font size of 0.75rem (12px with a 16px base): text this small is hard to read for people with low vision, use at least 0.875rem (14px)
- galerie.html:28 — img without alt — <img src="img/galerie-1.png"> has no alt attribute
- galerie.html:29 — img without alt — <img src="img/galerie-2.png"> has no alt attribute
- galerie.html:30 — img without alt — <img src="img/galerie-3.png"> has no alt attribute
- galerie.html:31 — img without alt — <img src="img/galerie-4.png"> has no alt attribute
- galerie.html:38 — new window not announced — <a href="https://www.facebook.com/" target="_blank"> opens a new window or tab without saying so in its text, aria-label or title
- index.html:5 — zoom blocked — viewport content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" prevents zooming
- index.html:18 — img without alt — <img src="img/logo.png"> has no alt attribute
- index.html:18 — a without accessible name — <a> has no text, no image alt and no aria-label
- index.html:19 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- index.html:31 — media autoplay — <video autoplay> without controls
- index.html:31 — video without captions — <video> has no <track kind="captions">
- index.html:47 — dynamic content not announced — <p id="resultat-recherche"> has its content or state changed by a script (js/main.js:27) but has no aria-live or live role: screen reader users are not told it changed
- index.html:50 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- index.html:51 — dynamic content not announced — <div id="carrousel-contenu"> has its content or state changed by a script (js/main.js:67) but has no aria-live or live role: screen reader users are not told it changed
- index.html:52 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- index.html:55 — dynamic content not announced — <div id="actualites"> has its content or state changed by a script (js/main.js:50) but has no aria-live or live role: screen reader users are not told it changed
- index.html:69 — dynamic content not announced — <p id="scores-direct"> has its content or state changed by a script (js/main.js:88) but has no aria-live or live role: screen reader users are not told it changed
- index.html:76 — unclear link text — <a> text "En savoir plus" does not make sense out of context
- index.html:81 — unclear link text — <a> text "En savoir plus" does not make sense out of context
- index.html:86 — unclear link text — <a> text "En savoir plus" does not make sense out of context
- inscription.html:33 — form field without label — <input type="text" name="nom"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Nom")
- inscription.html:33 — personal data field without autocomplete — <input name="nom"> asks for personal data but has no autocomplete attribute: add autocomplete="family-name" so that it can be filled in automatically
- inscription.html:34 — form field without label — <input type="text" name="prenom"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Prénom")
- inscription.html:34 — personal data field without autocomplete — <input name="prenom"> asks for personal data but has no autocomplete attribute: add autocomplete="given-name" so that it can be filled in automatically
- inscription.html:35 — form field without label — <input type="text" name="naissance"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Date de naissance (JJ/MM/AAAA)")
- inscription.html:35 — personal data field without autocomplete — <input name="naissance"> asks for personal data but has no autocomplete attribute: add autocomplete="bday" so that it can be filled in automatically
- inscription.html:47 — form field without label — <input type="email" name="email"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "E-mail")
- inscription.html:47 — personal data field without autocomplete — <input name="email"> asks for personal data but has no autocomplete attribute: add autocomplete="email" so that it can be filled in automatically
- inscription.html:48 — form field without label — <input type="tel" name="telephone"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Téléphone")
- inscription.html:48 — personal data field without autocomplete — <input name="telephone"> asks for personal data but has no autocomplete attribute: add autocomplete="tel" so that it can be filled in automatically
- inscription.html:49 — form field without label — <input type="text" name="adresse"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Adresse postale")
- inscription.html:49 — personal data field without autocomplete — <input name="adresse"> asks for personal data but has no autocomplete attribute: add autocomplete="street-address" so that it can be filled in automatically
- inscription.html:62 — dynamic content not announced — <p id="message-formulaire"> has its content or state changed by a script (js/inscription.js:32, js/inscription.js:38) but has no aria-live or live role: screen reader users are not told it changed
- js/ancien-carrousel.js:27 — content updated automatically — setInterval runs with the delay "delai || 4000": if it moves or changes visible content (carousel, scores, list, status), users need a control to pause, stop or hide it (WCAG 2.2.2), and the changes must not steal focus; check such a control exists
- js/main.js:96 — motion without prefers-reduced-motion — a scroll listener changes styles (animation on scroll) and no prefers-reduced-motion check exists in the project
- js/main.js:105 — content updated automatically — setInterval runs every 2 s: if it moves or changes visible content (carousel, scores, list, status), users need a control to pause, stop or hide it (WCAG 2.2.2), and the changes must not steal focus; check such a control exists

### Contrast (WCAG 1.4.3, computed from the declared CSS colors: 12 text/background pair(s) checked)
Failing, background declared in the CSS (reliable):
- css/style.css:101 — ".btn-secondaire" — text #ffffff on #f5a623 (background of the same rule) — 2.03:1, required 4.5:1
Failing if the background is the assumed one: the element has no background of its own, so find in the markup the element it sits on (parent with a background color or an image) before reporting:
- css/style.css:52 — ".burger" — text #ffffff on #ffffff (page background) — 1.00:1, required 3:1
- css/style.css:65 — "#menu a" — text #ffffff on #ffffff (page background) — 1.00:1, required 4.5:1
- css/style.css:93 — ".hero-texte" — text #ffffff on #ffffff (page background) — 1.00:1, required 4.5:1
- css/style.css:143 — ".scores" — text #aaaaaa on #ffffff (page background) — 2.32:1, required 4.5:1
- css/style.css:181 — "input::placeholder" — text #cccccc on #ffffff (page background) — 1.61:1, required 4.5:1

## Security facts (computed by code and given to the Security agent only: leads to check in the code, not findings)

### Express routes (full path, middleware in front of the handler, warnings)
No Express route found.

### Server settings
No Express server detected.

### HTML written into the page (DOM XSS sinks)
- js/main.js:27 — document.getElementById("resultat-recherche").innerHTML = — uses `q` (from URLSearchParams, line 21)

## Green IT facts (computed by code and given to the Green IT agent only: leads to check in the code, not findings)

### Heavy assets (≥ 100.0 kB)
- img/galerie-2.png — 2.78 MB, 1200×900 px
- img/galerie-3.png — 2.78 MB, 1200×900 px
- img/galerie-4.png — 2.43 MB, 1200×900 px
- img/galerie-1.png — 2.10 MB, 1200×900 px
- img/logo.png — 857.9 kB, 800×800 px

### Dependency usage (import sites, and uses of the imported name in that file; "uses not counted": named or side-effect import, count them in the file)
- bootstrap: never imported in the code (may still be used indirectly: view engine, CLI, config, plugin, script tag — check before reporting) [full CSS and JS framework: import only the components used]
- jquery: never imported in the code (may still be used indirectly: view engine, CLI, config, plugin, script tag — check before reporting) [about 87 kB min for DOM helpers: querySelector, classList, fetch]
- lodash: never imported in the code (may still be used indirectly: view engine, CLI, config, plugin, script tag — check before reporting) [full library (about 70 kB min) usually used for a few functions: native Array/Object methods]
- moment: never imported in the code (may still be used indirectly: view engine, CLI, config, plugin, script tag — check before reporting) [heavy (about 70 kB min+gz with locales), in maintenance mode: Intl.DateTimeFormat or a light library]
- http-server (dev): never imported in the code (may still be used indirectly: view engine, CLI, config, plugin, script tag — check before reporting)

### Third-party resources loaded by pages and style sheets
- contact.html:7 — https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico&display=swap [web fonts — 4 families (Montserrat: 100–900 (variable range); Open Sans: 300–800 (variable range); Bebas Neue: one weight; Pacifico: one weight)]
- contact.html:33 — https://www.google.com/maps/embed/v1/place?key=AIzaSyB7c2Wq9Kd0Lm4Np8Rt1Xv6Yz3Hj5Fg2Ds&q=Montreuil
- galerie.html:7 — https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico&display=swap [web fonts — 4 families (Montserrat: 100–900 (variable range); Open Sans: 300–800 (variable range); Bebas Neue: one weight; Pacifico: one weight)]
- index.html:7 — https://fonts.googleapis.com [web fonts — 0 families ()]
- index.html:8 — https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico&display=swap [web fonts — 4 families (Montserrat: 100–900 (variable range); Open Sans: 300–800 (variable range); Bebas Neue: one weight; Pacifico: one weight)]
- index.html:9 — https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/css/bootstrap.css [not minified]
- index.html:11 — https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js [not minified]
- index.html:12 — https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/js/bootstrap.js [not minified]
- index.html:13 — https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.15/lodash.js [not minified]
- index.html:14 — https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.1/moment-with-locales.js [not minified]
- index.html:31 — https://media.club-tilleuls.example/video/presentation-saison-4k.mp4
- inscription.html:7 — https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico&display=swap [web fonts — 4 families (Montserrat: 100–900 (variable range); Open Sans: 300–800 (variable range); Bebas Neue: one weight; Pacifico: one weight)]
- … and 3 more (use search).

### Server delivery
No Express server detected.

### Periodic timers (setInterval)
- js/ancien-carrousel.js:27 — setInterval: minuteur = setInterval(function () {
- js/main.js:105 — setInterval, no clearInterval in the file: setInterval(rafraichirScores, CONFIG.rafraichissementScores);

### Await, network, database or DOM calls inside a loop
- js/main.js:33 — loop at line 33, call at line 34: return fetch(CONFIG.apiUrl + "/actualites")
- js/main.js:97 — loop at line 97, call at line 97: document.querySelectorAll(".section-carte").forEach(function (carte) {

### Scroll/resize/move listeners
- js/main.js:96 — window.addEventListener("scroll", function () {

### Videos that start on their own
- index.html:31 — <video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" autoplay loop muted playsinline></video>

### Iframes without loading="lazy"
- contact.html:32 — <iframe class="carte"

### Images without dimensions, or list images without lazy loading
- contact.html:12 — no width/height: <a href="index.html"><img src="img/logo.png" alt="Club Omnisport des Tilleuls, accueil" class="logo"></a>
- galerie.html:12 — no width/height: <a href="index.html"><img src="img/logo.png" alt="Club Omnisport des Tilleuls, accueil" class="logo"></a>
- galerie.html:28 — no width/height: <img src="img/galerie-1.png">
- galerie.html:29 — no width/height: <img src="img/galerie-2.png">
- galerie.html:30 — no width/height: <img src="img/galerie-3.png">
- galerie.html:31 — no width/height: <img src="img/galerie-4.png">
- galerie.html:37 — no width/height: <img src="img/vague.svg" alt="" class="separateur">
- index.html:18 — no width/height: <a href="index.html"><img src="img/logo.png" class="logo"></a>
- inscription.html:15 — no width/height: <a href="index.html"><img src="img/logo.png" alt="Club Omnisport des Tilleuls, accueil" class="logo"></a>
- js/main.js:68 — no width/height: '<img src="' + a.image + '" alt="">' +

### Weight of each page (at most: local files loaded by one visit, includes followed, every background of the style sheets it loads counted)
- galerie.html — 10.93 MB of local files (heaviest: img/galerie-2.png 2.78 MB, img/galerie-3.png 2.78 MB, img/galerie-4.png 2.43 MB, img/galerie-1.png 2.10 MB), 1 third-party resource(s)
- index.html — 865.7 kB of local files (heaviest: img/logo.png 857.9 kB), 7 third-party resource(s)
- inscription.html — 862.8 kB of local files (heaviest: img/logo.png 857.9 kB), 4 third-party resource(s)
- contact.html — 861.1 kB of local files (heaviest: img/logo.png 857.9 kB), 2 third-party resource(s)
- admin.html — 4.1 kB of local files, 0 third-party resource(s)

### Images much larger than their display size
- contact.html:12 — img/logo.png: 800×800 px, 857.9 kB, displayed 56px high (.logo in css/style.css:45) → about 14.3× too large (same in 3 other place(s))

### Scripts loaded by pages whose names are used nowhere (probably dead code)
- js/ancien-carrousel.js (declares CarrouselEquipes) loaded at index.html:97

### Delivery chain (Docker, web server, CI, build output, sessions)
- nginx.conf:17 — HTTP cache disabled: add_header Cache-Control "no-store";
- nginx.conf:20 — compression disabled: gzip off;
```

</details>
