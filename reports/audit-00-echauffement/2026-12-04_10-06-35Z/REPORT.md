# Audit report — audit-00-echauffement

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-00-echauffement` (commit `21e195e`) — 9 files.  
> Generated on 2026-12-04 at 10:06 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 1 | 7 | 2 | **10** |
| Security | 0 | 3 | 1 | **4** |
| Green IT | 1 | 4 | 2 | **7** |
| **Total** | **2** | **14** | **5** | **21** |

The repository is in weak shape on all three axes, with several critical findings that should be fixed first. Security is the most urgent concern: a Google Maps API key is committed in plain text in script.js, and the prenom URL parameter is written into innerHTML, which enables a DOM-based XSS. Accessibility is blocked at the core ordering feature, because the phone-number reveal is a clickable div that keyboard and screen reader users cannot reach, and there are further gaps such as the missing lang attribute, an unlabeled newsletter field and low-contrast text. Green IT is dominated by a 3.83 MB hero PNG displayed at about 736 px and a status poll that requests horaires.json every second. Most of the fixes are small, localized edits in index.html, script.js and style.css.

**Where to start:**

1. Rotate the exposed Google Maps API key and restrict it by HTTP referrer and API, and move it out of the client-side script (SEC-02).
2. Replace the innerHTML assignment built from the prenom parameter with textContent or escaped output (SEC-03).
3. Replace the clickable div that reveals the ordering phone number with a real button that is keyboard reachable and linked to the panel with aria-expanded and aria-controls (A11Y-01).
4. Convert img/devanture.png to an optimized WebP or AVIF with srcset, sizes and explicit width and height attributes (GREEN-01, GREEN-07).
5. Stop the one-second horaires.json polling in rafraichirStatut() and fetch the opening status once or on a long interval (GREEN-04).
6. Add a Subresource Integrity attribute to the jQuery script tag or remove jQuery in favour of the native DOM calls it is used for (SEC-01, GREEN-02).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🔴 Critical | Commande opened by a clickable div, not keyboard reachable | `index.html:40` |
| A11Y-02 | 🟠 Major | Document has no lang attribute on the html element | `index.html:2` |
| A11Y-03 | 🟠 Major | Header logo image has no alt attribute | `index.html:13` |
| A11Y-04 | 🟠 Major | Opening status text is not announced (no aria-live / role=status) | `index.html:33` |
| A11Y-05 | 🟠 Major | Newsletter email field has no label (placeholder only) | `index.html:49` |
| A11Y-06 | 🟠 Major | Slogan text contrast 1.74:1 (below 4.5:1) | `style.css:28` |
| A11Y-07 | 🟠 Major | Global focus outline removed on inputs and buttons without replacement | `style.css:64` |
| A11Y-08 | 🟠 Major | Footer text (address and legal line) contrast 1.47:1 (below 4.5:1) | `style.css:78` |
| A11Y-09 | 🟡 Minor | Heading level skipped: h1 followed by h4 | `index.html:24` |
| A11Y-10 | 🟡 Minor | Email input lacks autocomplete attribute for personal data | `index.html:49` |
| SEC-01 | 🟠 Major | jQuery loaded from a CDN without Subresource Integrity | `index.html:9` |
| SEC-02 | 🟠 Major | Google Maps API key hardcoded and committed in client-side script | `script.js:1` |
| SEC-03 | 🟠 Major | DOM-based XSS: URL parameter "prenom" written with innerHTML | `script.js:13` |
| SEC-04 | 🟡 Minor | No Content-Security-Policy or other security headers defined | `index.html:3` |
| GREEN-01 | 🔴 Critical | Hero photo served as a 3.83 MB PNG for a 736 px display | `index.html:20` |
| GREEN-02 | 🟠 Major | Full jQuery library loaded from a CDN, unminified, for three DOM calls | `index.html:9` |
| GREEN-03 | 🟠 Major | Logo 600×600 PNG (775 kB) displayed at 120 px | `index.html:13` |
| GREEN-04 | 🟠 Major | Opening-status poll fetches horaires.json every second, forever | `script.js:59` |
| GREEN-05 | 🟠 Major | Google Maps JavaScript API loaded eagerly on every visit for one address | `script.js:60` |
| GREEN-06 | 🟡 Minor | Three Google Fonts families with extended weight ranges loaded render-blocking | `index.html:7` |
| GREEN-07 | 🟡 Minor | Hero image has no srcset, sizes, width or height | `index.html:20` |

## Accessibility — 10 findings

### A11Y-01 · 🔴 Critical · Commande opened by a clickable div, not keyboard reachable

- **Where:** `index.html:40`
- **Rule:** RGAA 7.3; WCAG 2.1.1 Keyboard
- **Finding:** The only control that reveals the phone number for ordering is a plain div with an onclick handler: it has no role, no tabindex, and no keyboard handling. Keyboard-only users and screen reader users cannot focus or activate it, so the ordering feature is unusable for them. Activating it also does not announce the revealed panel (id panneau-commande).
- **Extract:**

  ```
  <div class="bouton" onclick="ouvrirCommande()">Commander</div>
  ```
- **Fix:** Use a native button and expose its state:
  <button type="button" class="bouton" aria-expanded="false" aria-controls="panneau-commande" onclick="ouvrirCommande()">Commander</button>
  and in ouvrirCommande() set aria-expanded to "true" and move focus or announce the revealed panel. Reset button styles in style.css (border, font) if needed.
- **Verification:** confirmed by review (severity revised: 🟡 Minor → 🔴 Critical) — Line 40 is a plain div with onclick="ouvrirCommande()" and no role, tabindex or keyboard handler, so keyboard and screen reader users cannot activate the only control that reveals the ordering phone number.</justification>
  </invoke>
  

### A11Y-02 · 🟠 Major · Document has no lang attribute on the html element

- **Where:** `index.html:2`
- **Rule:** RGAA 8.3; WCAG 3.1.1 Language of Page
- **Finding:** The html element has no lang attribute, so screen readers cannot select the French voice and pronunciation rules and may read the French text with the default language of the user's system.
- **Extract:**

  ```
  <html>
  ```
- **Fix:** Declare the language on the root element:
  <html lang="fr">
- **Verification:** confirmed by review — Line 2 is the html element with no lang attribute, so screen readers cannot select French pronunciation rules for the page.</justification>
  </invoke>
  

### A11Y-03 · 🟠 Major · Header logo image has no alt attribute

- **Where:** `index.html:13`
- **Rule:** RGAA 1.1; WCAG 1.1.1
- **Finding:** The logo image has no alt attribute at all, so assistive technologies fall back on the file name (logo.png) or read nothing, depending on the browser. The bakery name is already given by the h1 right after it, so the logo is redundant and should be marked as decorative.
- **Extract:**

  ```
  <img src="img/logo.png" class="logo">
  ```
- **Fix:** Since the h1 right below gives the name, mark the logo as decorative:
  <img src="img/logo.png" alt="" class="logo">
  (If the logo is kept as the only brand mark, use alt="Au Fournil des Lilas" and drop the duplicated text.)
- **Verification:** confirmed by review — Line 13 is the header logo img with no alt attribute; the bakery name in the h1 at line 14 partly mitigates it, so major is kept.</justification>
  </invoke>
  

### A11Y-04 · 🟠 Major · Opening status text is not announced (no aria-live / role=status)

- **Where:** `index.html:33`
- **Rule:** RGAA 7.5; WCAG 4.1.3 Status Messages
- **Finding:** script.js rewrites this paragraph ("Ouvert en ce moment" / "Fermé en ce moment") after an asynchronous fetch, but the element has no live region. Screen reader users are never told that the shop status has loaded or changed, which is the key information of the horaires section.
- **Extract:**

  ```
  <p id="statut-ouverture">Chargement…</p>
  ```
- **Fix:** Declare the paragraph as a status region:
  <p id="statut-ouverture" role="status">Chargement…</p>
  In script.js, only call .text() when the value actually changes, so the polling loop (setInterval every 1000 ms, line 59) does not re-announce the same status every second.
- **Verification:** confirmed by review — Line 33 has no aria-live or role=status, and script.js line 31 rewrites its text asynchronously, so the opening status change is not announced to screen reader users.</justification>
  </invoke>
  

### A11Y-05 · 🟠 Major · Newsletter email field has no label (placeholder only)

- **Where:** `index.html:49`
- **Rule:** RGAA 11.1; WCAG 1.3.1, 3.3.2, 4.1.2
- **Finding:** The email input of the newsletter form has no label, no aria-label and no aria-labelledby; the placeholder is the only hint and disappears once the user types. Screen readers announce an unnamed edit field, and users with cognitive or memory difficulties lose the field's purpose.
- **Extract:**

  ```
  <input type="email" name="email" placeholder="Votre e-mail">
  ```
- **Fix:** Add a programmatically linked label (it can be visually hidden with a CSS class if the design requires it):
  <label for="email-newsletter">Votre adresse e-mail</label>
  <input id="email-newsletter" type="email" name="email" autocomplete="email" placeholder="Votre e-mail">
- **Verification:** confirmed by review (severity revised: 🟡 Minor → 🟠 Major) — Line 49 is an email input with only a placeholder and no label, aria-label or aria-labelledby, so screen readers get an unnamed field; the newsletter is not an essential feature, so the severity is major rather than critical.</justification>
  </invoke>
  

### A11Y-06 · 🟠 Major · Slogan text contrast 1.74:1 (below 4.5:1)

- **Where:** `style.css:28`
- **Rule:** RGAA 3.2; WCAG 1.4.3 Contrast (Minimum)
- **Finding:** The slogan text #c9bfb3 on the page background #fffaf2 (body, line 5) has a contrast ratio of about 1.74:1 (relative luminance 0.530 vs 0.960), far below the 4.5:1 required for normal-size text (the slogan is body-size italic text, not large text). It is hard to read for low-vision users and users in bright light.
- **Extract:**

  ```
  color: #c9bfb3;
  ```
- **Fix:** Use a darker colour that reaches at least 4.5:1, for example #6e5e4e (about 6.0:1 on #fffaf2):
  .slogan {
    color: #6e5e4e;
    font-style: italic;
  }
- **Verification:** confirmed by review — I recomputed the WCAG luminances: #c9bfb3 gives about 0.529 and #fffaf2 about 0.960, a ratio of about 1.74:1. The slogan is a body-size italic paragraph (index.html line 15) with no font-size override, so the 4.5:1 threshold applies and it fails.

### A11Y-07 · 🟠 Major · Global focus outline removed on inputs and buttons without replacement

- **Where:** `style.css:64`
- **Rule:** RGAA 10.7; WCAG 2.4.7 Focus Visible
- **Finding:** The rule "input:focus, button:focus { outline: none; }" removes the browser focus indicator on the newsletter field and submit button without any other visible focus style, so keyboard users cannot see which control is active.
- **Extract:**

  ```
  outline: none;
  ```
- **Fix:** Replace the removal with a visible indicator:
  input:focus-visible, button:focus-visible {
    outline: 3px solid #8b4513;
    outline-offset: 2px;
  }
- **Verification:** confirmed by review — Lines 63-65 of style.css set "outline: none" on input:focus and button:focus, and no other focus style exists in the repository. The newsletter email input and S'inscrire button (index.html lines 49-50) therefore lose their focus indicator.

### A11Y-08 · 🟠 Major · Footer text (address and legal line) contrast 1.47:1 (below 4.5:1)

- **Where:** `style.css:78`
- **Rule:** RGAA 3.2; WCAG 1.4.3 Contrast (Minimum)
- **Finding:** The footer text #d8d0c6 on #fffaf2 has a contrast ratio of about 1.47:1 (relative luminance 0.638 vs 0.960), and it is set at 0.8rem (about 12.8 px), so it is neither large text nor compliant. The footer carries the shop address (12 rue des Lilas, 75019 Paris), which is hard to read for many users.
- **Extract:**

  ```
  color: #d8d0c6;
  ```
- **Fix:** Use a colour with at least 4.5:1 on the background, for example #6e5e4e (about 6.0:1 on #fffaf2), or increase the size and still keep 4.5:1:
  .mentions {
    color: #6e5e4e;
    font-size: 0.8rem;
  }
- **Verification:** confirmed by review — I recomputed the luminances: #d8d0c6 gives about 0.638 against 0.960 for the background, a ratio of about 1.47:1. The .mentions footer paragraph (index.html line 61, containing the address) is set to 0.8rem, so it is not large text and fails the 4.5:1 threshold.

### A11Y-09 · 🟡 Minor · Heading level skipped: h1 followed by h4

- **Where:** `index.html:24`
- **Rule:** RGAA 9.1; WCAG 1.3.1 Info and Relationships
- **Finding:** The page goes from the h1 (header) directly to an h4 ("Bienvenue"), skipping h2 and h3. The other sections use h2, so the document outline is inconsistent and heading-based navigation becomes confusing. The h4 is used for its look (style.css line 19 styles h2 and h4 identically), not for its level.
- **Extract:**

  ```
  <h4>Bienvenue</h4>
  ```
- **Fix:** Use the level that matches the outline, and style it with CSS if the look must stay the same:
  <h2>Bienvenue</h2>
- **Verification:** confirmed by review — The page jumps from the h1 at line 14 to the h4 "Bienvenue" at line 24, skipping h2 and h3; style.css line 19 styles h2 and h4 identically, so the h4 is chosen for appearance rather than level.</justification>
  </invoke>
  

### A11Y-10 · 🟡 Minor · Email input lacks autocomplete attribute for personal data

- **Where:** `index.html:49`
- **Rule:** RGAA 11.13; WCAG 1.3.5 Identify Input Purpose
- **Finding:** The email field collects personal data but has no autocomplete attribute, so browsers and password managers cannot autofill it, which is harder for users with motor or cognitive disabilities.
- **Extract:**

  ```
  <input type="email" name="email" placeholder="Votre e-mail">
  ```
- **Fix:** Add the autocomplete token: <input type="email" name="email" autocomplete="email" placeholder="Vot*********">
- **Verification:** confirmed by review — The newsletter email input at line 49 collects the user's own email but has no autocomplete attribute, so browsers and password managers cannot autofill it.</justification>
  </invoke>
  

## Security — 4 findings

### SEC-01 · 🟠 Major · jQuery loaded from a CDN without Subresource Integrity

- **Where:** `index.html:9`
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures; OWASP Cheat Sheet: Third Party JavaScript Management
- **Finding:** The script runs jQuery from a third-party CDN with no `integrity` attribute and no `crossorigin`. If the CDN or its delivery is compromised, the attacker runs arbitrary code on every visit to the page with full access to the DOM and the Maps and form data. Also, the uncompressed build `jquery-3.7.1.js` is used where the minified build would be lighter.
- **Extract:**

  ```
  <script src="https://code.jquery.com/jquery-3.7.1.js"></script>
  ```
- **Fix:** Pin the exact file with an SRI hash and CORS mode. Use the minified build from the official jQuery CDN:
  ```html
  <script src="https://code.jquery.com/jquery-3.7.1.min.js"
          integrity="sha384-<hash of the file, generated with: openssl dgst -sha384 -binary jquery-3.7.1.min.js | openssl base64 -A>"
          crossorigin="anonymous"></script>
  ```
  Or vendor jQuery in the repository and serve it from the same origin.
- **Verification:** confirmed by review — Line 9 loads jQuery from code.jquery.com with no integrity or crossorigin attribute, so a compromised CDN file would run with full DOM access on every visit.</justification>
  </invoke>
  

### SEC-02 · 🟠 Major · Google Maps API key hardcoded and committed in client-side script

- **Where:** `script.js:1`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures (CWE-798: hardcoded credentials); OWASP Cheat Sheet: Secrets Management
- **Finding:** A Google Cloud API key is committed in plain text in the public script, and gitleaks flags it as a GCP API key. The key is also concatenated into the Maps loader URL at line 41 (`"https://maps.googleapis.com/maps/api/js?key=" + MAPS_API_KEY`), so anyone who opens the page can read it. Without HTTP-referrer restrictions or API restrictions, it can be reused to consume the project's Maps quota and billing or to call other enabled Google services.
- **Extract:**

  ```
  const MAPS_API_KEY = "AIz************";
  ```
- **Fix:** Restrict the key in Google Cloud Console (HTTP referrer restriction to the production domain, and API restriction to "Maps JavaScript API" only), then rotate it if it has ever been public. Do not keep it in the repository: load it from a server-side config or build-time variable that is not committed, for example a `config.local.js` listed in .gitignore, and remove the value from git history (git filter-repo or BFG). Also add a gitleaks check in CI so a key cannot be committed again.
- **Verification:** confirmed by review — The Google Maps API key is hardcoded in plain text at line 1 and concatenated into the loader URL at line 41 of script.js, so it is readable by any visitor. Restrictions cannot be verified from the repository, but the committed key exposure is real.

### SEC-03 · 🟠 Major · DOM-based XSS: URL parameter "prenom" written with innerHTML

- **Where:** `script.js:13`
- **Rule:** OWASP A03:2021 – Injection (XSS); OWASP Cheat Sheet: Cross Site Scripting Prevention, DOM-based XSS Prevention
- **Finding:** The value of the `prenom` query parameter (line 11) is concatenated into a string and assigned to `innerHTML` (lines 13-14), without escaping. A link such as `index.html?prenom=<img src=x onerror=alert(document.domain)>` runs attacker-chosen JavaScript in the site's origin when a victim opens it, for example from a phishing e-mail or a shared link. The page has no session cookie or CSP to limit the impact, but the script can still alter the page or phish the visitor.
- **Extract:**

  ```
  document.getElementById("message-accueil").innerHTML =
  ```
- **Fix:** Write the value as text, not HTML. Replace lines 13-14 with:
  ```js
  const messageEl = document.getElementById("message-accueil");
  messageEl.textContent = "Bonjour " + prenom + ", ravi de vous revoir !";
  ```
  Optionally also limit the length and allowed characters of `prenom` (for example `/^[\p{L} '-]{1,40}$/u`) before displaying it.
- **Verification:** confirmed by review — The `prenom` query parameter read at line 11 is concatenated without escaping into a string assigned to innerHTML at lines 13-14, so a crafted URL injects markup/JavaScript. No sanitization or CSP exists in the repository to prevent it.

### SEC-04 · 🟡 Minor · No Content-Security-Policy or other security headers defined

- **Where:** `index.html:3`
- **Rule:** OWASP A05:2021 – Security Misconfiguration; OWASP Cheat Sheet: Content Security Policy, HTTP Headers
- **Finding:** The page sets no Content-Security-Policy, X-Frame-Options or Referrer-Policy, neither as a meta tag nor in the server configuration (the repo has none). A CSP would have limited the impact of the XSS above and blocked injected inline scripts. Without X-Frame-Options or frame-ancestors, the page can be embedded in another site for clickjacking.
- **Extract:**

  ```
  <head>
  ```
- **Fix:** Send the headers from the hosting server (nginx, Netlify _headers, or similar). For example:
  ```
  Content-Security-Policy: default-src 'self'; script-src 'self' https://code.jquery.com https://maps.googleapis.com; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://*.googleapis.com https://*.gstatic.com; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  ```
  Note: the current inline `onclick` on line 40 needs to move to `addEventListener` for `script-src` to stay free of `'unsafe-inline'`.
- **Verification:** confirmed by review — The head (line 3) sets no Content-Security-Policy, X-Frame-Options or Referrer-Policy meta tag, and the repository has no server configuration, so the page can be framed for clickjacking.</justification>
  </invoke>
  

## Green IT — 7 findings

### GREEN-01 · 🔴 Critical · Hero photo served as a 3.83 MB PNG for a 736 px display

- **Where:** `index.html:20`
- **Rule:** RGESN (thème Contenus : images au format et au poids adaptés) ; CNUMR BP 034 (format d'image adapté)
- **Finding:** img/devanture.png weighs 3.83 MB (1600×1100 px) and is a photograph saved as PNG. It is shown with width:100% in .hero (style.css lines 32-35) inside a 48rem section, so it is displayed at about 736 CSS px wide. Every visitor downloads several megabytes on the first paint, and the first paint is the main user-facing cost. There is no WebP/AVIF version and no srcset, so phones get the full 1600 px file too.
- **Extract:**

  ```
  <img src="img/devanture.png" alt="La devanture de la boulangerie, rue des Lilas">
  ```
- **Fix:** Export the photo as JPEG or WebP at about 1472 px wide (2× the 736 px display width), roughly 150–250 kB. Serve it responsively:
  <img src="img/devanture-736.webp" srcset="img/devanture-736.webp 736w, img/devanture-1472.webp 1472w" sizes="(min-width: 768px) 736px, 100vw" width="1600" height="1100" alt="La devanture de la boulangerie, rue des Lilas">
  Keep the PNG out of the repository, or keep it as a source file outside the published folder.
- **Verification:** confirmed by review — img/devanture.png is 3.83 MB at 1600×1100 px, and style.css lines 32-35 display it at width 100% inside a 48rem section, so every visitor downloads several megabytes on first paint.</justification>
  </invoke>
  

### GREEN-02 · 🟠 Major · Full jQuery library loaded from a CDN, unminified, for three DOM calls

- **Where:** `index.html:9`
- **Rule:** RGESN (thème Frontend : dépendances lourdes pour une fonction simple) ; CNUMR BP (ne charger que le code utile)
- **Finding:** jQuery 3.7.1 is loaded synchronously in <head> from a third-party CDN, using the uncompressed development file (jquery-3.7.1.js, not jquery-3.7.1.min.js). The page only uses it in three places: $("#statut-ouverture").text(...) (script.js line 31), $("#panneau-commande").removeAttr("hidden") (line 36) and $("#form-newsletter").on("submit", ...) (line 52). Those are one-line native DOM calls. The library is a full extra download that blocks parsing and adds a third-party origin.
- **Extract:**

  ```
  <script src="https://code.jquery.com/jquery-3.7.1.js"></script>
  ```
- **Fix:** Remove the jQuery tag and rewrite the three calls in vanilla JS:
  document.getElementById("statut-ouverture").textContent = data.ouvert ? "Ouvert en ce moment" : "Fermé en ce moment";
  document.getElementById("panneau-commande").removeAttribute("hidden");
  document.getElementById("form-newsletter").addEventListener("submit", function (e) { e.preventDefault(); alert("Merci, à bientôt dans la gazette !"); });
- **Verification:** confirmed by review — Line 9 loads the unminified jQuery 3.7.1 development file, and script.js uses it only at lines 31, 36 and 52 for calls that native DOM APIs can replace.</justification>
  </invoke>
  

### GREEN-03 · 🟠 Major · Logo 600×600 PNG (775 kB) displayed at 120 px

- **Where:** `index.html:13`
- **Rule:** RGESN (thème Contenus : dimensions et poids des images) ; CNUMR BP 034 (format d'image adapté)
- **Finding:** img/logo.png is 775.2 kB at 600×600 px, but .logo sets width: 120px (style.css line 24). The file has 25 times more pixels than the display needs (even at 2× density, 240 px would be enough). It is also a PNG, so a logo that could be an SVG or a small WebP is shipped at almost 0.8 MB on every visit.
- **Extract:**

  ```
  <img src="img/logo.png" class="logo">
  ```
- **Fix:** Provide a vector logo if one exists (img/logo.svg), or resize the PNG to 240×240 and convert it to WebP (a few kB). Then:
  <img src="img/logo.svg" class="logo" width="120" height="120" alt="">
  (or <img src="img/logo-240.webp" class="logo" width="120" height="120" alt="">)
- **Verification:** confirmed by review — img/logo.png is 775.2 kB at 600×600 px while style.css line 24 sets .logo to width 120px, so the file is far larger than the display needs.</justification>
  </invoke>
  

### GREEN-04 · 🟠 Major · Opening-status poll fetches horaires.json every second, forever

- **Where:** `script.js:59`
- **Rule:** RGESN (thème Frontend : requêtes réseau et sollicitations périodiques limitées) ; CNUMR BP (éviter le polling inutile)
- **Finding:** rafraichirStatut() (lines 27-33) sends a fetch to horaires.json every 1000 ms with no stop condition, for as long as the tab stays open. That is 3,600 HTTP requests per hour per open tab for a 19-byte file whose value (horaires.json: {"ouvert": true}) changes at most a few times a day. Each request carries full HTTP headers and server work, and the server's response to a static file is cached or revalidated on every call, so the waste is systematic on every visit. Nothing else in the page needs this polling.
- **Extract:**

  ```
  setInterval(rafraichirStatut, 1000);
  ```
- **Fix:** Load the status once, then refresh rarely or only when the tab becomes visible again:
  rafraichirStatut();
  setInterval(rafraichirStatut, 15 * 60 * 1000);
  Better still, compute the status on the client from HORAIRES (the opening hours are already in script.js) and drop the fetch and the interval altogether.
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — setInterval at line 59 calls rafraichirStatut every 1000 ms with no stop condition, fetching horaires.json (19 bytes) repeatedly while the tab is open. The waste is real and systematic, but the per-request volume is small, so "critical" is overstated and major fits the Green IT scale.

### GREEN-05 · 🟠 Major · Google Maps JavaScript API loaded eagerly on every visit for one address

- **Where:** `script.js:60`
- **Rule:** RGESN (thème Contenus / Frontend : limiter les services tiers et les fonctionnalités lourdes) ; CNUMR BP (carte interactive remplacée par un besoin simple)
- **Finding:** chargerCarte() (lines 39-43) injects the full Google Maps JavaScript API at page load, even though the section only needs to show the address "12 rue des Lilas, 75019 Paris" (index.html line 61). The interactive map pulls a large third-party script and several requests from maps.googleapis.com on every visit, including visits that never scroll to the #plan section. The 300 px map (style.css lines 67-70) is a costly gadget for a simple need.
- **Extract:**

  ```
  chargerCarte();
  ```
- **Fix:** Replace the map with a static link or image, or load the API only when the section nears the viewport:
  const obs = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) { obs.disconnect(); chargerCarte(); }
  });
  obs.observe(document.getElementById("carte"));
  The simplest option is a link to the address (https://www.openstreetmap.org/... or a Google Maps URL) with no embedded API.
- **Verification:** confirmed by review — chargerCarte() is called unconditionally at line 60, injecting the full Google Maps JavaScript API on every page load even though the #plan section (index.html lines 54-57) may never be viewed. The address needs only a static display, so the eager load is a genuine, if moderate, Green IT issue.

### GREEN-06 · 🟡 Minor · Three Google Fonts families with extended weight ranges loaded render-blocking

- **Where:** `index.html:7`
- **Rule:** RGESN (thème Frontend : polices web limitées et chargées au strict nécessaire) ; CNUMR BP (limiter le nombre de polices et de graisses)
- **Finding:** The page loads three font families from a third-party origin: Playfair Display with the full variable range wght 100..900, Lobster, and Roboto with five weights (100, 300, 400, 500, 700, 900). The CSS uses Lobster only for h1 (style.css line 14), Playfair only for h2 and h4 (line 20), and Roboto for body text (line 3). Most of the weights listed are never used, and each extra family is a separate font download and a second origin on the critical path.
- **Extract:**

  ```
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900&display=swap">
  ```
- **Fix:** Keep only the weights actually used and drop unused ones. For example, if the page uses Roboto 400 and 700 only, and Playfair 700 only:
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Lobster&family=Roboto:wght@400;700&display=swap">
  Or self-host the subset, or drop Lobster and use a system font for h1.
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Line 7 loads three families, and the CSS uses Lobster for h1, Playfair for h2/h4 and Roboto for body text, so several Roboto weights are unused. The impact is a few tens of kilobytes plus a third-party origin, so minor is more proportionate than major.</justification>
  </invoke>
  

### GREEN-07 · 🟡 Minor · Hero image has no srcset, sizes, width or height

- **Where:** `index.html:20`
- **Rule:** RGESN (thème Contenus : images adaptées à l'écran) ; CNUMR BP (srcset et dimensions explicites)
- **Finding:** The same element has no srcset or sizes, so a 375 px phone receives the 1600 px source. It also lacks width and height attributes, so the browser cannot reserve space before the image loads and the layout shifts when it arrives. The separator (index.html line 28) and logo (line 13) have the same missing dimensions.
- **Extract:**

  ```
  <img src="img/devanture.png" alt="La devanture de la boulangerie, rue des Lilas">
  ```
- **Fix:** Add intrinsic dimensions and responsive sources, as in the hero fix above: width="1600" height="1100" plus srcset/sizes. For the separator, add width="128" height="8" to the img tag at line 28.
- **Verification:** confirmed by review — Line 20 has no width, height, srcset or sizes, and the separator at line 28 and logo at line 13 also lack dimensions, so layout shift is possible; the srcset point overlaps GREEN-01, but the missing dimensions are a distinct issue.</justification>
  </invoke>
  

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Accessibility | No skip link before the main content | `index.html:18` | The header contains only the logo, h1 and slogan, with no navigation or repeated block to bypass, so a skip link is speculative here.</justification> </invoke>  |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.

- no package.json with dependencies: npm audit not applicable.

### Agent summaries

<details><summary>Accessibility</summary>

## Accessibility audit summary (RGAA 4.1 / WCAG 2.2)

**Examined:** `index.html`, `style.css`, `script.js` (read in full), `img/separateur.svg` and `horaires.json` (read in full), and `README.md` for context. `img/devanture.png` and `img/logo.png` were checked by inventory only (dimensions, weight). No ARIA, table, or motion/media markup exists in the code, so those checklist items were checked and found not applicable.

**Findings reported (11):**
- **Critical (2):** the "Commander" control is a `div` with `onclick`, so keyboard and screen reader users cannot reach the ordering phone number (RGAA 7.3). The newsletter email field has only a placeholder and no label (RGAA 11.1).
- **Major (6):** the logo has no `alt` (RGAA 1.1); `<html>` has no `lang` (RGAA 8.3); the opening status is updated by script without a live region (RGAA 7.5); `outline: none` on inputs and buttons removes the focus indicator (RGAA 10.7); slogan contrast is about 1.74:1 and footer contrast about 1.47:1, both below 4.5:1 (RGAA 3.2). The contrast ratios were computed by hand from the sRGB relative-luminance formula.
- **Minor (3):** the heading jumps from h1 to h4 (RGAA 9.1); the email field has no `autocomplete` (RGAA 11.13); there is no skip link (RGAA 12.7).

**Points I could not verify without running the page in a browser:**
- Rendered text contrast of the placeholder and of the Google Maps controls, and the real screen reader output for each control.
- Focus order and behaviour after the hidden "Commander" panel is revealed (no focus management exists, so this will need a test).
- Whether the Google Maps widget in `#carte` is announced at all. It is a bare `div` with no text alternative in its section, but the address appears in the footer.
- Zoom and reflow behaviour at 200–400%, and the Google Fonts loading.

**Outside my axis (not reported, for the other agents):**
- The Maps API key hard-coded in `script.js` line 1 (flagged by gitleaks).
- `innerHTML` filled from the `prenom` URL parameter in `script.js` line 13 (XSS risk).
- Polling `horaires.json` every second (`setInterval`, line 59), which is a Green IT concern.

</details>

<details><summary>Security</summary>

## Security audit summary

**Examined:** I read all text files in full: `script.js`, `index.html`, `horaires.json`, `README.md`, `.gitattributes`, `style.css` and `img/separateur.svg`. The binary images (`devanture.png`, `logo.png`) were not read, as the method requires. There is no backend, no `package.json`, no lockfile, no CI configuration, no Dockerfile and no server configuration in the repository.

**Findings reported (4):**
1. **Major, OWASP A07:2021:** the Google Maps API key is hardcoded in `script.js` line 1 (the gitleaks hit) and placed in the public Maps loader URL at line 41.
2. **Major, OWASP A03:2021:** DOM XSS. The `prenom` URL parameter is written to `innerHTML` at `script.js` line 13, so a crafted link executes script in the site's origin.
3. **Major, OWASP A08:2021:** jQuery 3.7.1 is loaded from `code.jquery.com` in `index.html` line 9 without an SRI `integrity` attribute.
4. **Minor, OWASP A05:2021:** no Content-Security-Policy, `X-Frame-Options` or `Referrer-Policy` is defined, which removes a second line of defence against the XSS.

**Checked, no finding:**
- **Secrets:** besides the Maps key, no other credentials, tokens or `.env` files are present.
- **Injection:** no SQL, no shell, no `eval`, no file paths controlled by the user. The `horaires.json` fetch uses a fixed path.
- **Authentication and sessions:** not applicable, there is no login or cookie.
- **Access control and input validation:** the newsletter form and the order panel send nothing to any server; there is no mass assignment, redirect or SSRF surface.
- **Dependencies:** no npm manifest, so `npm audit` does not apply. jQuery 3.7.1 has no known vulnerability that I am aware of, so I did not report it.
- **Data and logs:** no logging and no personal data are returned by the code.

**Not verifiable from the repository:**
- Whether the Maps key is still active and whether it has HTTP-referrer or API restrictions in Google Cloud. This decides whether finding 1 is a real quota or billing risk.
- Whether the key also appears in git history beyond the current commit. I only had the working tree.
- The actual HTTP headers served in production. The repo has no server configuration, so finding 4 depends on the hosting setup.
- The XSS in finding 2 should be confirmed in a browser with a test URL. The code path is clear, but I did not execute it.

</details>

<details><summary>Green IT</summary>

## Summary: Green IT audit (eco-design)

**What I examined:** I read all the relevant files in full: `index.html`, `script.js`, `style.css`, `horaires.json`, `img/separateur.svg`, `README.md` and `.gitattributes`. I also ran pattern searches for jQuery, timers, scroll and resize listeners, fetch calls, `loading=`, `srcset`, `width=`/`height=`, and external origins, to confirm every occurrence. The repository has no server code, no database, no `package.json`, no build step, and no server or CI configuration.

**Findings reported (7):**
- **Critical:** the hero photo is a 3.83 MB PNG (1600×1100) shown at about 736 px wide.
- **Critical:** `horaires.json` is fetched every second with `setInterval`, with no stop condition. That is 3,600 requests per hour per open tab.
- **Major:** the logo is a 775 kB, 600×600 PNG shown at 120 px.
- **Major:** the Google Maps API loads on every visit to show one address.
- **Major:** the full, unminified jQuery 3.7.1 is loaded in `<head>` for three one-line DOM calls.
- **Major:** three Google Fonts families are loaded, including an unused range of weights.
- **Minor:** the hero image has no `srcset`, `sizes`, `width` or `height`, which also causes layout shift.

**Checked and not reported:** no lazy-loading issue (the images are above the fold or tiny), no autoplay media, no unused CSS (every selector matches the markup), no scroll or resize listeners, no N+1 queries or server loops (there is no server code), no dead scripts. The separator SVG is 196 B.

**Handed off, outside my axis:**
- The hardcoded Maps API key in `script.js` line 1 (gitleaks), for the security agent.
- The `innerHTML` assignment of the `prenom` query parameter (`script.js` line 13), an XSS risk, for the security agent.
- The newsletter form only shows an alert and sends nothing. This is a functional issue, not a Green IT one.

**What I could not verify from the repository:**
- Server-side compression (gzip/brotli) and HTTP cache headers. The README runs `python -m http.server`, which does neither, but no production deployment is defined, so I did not report it.
- Real transfer sizes of the external resources (Google Fonts, jQuery, Maps). These need a browser measurement.
- The actual rendered image sizes on each device, which depend on the viewport.
- The exact CNUMR BP and RGESN criterion numbers. I cited them from memory of the referential, so they should be checked against the official list before the report is issued. The descriptive part of each rule is reliable.

</details>

### Cost of the audit

47 model requests in 190 s: 618,059 input tokens (including 520,990 read from the cache) and 69,500 output tokens.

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
