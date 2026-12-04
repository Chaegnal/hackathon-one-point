# Audit report — audit-00-echauffement

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-00-echauffement` (commit `21e195e`) — 9 files.  
> Generated on 2026-12-04 at 10:15 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 1 | 7 | 3 | **11** |
| Security | 1 | 1 | 2 | **4** |
| Green IT | 1 | 5 | 1 | **7** |
| **Total** | **3** | **13** | **6** | **22** |

The audit verified 22 findings across the three axes (11 accessibility, 4 security, 7 green IT), including three critical ones. The most serious risk is a DOM XSS through the prenom URL parameter, which lets a crafted link run JavaScript on the site. Accessibility is held back mainly by the order button being an unreachable clickable div, missing focus indicators, low-contrast text and missing labels. Green IT problems concentrate on oversized images (a 3.83 MB hero PNG and a 775 kB logo shown at 120 px), per-second polling and unnecessary third-party loads.

**Where to start:**

1. Fix the DOM XSS by replacing the innerHTML injection of the prenom parameter with safe text insertion (SEC-01).
2. Turn the order action into a real button reachable and activatable by keyboard, and announce the revealed phone number to assistive technologies (A11Y-01).
3. Add a Content-Security-Policy and a Subresource Integrity attribute on the jQuery script to contain any script injection (SEC-03, SEC-02).
4. Replace the 3.83 MB hero PNG and the 775 kB logo with optimized WebP or AVIF versions sized to their display dimensions (GREEN-01, GREEN-04).
5. Add the lang attribute to the html element, an alt text to the logo, a label to the newsletter email field, and restore visible focus styles (A11Y-02, A11Y-03, A11Y-05, A11Y-07).
6. Stop the one-second status polling, load only the font weights in use, and defer the Google Maps API until the map section is needed (GREEN-05, GREEN-02, GREEN-06).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🔴 Critical | Clickable div used as the "Commander" button, not keyboard accessible | `index.html:40` |
| A11Y-02 | 🟠 Major | Document has no lang attribute on the html element | `index.html:2` |
| A11Y-03 | 🟠 Major | Logo image has no alt attribute | `index.html:13` |
| A11Y-04 | 🟠 Major | Opening status updated without live region | `index.html:33` |
| A11Y-05 | 🟠 Major | Newsletter email field has no label, only a placeholder | `index.html:49` |
| A11Y-06 | 🟠 Major | Slogan text has insufficient contrast (about 1.74:1) | `style.css:28` |
| A11Y-07 | 🟠 Major | Focus outline removed on inputs and buttons without replacement | `style.css:64` |
| A11Y-08 | 🟠 Major | Footer legal text has insufficient contrast (about 1.47:1) | `style.css:78` |
| A11Y-09 | 🟡 Minor | Heading level skipped: h1 followed directly by h4 | `index.html:24` |
| A11Y-10 | 🟡 Minor | Email input has no autocomplete attribute | `index.html:49` |
| A11Y-11 | 🟡 Minor | Map container has no accessible name or text alternative | `index.html:56` |
| SEC-01 | 🔴 Critical | DOM XSS: URL parameter "prenom" injected into innerHTML | `script.js:13` |
| SEC-02 | 🟠 Major | jQuery loaded from a CDN without Subresource Integrity | `index.html:9` |
| SEC-03 | 🟡 Minor | No Content-Security-Policy to limit the impact of XSS | `index.html:5` |
| SEC-04 | 🟡 Minor | Google Maps API key hardcoded in committed client-side script | `script.js:1` |
| GREEN-01 | 🔴 Critical | Hero photo is a 3.83 MB PNG, displayed at under 740 px wide | `index.html:20` |
| GREEN-02 | 🟠 Major | Three Google Fonts families loaded with full weight ranges, of which only default weights are used | `index.html:7` |
| GREEN-03 | 🟠 Major | Full jQuery (unminified) loaded from a CDN to perform three DOM operations | `index.html:9` |
| GREEN-04 | 🟠 Major | Logo is a 775 kB PNG (600×600) displayed at 120 px | `index.html:13` |
| GREEN-05 | 🟠 Major | Status polled every second, forever, from a static file | `script.js:59` |
| GREEN-06 | 🟠 Major | Interactive Google Maps API loaded on every visit to show one address | `script.js:60` |
| GREEN-07 | 🟡 Minor | Images declared without width and height attributes | `index.html:13` |

## Accessibility — 11 findings

### A11Y-01 · 🔴 Critical · Clickable div used as the "Commander" button, not keyboard accessible

- **Where:** `index.html:40`
- **Rule:** RGAA 7.3 (WCAG 2.1.1 Keyboard, 4.1.2 Name, Role, Value)
- **Finding:** The order action is a <div> with only an onclick handler: it has no role="button", no tabindex, and no Enter/Space key handling, so keyboard and screen reader users cannot reach or activate it. The phone number revealed by ouvrirCommande() (line 41 panel) is therefore unreachable for them. The reveal is also not announced, since the panel has no live region or focus management.
- **Extract:**

  ```
  <div class="bouton" onclick="ouvrirCommande()">Commander</div>
  ```
- **Fix:** Use a real button and keep the reveal logic:
  <button type="button" class="bouton" aria-controls="panneau-commande" aria-expanded="false" onclick="ouvrirCommande()">Commander</button>
  and in ouvrirCommande() set aria-expanded="true" on the button, or move focus to the revealed panel. The CSS class can keep the same styling.
- **Verification:** confirmed by review — Line 40 is a plain div with only an onclick handler and no role, tabindex or key handling, and style.css has no alternative. The only route to the phone number (panel at line 41, shown by ouvrirCommande in script.js line 35-37) is therefore unavailable to keyboard users, which blocks an essential feature.

### A11Y-02 · 🟠 Major · Document has no lang attribute on the html element

- **Where:** `index.html:2`
- **Rule:** RGAA 8.3 (WCAG 3.1.1 Language of Page)
- **Finding:** The <html> element has no lang attribute, so screen readers cannot select the French voice and pronunciation rules and may read the French content with the default language. This affects the whole page.
- **Extract:**

  ```
  <html>
  ```
- **Fix:** Declare the language on the root element:
  <html lang="fr">
- **Verification:** confirmed by review — Line 2 is a bare &lt;html&gt; tag with no lang attribute, and no other lang declaration exists in the repository. This affects the whole French page for screen readers.

### A11Y-03 · 🟠 Major · Logo image has no alt attribute

- **Where:** `index.html:13`
- **Rule:** RGAA 1.1 (WCAG 1.1.1 Non-text Content)
- **Finding:** The logo is a meaningful image in the header but has no alt attribute at all, so assistive technologies fall back on the file name ("logo.png") or skip it inconsistently. The bakery's brand image is therefore not conveyed to screen reader users. The impact stays partial because the h1 repeats the business name.
- **Extract:**

  ```
  <img src="img/logo.png" class="logo">
  ```
- **Fix:** Give the logo a meaningful or, since the h1 already names the shop, an empty alt:
  <img src="img/logo.png" alt="" class="logo">
  (if it is kept as a brand image, use alt="Logo Au Fournil des Lilas" instead).
- **Verification:** confirmed by review — The logo at line 13 has no alt attribute, unlike the hero image at line 20 which has one. The h1 on line 14 repeats the name, so the impact is partial, but the missing alt is a real RGAA 1.1 failure.

### A11Y-04 · 🟠 Major · Opening status updated without live region

- **Where:** `index.html:33`
- **Rule:** RGAA 7.5 (WCAG 4.1.3 Status Messages)
- **Finding:** The open/closed status is injected asynchronously by script.js (lines 27-33, via a fetch run every second). The container has no role="status" or aria-live, so screen reader users are never told that the status has loaded or changed. Note that the 1-second polling also re-renders the text every second, which compounds the problem.
- **Extract:**

  ```
  <p id="statut-ouverture">Chargement…</p>
  ```
- **Fix:** Declare the container as a live region:
  <p id="statut-ouverture" role="status" aria-live="polite">Chargement…</p>
  and, in the same change, reduce polling (for example to a few minutes) so the region is not re-rendered every second.
- **Verification:** confirmed by review — The #statut-ouverture paragraph at line 33 has no role="status" or aria-live, and script.js lines 27-33 fill it through jQuery .text() on each fetch, which setInterval (line 59) runs every second. Status changes are therefore not announced.

### A11Y-05 · 🟠 Major · Newsletter email field has no label, only a placeholder

- **Where:** `index.html:49`
- **Rule:** RGAA 11.1 (WCAG 1.3.1, 3.3.2 Labels or Instructions, 4.1.2)
- **Finding:** The only input of the newsletter form has no <label>, aria-label or aria-labelledby. The placeholder disappears once the user types and is not reliably exposed as a name, so screen reader users hear an unnamed edit field and users with cognitive impairments lose the instruction. The form is therefore not usable as is for part of the audience.
- **Extract:**

  ```
  <input type="email" name="email" placeholder="Votre e-mail">
  ```
- **Fix:** Add a visible label linked to the input:
  <label for="email-newsletter">Votre adresse e-mail</label>
  <input type="email" id="email-newsletter" name="email" placeholder="ex. nom@exemple.fr" autocomplete="email" required>
  The placeholder may stay as a hint, but the label must be present.
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — The input at line 49 has no label, aria-label or aria-labelledby; the only accessible hint is the placeholder. The newsletter is a secondary feature and the field remains usable, so the impact is partial and I downgraded it from critical to major.

### A11Y-06 · 🟠 Major · Slogan text has insufficient contrast (about 1.74:1)

- **Where:** `style.css:28`
- **Rule:** RGAA 3.2 (WCAG 1.4.3 Contrast Minimum)
- **Finding:** The slogan "Pains au levain et viennoiseries depuis 1987" uses #c9bfb3 on the body background #fffaf2. Relative luminances are L≈0.529 and L≈0.959, giving a ratio of about 1.74:1, against 4.5:1 required for normal text (the text is italic and normal size, so 3:1 does not apply). It is hard to read for low-vision users.
- **Extract:**

  ```
  color: #c9bfb3;
  ```
- **Fix:** Use a darker colour with at least 4.5:1 on #fffaf2, for example #6b5a4a (ratio about 6.5:1):
    color: #6b5a4a;
- **Verification:** confirmed by review — The .slogan rule (line 28) sets color #c9bfb3 on body background #fffaf2, and index.html line 15 applies the class to the slogan paragraph. Recomputing the WCAG relative luminances gives about 0.529 and 0.960, a ratio of about 1.74:1, well below the 4.5:1 minimum for normal text; no override was found.

### A11Y-07 · 🟠 Major · Focus outline removed on inputs and buttons without replacement

- **Where:** `style.css:64`
- **Rule:** RGAA 10.7 (WCAG 2.4.7 Focus Visible)
- **Finding:** The rule "outline: none" (line 64) applies to every input and button, and no other focus style is defined. The newsletter field and submit button therefore give no visible indicator when focused by keyboard, so keyboard users cannot tell where they are in the form.
- **Extract:**

  ```
  input:focus, button:focus {
  ```
- **Fix:** Replace the outline removal with a visible focus style:
  input:focus-visible, button:focus-visible {
    outline: 3px solid #8b4513;
    outline-offset: 2px;
  }
- **Verification:** confirmed by review — Lines 63-64 set "outline: none" on input:focus and button:focus, and no other focus style exists in style.css or index.html. The newsletter input and submit button (index.html lines 49-50) therefore lose their default focus indicator. The line is 64 (the declaration), not 63 (the selector).

### A11Y-08 · 🟠 Major · Footer legal text has insufficient contrast (about 1.47:1)

- **Where:** `style.css:78`
- **Rule:** RGAA 3.2 (WCAG 1.4.3 Contrast Minimum)
- **Finding:** The .mentions text (address and copyright, 0.8rem ≈ 12.8px) is #d8d0c6 on #fffaf2. Relative luminances are L≈0.638 and L≈0.959, for a ratio of about 1.47:1, far below the 4.5:1 minimum for small text. The address is hard or impossible to read for many users.
- **Extract:**

  ```
  color: #d8d0c6;
  ```
- **Fix:** Use a colour with at least 4.5:1 on #fffaf2, for example:
    color: #6b5a4a;
- **Verification:** confirmed by review — The .mentions rule (line 78) sets color #d8d0c6 with font-size 0.8rem on the page background #fffaf2, and index.html line 61 applies the class to the address and copyright paragraph. Recomputing the luminances gives about 0.638 and 0.960, a ratio of about 1.47:1, far below the 4.5:1 minimum; no override was found.

### A11Y-09 · 🟡 Minor · Heading level skipped: h1 followed directly by h4

- **Where:** `index.html:24`
- **Rule:** RGAA 9.1 (WCAG 1.3.1 Info and Relationships)
- **Finding:** The heading outline goes from h1 (line 14) to h4 "Bienvenue" with no h2 or h3 in between, which breaks the document outline. The h4 is also styled in the same way as the other h2 section headings (style.css line 19), so the level is chosen for looks rather than structure. Screen reader users navigating by headings get an inconsistent outline.
- **Extract:**

  ```
  <h4>Bienvenue</h4>
  ```
- **Fix:** Use the level that matches the outline, since this section is at the same level as "Nos horaires":
  <h2>Bienvenue</h2>
- **Verification:** confirmed by review — The h1 at line 14 is followed by an h4 at line 24 with no h2 or h3 in between, and style.css line 19 styles h2 and h4 alike. This breaks the heading outline, a minor RGAA 9.1 deviation.

### A11Y-10 · 🟡 Minor · Email input has no autocomplete attribute

- **Where:** `index.html:49`
- **Rule:** RGAA 11.13 (WCAG 1.3.5 Identify Input Purpose)
- **Finding:** The field collects personal data (an e-mail address) but has no autocomplete="email" attribute, so browsers and password/identity tools cannot auto-fill it reliably. This burdens users with motor or cognitive difficulties.
- **Extract:**

  ```
  <input type="email" name="email" placeholder="Votre e-mail">
  ```
- **Fix:** Add the autocomplete token: <input type="email" name="email" autocomplete="email" placeholder="Vot*********">
- **Verification:** confirmed by review — The email input at line 49 has no autocomplete="email" attribute, which is a valid WCAG 1.3.5 point for a field collecting personal data. This is a distinct issue from the missing label in A11Y-05, so it is kept as a separate minor finding.

### A11Y-11 · 🟡 Minor · Map container has no accessible name or text alternative

- **Where:** `index.html:56`
- **Rule:** RGAA 1.1 (WCAG 1.1.1 Non-text Content)
- **Finding:** The "Nous trouver" section injects a Google Map into an unlabelled div (script.js lines 39-50). The map has no name, and the shop's location is only given in the footer, not next to the map. Screen reader users get an unnamed widget and no textual description of where the shop is. If the map fails to load, the area stays an empty grey box (#eee).
- **Extract:**

  ```
  <div id="carte"></div>
  ```
- **Fix:** Add a role and a name and print the address as text next to the map:
  <div id="carte" role="img" aria-label="Carte de localisation : 12 rue des Lilas, 75019 Paris"></div>
  <p>12 rue des Lilas, 75019 Paris</p>
- **Verification:** confirmed by review — The empty div at line 56 has no accessible name or text alternative, and script.js lines 45-50 inject the Google Map into it. The address appears only in the footer (line 61), and the #carte rule in style.css (lines 67-70) sets the grey background described.

## Security — 4 findings

### SEC-01 · 🔴 Critical · DOM XSS: URL parameter "prenom" injected into innerHTML

- **Where:** `script.js:13`
- **Rule:** OWASP A03:2021 – Injection (DOM-based XSS); OWASP Cheat Sheet: DOM based XSS Prevention
- **Finding:** The value of the "prenom" query parameter (read from window.location.search on line 11) is concatenated into a string and assigned to innerHTML. A link such as index.html?prenom=<img src=x onerror=...> executes arbitrary JavaScript in the site origin, so an attacker can steal data or act on behalf of any visitor who opens a crafted link (for example sent by e-mail or social media). The same sink is the only innerHTML use in the repository.
- **Extract:**

  ```
  document.getElementById("message-accueil").innerHTML =
  ```
- **Fix:** Use textContent, which never parses HTML:
    document.getElementById("message-accueil").textContent =
      "Bonjour " + prenom + ", ravi de vous revoir !";
  Optionally also validate prenom against a strict pattern (e.g. /^[\p{L} '-]{1,40}$/u) before displaying it.
- **Verification:** confirmed by review — The "prenom" query parameter (read on line 11 via URLSearchParams) is concatenated without escaping and assigned to innerHTML on line 13, targeting #message-accueil defined in index.html line 25. A crafted link would execute script in the site origin, so the DOM XSS is real and exploitable.

### SEC-02 · 🟠 Major · jQuery loaded from a CDN without Subresource Integrity

- **Where:** `index.html:9`
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures; OWASP Cheat Sheet: Third Party JavaScript Management
- **Finding:** The jQuery library is loaded from a third-party host without an integrity attribute or crossorigin. If the CDN or the file is tampered with, the injected code runs with full access to the page and to the DOM of every visitor, since script.js relies on the same global $. The version is pinned, but pinning alone does not verify the content.
- **Extract:**

  ```
  <script src="https://code.jquery.com/jquery-3.7.1.js"></script>
  ```
- **Fix:** Add the SRI hash of the exact file and crossorigin, for example:
    <script src="https://code.jquery.com/jquery-3.7.1.min.js" integrity="sha384-<hash published by jQuery for 3.7.1>" crossorigin="anonymous"></script>
  Or better, self-host jquery-3.7.1.min.js in the repository and drop the external dependency.
- **Verification:** confirmed by review — Line 9 loads jQuery from code.jquery.com with no integrity or crossorigin attribute, and script.js depends on the global $. The README says the project is for teaching and not to be deployed, which limits the impact, but the missing SRI is still a real gap.

### SEC-03 · 🟡 Minor · No Content-Security-Policy to limit the impact of XSS

- **Where:** `index.html:5`
- **Rule:** OWASP A05:2021 – Security Misconfiguration; OWASP Cheat Sheet: Content Security Policy
- **Finding:** The page sets no Content-Security-Policy, neither as an HTTP header nor as a meta tag, and no other hardening header is defined in the repository. The page also uses an inline onclick handler and loads scripts from several third-party hosts. Without CSP, the DOM XSS above is not contained by the browser.
- **Extract:**

  ```
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ```
- **Fix:** Add a restrictive policy in the server headers (preferred) or as a meta tag, for example:
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://code.jquery.com https://maps.googleapis.com; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; frame-ancestors 'none'">
  Also send X-Content-Type-Options: nosniff and Referrer-Policy: strict-origin-when-cross-origin. Note that the inline onclick on index.html line 40 would need to move to script.js to comply with script-src 'self'.
- **Verification:** confirmed by review — A search of the repository finds no Content-Security-Policy in index.html or any server config file, so no CSP exists. The quoted line 5 is only the viewport meta, so the finding is about the whole file; the README's "ne pas déployer" note lowers its practical impact.

### SEC-04 · 🟡 Minor · Google Maps API key hardcoded in committed client-side script

- **Where:** `script.js:1`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures (hardcoded credential); OWASP Cheat Sheet: Secrets Management
- **Finding:** A GCP API key is committed in plain text in the repository (confirmed by gitleaks rule gcp-api-key) and is sent to every visitor's browser. Any third party can reuse it to consume the project's Maps quota and billing, and to call other Google APIs if the key is not restricted. Maps JavaScript keys must be public in the browser, but this one is versioned in the source and nothing in the repository restricts it.
- **Extract:**

  ```
  const MAPS_API_KEY = "AIz************";
  ```
- **Fix:** Restrict the key in Google Cloud Console (HTTP referrer restriction to the production domain, API restriction to "Maps JavaScript API" only, and a daily quota), then rotate it if it was ever public. Keep the key out of the repository: inject it at build/deploy time from a secret, or load it from a server-side endpoint, and add a quota alert. Do not rely on the key being hidden: it stays visible in the browser.
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — The key literal is present on line 1 and is reused in the Maps script URL on line 41. A Maps JavaScript key is necessarily visible to every browser by design, so the real risk is only quota abuse if the key is unrestricted, which cannot be verified from the repository; the hardcoded, versioned key is a hygiene deviation rather than a major secret leak.

## Green IT — 7 findings

### GREEN-01 · 🔴 Critical · Hero photo is a 3.83 MB PNG, displayed at under 740 px wide

- **Where:** `index.html:20`
- **Rule:** RGESN (images: format and dimensions adapted to display); CNUMR BP on modern image formats (WebP/AVIF) and responsive images (srcset)
- **Finding:** img/devanture.png weighs 3.83 MB for a 1600×1100 px photograph saved as PNG, a lossless format poorly suited to photos. The CSS (style.css line 32-35, `.hero img { width: 100%; }`) inside a section capped at 48rem (about 736 px of content width) means the file is downloaded in full on every visit, including on mobile, with no srcset or sizes. A WebP or AVIF version at the same display size would typically weigh a few hundred kB, so several MB per visit are wasted.
- **Extract:**

  ```
  <img src="img/devanture.png" alt="La devanture de la boulangerie, rue des Lilas">
  ```
- **Fix:** Convert the photo to WebP (or AVIF) at quality around 75-80 and provide several widths, then declare the explicit dimensions:
  <picture>
    <source type="image/avif" srcset="img/devanture-800.avif 800w, img/devanture-1600.avif 1600w" sizes="(max-width: 768px) 100vw, 736px">
    <source type="image/webp" srcset="img/devanture-800.webp 800w, img/devanture-1600.webp 1600w" sizes="(max-width: 768px) 100vw, 736px">
    <img src="img/devanture-800.jpg" width="1600" height="1100" alt="La devanture de la boulangerie, rue des Lilas">
  </picture>
  Keep the PNG out of the repository or delete it once the derived files are in place.
- **Verification:** confirmed by review — The file list confirms img/devanture.png at 3.83 MB and 1600×1100 px. The img at line 20 has no srcset, and style.css lines 32-35 set width 100% inside a section capped at 48rem with 1rem padding, so about 736 px is displayed. Several MB are downloaded on every visit, which fits the critical Green IT scale.

### GREEN-02 · 🟠 Major · Three Google Fonts families loaded with full weight ranges, of which only default weights are used

- **Where:** `index.html:7`
- **Rule:** RGESN (fonts: limit families, weights and subsets); CNUMR BP on web fonts (subsetting, limited variants)
- **Finding:** The page loads three font families from a third-party CSS: Playfair Display as a variable font across the full 100-900 range, Lobster, and Roboto in six weights. The stylesheet only uses Lobster for the h1 (style.css line 14), Playfair for h2/h4 (line 20) and Roboto as the body font (line 3), and never sets a font-weight, so the 100, 300, 500 and 900 Roboto weights and most of the Playfair range are downloaded for nothing. The request is also render-blocking and goes to a third-party origin.
- **Extract:**

  ```
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900&display=swap">
  ```
- **Fix:** Keep only the used variants and a latin subset, and serve the fonts from the same origin if possible:
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Lobster&family=Roboto:wght@400&display=swap&subset=latin">
  Or drop one family (for example use Playfair only, and Lobster only for the h1 logo text) to reduce requests further.
- **Verification:** confirmed by review — Line 7 requests Playfair over the full 100-900 range, Lobster, and six Roboto weights. style.css uses only the default weights (no font-weight is set, and no b or strong tags exist), so several requested weights are unused. The blocking third-party CSS request adds to the impact.

### GREEN-03 · 🟠 Major · Full jQuery (unminified) loaded from a CDN to perform three DOM operations

- **Where:** `index.html:9`
- **Rule:** RGESN (third-party resources and libraries: load only what is needed); CNUMR BP on heavy libraries for simple needs
- **Finding:** jQuery 3.7.1 is loaded in full, unminified (`jquery-3.7.1.js`, not `.min.js`), synchronously in the head from a third-party CDN. The whole site uses it for three calls: `.text()` at script.js line 31, `.removeAttr()` at line 36 and `.on("submit")` at line 52. This library, which weighs roughly 280 kB uncompressed (not measured in this audit), is parsed and executed on every visit, and it is render-blocking. The `.js` build is also larger than necessary.
- **Extract:**

  ```
  <script src="https://code.jquery.com/jquery-3.7.1.js"></script>
  ```
- **Fix:** Remove jQuery and use the DOM API in script.js:
  document.getElementById("statut-ouverture").textContent = data.ouvert ? "Ouvert en ce moment" : "Fermé en ce moment";
  document.getElementById("panneau-commande").removeAttribute("hidden");
  document.getElementById("form-newsletter").addEventListener("submit", function (e) { ... });
  Then delete the <script src="https://code.jquery.com/..."> line.
- **Verification:** confirmed by review — Line 9 loads the unminified jquery-3.7.1.js synchronously in the head, and script.js uses only $ for .text() (line 31), .removeAttr() (line 36) and .on() (line 52). The weight figure was not measured, but the heavy-library-for-simple-needs issue is real.

### GREEN-04 · 🟠 Major · Logo is a 775 kB PNG (600×600) displayed at 120 px

- **Where:** `index.html:13`
- **Rule:** RGESN (images: dimensions adapted to display); CNUMR BP on image weight and responsive images
- **Finding:** img/logo.png is 775.2 kB at 600×600 px, but style.css line 23-25 (`.logo { width: 120px; }`) displays it at 120 px, i.e. five times smaller per side than the source (about 25 times more pixels than displayed). Even on a 2x screen only 240 px are needed. The file is downloaded in full on every visit for a few tens of pixels on screen.
- **Extract:**

  ```
  <img src="img/logo.png" class="logo">
  ```
- **Fix:** Export the logo at 240×240 px (2x of the 120 px display) as WebP or optimised PNG (target well under 20 kB), and declare its size: <img src="img/logo-240.webp" width="120" height="120" alt="Logo Au Fournil des Lilas" class="logo">.
- **Verification:** confirmed by review — The file list confirms img/logo.png at 775.2 kB and 600×600 px, and style.css lines 23-25 set .logo to width 120px. The image is downloaded at far more pixels than it needs, but the waste is under 1 MB, so major fits.

### GREEN-05 · 🟠 Major · Status polled every second, forever, from a static file

- **Where:** `script.js:59`
- **Rule:** RGESN (client-side network: limit periodic requests); CNUMR BP on avoiding unnecessary requests and polling
- **Finding:** rafraichirStatut() fetches horaires.json and rewrites #statut-ouverture every second, without ever stopping, even when the tab is in the background. That is 3,600 HTTP requests per hour per open tab for a file of 19 bytes (`{ "ouvert": true }`) that never changes during a session. The open-hours data it reads is also hard-coded in HORAIRES (lines 3-7), so the poll adds requests without adding information.
- **Extract:**

  ```
  setInterval(rafraichirStatut, 1000);
  ```
- **Fix:** Remove the interval and load the status once, or at most every few minutes while the page is visible:
  rafraichirStatut();
  setInterval(function () { if (!document.hidden) rafraichirStatut(); }, 5 * 60 * 1000);
  Better still, compute "ouvert" from HORAIRES in the browser and drop the fetch altogether.
- **Verification:** confirmed by review — Line 59 calls setInterval(rafraichirStatut, 1000) with no clearing, and horaires.json is confirmed at 19 bytes, so the poll requests a static file every second indefinitely. This is a real, systematic waste, but its byte volume is modest, so major is appropriate.

### GREEN-06 · 🟠 Major · Interactive Google Maps API loaded on every visit to show one address

- **Where:** `script.js:60`
- **Rule:** RGESN (third-party resources: avoid superfluous third-party scripts and gadgets); CNUMR BP on costly gadgets for a simple need
- **Finding:** chargerCarte() injects the full Google Maps JavaScript API from maps.googleapis.com at page load (script.js lines 39-43, triggered on line 60) to display a single fixed point at 12 rue des Lilas in a 300 px box (style.css lines 67-70). The need is "find the bakery", which a static image or a link covers. The script adds a third-party origin, a heavy JS bundle, and map tile requests, and it runs even for visitors who never scroll to the map.
- **Extract:**

  ```
  chargerCarte();
  ```
- **Fix:** Replace the eager map by a link or a static image, and load the interactive map only on demand:
  <a href="https://www.openstreetmap.org/?mlat=48.8771&mlon=2.3925#map=16/48.8771/2.3925">Voir le plan</a>
  or keep the map but call chargerCarte() only when #plan enters the viewport (IntersectionObserver), not at load.
- **Verification:** confirmed by review — chargerCarte() (lines 39-43) unconditionally injects the Google Maps JS API script on line 60 for every visit, while the only use is a single fixed point in #carte (index.html line 56, styled 300px tall in style.css lines 67-70). The third-party heavy script for a simple address display is confirmed.

### GREEN-07 · 🟡 Minor · Images declared without width and height attributes

- **Where:** `index.html:13`
- **Rule:** RGESN (images: explicit dimensions to avoid layout shift); CNUMR BP on declaring image dimensions
- **Finding:** None of the three images (logo line 13, hero line 20, separator line 28) carries width and height attributes. The browser cannot reserve their space before download, so the layout is recalculated when the 3.83 MB and 775 kB files arrive, which costs rendering work and increases layout shifts. The same applies to img/separateur.svg, whose intrinsic size (128×8) is known.
- **Extract:**

  ```
  <img src="img/logo.png" class="logo">
  ```
- **Fix:** Add the intrinsic dimensions to each img tag, for example <img src="img/logo.png" width="600" height="600" class="logo"> (the CSS still sets 120 px) and <img src="img/separateur.svg" width="128" height="8" alt="" class="separateur">.
- **Verification:** confirmed by review — None of the three img elements (lines 13, 20, 28) has width or height attributes, and separateur.svg is confirmed as 128×8 in its viewBox and width/height. This causes layout shift and reflow, a minor deviation with a cosmetic-to-moderate impact.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Green IT | No HTTP compression or cache policy defined for static assets | repository | The repo has no server or deployment config, and the README (line 5) says "ne pas déployer", with `python -m http.server` (line 10) as the only serving path, so the finding is speculative about a delivery that does not exist. The polled horaires.json is 19 bytes, so compression would save almost nothing, and the absence of headers from a local dev server is not a real green IT waste. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.

- no package.json with dependencies: npm audit not applicable.

### Agent summaries

<details><summary>Accessibility</summary>

## Accessibility audit summary

**Examined:** I read `index.html`, `style.css`, `script.js` and `img/separateur.svg` in full. The checklist was applied to each: images, forms, structure, page metadata, keyboard, links, colour contrast, motion, ARIA and dynamic content. I also checked the inventory's tool output. `horaires.json`, `README.md`, `.gitattributes` and the two PNGs are not accessibility-relevant. I did not read the PNGs, since their alt text is already in the HTML.

**Findings reported (11):**
- **Critical (2):** the "Commander" action is a clickable `<div>` with no keyboard access or role (RGAA 7.3); the newsletter email field has only a placeholder and no label (RGAA 11.1).
- **Major (6):** logo has no `alt` (RGAA 1.1); `<html>` has no `lang` (RGAA 8.3); `outline: none` on inputs and buttons with no replacement focus style (RGAA 10.7); slogan contrast about 1.74:1 (RGAA 3.2); footer text contrast about 1.47:1 (RGAA 3.2); the opening-status region has no live region and is re-rendered every second (RGAA 7.5).
- **Minor (3):** email field has no `autocomplete` (RGAA 11.13); map container has no name or text address (RGAA 1.1); the heading jumps from h1 to h4 (RGAA 9.1).

**Checked and found compliant:**
- The hero image has a meaningful alt, and the separator SVG has `alt=""`.
- The button colour (white on #8b4513, about 7.1:1) and body text (about 13.2:1) pass.
- The viewport meta does not block zoom.
- The page has a specific `<title>`.
- There are no duplicate ids, no positive `tabindex`, no ARIA attributes, no tables and no autoplay or carousel.
- The `<main>`, `<header>` and `<footer>` landmarks are present.

**Not reported, out of my axis:**
- The Google Maps API key hard-coded in `script.js` line 1 (flagged by gitleaks) belongs to the security audit.
- `script.js` line 13 sets `innerHTML` from a URL parameter, which is a security issue and is not in my scope.
- The 1-second polling is a Green IT issue, which I mentioned only as context for the live-region finding.

**Could not verify without running the code in a browser:**
- Contrast ratios are computed from the CSS hex values using the WCAG relative-luminance formula. They are not measured on rendered pixels.
- The actual screen reader output, the focus order when the panel opens, and the map widget's internal accessibility (it is injected by Google's API) need a browser and assistive technology.
- Whether the `hidden` panel and the `alert()` confirmation are announced correctly depends on the browser and screen reader.

</details>

<details><summary>Security</summary>

Summary of the security audit (axis: secrets, injections, XSS, configuration, dependencies and build chain).

**Examined in full:** `script.js`, `index.html`, `horaires.json`, `README.md`, `.gitattributes`, `style.css` and `img/separateur.svg`. The two PNG images are binary, so I checked only their presence and weight, not their content.

**Findings reported (4):**
1. **Critical, DOM XSS** (`script.js` line 13): the `prenom` URL parameter is concatenated into a string assigned to `innerHTML`, so a crafted link runs JavaScript in the site origin.
2. **Major, hardcoded Google Maps API key** (`script.js` line 1): confirmed by gitleaks. The key is committed and visible to every visitor, with no restriction in the repository.
3. **Major, jQuery loaded from a CDN without SRI** (`index.html` line 9): a tampered CDN file would run with full page access.
4. **Minor, no Content-Security-Policy** (`index.html`): nothing limits the impact of the XSS above; I proposed a concrete policy.

**Checked, no finding:**
- No `eval`, `new Function`, SQL, shell commands, forms sent to a server, cookies, authentication, uploads or redirects exist in the repository, so those checklist items do not apply.
- The other `$()` calls use `.text()` and `.removeAttr()`, which are safe.
- The newsletter form only calls `alert()` and sends nothing.
- No `package.json` exists, so npm audit does not apply. The repository has no dependency manifest or lockfile, and the only third-party code is the CDN scripts and the Google Fonts stylesheet (no SRI possible there for a stylesheet that varies by user agent, so I did not report it).

**Not verified (would need running or console access):**
- Whether the Maps key has HTTP-referrer and API restrictions in Google Cloud Console. The repository cannot show this.
- Which HTTP headers the production server sends. The README suggests `python -m http.server`, which sends no security headers, but the actual deployment is unknown.
- Whether the XSS is actually triggered in a browser. The finding is based on code reading.

**Out of my axis (not reported):** `setInterval(rafraichirStatut, 1000)` in `script.js` line 59 re-fetches `horaires.json` every second, which is a performance and Green IT problem. Also, `horaires.json` has no `ouvert` field update path, and `README.md` says "ne pas déployer", which is worth noting for the functional axis.

</details>

<details><summary>Green IT</summary>

## Green IT audit: summary

**Examined:** all 7 text files in full (`index.html`, `script.js`, `style.css`, `README.md`, `horaires.json`, `img/separateur.svg`, `.gitattributes`), plus the inventory for the binary images (`devanture.png`, `logo.png`). There is no `package.json`, no server or build configuration, no server code and no scheduled task, so the server-side and dependency-manifest parts of the checklist do not apply. The minified bundles and source maps are absent. I did not run `search` because the files are short and every relevant line was already read.

**Findings reported (8):**
- **Critical:** `devanture.png` is a 3.83 MB PNG for a 1600×1100 photo shown at about 736 px wide. No WebP/AVIF and no srcset.
- **Major:** `logo.png` is 775 kB at 600×600, displayed at 120 px.
- **Major:** `horaires.json` is polled every second, indefinitely, for a 19-byte static value.
- **Major:** unminified jQuery 3.7.1 is loaded render-blocking from a CDN for three DOM calls.
- **Major:** the full Google Maps JS API is loaded on every visit to show one fixed address.
- **Major:** Google Fonts loads Playfair across its full weight range and six Roboto weights, but the CSS only uses default weights.
- **Minor:** no `width`/`height` attributes on the images.
- **Minor (repository-wide):** no compression or cache configuration; the only documented server is `python -m http.server`.

**Out of my axis (passed to the other agents):**
- The Google API key in `script.js` line 1 (gitleaks hit), and the key is also exposed to the browser through the Maps script URL.
- `innerHTML` built from the `prenom` URL parameter (`script.js` lines 13-14), an XSS risk.
- The Maps and jQuery CDN hosts are also a supply-chain and privacy concern.

**Not verified (needs a browser or the deployed server):**
- The real transfer size of jQuery (I cited about 280 kB uncompressed from general knowledge, not measured) and of the Maps and Fonts requests.
- Actual HTTP headers (compression, ETag, Cache-Control) of the served files.
- Whether the browser's cache already reduces the repeated `horaires.json` requests, and the rendering cost of the layout shifts.
- The CNUMR best-practice numbers: I did not have the référentiel text, so I cited the criteria by theme rather than inventing BP numbers. They should be checked against the official list before the report is issued.

</details>

### Cost of the audit

27 model requests in 110 s: 207,652 input tokens (including 110,306 read from the cache) and 50,075 output tokens.

## Appendix — repository inventory

<details><summary>Inventory given to the agents</summary>

```
Repository: audit-00-echauffement (commit 21e195e)
9 files, 4.59 MB in total (excluding .git and node_modules).

## Files
- .gitattributes — 32 B, 3 lines
- horaires.json — 19 B, 2 lines
- img/devanture.png — 3.83 MB, binary, image 1600×1100 px
- img/logo.png — 775.2 kB, binary, image 600×600 px
- img/separateur.svg — 196 B, 2 lines
- index.html — 2.1 kB, 67 lines
- README.md — 267 B, 14 lines
- script.js — 1.6 kB, 61 lines
- style.css — 967 B, 81 lines

## npm manifests
No package.json.

## gitleaks (secret detection)
- script.js:1 — gcp-api-key — Uncovered a GCP API key, which could lead to unauthorized access to Google Cloud services and data breaches.

## npm audit (known vulnerabilities of the dependencies)
Note: no package.json with dependencies: npm audit not applicable.
```

</details>
