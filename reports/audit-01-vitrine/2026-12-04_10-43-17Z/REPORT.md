# Audit report — audit-01-vitrine

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-01-vitrine` (commit `a56095f`) — 21 files.  
> Generated on 2026-12-04 at 10:43 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 1 | 20 | 7 | **28** |
| Security | 4 | 8 | 10 | **22** |
| Green IT | 1 | 10 | 7 | **18** |
| **Total** | **6** | **38** | **24** | **68** |

The repository is a small static club showcase with serious gaps on all three axes, and security is the most urgent. Secrets and the volunteer password are shipped in public JavaScript, the volunteer exports are reachable from the page source without real server-side control, and the site is served over plain HTTP with no CSP, while the q search parameter and API data allow script injection. Accessibility is weak across the board: the mobile menu cannot be operated from the keyboard, forms rely on placeholders and colour alone, and several text pairs fail contrast. Green IT issues come mainly from heavy assets and unnecessary requests, including images that are never cached, a 9 MB gallery, unused libraries and a score poll every two seconds.

**Where to start:**

1. Revoke the exposed Brevo API key, restrict the Google key, and remove the volunteer password and both keys from js/config.js since they are public (SEC-02, SEC-03, SEC-09).
2. Move the volunteer area authentication and the member CSV and certificate exports to server-side access control and remove their links from the public page source (SEC-01).
3. Escape or replace the innerHTML and jQuery .html() sinks that receive the q parameter and API data to close the XSS paths (SEC-04, SEC-10).
4. Serve the whole site over HTTPS with a redirect from HTTP, switch the contact and registration endpoints to https, and add a Content-Security-Policy and standard security headers (SEC-11, SEC-05, SEC-08, SEC-12).
5. Make the mobile menu button a named, focusable button with aria-expanded and keyboard handling, and remove the global outline none rule in favour of a visible focus style (A11Y-01, A11Y-03).
6. Remove the no-store cache rule on /img/ and replace the gallery PNGs and the 857.9 kB logo with resized, compressed images (GREEN-01, GREEN-03, GREEN-08).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🔴 Critical | Mobile menu button is a clickable div: not focusable, unnamed, no state | `index.html:19` |
| A11Y-02 | 🟠 Major | Contact map iframe has no title | `contact.html:32` |
| A11Y-03 | 🟠 Major | Global focus outline removed with no replacement | `css/style.css:14` |
| A11Y-04 | 🟠 Major | Hero text in white sits directly on a video with no overlay | `css/style.css:93` |
| A11Y-05 | 🟠 Major | "Je m'inscris" button: white text on orange, contrast 2.03:1 | `css/style.css:101` |
| A11Y-06 | 🟠 Major | Scores text #aaa on white: contrast 2.32:1 | `css/style.css:143` |
| A11Y-07 | 🟠 Major | Placeholder #ccc on white: contrast 1.61:1, and it is the only label | `css/style.css:181` |
| A11Y-08 | 🟠 Major | Footer text #555 on #333 background: contrast 1.70:1 (link #666: 2.20:1) | `css/style.css:239` |
| A11Y-09 | 🟠 Major | Gallery photos have no alt attribute | `galerie.html:28` |
| A11Y-10 | 🟠 Major | Home page has no lang attribute on <html> | `index.html:2` |
| A11Y-11 | 🟠 Major | Viewport blocks pinch-zoom (user-scalable=no, maximum-scale=1) | `index.html:5` |
| A11Y-12 | 🟠 Major | Logo image has no alt and the home link has no accessible name | `index.html:18` |
| A11Y-13 | 🟠 Major | Hero video autoplays and loops with no pause control | `index.html:31` |
| A11Y-14 | 🟠 Major | Carousel arrows are clickable divs, not keyboard-operable | `index.html:50` |
| A11Y-15 | 🟠 Major | Matches table has no header cells (th), no scope and no caption | `index.html:58` |
| A11Y-16 | 🟠 Major | Page language set to English on a French registration page | `inscription.html:2` |
| A11Y-17 | 🟠 Major | Required fields signalled only by the color red | `inscription.html:28` |
| A11Y-18 | 🟠 Major | Registration fields have no label, only a placeholder | `inscription.html:33` |
| A11Y-19 | 🟠 Major | Personal data fields lack autocomplete attributes | `inscription.html:33` |
| A11Y-20 | 🟠 Major | Form status message is not announced to screen readers | `inscription.html:62` |
| A11Y-21 | 🟠 Major | Missing-field error shown only by a red border, no text, no aria-invalid | `js/inscription.js:19` |
| A11Y-22 | 🟡 Minor | Contact form personal data fields lack autocomplete | `contact.html:39` |
| A11Y-23 | 🟡 Minor | Link opens a new tab without warning | `galerie.html:38` |
| A11Y-24 | 🟡 Minor | No skip link before the header navigation | `index.html:17` |
| A11Y-25 | 🟡 Minor | Two h1 headings on the home page | `index.html:33` |
| A11Y-26 | 🟡 Minor | Heading levels skipped on the home page (h1 to h3, h3 to h5) | `index.html:57` |
| A11Y-27 | 🟡 Minor | Live scores updated without any live region | `index.html:69` |
| A11Y-28 | 🟡 Minor | Several "En savoir plus" links with no context | `index.html:76` |
| SEC-01 | 🔴 Critical | Volunteer area access control is only client-side, and export links are exposed | `js/admin.js:6` |
| SEC-02 | 🔴 Critical | Brevo (Sendinblue) API key hard-coded in public client-side config | `js/config.js:5` |
| SEC-03 | 🔴 Critical | Volunteer area password hard-coded in client-side config (not detected by gitleaks) | `js/config.js:9` |
| SEC-04 | 🔴 Critical | DOM XSS through the ?q= search parameter | `js/main.js:28` |
| SEC-05 | 🟠 Major | Contact form posts to an http:// endpoint | `contact.html:37` |
| SEC-06 | 🟠 Major | Third-party scripts loaded from CDN without Subresource Integrity (home page) | `index.html:11` |
| SEC-07 | 🟠 Major | Third-party scripts loaded from CDN without Subresource Integrity (registration page) | `inscription.html:10` |
| SEC-08 | 🟠 Major | API served over plain HTTP, personal and health data sent in clear | `js/config.js:3` |
| SEC-09 | 🟠 Major | Google API key leaked in client-side config | `js/config.js:4` |
| SEC-10 | 🟠 Major | API data inserted as HTML in the carousel (stored XSS) | `js/main.js:67` |
| SEC-11 | 🟠 Major | Web server configured without TLS and without HTTP to HTTPS redirect | `nginx.conf:2` |
| SEC-12 | 🟠 Major | No Content-Security-Policy or other security headers | `nginx.conf:11` |
| SEC-13 | 🟡 Minor | No lockfile for npm dependencies | repository |
| SEC-14 | 🟡 Minor | Same Google API key embedded in the contact page iframe URL | `contact.html:33` |
| SEC-15 | 🟡 Minor | Personal and health data written to the browser console | `js/inscription.js:23` |
| SEC-16 | 🟡 Minor | nginx version exposed in responses | `nginx.conf:8` |
| SEC-17 | 🟡 Minor | Directory listing enabled on the web server | `nginx.conf:9` |
| SEC-18 | 🟡 Minor | Wildcard CORS header on every static response | `nginx.conf:12` |
| SEC-19 | 🟡 Minor | Vulnerable direct dependency: bootstrap 3.3.7 (XSS) | `package.json:9` |
| SEC-20 | 🟡 Minor | Vulnerable direct dependency: jquery 3.4.1 (XSS) | `package.json:10` |
| SEC-21 | 🟡 Minor | Vulnerable direct dependency: lodash 4.17.15 (command injection, prototype pollution, ReDoS) | `package.json:11` |
| SEC-22 | 🟡 Minor | Vulnerable direct dependency: moment 2.29.1 (path traversal, ReDoS) | `package.json:12` |
| GREEN-01 | 🔴 Critical | Images served with Cache-Control "no-store": the whole /img/ folder is re-downloaded on every visit | `nginx.conf:17` |
| GREEN-02 | 🟠 Major | Interactive Google Maps iframe embedded for a single address, without lazy loading | `contact.html:32` |
| GREEN-03 | 🟠 Major | Gallery photos are 2.1 to 2.8 MB PNG files, all loaded upfront with no lazy loading, srcset or dimensions | `galerie.html:28` |
| GREEN-04 | 🟠 Major | Unminified library builds loaded from the CDN (jQuery, lodash, moment, Bootstrap) | `index.html:11` |
| GREEN-05 | 🟠 Major | Bootstrap JavaScript loaded on every home page but no Bootstrap component is used | `index.html:12` |
| GREEN-06 | 🟠 Major | Full lodash library loaded to call three array functions | `index.html:13` |
| GREEN-07 | 🟠 Major | Full moment.js with all locales loaded to format one date | `index.html:14` |
| GREEN-08 | 🟠 Major | Logo of 857.9 kB (800×800 px) displayed at 56 px high, loaded on every page | `index.html:18` |
| GREEN-09 | 🟠 Major | Autoplay 4K background video on the home page, with no poster and no preload control | `index.html:31` |
| GREEN-10 | 🟠 Major | The same full /actualites list is requested five times on each home page load | `js/main.js:34` |
| GREEN-11 | 🟠 Major | Scores polled every 2 seconds forever, including when the tab is hidden | `js/main.js:105` |
| GREEN-12 | 🟡 Minor | Four Google Fonts families loaded in full on every page, two of them used for a few words | `index.html:8` |
| GREEN-13 | 🟡 Minor | Full Bootstrap 3 stylesheet loaded from CDN to use a single class (.container) | `index.html:9` |
| GREEN-14 | 🟡 Minor | Obsolete 2022 carousel script loaded on the home page but never called | `index.html:97` |
| GREEN-15 | 🟡 Minor | Scroll listener recalculates card positions on every scroll event without throttling | `js/main.js:96` |
| GREEN-16 | 🟡 Minor | No HTTP caching for CSS, JavaScript and HTML: static files are revalidated or re-downloaded | `nginx.conf:11` |
| GREEN-17 | 🟡 Minor | gzip compression disabled in nginx: text assets are sent uncompressed | `nginx.conf:20` |
| GREEN-18 | 🟡 Minor | Four runtime dependencies declared in package.json but never imported by the site | `package.json:8` |

## Accessibility — 28 findings

### A11Y-01 · 🔴 Critical · Mobile menu button is a clickable div: not focusable, unnamed, no state

- **Where:** `index.html:19`
- **Rule:** WCAG 2.1.1; WCAG 4.1.2; RGAA 7.3
- **Finding:** Below 700px the navigation is hidden (style.css line 71) and only this div opens it. The div is not focusable, has no role, no accessible name (only the "☰" glyph), no aria-expanded and no keyboard handler, so keyboard and screen reader users cannot reach the site menu on small screens.
- **Extract:**

  ```
  <div class="burger" onclick="basculerMenu()">☰</div>
  ```
- **Fix:** Replace the div with a real button: <button type="button" class="burger" aria-expanded="false" aria-controls="menu" aria-label="Menu" onclick="basculerMenu()">☰</button>, and set aria-expanded to "true" in basculerMenu().
- **Verification:** confirmed by review — Line 19 is a plain div with onclick and no role, tabindex, name or keyboard handler; style.css hides #menu below 700px and only this div reveals it. The burger exists only on index.html, so on mobile galerie, contact and inscription have no navigation at all, making the site menu unreachable for keyboard and screen reader users.

### A11Y-02 · 🟠 Major · Contact map iframe has no title

- **Where:** `contact.html:32`
- **Rule:** RGAA 2.1; WCAG 4.1.2
- **Finding:** The Google Maps iframe (lines 32-34) has no title attribute, so screen reader users hear an unnamed frame and cannot tell what it contains (the location of the club).
- **Extract:**

  ```
  <iframe class="carte"
  ```
- **Fix:** Add a title: <iframe class="carte" title="Plan d'accès au gymnase, Montreuil" src="..." width="600" height="400"></iframe>.
- **Verification:** confirmed by review — The iframe at lines 32-34 has only class, src, width and height attributes, with no title, so it is an unnamed frame for screen reader users. The map is supplementary since the address is also written as text in the footer, but the frame itself is still unnamed, so major is kept.

### A11Y-03 · 🟠 Major · Global focus outline removed with no replacement

- **Where:** `css/style.css:14`
- **Rule:** WCAG 2.4.7; RGAA 10.7
- **Finding:** The rule *:focus { outline: none; } removes the focus indicator on every element of every page, and no other focus style exists in the stylesheet. Keyboard users cannot see which link, button or field has focus.
- **Extract:**

  ```
  *:focus {
  ```
- **Fix:** Replace it with a visible indicator: *:focus-visible { outline: 3px solid #1f6f43; outline-offset: 2px; }, and remove the outline: none rule.
- **Verification:** confirmed by review — The only focus rules in style.css are lines 14-15 (*:focus { outline: none; }), and search finds no other focus style in the repository. Form fields (inputs, select, textarea, search button on index.html and inscription.html) therefore lose any visible focus indicator; the description overstates it slightly, since Bootstrap 3's higher-specificity a:focus rule from the CDN likely still restores a ring on links, but this does not cancel the finding.

### A11Y-04 · 🟠 Major · Hero text in white sits directly on a video with no overlay

- **Where:** `css/style.css:93`
- **Rule:** WCAG 1.4.3; RGAA 3.2
- **Finding:** The pre-scan assumed a white page background, but .hero-texte (h1, paragraph and "Je m'inscris" button) is positioned over the video in index.html lines 31-32. There is no background or gradient overlay, so the contrast of white text depends on the moving frames of the video and cannot be guaranteed at 4.5:1 (3:1 for the large h1).
- **Extract:**

  ```
  color: #fff;
  ```
- **Fix:** Add a dark overlay behind the text, for example .hero::after { content: ""; position: absolute; inset: 0; background: rgba(0, 0, 0, 0.55); } with .hero-texte { z-index: 1; position: absolute; }, or give .hero-texte a background of rgba(0,0,0,0.6) with padding.
- **Verification:** confirmed by review — Checked index.html lines 30-36: the .hero-texte block (h1, paragraph, "Je m'inscris" link) sits over the autoplaying video, and style.css has no overlay, background or text-shadow on .hero or .hero-texte. White text contrast therefore depends on the unknown video frames and is not guaranteed, which is a conditional but real risk.

### A11Y-05 · 🟠 Major · "Je m'inscris" button: white text on orange, contrast 2.03:1

- **Where:** `css/style.css:101`
- **Rule:** WCAG 1.4.3; RGAA 3.2
- **Finding:** The .btn-secondaire rule sets white text (#fff) on the orange background var(--orange) = #f5a623 (line 100). The pre-scan ratio is 2.03:1, below the 4.5:1 required for this normal-size text. It is the main call-to-action of the home page ("Je m'inscris", index.html line 35).
- **Extract:**

  ```
  color: #fff;
  ```
- **Fix:** Use dark text on the orange background, which gives a ratio above 4.5:1: .btn-secondaire { color: #222; } (#222 on #f5a623 is about 9:1), or use a darker orange such as #9a5b00 with white text.
- **Verification:** confirmed by review — .btn-secondaire (lines 97-104) sets color #fff on background var(--orange) = #f5a623 (line 5), and index.html line 35 uses this class for "Je m'inscris" with normal-size text. I recomputed the ratio at about 2.03:1, well under 4.5:1.

### A11Y-06 · 🟠 Major · Scores text #aaa on white: contrast 2.32:1

- **Where:** `css/style.css:143`
- **Rule:** WCAG 1.4.3; RGAA 3.2
- **Finding:** The .scores paragraph (index.html line 69, in main on the white page background) is #aaaaaa on #ffffff. The pre-scan ratio is 2.32:1, below the 4.5:1 required for this small text (0.9rem). The live scores are hard to read.
- **Extract:**

  ```
  color: #aaa;
  ```
- **Fix:** Use a darker grey: .scores { font-size: 0.9rem; color: #595959; } (#595959 on white is about 7:1).
- **Verification:** confirmed by review — .scores (line 141-144) sets #aaa, and index.html line 69 places it in main on the body's white background (line 22). I recomputed the ratio at about 2.32:1 for 0.9rem text, which fails the 4.5:1 requirement.

### A11Y-07 · 🟠 Major · Placeholder #ccc on white: contrast 1.61:1, and it is the only label

- **Where:** `css/style.css:181`
- **Rule:** WCAG 1.4.3; RGAA 3.2
- **Finding:** input::placeholder is #cccccc on the white input background, 1.61:1 per the pre-scan (required 4.5:1). On inscription.html the placeholders ("Nom", "Prénom", "Date de naissance (JJ/MM/AAAA)", etc.) are the only visible text of those fields, so the field name and the format hint are hard to read.
- **Extract:**

  ```
  color: #ccc;
  ```
- **Fix:** Use a darker placeholder, for example input::placeholder { color: #666; } (about 5.7:1 on white), and add real visible labels (see the inscription.html finding).
- **Verification:** confirmed by review — input::placeholder is #ccc (line 181) on plain white inputs, and I recomputed the ratio at about 1.61:1. inscription.html lines 33-35 and 47-49 have placeholder-only inputs with no associated label element, so the placeholder is the only visible name for those fields.

### A11Y-08 · 🟠 Major · Footer text #555 on #333 background: contrast 1.70:1 (link #666: 2.20:1)

- **Where:** `css/style.css:239`
- **Rule:** WCAG 1.4.3; RGAA 3.2
- **Finding:** The .mentions paragraph sits in the footer (.pied, background #333 at line 233), so the background is dark and not white. #555 on #333 gives 1.70:1, far below 4.5:1 for this 0.75rem text. The "Espace bénévoles" link inside it (index.html line 93, styled by .mentions a at line 243, #666 on #333) gives 2.20:1, also failing. The pre-scan did not see this pair because it assumed a white background.
- **Extract:**

  ```
  color: #555;
  ```
- **Fix:** Lighten both: .mentions { color: #ccc; } and .mentions a { color: #fff; text-decoration: underline; } (#ccc on #333 is about 7.8:1, #fff about 12.6:1).
- **Verification:** confirmed by review — .mentions (line 237-240) is inside footer.pied (index.html line 91-93), whose background is #333 (line 233). I recomputed #555 on #333 at about 1.70:1 and the .mentions a #666 link at about 2.20:1, both failing 4.5:1 for 0.75rem text.

### A11Y-09 · 🟠 Major · Gallery photos have no alt attribute

- **Where:** `galerie.html:28`
- **Rule:** RGAA 1.1; WCAG 1.1.1
- **Finding:** The four photos of the gallery (lines 28-31) have no alt attribute, so screen readers announce the file names (galerie-1.png…) or nothing. The gallery consists only of images, so the content is inaccessible to blind users.
- **Extract:**

  ```
  <img src="img/galerie-1.png">
  ```
- **Fix:** Describe each photo: <img src="img/galerie-1.png" alt="Match de basket des U15 au gymnase des Tilleuls"> (write the real description of each photo for lines 29-31).
- **Verification:** not verified (the review gave no verdict on this finding)

### A11Y-10 · 🟠 Major · Home page has no lang attribute on <html>

- **Where:** `index.html:2`
- **Rule:** RGAA 8.1; WCAG 3.1.1
- **Finding:** The home page declares no language, while the other pages declare lang="fr". Screen readers cannot pick the right pronunciation and voice for the whole page, so the French content is read with an unpredictable default language.
- **Extract:**

  ```
  <html>
  ```
- **Fix:** Write <html lang="fr"> on line 2.
- **Verification:** confirmed by review — Line 2 is a bare "<html>" with no lang attribute, confirmed in the file. The finding's claim that the other pages declare lang="fr" is partly wrong: galerie, contact and admin do, but inscription.html declares lang="en"; the missing attribute on index.html is still a real defect.

### A11Y-11 · 🟠 Major · Viewport blocks pinch-zoom (user-scalable=no, maximum-scale=1)

- **Where:** `index.html:5`
- **Rule:** WCAG 1.4.4; RGAA 10.4
- **Finding:** The viewport forbids zooming on the home page only, so low-vision users cannot enlarge the text or the page on a phone. The other pages do not have this restriction.
- **Extract:**

  ```
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  ```
- **Fix:** Use <meta name="viewport" content="width=device-width, initial-scale=1"> without maximum-scale or user-scalable.
- **Verification:** confirmed by review — Line 5 contains maximum-scale=1 and user-scalable=no, while galerie, contact, inscription and admin use only width=device-width, initial-scale=1. The restriction is specific to the home page and blocks pinch-zoom for low-vision users.

### A11Y-12 · 🟠 Major · Logo image has no alt and the home link has no accessible name

- **Where:** `index.html:18`
- **Rule:** RGAA 1.1; RGAA 6.1; WCAG 1.1.1; WCAG 2.4.4
- **Finding:** The logo is the only content of the link and has no alt attribute, so the link has no accessible name and is announced as "link" alone. The same logo has the alt "Club Omnisport des Tilleuls, accueil" on the other pages.
- **Extract:**

  ```
  <a href="index.html"><img src="img/logo.png" class="logo"></a>
  ```
- **Fix:** Write <a href="index.html"><img src="img/logo.png" alt="Club Omnisport des Tilleuls, accueil" class="logo"></a>.
- **Verification:** confirmed by review — Line 18 is the link wrapping <img src="img/logo.png" class="logo"> with no alt attribute and no other text, so the link has no accessible name. galerie.html:12, contact.html:12 and inscription.html:15 provide alt="Club Omnisport des Tilleuls, accueil", which confirms the inconsistency.

### A11Y-13 · 🟠 Major · Hero video autoplays and loops with no pause control

- **Where:** `index.html:31`
- **Rule:** WCAG 2.2.2
- **Finding:** The 4K presentation video starts automatically, loops forever and has no controls attribute, so a user cannot pause or stop it. It plays in parallel with the title and the content, and the prefers-reduced-motion setting is not honored (no media query in style.css).
- **Extract:**

  ```
  <video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" autoplay loop muted playsinline></video>
  ```
- **Fix:** Add controls to the video, so users can pause it: <video ... controls muted playsinline> without autoplay, or keep autoplay and add a visible pause button wired to video.pause(). Also add @media (prefers-reduced-motion: reduce) { .hero video { display: none; } } in style.css.
- **Verification:** confirmed by review — Line 31 has autoplay and loop with no controls attribute, and the video sits behind the hero title for more than 5 seconds. style.css contains no prefers-reduced-motion query and no pause mechanism, so WCAG 2.2.2 is not met.

### A11Y-14 · 🟠 Major · Carousel arrows are clickable divs, not keyboard-operable

- **Where:** `index.html:50`
- **Rule:** WCAG 2.1.1; WCAG 4.1.2; RGAA 7.3
- **Finding:** The previous and next controls of the news carousel are divs with onclick (line 50 and line 52, class "fleche droite"), with no tabindex, no role and no name. Keyboard users cannot move through the carousel, and screen readers do not announce the controls.
- **Extract:**

  ```
  <div class="fleche gauche" onclick="carrouselPrecedent()">‹</div>
  ```
- **Fix:** Use buttons with names: <button type="button" class="fleche gauche" aria-label="Actualité précédente" onclick="carrouselPrecedent()">‹</button>, and the same for the "droite" control with aria-label="Actualité suivante".
- **Verification:** confirmed by review — Lines 50 and 52 are divs with onclick (classes "fleche gauche" and "fleche droite") with no tabindex, role or name; style.css:123-127 only sets cursor pointer. The carousel is not keyboard-operable, although the news items are also listed in #actualites, which limits the impact to partial.

### A11Y-15 · 🟠 Major · Matches table has no header cells (th), no scope and no caption

- **Where:** `index.html:58`
- **Rule:** WCAG 1.3.1; RGAA 5.x (data table headers)
- **Finding:** The "Prochains matchs" table uses bold td cells (lines 60-63) as column headers, with no th, no scope and no caption. Screen reader users hear each cell without its column name ("Date", "Section", "Adversaire", "Lieu"), so the match schedule cannot be read reliably.
- **Extract:**

  ```
  <table class="matchs">
  ```
- **Fix:** Use <thead><tr><th scope="col">Date</th><th scope="col">Section</th><th scope="col">Adversaire</th><th scope="col">Lieu</th></tr></thead> with <tbody> for the rows, and add <caption>Prochains matchs</caption> as first child of the table. Remove the <b> tags.
- **Verification:** confirmed by review — The table at line 58 has no caption, and its header row (lines 60-63) uses td elements wrapping b, with no th or scope. Screen reader users lose the column names for the match schedule.

### A11Y-16 · 🟠 Major · Page language set to English on a French registration page

- **Where:** `inscription.html:2`
- **Rule:** RGAA 8.2; WCAG 3.1.1
- **Finding:** The whole page is in French (title "Inscriptions — COT", labels, legend "L'adhérent"), but the html element declares lang="en". Screen readers read the French text with English pronunciation, which makes the form hard to understand.
- **Extract:**

  ```
  <html lang="en">
  ```
- **Fix:** Write <html lang="fr">.
- **Verification:** confirmed by review — Line 2 declares <html lang="en">, while the page content (title, h1, labels, legends, JS messages) is entirely in French. The problem exists as described.

### A11Y-17 · 🟠 Major · Required fields signalled only by the color red

- **Where:** `inscription.html:28`
- **Rule:** WCAG 1.4.1; RGAA 3.1
- **Finding:** The only indication that a field is required is its red border (class "obligatoire", style.css line 188) and the sentence "Les champs en rouge sont obligatoires". Users who cannot perceive color, and screen reader users, are not told which fields are required. The inputs have no required or aria-required attribute.
- **Extract:**

  ```
  <p>Les champs en <span class="rouge">rouge</span> sont obligatoires.</p>
  ```
- **Fix:** Add a text marker: "Les champs marqués d'un astérisque (*) sont obligatoires.", write <label>Nom <span aria-hidden="true">*</span></label> and add required (or aria-required="true") to each obligatoire input.
- **Verification:** confirmed by review — The only required-field indication is the red border from the .obligatoire class (style.css line 188) and the sentence on line 28; the inputs on lines 33-35, 47 carry no required or aria-required attribute. Confirmed.

### A11Y-18 · 🟠 Major · Registration fields have no label, only a placeholder

- **Where:** `inscription.html:33`
- **Rule:** RGAA 11.1; WCAG 3.3.2; WCAG 1.3.1
- **Finding:** The inputs for nom, prenom, naissance (lines 33-35), email, telephone and adresse (lines 47-49) have no label element, aria-label or aria-labelledby. Their only text is the placeholder, which browsers may use as a fallback name but which disappears once the user types, and is not a label (the naissance format hint is lost). The fieldset legends do not name each field.
- **Extract:**

  ```
  <input type="text" name="nom" placeholder="Nom" class="obligatoire">
  ```
- **Fix:** Add a visible label before each input: <label for="nom">Nom</label><input type="text" id="nom" name="nom" class="obligatoire">, and the same for prenom, naissance (with "Date de naissance (JJ/MM/AAAA)" as the label text), email, telephone and adresse.
- **Verification:** confirmed by review — The text inputs for nom, prenom, naissance, email, telephone and adresse have no associated label, aria-label or aria-labelledby; only placeholders are used (only the section select has a label element). Confirmed.

### A11Y-19 · 🟠 Major · Personal data fields lack autocomplete attributes

- **Where:** `inscription.html:33`
- **Rule:** WCAG 1.3.5
- **Finding:** None of the personal data inputs of the registration form has an autocomplete attribute (nom, prenom, naissance, email, telephone, adresse on lines 33-35 and 47-49). Users with motor or cognitive disabilities cannot have the browser fill them in from saved data.
- **Extract:**

  ```
  <input type="text" name="nom" placeholder="Nom" class="obligatoire">
  ```
- **Fix:** Add: name → autocomplete="family-name", prenom → autocomplete="given-name", naissance → autocomplete="bday" (with the format), email → autocomplete="email", telephone → autocomplete="tel", adresse → autocomplete="street-address".
- **Verification:** confirmed by review — None of the personal data inputs (nom, prenom, naissance, email, telephone, adresse) has an autocomplete attribute; a grep for autocomplete across the repo finds none on this page. This is a genuine WCAG 1.3.5 gap with partial impact, so major is kept.

### A11Y-20 · 🟠 Major · Form status message is not announced to screen readers

- **Where:** `inscription.html:62`
- **Rule:** WCAG 4.1.3; RGAA 7.5
- **Finding:** js/inscription.js writes the success or error result into this paragraph (lines 32 and 38) after an asynchronous request, but the element has no role="status" or aria-live. Screen reader users get no confirmation or error message after submitting.
- **Extract:**

  ```
  <p id="message-formulaire"></p>
  ```
- **Fix:** Write <p id="message-formulaire" role="status"></p> (or role="alert" for the error text), so the message is announced when the request completes.
- **Verification:** confirmed by review — js/inscription.js writes the success or error text into #message-formulaire (lines 32 and 38) after the fetch, and the paragraph on line 62 has no role="status" or aria-live. Confirmed.

### A11Y-21 · 🟠 Major · Missing-field error shown only by a red border, no text, no aria-invalid

- **Where:** `js/inscription.js:19`
- **Rule:** WCAG 3.3.1; WCAG 1.4.1; RGAA 7.5
- **Finding:** When a required field is empty, the script returns silently and only sets the border colour of all obligatory fields (including the ones already filled). No text message says what is wrong, no aria-invalid is set and the focus is not moved to the first error. Colour alone is the error signal, and it is not announced to screen readers.
- **Extract:**

  ```
  $(".obligatoire").css("border-color", "#d0021b");
  ```
- **Fix:** Collect the empty fields, write a text message in a role="alert" container (for example "Les champs Nom et E-mail sont obligatoires."), set aria-invalid="true" on each empty field, and move focus to the first one (.focus()).
- **Verification:** confirmed by review — Checked inscription.html and style.css: the obligatory fields have no `required` attribute, no aria-invalid, no error text or live region, and the only feedback is setting border-color to #d0021b, which is the same red the .obligatoire class already applies by default, so the error is effectively invisible and is not announced to screen readers. The focus is also not moved to the first error, so the finding is accurate.

### A11Y-22 · 🟡 Minor · Contact form personal data fields lack autocomplete

- **Where:** `contact.html:39`
- **Rule:** WCAG 1.3.5
- **Finding:** The name and email fields of the contact form (lines 39 and 41) have no autocomplete attribute, so the browser cannot fill them from the user's saved data.
- **Extract:**

  ```
  <input type="text" id="contact-nom" name="nom">
  ```
- **Fix:** Add autocomplete="name" to contact-nom and autocomplete="email" to contact-email (line 41).
- **Verification:** confirmed by review — The inputs for name (line 39) and email (line 41) have no autocomplete attribute, confirmed in the file. This is a WCAG 1.3.5 deviation with low impact, so minor is right.

### A11Y-23 · 🟡 Minor · Link opens a new tab without warning

- **Where:** `galerie.html:38`
- **Rule:** RGAA 6.2; WCAG 3.2.5
- **Finding:** The Facebook link opens in a new window (target="_blank") with no indication in its text or in the markup, so screen reader and keyboard users are not warned that the context changes.
- **Extract:**

  ```
  <a href="https://www.facebook.com/" target="_blank">Toutes les photos sur notre page Facebook</a>
  ```
- **Fix:** Add the warning to the link text: "Toutes les photos sur notre page Facebook (nouvelle fenêtre)", or add a visually hidden span with "(ouvre un nouvel onglet)".
- **Verification:** not verified (the review gave no verdict on this finding)

### A11Y-24 · 🟡 Minor · No skip link before the header navigation

- **Where:** `index.html:17`
- **Rule:** RGAA 12.7; WCAG 2.4.1
- **Finding:** The home page has no skip link to the main content, and the first focusable element is the logo link followed by the nav. The same header is repeated without skip link on galerie.html, contact.html, inscription.html and admin.html, which have no header at all. Landmarks partly compensate, but a skip link is still expected to cut through the four-link nav.
- **Extract:**

  ```
  <header class="entete">
  ```
- **Fix:** Add as the first child of body: <a href="#contenu" class="sr-only">Aller au contenu</a> (visible on focus with a :focus style), and add id="contenu" to <main class="container">. Repeat on the other pages.
- **Verification:** confirmed by review — A search for "skip" finds no skip link in any HTML file, and the header at line 17 is followed directly by the logo link and the nav. The finding's sentence about admin.html having a header is inaccurate (admin.html has none), but the missing skip link is real.

### A11Y-25 · 🟡 Minor · Two h1 headings on the home page

- **Where:** `index.html:33`
- **Rule:** RGAA 9.1; WCAG 1.3.1
- **Finding:** The page has two h1 elements: "Bougez avec le COT" in the hero (line 33) and "Actualités du club" at line 40. The page title is not clearly identified by a single top-level heading, which weakens the document outline.
- **Extract:**

  ```
  <h1>Bougez avec le COT</h1>
  ```
- **Fix:** Keep one h1 (the page topic). Turn the hero title into a styled element, for example <p class="hero-titre"> or an h2 that matches the outline, and keep <h1>Actualités du club</h1> or swap the roles so there is one h1.
- **Verification:** confirmed by review — The file has two h1 elements, "Bougez avec le COT" at line 33 and "Actualités du club" at line 40. This is a document-outline weakness of low impact, so minor is appropriate.

### A11Y-26 · 🟡 Minor · Heading levels skipped on the home page (h1 to h3, h3 to h5)

- **Where:** `index.html:57`
- **Rule:** RGAA 9.1; WCAG 1.3.1
- **Finding:** Heading levels jump from h1 (line 40) to h3 "Prochains matchs" at line 57, and from h3 to h5 at line 74 ("Basket", "Handball", "Volley-ball"). The h4 article titles injected by main.js (line 53) also sit directly under the h1 with no h2 or h3. Users navigating by headings get a wrong outline.
- **Extract:**

  ```
  <h3>Prochains matchs</h3>
  ```
- **Fix:** Use h2 for "Prochains matchs" and "Nos sections", and h3 for the section names at lines 74, 79 and 84. Use h3 for the articles generated in main.js line 53. Keep the visual style with CSS.
- **Verification:** confirmed by review — The file goes from h1 (line 40) to h3 (line 57) and from h3 (line 71) to h5 (line 74), and main.js:53 creates h4 article titles directly under the h1. The skipped levels are confirmed, with low impact.

### A11Y-27 · 🟡 Minor · Live scores updated without any live region

- **Where:** `index.html:69`
- **Rule:** WCAG 4.1.3; RGAA 7.5
- **Finding:** js/main.js line 88 rewrites the text of this paragraph every few seconds (setInterval, line 105), with no aria-live or role="status". Screen reader users are not told that the scores changed, and the live update is only visible by sight.
- **Extract:**

  ```
  <p id="scores-direct" class="scores"></p>
  ```
- **Fix:** Add aria-live="polite" to the paragraph: <p id="scores-direct" class="scores" aria-live="polite"></p>. Set the polling interval long enough to avoid excessive announcements.
- **Verification:** confirmed by review — The paragraph at line 69 has no aria-live or role=status, and main.js:88 rewrites its textContent on each setInterval tick (line 105, every 2 seconds). Score changes are therefore not announced to assistive technology.

### A11Y-28 · 🟡 Minor · Several "En savoir plus" links with no context

- **Where:** `index.html:76`
- **Rule:** RGAA 6.2; WCAG 2.4.4
- **Finding:** Three links with the identical text "En savoir plus" (lines 76, 81 and 86) all point to contact.html. Out of context (link list navigation) they do not say which section they refer to.
- **Extract:**

  ```
  <a href="contact.html">En savoir plus</a>
  ```
- **Fix:** Name each link with its section: <a href="contact.html">En savoir plus sur le basket<span class="sr-only"> ...</span></a>, or use aria-label="En savoir plus sur le handball", "En savoir plus sur le volley-ball".
- **Verification:** confirmed by review — Lines 76, 81 and 86 all contain the identical link text "En savoir plus" pointing to contact.html. Each sits in a card under its h5 section title, so context partly exists, which keeps the impact minor.

## Security — 22 findings

### SEC-01 · 🔴 Critical · Volunteer area access control is only client-side, and export links are exposed

- **Where:** `js/admin.js:6`
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Finding:** The password check runs in the browser, and the "access" is a localStorage flag ("benevole" = "oui", set at admin.js:7 and read at admin.js:14) that anyone can set from the console. The section is only hidden with the "hidden" attribute in admin.html, so the links to the member CSV export and to the medical certificates ZIP (admin.html:21-22) are already in the page source. The admin page is also linked from the public footer (index.html:93). Nothing on the client side protects these exports, and the server-side check cannot be verified from this repository.
- **Extract:**

  ```
  if (saisie === CONFIG.motDePasseBenevoles) {
  ```
- **Fix:** Enforce access on the API: the export endpoints (/export/inscriptions.csv, /export/certificats.zip) must require an authenticated session with a volunteer role, and return 401/403 otherwise. Remove the localStorage flag and the client comparison. Replace the links in admin.html with a call that carries the session cookie, and drop the public link from index.html.
- **Verification:** confirmed by review — admin.js:6 compares the typed password with CONFIG.motDePasseBenevoles and admin.js:7/14 use a localStorage flag, so the gate is client-side only. admin.html:21-22 places the CSV and certificate ZIP export links in the markup, hidden only by the hidden attribute, and index.html:93 links to the page; the password itself is hardcoded in js/config.js:9, which the finding did not mention and which makes the client-side gate trivially bypassable. Server-side protection of the export endpoints cannot be checked from the repository.

### SEC-02 · 🔴 Critical · Brevo (Sendinblue) API key hard-coded in public client-side config

- **Where:** `js/config.js:5`
- **Rule:** OWASP A05:2021 – Security Misconfiguration (CWE-798: hard-coded credentials)
- **Finding:** A full e-mail service API key is committed in a JavaScript file served to every visitor, and gitleaks flags it. Anyone can read it in the browser or in the repository history and use it to send e-mails under the club's account (phishing, spam, quota exhaustion). The key is not used by any code in the repository, so there is no reason for it to be shipped to the client.
- **Extract:**

  ```
  brevoApiKey: "xke************",
  ```
- **Fix:** Revoke and rotate the Brevo key now. Remove the key from js/config.js and from the git history. Keep it only on the server side (environment variable, e.g. process.env.BREVO_API_KEY) and call Brevo from the API, never from the browser.
- **Verification:** confirmed by review — The brevoApiKey value is present at line 5 of js/config.js, which is a public client-side file. A repository-wide search shows no other reference to brevoApiKey, so the key is unused by any code and needlessly exposed to every visitor.

### SEC-03 · 🔴 Critical · Volunteer area password hard-coded in client-side config (not detected by gitleaks)

- **Where:** `js/config.js:9`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures (CWE-798: hard-coded credentials)
- **Finding:** The password of the volunteer area is stored in clear in a public JavaScript file loaded by every page, and it is committed in the repository. gitleaks missed it because it is a generic password without a recognizable prefix. Anyone who opens the source of the site obtains the password that gives access to the members' data.
- **Extract:**

  ```
  motDePasseBenevoles: "Til********",
  ```
- **Fix:** Remove the password from js/config.js. Check it on the server (hash with bcrypt, scrypt or argon2 and compare it server-side, with a session cookie HttpOnly/Secure/SameSite). Change the password immediately, since it is already public in the history.
- **Verification:** confirmed by review — The volunteer password is at line 9 of js/config.js and js/admin.js line 6 compares the user input against it entirely on the client side. Setting localStorage "benevole" to "oui" also unlocks the dashboard, and admin.html links to the member exports, so the hard-coded secret is a real authentication weakness.

### SEC-04 · 🔴 Critical · DOM XSS through the ?q= search parameter

- **Where:** `js/main.js:28`
- **Rule:** OWASP A03:2021 – Injection (Cross-site Scripting, CWE-79)
- **Finding:** The value of the URL parameter q (read at main.js:21) is concatenated into HTML and assigned to innerHTML. A link such as index.html?q=<img src=x onerror=...> runs JavaScript in the club's origin when a visitor opens it. There is no Content-Security-Policy to limit the damage, and the attacker can read the localStorage flag or the pages of the site.
- **Extract:**

  ```
  trouvees.length + " résultat(s) pour <strong>" + q + "</strong>";
  ```
- **Fix:** Do not build HTML from the parameter. Write the text with textContent:
  var zone = document.getElementById("resultat-recherche");
  zone.textContent = trouvees.length + " résultat(s) pour ";
  var mis = document.createElement("strong");
  mis.textContent = q;
  zone.appendChild(mis);
- **Verification:** confirmed by review — The q value from location.search (line 21) is concatenated unescaped into a string assigned to innerHTML (lines 27-28). No Content-Security-Policy meta tag exists in any HTML file, so a crafted ?q= link executes script on the site origin.

### SEC-05 · 🟠 Major · Contact form posts to an http:// endpoint

- **Where:** `contact.html:37`
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Finding:** The name, e-mail and message of the visitor are sent in clear over HTTP. A browser on an https page would also block this request as mixed content, so the form breaks as soon as the site moves to TLS.
- **Extract:**

  ```
  <form id="form-contact" action="http://api.club-tilleuls.example/contact" method="post">
  ```
- **Fix:** Change the action to the https endpoint: action="https://api.club-tilleuls.example/contact", and make sure the API serves a valid certificate.
- **Verification:** confirmed by review — The form action at line 37 is http://api.club-tilleuls.example/contact, so name, email and message from the visitor are posted unencrypted. The claim that browsers would block it as mixed content is imprecise (browsers generally warn rather than block form posts), but the cleartext transmission of personal data is real, so major is kept.

### SEC-06 · 🟠 Major · Third-party scripts loaded from CDN without Subresource Integrity (home page)

- **Where:** `index.html:11`
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Finding:** jQuery, Bootstrap JS, lodash and moment (lines 11-14) are loaded from cdnjs without an integrity attribute and without crossorigin. If the CDN or one of these files is compromised, the attacker runs arbitrary code on the home page, with access to the localStorage flag and to the API calls. The page has no CSP to limit the damage.
- **Extract:**

  ```
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>
  ```
- **Fix:** Add integrity and crossorigin to each external script, with the hash published by cdnjs for that exact file:
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js" integrity="sha384-<hash from cdnjs>" crossorigin="anonymous"></script>
  Or better, serve these libraries from the site itself (they are already listed in package.json).
- **Verification:** confirmed by review — Lines 11-14 load jQuery, Bootstrap, lodash and moment from cdnjs with no integrity or crossorigin attribute. nginx.conf sets no Content-Security-Policy, and localStorage "benevole" is used by the same origin (admin.js), so a compromised CDN file would have same-origin access.

### SEC-07 · 🟠 Major · Third-party scripts loaded from CDN without Subresource Integrity (registration page)

- **Where:** `inscription.html:10`
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Finding:** On the registration page, jQuery and moment (lines 10-11) are loaded from cdnjs without integrity. This page collects the most sensitive data of the site (identity, birth date, phone, allergies, medical certificate), so a tampered script could read and send every field before the POST.
- **Extract:**

  ```
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>
  ```
- **Fix:** Add integrity="sha384-..." and crossorigin="anonymous" to lines 10 and 11, or serve the files from the same origin, as the package.json dependencies already allow.
- **Verification:** confirmed by review — The jQuery script (line 10) and moment script (line 11) are loaded from cdnjs with no integrity attribute, and the page collects identity, birth date, phone, allergies and a medical certificate upload. Confirmed as major, since compromise of a CDN script would expose the submitted data.

### SEC-08 · 🟠 Major · API served over plain HTTP, personal and health data sent in clear

- **Where:** `js/config.js:3`
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Finding:** All registrations (names, birth dates, address, phone, allergies and medical treatments, medical certificate PDF) are POSTed to an http:// endpoint. Anyone on the network path can read or modify the data, and the volunteer export links point to https, so the scheme is also inconsistent.
- **Extract:**

  ```
  apiUrl: "http://api.club-tilleuls.example",
  ```
- **Fix:** Use https everywhere: apiUrl: "https://api.club-tilleuls.example", with HSTS enabled on the API. Serve the site over TLS as well (see nginx.conf finding).
- **Verification:** confirmed by review — js/config.js line 3 sets apiUrl to http://, and js/inscription.js line 25 POSTs the registration form data (including birth date, which is displayed back) to that URL. The contact form in contact.html also posts to http://, while admin.html export links use https://, confirming the inconsistency.

### SEC-09 · 🟠 Major · Google API key leaked in client-side config

- **Where:** `js/config.js:4`
- **Rule:** OWASP A05:2021 – Security Misconfiguration (CWE-798)
- **Finding:** A Google API key is committed in the public configuration file and flagged by gitleaks. It is also written in the page source of contact.html. If it is not restricted by HTTP referrer and by API, anyone can reuse it and run up quota or billing on the club's Google Cloud project. The key is not used by js/config.js itself.
- **Extract:**

  ```
  googleMapsKey: "AIz************",
  ```
- **Fix:** In Google Cloud Console, restrict the key to the HTTP referrers of the site (https://www.club-tilleuls.example/*) and to the Maps Embed API only, and set a billing alert. Remove the unused googleMapsKey line from js/config.js.
- **Verification:** confirmed by review — The googleMapsKey value is at line 4 of js/config.js and is also hard-coded in the contact.html map embed URL, and config.js never uses it. Its exposure is partly inherent to browser-embedded Maps, so the impact depends on whether the key is restricted, which cannot be verified from the repository, but the finding's description is accurate.

### SEC-10 · 🟠 Major · API data inserted as HTML in the carousel (stored XSS)

- **Where:** `js/main.js:67`
- **Rule:** OWASP A03:2021 – Injection (Cross-site Scripting, CWE-79)
- **Finding:** jQuery .html() receives a string built from a.image and a.titre, taken from the API response without any escaping (lines 68-69). A title or image URL containing a quote or markup (for example "><img src=x onerror=...>) executes script in every visitor's browser. The impact depends on what the API accepts, which cannot be checked here, but the front end does not defend against it. The actualites list (lines 53-58) uses textContent and is not affected.
- **Extract:**

  ```
  $("#carrousel-contenu").html(
  ```
- **Fix:** Build the carousel with the DOM API instead of an HTML string:
  var img = document.createElement("img");
  img.src = a.image;   // validate that it starts with https:// or is a relative path
  img.alt = "";
  var p = document.createElement("p");
  p.textContent = a.titre + " — " + formaterDate(a.date);
  $("#carrousel-contenu").empty().append(img, p);
- **Verification:** confirmed by review — a.image and a.titre are concatenated into an HTML string passed to jQuery .html() (lines 67-70) with no escaping, while the actualites list correctly uses textContent. Exploitation depends on the API accepting markup, which cannot be verified from the repository, so major rather than critical.

### SEC-11 · 🟠 Major · Web server configured without TLS and without HTTP to HTTPS redirect

- **Where:** `nginx.conf:2`
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Finding:** The only server block listens on port 80 with no listen 443 ssl, no certificate and no redirect. The whole site, including the login page of the volunteer area and the forms, is served in clear and can be altered in transit.
- **Extract:**

  ```
  listen 80;
  ```
- **Fix:** Add a port-80 block that returns a 301 to https, and a TLS block:
  server { listen 80; server_name www.club-tilleuls.example; return 301 https://$host$request_uri; }
  server { listen 443 ssl http2; server_name www.club-tilleuls.example;
    ssl_certificate /etc/letsencrypt/live/www.club-tilleuls.example/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/www.club-tilleuls.example/privkey.pem;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always; ... }
- **Verification:** confirmed by review — The only server block is `listen 80;` with no 443/ssl, certificate, or redirect, and the repo has no other TLS termination. admin.html has a password field served through this config, so cleartext exposure is real, though the site is a student project and impact stays partial.

### SEC-12 · 🟠 Major · No Content-Security-Policy or other security headers

- **Where:** `nginx.conf:11`
- **Rule:** OWASP A05:2021 – Security Misconfiguration (OWASP Secure Headers Project)
- **Finding:** The configuration sets no Content-Security-Policy, X-Content-Type-Options, X-Frame-Options (or frame-ancestors), Referrer-Policy or Strict-Transport-Security. Pages use inline onclick handlers and innerHTML sinks (main.js:28, main.js:67), so a CSP is the main defence against the XSS findings, and without it any injected script runs freely. The site can also be framed for clickjacking.
- **Extract:**

  ```
  location / {
  ```
- **Fix:** Add in the server block (or in the location /):
  add_header Content-Security-Policy "default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com; style-src 'self' https://fonts.googleapis.com 'unsafe-inline'; font-src https://fonts.gstatic.com; img-src 'self' data: https:; frame-src https://www.google.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header X-Frame-Options "DENY" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;
  (Remove the inline onclick handlers so that script-src does not need 'unsafe-inline'.)
- **Verification:** confirmed by review — No add_header for Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy or HSTS exists in nginx.conf. main.js line 28 concatenates the URL parameter q into innerHTML, so a CSP would matter as defence in depth.

### SEC-13 · 🟡 Minor · No lockfile for npm dependencies

- **Where:** repository as a whole
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** The repository has a package.json but no package-lock.json (or yarn.lock). Each npm install resolves the ranges (such as "^14.1.1" for http-server) to whatever is newest, so builds are not reproducible and the audited versions can change silently.
- **Fix:** Run npm install once on a clean tree and commit package-lock.json. Use npm ci in the build and in the CI.
- **Verification:** confirmed by review — The file listing shows package.json but no package-lock.json or yarn.lock anywhere in the repository. The devDependency "http-server": "^14.1.1" uses a caret range, so installs are not reproducible, which matches the description; the impact is a low-severity good-practice gap.

### SEC-14 · 🟡 Minor · Same Google API key embedded in the contact page iframe URL

- **Where:** `contact.html:33`
- **Rule:** OWASP A05:2021 – Security Misconfiguration (CWE-798)
- **Finding:** The Google Maps key is written in clear in the iframe src, so it is visible in the HTML of the page and in the browser history. This is the same key as in js/config.js:4. A public key is expected in the browser, but only if it is restricted, which cannot be verified from the repository.
- **Extract:**

  ```
  src="https://www.google.com/maps/embed/v1/place?key=AIz************&q=Montreuil"
  ```
- **Fix:** Keep the key restricted by HTTP referrer (see js/config.js finding) and rotate it, since it is already published. Use the Maps Embed URL without a key where possible, or load the key from the server.
- **Verification:** confirmed by review — The key AIzaSyB7c2... appears in the iframe src at line 33 and identically in js/config.js:4, as the finding states. Google Maps Embed keys are meant to be public, so this is only a hygiene issue (hardcoded key in source) whose impact depends on unverifiable key restrictions; minor is kept.

### SEC-15 · 🟡 Minor · Personal and health data written to the browser console

- **Where:** `js/inscription.js:23`
- **Rule:** OWASP A09:2021 – Security Logging and Monitoring Failures (sensitive data in logs)
- **Finding:** The whole form, including name, birth date, e-mail, phone, address and the allergies/treatment field (health data), is printed to the console before sending. Browser extensions, shared computers or remote debugging tools can read it, and it contradicts the data minimisation principle.
- **Extract:**

  ```
  console.log("Inscription :", Object.fromEntries(donnees));
  ```
- **Fix:** Remove the line. If a trace is needed during development, log only the status: console.debug("Inscription envoyée"), and only in a development build.
- **Verification:** confirmed by review — Line 23 does log Object.fromEntries(donnees), which includes the name, birth date, e-mail, phone, address and the allergies/treatment textarea, to the console before submission. The exposure is client-side only and limited to the user's own data, so the impact is low, which supports the minor severity.

### SEC-16 · 🟡 Minor · nginx version exposed in responses

- **Where:** `nginx.conf:8`
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Finding:** With server_tokens on, every response and error page announces the exact nginx version, which helps an attacker choose known exploits.
- **Extract:**

  ```
  server_tokens on;
  ```
- **Fix:** Replace the line with: server_tokens off;
- **Verification:** confirmed by review — `server_tokens on;` is present at line 8, so nginx reports its version in headers and error pages. This is a standard low-impact hardening point.

### SEC-17 · 🟡 Minor · Directory listing enabled on the web server

- **Where:** `nginx.conf:9`
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Finding:** Any directory without an index file (for example /js/, /img/, /css/) lists all its files. This reveals the internal file structure and any file accidentally left in the document root, such as backups or the test files of the project.
- **Extract:**

  ```
  autoindex on;
  ```
- **Fix:** Set autoindex off; (or remove the line), and deny hidden and internal files:
  location ~ /\.(?!well-known) { deny all; }
- **Verification:** confirmed by review — `autoindex on;` is set at server level, and the project has subdirectories (js/, css/, img/) without index files, so listings would be generated. The impact is low-to-moderate exposure of file names, which fits minor.

### SEC-18 · 🟡 Minor · Wildcard CORS header on every static response

- **Where:** `nginx.conf:12`
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Finding:** The static site answers with Access-Control-Allow-Origin: * for all paths. No credentials are involved here, so the immediate risk is low, but the header is useless for a static site and widens the origins allowed to read its responses.
- **Extract:**

  ```
  add_header Access-Control-Allow-Origin *;
  ```
- **Fix:** Remove the line. Only the API should set CORS, with an explicit origin list: add_header Access-Control-Allow-Origin "https://www.club-tilleuls.example" always; (on the API server, never with credentials and *).
- **Verification:** confirmed by review — Line 12 adds `Access-Control-Allow-Origin *` in location /, which covers the static pages. The site has no credentialed API of its own here, so the risk is low and minor is the right severity.

### SEC-19 · 🟡 Minor · Vulnerable direct dependency: bootstrap 3.3.7 (XSS)

- **Where:** `package.json:9`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports bootstrap <=3.4.1 as vulnerable to cross-site scripting (moderate). Bootstrap 3 is also end-of-life, so it no longer receives fixes. The pages load the same version from the CDN (index.html:9, inscription.html:8). The impact is lower here because the markup does not use the affected data attributes in an obvious way.
- **Extract:**

  ```
  "bootstrap": "3.3.7",
  ```
- **Fix:** Plan the migration to Bootstrap 5.3.x (fixes the XSS, but it is a major change to the markup). Meanwhile, update the pinned version in package.json and the CDN link to the latest 3.4.x only if no other option is available, and avoid data-* attributes that come from user input.
- **Verification:** confirmed by review — bootstrap 3.3.7 is declared at line 9 and the same version is loaded from the CDN in index.html:9 and inscription.html:8. Bootstrap 3 is end-of-life and has a known XSS in tooltip/popover data attributes, but a grep finds no tooltip/popover/data-template usage in the site, so the practical exposure is low.

### SEC-20 · 🟡 Minor · Vulnerable direct dependency: jquery 3.4.1 (XSS)

- **Where:** `package.json:10`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports jquery <=3.4.1 as vulnerable to XSS (moderate). The vulnerable path is reached: main.js:67 passes API-derived HTML to .html(), and jQuery 3.4.1 does not sanitize it correctly in this case. The same version is loaded from the CDN on index.html:11 and inscription.html:10.
- **Extract:**

  ```
  "jquery": "3.4.1",
  ```
- **Fix:** Update to jquery 3.7.x or later (e.g. "jquery": "3.7.1") in package.json and in the CDN links with integrity. Also remove the .html() call on API data (see main.js:67 finding).
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — jquery 3.4.1 is declared at line 10 and loaded in index.html:11 and inscription.html:10, and main.js:67 does pass API data (a.image, a.titre) into .html(). However, jQuery does not sanitize HTML, so the stated "does not sanitize correctly" mechanism is wrong; the real XSS sink is the unescaped string concatenation in main.js:67, and the jQuery CVEs require sanitized HTML containing option elements, which is not the case here. The dependency is outdated, but the jQuery-specific reachability is weak, so the severity is lowered.

### SEC-21 · 🟡 Minor · Vulnerable direct dependency: lodash 4.17.15 (command injection, prototype pollution, ReDoS)

- **Where:** `package.json:11`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports lodash <=4.17.23 as high severity: command injection and code injection through _.template, prototype pollution and ReDoS. The site loads the same version from the CDN (index.html:13). The application itself only calls _.filter, _.flatten and _.sortBy (main.js), so the exposure is limited, but the library is loaded on every page.
- **Extract:**

  ```
  "lodash": "4.17.15",
  ```
- **Fix:** Update to lodash 4.18.1 or later (e.g. "lodash": "4.18.1") and the CDN link on index.html:13. Better: remove lodash entirely, since the three calls in main.js can be replaced by native Array methods.
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — lodash 4.17.15 is declared at line 11 and loaded only from index.html:13; the claim that it is loaded on every page is wrong, since inscription.html does not load it. main.js uses only _.filter, _.flatten and _.sortBy, none of which are the vulnerable template/merge/regex paths, so the reachable exposure is negligible and the severity is lowered from major.

### SEC-22 · 🟡 Minor · Vulnerable direct dependency: moment 2.29.1 (path traversal, ReDoS)

- **Where:** `package.json:12`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit reports moment <=2.29.3 as high severity: path traversal in moment.locale and inefficient regex complexity (ReDoS) in parsing. The registration page parses a user-typed birth date with moment (inscription.js:31), so the ReDoS is reachable from user input. The same version is loaded from the CDN on index.html:14 and inscription.html:11.
- **Extract:**

  ```
  "moment": "2.29.1"
  ```
- **Fix:** Update to moment 2.31.0 or later (e.g. "moment": "2.31.0"), and the CDN links. Moment is in maintenance mode: plan to replace it with a native Date or Intl parser for the simple DD/MM/YYYY format.
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — moment 2.29.1 is declared at line 12 and loaded in index.html:14 and inscription.html:11, and inscription.js:31 parses the user-typed birth date. The path traversal in moment.locale is a Node-side issue and main.js:3 only calls moment.locale("fr") with a constant; the ReDoS, with an explicit format, only affects the user's own browser tab, so the severity is lowered from major to minor.

## Green IT — 18 findings

### GREEN-01 · 🔴 Critical · Images served with Cache-Control "no-store": the whole /img/ folder is re-downloaded on every visit

- **Where:** `nginx.conf:17`
- **Rule:** RGESN (mise en cache HTTP des ressources statiques); CNUMR BP (cache navigateur des ressources statiques)
- **Finding:** The /img/ location forbids any caching, so the logo (img/logo.png, 857.9 kB) is downloaded again on every page of the site, and the four gallery PNGs (2.10 + 2.78 + 2.78 + 2.43 MB, about 9.1 MB) on every visit to galerie.html. The inventory total of /img/ is 10.95 MB, all re-fetched on each navigation.
- **Extract:**

  ```
  add_header Cache-Control "no-store";
  ```
- **Fix:** Let images be cached for a long time and fingerprint their names when they change:
      location /img/ {
          expires 30d;
          add_header Cache-Control "public, max-age=2592000, immutable";
      }
  Remove the "no-store" header.
- **Verification:** confirmed by review — `Cache-Control "no-store"` is set on /img/, and logo.png is referenced on every HTML page (index, contact, galerie, inscription), so about 0.86 MB is re-fetched per page. The gallery PNGs are used on galerie.html. The finding's gallery subtotal is wrong: 2.10+2.78+2.78+2.43 = 10.09 MB, not 9.1 MB, though the 10.95 MB /img/ total is correct. Several MB per visit fits the critical green-IT scale.

### GREEN-02 · 🟠 Major · Interactive Google Maps iframe embedded for a single address, without lazy loading

- **Where:** `contact.html:32`
- **Rule:** RGESN (fonctionnalités : éviter les gadgets lourds pour un besoin simple; ressources tierces); CNUMR BP (ne pas intégrer de carte interactive lourde, chargement différé des iframes)
- **Finding:** An interactive Google Maps embed (about a full third-party app with its own scripts and tiles) is loaded on every visit to contact.html just to show a postal address that is already written on the page (footer, line 49 and the coordinates). The iframe has no loading="lazy", so it starts loading with the page. Contact details or a static map image would meet the same need.
- **Extract:**

  ```
  <iframe class="carte"
  ```
- **Fix:** Replace the live embed with a link and, if a map is needed, a static image loaded on demand:
    <p><a href="https://www.openstreetmap.org/search?query=4+All%C3%A9e+des+Tilleuls+Montreuil">Voir le plan</a></p>
  Or keep the iframe but make it lazy: <iframe loading="lazy" …>.
- **Verification:** confirmed by review — The interactive Google Maps embed at lines 32-34 has no loading="lazy" and is loaded on contact.html only, to display an address already present as text in the footer (line 49). The third-party weight is real but limited to one page, so major is kept.

### GREEN-03 · 🟠 Major · Gallery photos are 2.1 to 2.8 MB PNG files, all loaded upfront with no lazy loading, srcset or dimensions

- **Where:** `galerie.html:28`
- **Rule:** RGESN (images : format et poids adaptés à l'usage); CNUMR BP (formats d'image modernes, chargement différé des images, srcset)
- **Finding:** The four photos are PNG files of 1200×900 px weighing 2.10, 2.78, 2.78 and 2.43 MB (about 9.1 MB for the page), while they are displayed at half the viewport width in a 2-column grid; photographs in PNG are far heavier than WebP/JPEG. The same lines 29 to 31 (img/galerie-2.png to galerie-4.png) have no loading="lazy", no srcset and no width/height, so the rows below the fold are downloaded immediately.
- **Extract:**

  ```
  <img src="img/galerie-1.png">
  ```
- **Fix:** Convert the photos to WebP (or JPEG), produce smaller widths and let the browser choose:
        <img src="img/galerie-1-640.webp" srcset="img/galerie-1-640.webp 640w, img/galerie-1-1200.webp 1200w" sizes="(max-width: 700px) 100vw, 50vw" width="1200" height="900" loading="lazy" alt="…">
  Apply the same to galerie-2, -3 and -4.
- **Verification:** not verified (the review gave no verdict on this finding)

### GREEN-04 · 🟠 Major · Unminified library builds loaded from the CDN (jQuery, lodash, moment, Bootstrap)

- **Where:** `index.html:11`
- **Rule:** RGESN (JavaScript : minifier les fichiers livrés); CNUMR BP (minifier les fichiers JS et CSS)
- **Finding:** The URLs point to the readable development builds (jquery.js, lodash.js, moment-with-locales.js, bootstrap.js, bootstrap.css) rather than the .min versions. The minified builds are several times smaller, so the home page downloads and parses far more JavaScript than needed. The same unminified jQuery is loaded on inscription.html:10, and the other unminified files are at index.html:12, 13, 14 and inscription.html:8 and 11.
- **Extract:**

  ```
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>
  ```
- **Fix:** Use the minified builds from the same CDN:
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.15/lodash.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.1/min/moment-with-locales.min.js"></script>
  (Better still, remove the libraries as described in the other findings.)
- **Verification:** confirmed by review — The URLs at lines 11-14 point to jquery.js, lodash.js, moment-with-locales.js, bootstrap.js and bootstrap.css rather than their .min variants, and the same unminified builds are used on inscription.html (lines 8, 10, 11). The overhead is substantial, and it is distinct from the library-choice findings GREEN-06 and GREEN-07.

### GREEN-05 · 🟠 Major · Bootstrap JavaScript loaded on every home page but no Bootstrap component is used

- **Where:** `index.html:12`
- **Rule:** RGESN (JavaScript : supprimer le code inutilisé); CNUMR BP (ne pas charger de bibliothèque inutile)
- **Finding:** The page has no Bootstrap plugin in use: no data-toggle, data-bs-*, modal, carousel, collapse or dropdown exists in any HTML file or script (js/main.js uses only its own functions). This 3.3.7 script, which also needs jQuery, is therefore downloaded and parsed for nothing on every visit to the home page.
- **Extract:**

  ```
  <script src="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/js/bootstrap.js"></script>
  ```
- **Fix:** Delete the line. If a Bootstrap plugin is ever needed, load only that plugin's file.
- **Verification:** confirmed by review — Line 12 loads bootstrap.js on the home page. A search finds no data-toggle, data-bs-*, modal, collapse, dropdown or carousel usage in any HTML file or script, and main.js uses only its own functions, so the script is unused.

### GREEN-06 · 🟠 Major · Full lodash library loaded to call three array functions

- **Where:** `index.html:13`
- **Rule:** RGESN (JavaScript : bibliothèque adaptée au besoin); CNUMR BP (éviter les bibliothèques lourdes pour une fonction)
- **Finding:** lodash (about 70 kB minified, far more in this unminified build) is used only in js/main.js for _.filter (line 24), _.flatten (line 41) and _.sortBy (line 51). Native Array methods do the same work, so the whole library is downloaded for three calls.
- **Extract:**

  ```
  <script src="https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.15/lodash.js"></script>
  ```
- **Fix:** Remove the lodash script and replace the calls in js/main.js:
    var trouvees = actualites.filter(function (a) { return a.titre.toLowerCase().indexOf(q.toLowerCase()) !== -1; });
    actualites = parCategorie.flat();
    [...actualites].sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }).reverse().forEach(…)
- **Verification:** confirmed by review — The lodash library at line 13 is used in js/main.js only for _.filter (line 24), _.flatten (line 41) and _.sortBy (line 51), which native array methods can replace. The whole library is loaded for those three calls.

### GREEN-07 · 🟠 Major · Full moment.js with all locales loaded to format one date

- **Where:** `index.html:14`
- **Rule:** RGESN (JavaScript : bibliothèque adaptée au besoin); CNUMR BP (éviter les bibliothèques lourdes pour une fonction)
- **Finding:** moment-with-locales.js bundles every locale, but the code uses one French locale and one format call: moment(a.date).format("dddd D MMMM YYYY") in js/main.js:56, plus a parse and format in js/inscription.js:31-34. The home page already has a native formatter (formaterDate, main.js:12), so moment is a duplicate. It is also loaded on inscription.html:11.
- **Extract:**

  ```
  <script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.1/moment-with-locales.js"></script>
  ```
- **Fix:** Drop moment and use the native Intl API, which is built into browsers:
    new Date(a.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
  
- **Verification:** confirmed by review — The moment-with-locales bundle at line 14 is used in main.js:56 for one format call and in inscription.js:31-34 for a parse and format. The home page already has the native formaterDate (main.js:12), and inscription.html also loads this bundle at line 11.

### GREEN-08 · 🟠 Major · Logo of 857.9 kB (800×800 px) displayed at 56 px high, loaded on every page

- **Where:** `index.html:18`
- **Rule:** RGESN (images : dimensions adaptées à l'affichage); CNUMR BP (dimensionner les images à leur taille d'affichage, format adapté)
- **Finding:** img/logo.png is 857.9 kB for an 800×800 px image, but style.css:46 displays it at height: 56px, so the file carries about 14 times the displayed pixels (about 112 px needed on a 2x screen). The same logo is also used in galerie.html:12, contact.html:12 and inscription.html:15, so the weight is paid on every page.
- **Extract:**

  ```
  <a href="index.html"><img src="img/logo.png" class="logo"></a>
  ```
- **Fix:** Export a logo sized for its use (for example 112×112 px at 2x) as SVG or optimised PNG/WebP, and reference it with explicit dimensions:
      <img src="img/logo-112.webp" width="56" height="56" class="logo" alt="Club Omnisport des Tilleuls, accueil">
  An SVG logo would weigh a few kB.
- **Verification:** confirmed by review — The inventory shows img/logo.png at 857.9 kB and 800×800 px, style.css:45-47 displays it at height 56px, and the same logo is used at galerie.html:12, contact.html:12 and inscription.html:15. The "14 times" ratio is linear (the area ratio is about 200×), but the waste is real, and nginx.conf's no-store on /img/ forces re-download on every visit.

### GREEN-09 · 🟠 Major · Autoplay 4K background video on the home page, with no poster and no preload control

- **Where:** `index.html:31`
- **Rule:** RGESN (médias : pas de lecture automatique de vidéo lourde); CNUMR BP (vidéo : preload, poster, lecture à la demande)
- **Finding:** A 4K video (file name "presentation-saison-4k.mp4") starts automatically in a loop on every visit to the home page, with no poster image and no preload="none", so the browser starts downloading it at once; on mobile this costs data and battery for a purely decorative background. The file size is not in the inventory and could not be measured.
- **Extract:**

  ```
  <video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" autoplay loop muted playsinline></video>
  ```
- **Fix:** Use a short, lower-resolution clip, or replace the video with a poster image and load the video only on demand:
      <video poster="img/hero.webp" preload="none" loop muted playsinline>
        <source src="https://media.club-tilleuls.example/video/presentation-saison-720p.webm" type="video/webm">
      </video>
  (and skip the video entirely when prefers-reduced-motion is set).
- **Verification:** confirmed by review — Line 31 has a video with autoplay, loop and muted, no poster and no preload attribute, so it downloads on every home visit as decorative background. The file is external and its size cannot be measured, which keeps the severity at major rather than critical. This is a separate green IT concern from the accessibility finding A11Y-13 on the same line.

### GREEN-10 · 🟠 Major · The same full /actualites list is requested five times on each home page load

- **Where:** `js/main.js:34`
- **Rule:** RGESN (réseau : éviter les requêtes répétées, limiter le volume chargé); CNUMR BP (éviter les requêtes redondantes, pagination)
- **Finding:** chargerActualites() runs this fetch once per category (five categories in CONFIG.categories), each time downloading the complete list of news and then filtering it on the client. This makes five identical requests and transfers the data five times per visit, with no pagination or limit.
- **Extract:**

  ```
  return fetch(CONFIG.apiUrl + "/actualites")
  ```
- **Fix:** Fetch once and group in memory, or let the API filter and paginate:
    return fetch(CONFIG.apiUrl + "/actualites")
      .then(function (r) { return r.json(); })
      .then(function (toutes) { actualites = toutes; afficherActualites(); afficherCarrousel(); afficherRecherche(); });
  Or request only what is shown: fetch(CONFIG.apiUrl + "/actualites?limit=10").
- **Verification:** confirmed by review — The map over CONFIG.categories (five entries, config.js:8) calls fetch on the full /actualites endpoint inside the callback, so the same list is downloaded five times and filtered client-side, with no pagination.

### GREEN-11 · 🟠 Major · Scores polled every 2 seconds forever, including when the tab is hidden

- **Where:** `js/main.js:105`
- **Rule:** RGESN (réseau : limiter la fréquence des requêtes périodiques); CNUMR BP (éviter le polling, adapter la fréquence de rafraîchissement)
- **Finding:** With rafraichissementScores set to 2000 ms (config.js:7), each open page sends about 30 requests per minute (1 800 per hour) to /scores/direct for as long as it stays open. The timer is never cleared and does not pause in a background tab, so it keeps the network and the server busy for little visible value.
- **Extract:**

  ```
  setInterval(rafraichirScores, CONFIG.rafraichissementScores);
  ```
- **Fix:** Poll less often and pause when the page is hidden:
    var minuteur = null;
    function demarrerScores() { minuteur = setInterval(rafraichirScores, 60000); }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) clearInterval(minuteur); else { rafraichirScores(); demarrerScores(); }
    });
    demarrerScores();
  Or push live scores with Server-Sent Events / WebSocket if live updates are really needed.
- **Verification:** confirmed by review — setInterval at 2000 ms (config.js:7) is never cleared and has no visibilityState check, so polling /scores/direct continues indefinitely in background tabs. Payloads are small, so the impact is recurring rather than volume-heavy, but it is a real, systematic waste.

### GREEN-12 · 🟡 Minor · Four Google Fonts families loaded in full on every page, two of them used for a few words

- **Where:** `index.html:8`
- **Rule:** RGESN (polices : limiter le nombre et le poids des polices web); CNUMR BP (polices web : sous-ensembles, nombre limité de polices)
- **Finding:** Four font families are requested, with the full variable range for Montserrat (100 to 900) and Open Sans (300 to 800). Pacifico is used only for the hero text (style.css:94, a few words and a button), and Bebas Neue only for the h5 section titles (style.css:30). The same link is repeated on galerie.html:7, contact.html:7 and inscription.html:7.
- **Extract:**

  ```
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico&display=swap">
  ```
- **Fix:** Keep one or two families and only the weights actually used, for example:
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600&family=Montserrat:wght@600;700&display=swap">
  Use the system font stack for the decorative text (Pacifico, Bebas Neue) or drop them.
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Line 8 requests four families, with the full variable ranges for Montserrat and Open Sans. Pacifico is used only in .hero-texte (style.css:94) and Bebas Neue only for h5 (style.css:30), and the same link is repeated on galerie:7, contact:7 and inscription:7. The waste is real but modest (a few hundred kB of font files at most), so I downgraded it from major to minor.

### GREEN-13 · 🟡 Minor · Full Bootstrap 3 stylesheet loaded from CDN to use a single class (.container)

- **Where:** `index.html:9`
- **Rule:** RGESN (CSS : supprimer le code inutilisé); CNUMR BP (supprimer le CSS inutilisé)
- **Finding:** The whole Bootstrap 3.3.7 stylesheet is downloaded, but the only Bootstrap class used in the markup is "container" (index.html:39, galerie.html, contact.html, inscription.html:26). Almost all of its rules are never applied. The same stylesheet is also loaded on inscription.html:8.
- **Extract:**

  ```
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/css/bootstrap.css">
  ```
- **Fix:** Remove the Bootstrap link and move the few needed rules (.container width and padding) into css/style.css, which already holds the site's styles:
    .container { max-width: 1170px; margin: 0 auto; padding: 0 15px; }
- **Verification:** confirmed by review — Line 9 loads the full Bootstrap 3.3.7 stylesheet, and the only Bootstrap class used across the pages is "container" (index.html:39, galerie.html:23, inscription.html:26). The claim that almost all rules are never applied is overstated, since Bootstrap's base rules affect elements such as forms and tables, but the unused-CSS waste is real and minor.

### GREEN-14 · 🟡 Minor · Obsolete 2022 carousel script loaded on the home page but never called

- **Where:** `index.html:97`
- **Rule:** RGESN (JavaScript : supprimer le code mort); CNUMR BP (supprimer le code inutilisé)
- **Finding:** js/ancien-carrousel.js ("Carrousel de la saison 2022") defines CarrouselEquipes, but nothing calls CarrouselEquipes.demarrer(), so the script is downloaded and executed on every home visit for no effect. The "carrousel" of the home page is actually handled by main.js (carrouselSuivant, carrouselPrecedent).
- **Extract:**

  ```
  <script src="js/ancien-carrousel.js"></script>
  ```
- **Fix:** Delete js/ancien-carrousel.js and the script tag on line 97 (and the file from the repository).
- **Verification:** confirmed by review — Line 97 loads js/ancien-carrousel.js on the home page only. The file defines CarrouselEquipes, but a search finds no call to demarrer anywhere, so the 885-byte script runs with no effect.

### GREEN-15 · 🟡 Minor · Scroll listener recalculates card positions on every scroll event without throttling

- **Where:** `js/main.js:96`
- **Rule:** RGESN (JavaScript : limiter les traitements déclenchés par le défilement); CNUMR BP (throttle/debounce des écouteurs de scroll)
- **Finding:** Every scroll event runs getBoundingClientRect() and writes style.opacity for each .section-carte (main.js:97-100). The reads and writes alternate, which can force a layout on each card, and the work runs even when nothing changes. The impact is small with three cards, but it repeats on every scroll frame.
- **Extract:**

  ```
  window.addEventListener("scroll", function () {
  ```
- **Fix:** Use an IntersectionObserver so the browser reports visibility without per-scroll work, or at least throttle with requestAnimationFrame:
    var observateur = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) { e.target.style.opacity = e.isIntersecting ? 1 : 0.3; });
    });
    document.querySelectorAll(".section-carte").forEach(function (c) { observateur.observe(c); });
- **Verification:** confirmed by review — The scroll listener is unthrottled and, for each .section-carte, interleaves getBoundingClientRect reads with style.opacity writes (lines 97-100). index.html has three such cards (lines 73, 78, 83), so the impact is small, as the finding states.

### GREEN-16 · 🟡 Minor · No HTTP caching for CSS, JavaScript and HTML: static files are revalidated or re-downloaded

- **Where:** `nginx.conf:11`
- **Rule:** RGESN (mise en cache HTTP des ressources statiques); CNUMR BP (cache HTTP : Cache-Control, ETag)
- **Finding:** The general location block sets no Cache-Control or expires for css/style.css and js/*.js, so browsers must revalidate them on each visit. Only /img/ has a header, and that one is "no-store" (see the critical finding on line 17). Nothing shows a long-lived, fingerprinted cache policy for static assets.
- **Extract:**

  ```
  location / {
  ```
- **Fix:** Cache static assets for a long time and revalidate HTML:
      location ~* \.(css|js|svg|woff2)$ {
          expires 30d;
          add_header Cache-Control "public, max-age=2592000";
      }
      location ~* \.html$ {
          add_header Cache-Control "no-cache";
      }
  (Version the file names of CSS/JS when they change.)
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — location / sets no Cache-Control or expires, so css/style.css and js/*.js are revalidated on each visit. nginx still sends ETag and Last-Modified by default, so the usual cost is a 304 without a body, not a full re-download. Given files of about 3 kB, the impact is minor rather than major.

### GREEN-17 · 🟡 Minor · gzip compression disabled in nginx: text assets are sent uncompressed

- **Where:** `nginx.conf:20`
- **Rule:** RGESN (compression des ressources transférées); CNUMR BP (activer la compression gzip/brotli)
- **Finding:** HTML, CSS (css/style.css, 3.2 kB), JavaScript (js/*.js, up to 3.3 kB each) and SVG are sent uncompressed, as the gzip directive is off. The local files are small, but the full unminified CDN scripts are not compressed on this server's responses either, and text compression is a standard saving on every response.
- **Extract:**

  ```
  gzip off;
  ```
- **Fix:** Enable compression for text types:
      gzip on;
      gzip_comp_level 6;
      gzip_min_length 256;
      gzip_types text/css application/javascript image/svg+xml application/json;
  (Or brotli, if the nginx build provides it.)
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — `gzip off;` is present, so the local text assets are sent uncompressed. However, the local text assets total only about 20 to 25 kB, and the claim about the CDN scripts is wrong because cdnjs serves them, not this server. The real saving is small, so the severity is downgraded to minor.

### GREEN-18 · 🟡 Minor · Four runtime dependencies declared in package.json but never imported by the site

- **Where:** `package.json:8`
- **Rule:** RGESN (dépendances : ne déclarer que le nécessaire); CNUMR BP (supprimer les dépendances inutilisées)
- **Finding:** bootstrap, jquery, lodash and moment are declared as dependencies, yet no file in the repository requires or imports them (no require(), import or node_modules reference). The HTML loads its own CDN copies, so `npm install` pulls several MB of packages that are never served. These declared versions (for example lodash 4.17.15, moment 2.29.1) also carry the npm audit vulnerabilities listed in the inventory.
- **Extract:**

  ```
  "dependencies": {
  ```
- **Fix:** Remove the unused entries from package.json, keeping only http-server as a devDependency for local use:
    "dependencies": {},
    "devDependencies": { "http-server": "^14.1.1" }
  If the libraries should instead be served locally, import them from node_modules into a single bundle rather than from the CDN.
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — A search finds no require(), import or node_modules reference to bootstrap, jquery, lodash or moment; the HTML files load these libraries from the CDN and package.json has no build step that uses them. The waste is a one-time cost at npm install time, not on every visit, so it is a minor good-practice deviation rather than major.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Security | Carousel and CSS... (placeholder check) | repository | The finding is a placeholder with a truncated title, no file, no line, no rule and no concrete description of any problem, so it is speculative and cannot be verified. Nothing in the repository was found to support it. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.


### Agent summaries

<details><summary>Accessibility</summary>

The accessibility audit is done: 28 findings recorded (3 critical, 19 major, 6 minor, counting the critical burger menu). I read every HTML page, `css/style.css`, `js/main.js`, `js/inscription.js`, `js/admin.js` and `js/ancien-carrousel.js`, and checked the SVG separator. I checked each pre-scan item in its file and recomputed the contrast pairs the scan missed.

**Corrections to the pre-scan**
- `.burger` and `#menu a` (white on the green header `#1f6f43`, about 6.1:1) pass. The scan assumed a white page background. I did not report them.
- `.hero-texte` is white text placed over the autoplaying video with no overlay. This is a real finding, reported as a contrast risk, because the ratio depends on the video frames.
- The footer `.mentions` text (`#555` on `#333`, about 1.70:1) and its link (`#666`, about 2.20:1) were missed by the scan. Reported.

**Main findings**
- **Critical:** the mobile menu button (`index.html:19`) is a `div` with `onclick`. It is not focusable, has no name and no state, so keyboard and screen reader users cannot open the navigation below 700px.
- **Major:** `lang` is missing on the home page and wrong on the inscription page (`lang="en"` on a French page). Pinch-zoom is blocked on the home page. The gallery photos have no `alt`. The focus outline is removed globally. Four contrast failures: the orange CTA (2.03:1), the scores (2.32:1), the placeholders (1.61:1) and the footer (1.70:1). Required fields and errors are shown only in red. The registration fields have no labels and no autocomplete. The form status message is not announced. The map iframe has no title. The matches table has no header cells. The carousel arrows and the hero video (autoplay, no pause control) are problems in their own right.
- **Minor:** two `h1` on the home page, skipped heading levels, "En savoir plus" links without context, no skip link, live scores with no live region, autocomplete on the contact form, and the new-tab link without warning.

**Not verified (needs a browser or the real content)**
- Captions for the hero video: it is `muted`, so I did not report a captions finding. This depends on whether the video carries speech that matters.
- Actual contrast of the hero text over the video frames, and the rendered focus and layout at real zoom levels.
- The contact page's accessibility information (mobility access) is in a `sr-only` paragraph, so sighted users never see it. I judged this a content question rather than a criterion failure, so I did not report it.
- The section cards fade to opacity 0.3 when they are below the fold (`js/main.js:99`). Not reported: it is transient and needs a browser to judge.
- The `ancien-carrousel.js` auto-rotation is never started (`CarrouselEquipes.demarrer` is not called), so it is not an active autoplay problem.

**Outside this axis, noticed in passing (not reported):** a Google API key in the iframe `src` (`contact.html:33`), secrets in `js/config.js`, a plain `http://` form action on the contact form, and jQuery `.html()` injection of API-provided values in `js/main.js`.

</details>

<details><summary>Security</summary>

I examined the whole repository on the security axis and recorded 22 findings, but one of the calls was a mistake: finding #23 is a placeholder with no file, no real problem, and no proof. I have no tool to delete a finding, so it must be removed from the report by hand. Everything else in the report is intentional.

**What I read in full:** `js/config.js`, `js/admin.js`, `js/main.js`, `js/inscription.js`, `js/ancien-carrousel.js`, `package.json`, `nginx.conf`, `README.md`, `.gitattributes`, `img/vague.svg`, and all HTML pages (`index`, `admin`, `inscription`, `contact`, `galerie`). I also ran grep sweeps for secrets, sinks (`innerHTML`, `.html()`, `localStorage`, `target=_blank`) and `integrity=`.

**Secrets:** gitleaks flagged two lines in `config.js`. I confirmed the Brevo key (critical) and the Google key (major). The tool missed the volunteer password `motDePasseBenevoles` (critical). The same Google key also appears in `contact.html:33`, which I reported separately (minor). No `.env`, CI or Dockerfile is in the repository, so those checks do not apply.

**Main issues:**
- The volunteer gate is client-side only, and the export links for members and medical certificates are in the page source (critical).
- Reflected DOM XSS through `?q=` in `main.js:28` (critical), plus an XSS sink on API data in `main.js:67` (major).
- The API and the forms run over plain HTTP, and nginx does not terminate TLS (major).
- No CSP or other security headers, and no SRI on the CDN scripts of `index.html` and `inscription.html` (major).
- Four direct dependencies have known vulnerabilities; I reported one finding per dependency, with the package.json line.
- Minor items: `aut*********`, `server_tokens on`, wildcard CORS, personal and health data logged to the console, and no lockfile.

**What I could not verify from the repository:**
- Whether the API enforces authentication on the export endpoints and validates uploads (server-side code is not in the repository). This is why I did not report the export links as a separate finding.
- Whether the Google key is restricted by referrer in the Google console.
- Whether TLS is terminated by a load balancer in front of this nginx.
- Actual exploitability of the XSS and the dependency issues in a browser (requires running the site).

**Not reported, for other axes:** the accessibility pre-scan items, and `nginx.conf:20` (`gzip off`) and `/img/` `no-store` caching, which are green-IT concerns. Also noted: the README says "ne pas déployer" but also documents production deployment.

</details>

<details><summary>Green IT</summary>

I recorded 18 Green IT findings: 1 critical, 11 major and 6 minor. Most of the weight is in images and caching, followed by the front-end JavaScript loaded on the home page.

**What I examined**
- All HTML pages, `js/main.js`, `js/inscription.js`, `js/admin.js`, `js/config.js`, `js/ancien-carrousel.js`, `css/style.css`, `package.json`, `nginx.conf`, `README.md`, `.gitattributes` and `img/vague.svg`.
- Image weights and displayed sizes from the inventory, including the 800×800 logo shown at 56 px and the four 1200×900 gallery PNGs.
- Usage checks by search: no Bootstrap component or data attribute is used, `CarrouselEquipes` is never called, and no file imports the npm packages. `analyticsId` in `config.js` is not loaded by any page.

**Main findings**
- **Critical:** `nginx.conf` sends `Cache-Control: no-store` on `/img/`, so the logo (858 kB) is re-downloaded on every page and the gallery (about 9.1 MB) on every visit to that page.
- **Major, images and media:** the gallery photos are PNG files of 2.1 to 2.8 MB with no lazy loading, srcset or dimensions. The logo is 857.9 kB for a 56 px display. The home page autoplays a 4K video with no poster or preload control.
- **Major, fonts and libraries:** four Google Fonts families load on every page, two of them for a few decorative words. Unminified CDN builds are used. Bootstrap JS is loaded with no component in use. Full lodash serves three array calls, and full moment serves one date format.
- **Major, dependencies:** `package.json` declares four runtime packages that no file imports, and they are loaded from the CDN instead.
- **Major, network and client:** the same `/actualites` list is fetched five times per page load. Scores are polled every 2 s forever, including in background tabs.
- **Major, functional sobriety and delivery:** a Google Maps embed is used for a single address. `gzip off` is set, and static CSS and JS have no cache policy.
- **Minor:** Bootstrap CSS used only for `.container`, an unthrottled scroll listener, and a dead 2022 carousel script still loaded.

**What I could not verify**
- The sizes of the remote assets (4K video, CDN libraries, Google Fonts) are not in the inventory, so the findings on them rely on the file names and the code, not measured weights.
- The API behind `api.club-tilleuls.example` is not in the repository, so server-side issues (N+1 queries, pagination, indexes, caching of responses) could not be checked.
- The RGESN and CNUMR references are given by theme, not by criterion number, because I could not check the numbering against the official lists.
- The repository has no Dockerfile or CI configuration, so those delivery checks do not apply. I did not report the missing lockfile, which is a reproducibility issue rather than a Green IT one.
- Secrets in `config.js`, the open CORS header and the autoindex setting belong to the security axis, and accessibility issues belong to the accessibility agent. I left them out.
- Page weight, load time and the real cost of the scroll and polling loops would need a browser measurement to confirm.

</details>

### Cost of the audit

66 model requests in 263 s: 803,892 input tokens (including 516,236 read from the cache) and 153,869 output tokens.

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
- js/config.js:5 — generic-api-key — Detected a Generic API Key, potentially exposing access to various services and sensitive operations.
- js/config.js:4 — gcp-api-key — Uncovered a GCP API key, which could lead to unauthorized access to Google Cloud services and data breaches.

## npm audit (known vulnerabilities of the dependencies)
Direct dependencies (declared in the package.json):
- bootstrap <=3.4.1 — moderate — XSS vulnerability that affects bootstrap; bootstrap Cross-site Scripting vulnerability; Bootstrap vulnerable to Cross-Site Scripting (XSS); Bootstrap Cross-site Scripting vulnerability — fix: bootstrap@5.3.9 (major version bump) [package.json]
- jquery <=3.4.1 — moderate — Potential XSS vulnerability in jQuery — fix: jquery@3.8.0 [package.json]
- lodash <=4.17.23 — high — Command Injection in lodash; Prototype Pollution in lodash; Regular Expression Denial of Service (ReDoS) in lodash; lodash vulnerable to Code Injection via `_.template` imports key names — fix: lodash@4.18.1 [package.json]
- moment <=2.29.3 — high — Path Traversal: 'dir/../../filename' in moment.locale; Moment.js vulnerable to Inefficient Regular Expression Complexity — fix: moment@2.31.0 [package.json]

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
- contact.html:32 — iframe without title — <iframe src="https://www.google.com/maps/embed/v1/place?…"> has no title
- css/style.css:15 — focus indicator removed — "*:focus" sets outline: none with no replacement style in the same rule
- galerie.html:28 — img without alt — <img src="img/galerie-1.png"> has no alt attribute
- galerie.html:29 — img without alt — <img src="img/galerie-2.png"> has no alt attribute
- galerie.html:30 — img without alt — <img src="img/galerie-3.png"> has no alt attribute
- galerie.html:31 — img without alt — <img src="img/galerie-4.png"> has no alt attribute
- index.html:5 — zoom blocked — viewport content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" prevents zooming
- index.html:18 — img without alt — <img src="img/logo.png"> has no alt attribute
- index.html:18 — a without accessible name — <a> has no text, no image alt and no aria-label
- index.html:19 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- index.html:31 — media autoplay — <video autoplay> without controls
- index.html:31 — video without captions — <video> has no <track kind="captions">
- index.html:50 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- index.html:52 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- index.html:76 — unclear link text — <a> text "En savoir plus" does not make sense out of context
- index.html:81 — unclear link text — <a> text "En savoir plus" does not make sense out of context
- index.html:86 — unclear link text — <a> text "En savoir plus" does not make sense out of context
- inscription.html:33 — form field without label — <input type="text" name="nom"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Nom")
- inscription.html:34 — form field without label — <input type="text" name="prenom"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Prénom")
- inscription.html:35 — form field without label — <input type="text" name="naissance"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Date de naissance (JJ/MM/AAAA)")
- inscription.html:47 — form field without label — <input type="email" name="email"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "E-mail")
- inscription.html:48 — form field without label — <input type="tel" name="telephone"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Téléphone")
- inscription.html:49 — form field without label — <input type="text" name="adresse"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Adresse postale")

### Contrast (WCAG 1.4.3, computed from the declared CSS colors: 12 text/background pair(s) checked)
Failing, background declared in the CSS (reliable):
- css/style.css:101 — ".btn-secondaire" — text #ffffff on #f5a623 (background of the same rule) — 2.03:1, required 4.5:1
Failing if the background is the assumed one: the element has no background of its own, so find in the markup the element it sits on (parent with a background color or an image) before reporting:
- css/style.css:52 — ".burger" — text #ffffff on #ffffff (page background) — 1.00:1, required 3:1
- css/style.css:65 — "#menu a" — text #ffffff on #ffffff (page background) — 1.00:1, required 4.5:1
- css/style.css:93 — ".hero-texte" — text #ffffff on #ffffff (page background) — 1.00:1, required 4.5:1
- css/style.css:143 — ".scores" — text #aaaaaa on #ffffff (page background) — 2.32:1, required 4.5:1
- css/style.css:181 — "input::placeholder" — text #cccccc on #ffffff (page background) — 1.61:1, required 4.5:1
```

</details>
