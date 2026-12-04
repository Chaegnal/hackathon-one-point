# Audit report — audit-00-echauffement

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-00-echauffement` (commit `21e195e`) — 9 files.  
> Generated on 2026-12-04 at 09:41 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 1 | 7 | 3 | **11** |
| Security | 0 | 3 | 1 | **4** |
| Green IT | 1 | 5 | 1 | **7** |
| **Total** | **2** | **15** | **5** | **22** |

The audit verified 22 findings in this static bakery page: 2 critical, 15 major and 5 minor. Accessibility is weakened mainly by the ordering control, a clickable div unreachable by keyboard, an unlabelled newsletter email field, removed focus outlines, and two text contrast failures (1.76:1 and 1.48:1). Security exposure is concentrated in script.js, with a DOM-based XSS through the prenom URL parameter and a hardcoded Google Maps API key, while jQuery is loaded from a CDN without integrity checks. Green IT is the most costly axis: a 3.83 MB hero PNG and a 775 kB logo dominate page weight, and per-second status polling plus an eagerly loaded Maps library add recurring cost on every visit.

**Where to start:**

1. Replace the innerHTML concatenation of the prenom parameter with safe DOM text insertion (SEC-03).
2. Revoke the hardcoded Google Maps API key, replace it with a restricted key, and purge it from git history (SEC-02).
3. Turn the order div into a real button with keyboard support and move focus to the revealed panel (A11Y-01).
4. Replace the 3.83 MB hero PNG with a resized, compressed WebP or AVIF using srcset and declared width and height (GREEN-01, GREEN-07).
5. Add a visible label to the newsletter email field and restore a visible focus indicator on inputs and buttons (A11Y-05, A11Y-07).
6. Raise the slogan and footer text colours to at least 4.5:1 contrast and add a French lang attribute to the html element (A11Y-06, A11Y-08, A11Y-02).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🔴 Critical | Order action is a clickable div: not keyboard-accessible, no role | `index.html:40` |
| A11Y-02 | 🟠 Major | Page has no lang attribute on the html element | `index.html:2` |
| A11Y-03 | 🟠 Major | Logo image has no alt attribute | `index.html:13` |
| A11Y-04 | 🟠 Major | Opening status is updated every second without aria-live | `index.html:33` |
| A11Y-05 | 🟠 Major | Newsletter email field has no label | `index.html:49` |
| A11Y-06 | 🟠 Major | Slogan text contrast is 1.76:1 against the background | `style.css:28` |
| A11Y-07 | 🟠 Major | Focus outline removed on inputs and buttons with no replacement | `style.css:63` |
| A11Y-08 | 🟠 Major | Footer text contrast is 1.48:1 (address and legal line) | `style.css:78` |
| A11Y-09 | 🟡 Minor | No skip link before the main content | `index.html:18` |
| A11Y-10 | 🟡 Minor | Heading level skipped: h1 directly followed by h4 | `index.html:24` |
| A11Y-11 | 🟡 Minor | Email field lacks autocomplete on personal data | `index.html:49` |
| SEC-01 | 🟠 Major | jQuery loaded from a CDN without Subresource Integrity | `index.html:9` |
| SEC-02 | 🟠 Major | Hardcoded Google Maps API key committed in client-side script | `script.js:1` |
| SEC-03 | 🟠 Major | DOM-based XSS through the "prenom" URL parameter written with innerHTML | `script.js:13` |
| SEC-04 | 🟡 Minor | No Content Security Policy or security headers configured | `index.html:3` |
| GREEN-01 | 🔴 Critical | Hero photo is a 3.83 MB PNG at 1600 px, displayed at about 736 px | `index.html:20` |
| GREEN-02 | 🟠 Major | Three font families and unused Roboto weights loaded from Google Fonts | `index.html:7` |
| GREEN-03 | 🟠 Major | jQuery 3.7.1 uncompressed build loaded for four one-line DOM operations | `index.html:9` |
| GREEN-04 | 🟠 Major | Logo PNG of 775 kB at 600 px displayed at 120 px | `index.html:13` |
| GREEN-05 | 🟠 Major | Status polling every second, never stopped, for a static file | `script.js:59` |
| GREEN-06 | 🟠 Major | Google Maps JavaScript API loaded eagerly on every visit for a static address | `script.js:60` |
| GREEN-07 | 🟡 Minor | Hero image has no width/height attributes, so layout shifts while loading | `index.html:20` |

## Accessibility — 11 findings

### A11Y-01 · 🔴 Critical · Order action is a clickable div: not keyboard-accessible, no role

- **Where:** `index.html:40`
- **Rule:** RGAA 7.3; RGAA 7.1; WCAG 2.1.1; WCAG 4.1.2
- **Finding:** The "Commander" control is a <div> with an inline onclick handler. It has no role="button", no tabindex and no keyboard handler, so keyboard and screen-reader users cannot reach or activate it. The panel it reveals (#panneau-commande, line 41) is also not announced and focus does not move to it, so the ordering feature (phone number) is unavailable to part of the users. The same pattern is in the CSS as .bouton (style.css line 49), which is only a visual class.
- **Extract:**

  ```
  <div class="bouton" onclick="ouvrirCommande()">Commander</div>
  ```
- **Fix:** Use a real button and move focus to the revealed content: <button type="button" class="bouton" aria-controls="panneau-commande" aria-expanded="false" id="btn-commander">Commander</button>, then in ouvrirCommande() remove the hidden attribute, set aria-expanded to "true", and call document.getElementById("panneau-commande").focus() after adding tabindex="-1" to that div. A native button gives Enter and Space activation for free.
- **Verification:** confirmed by review — Line 40 is a div with an inline onclick and no role, tabindex or keyboard handler, and the revealed panence #panneau-commande (line 41) holds the only phone number for ordering. script.js line 36 confirms the panel is shown only via this click, so keyboard and screen-reader users cannot reach the feature.

### A11Y-02 · 🟠 Major · Page has no lang attribute on the html element

- **Where:** `index.html:2`
- **Rule:** RGAA 8.3; WCAG 3.1.1
- **Finding:** The <html> element has no lang attribute, so screen readers cannot select the French voice and pronunciation rules and may read the French text with an English or default voice. The page is in French (title, content and "Bonjour" greeting).
- **Extract:**

  ```
  <html>
  ```
- **Fix:** Write <html lang="fr"> on line 2.
- **Verification:** confirmed by review — Line 2 is `<html>` with no lang attribute, confirmed in index.html, while the page content is French. This is a real RGAA 8.3 / WCAG 3.1.1 failure affecting screen-reader pronunciation, so major is appropriate.

### A11Y-03 · 🟠 Major · Logo image has no alt attribute

- **Where:** `index.html:13`
- **Rule:** RGAA 1.1; WCAG 1.1.1
- **Finding:** The logo <img> has no alt attribute, so screen readers fall back on the file name "logo.png" or skip it entirely. The logo is redundant with the h1 "Au Fournil des Lilas" that follows, so it should be marked as decorative, not left without an alternative.
- **Extract:**

  ```
  <img src="img/logo.png" class="logo">
  ```
- **Fix:** Use an empty alt, since the h1 already names the business: <img src="img/logo.png" alt="" class="logo">. If the logo must stay meaningful on its own, use alt="Au Fournil des Lilas" and remove the duplicate text instead.
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Line 13 is `<img src="img/logo.png" class="logo">` with no alt attribute, confirmed in index.html. The logo is redundant with the h1 that follows, so the content is not essential and the impact is a nuisance (file name read or skipped), not a blocking failure; critical is overstated.

### A11Y-04 · 🟠 Major · Opening status is updated every second without aria-live

- **Where:** `index.html:33`
- **Rule:** RGAA 7.5; WCAG 4.1.3
- **Finding:** #statut-ouverture is rewritten by script.js (line 31) from "Chargement…" to "Ouvert en ce moment" or "Fermé en ce moment", and script.js runs rafraichirStatut every 1000 ms (line 59). The element has no role="status" or aria-live, so the change is never announced to screen-reader users. Non-visual users do not learn whether the bakery is open.
- **Extract:**

  ```
  <p id="statut-ouverture">Chargement…</p>
  ```
- **Fix:** Make the container a live region: <p id="statut-ouverture" role="status" aria-live="polite">Chargement…</p>. Also reduce the polling: it refetches horaires.json every second, so use a longer interval (e.g. 60000 ms) or fetch once and re-check per minute, so screen readers are not flooded with changes.
- **Verification:** confirmed by review — Line 33 has `<p id="statut-ouverture">` with no role="status" or aria-live, and script.js line 31 rewrites its text while line 59 schedules rafraichirStatut every 1000 ms. The status change is therefore not announced to screen-reader users, as claimed (the text itself mostly stays the same after the first load).

### A11Y-05 · 🟠 Major · Newsletter email field has no label

- **Where:** `index.html:49`
- **Rule:** RGAA 11.1; RGAA 11.2; WCAG 1.3.1; WCAG 3.3.2
- **Finding:** The only form field of the newsletter has no <label>, aria-label or aria-labelledby. The placeholder "Votre e-mail" disappears once the user types and is not reliably announced as a name, so screen-reader users cannot know what the field expects. The field is therefore unusable for them.
- **Extract:**

  ```
  <input type="email" name="email" placeholder="Votre e-mail">
  ```
- **Fix:** Add a visible label linked to the input: <label for="email-newsletter">Votre adresse e-mail</label> followed by <input type="email" id="email-newsletter" name="email" autocomplete="email" required>. Keep the placeholder only as an example, not as a replacement for the label.
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Line 49 is the newsletter email input with no label, aria-label or aria-labelledby, and no label exists elsewhere in index.html. The placeholder usually serves as a fallback accessible name, so the field is not fully unusable as the description claims; the newsletter is not essential content, so major rather than critical.

### A11Y-06 · 🟠 Major · Slogan text contrast is 1.76:1 against the background

- **Where:** `style.css:28`
- **Rule:** RGAA 3.2; WCAG 1.4.3
- **Finding:** .slogan uses #c9bfb3 on the body background #fffaf2 (body rule, line 5). Relative luminance: text 0.529, background 0.969, so the contrast ratio is (0.969+0.05)/(0.529+0.05) ≈ 1.76:1. That is below 4.5:1 for normal text (the slogan is at normal size, 16px italic), and it also fails 3:1 for large text. The slogan is hard or impossible to read for users with low vision.
- **Extract:**

  ```
  color: #c9bfb3;
  ```
- **Fix:** Use a darker colour, for example color: #6b5a4a. Its contrast on #fffaf2 is about 6.6:1 (passes AA).
- **Verification:** confirmed by review — The .slogan rule sets color #c9bfb3 on body background #fffaf2 (line 5), and index.html line 15 applies class "slogan" to a normal-size paragraph. My recalculation gives a contrast ratio of about 1.74:1 (the agent's 1.76 is slightly off, but the failure is the same), well below 4.5:1, with no override elsewhere.

### A11Y-07 · 🟠 Major · Focus outline removed on inputs and buttons with no replacement

- **Where:** `style.css:63`
- **Rule:** RGAA 10.7; WCAG 2.4.7
- **Finding:** Lines 63-65 set outline: none on input:focus and button:focus, with no other focus indicator. Keyboard users cannot see where they are when they tab to the email field or the "S'inscrire" button. The browser default focus ring is removed for the only form of the page.
- **Extract:**

  ```
  input:focus, button:focus {
  ```
- **Fix:** Replace the outline removal with a visible indicator: input:focus-visible, button:focus-visible { outline: 3px solid #8b4513; outline-offset: 2px; }
- **Verification:** confirmed by review — Lines 63-65 set outline: none on input:focus and button:focus, and the only other focus-related search hit is this same rule. The page's only form (the email input and "S'inscrire" button in index.html lines 49-50) therefore has no visible focus indicator for keyboard users.

### A11Y-08 · 🟠 Major · Footer text contrast is 1.48:1 (address and legal line)

- **Where:** `style.css:78`
- **Rule:** RGAA 3.2; WCAG 1.4.3
- **Finding:** .mentions (the footer, which holds the business address and copyright line) uses #d8d0c6 at 0.8rem (about 12.8px) over the #fffaf2 background. Relative luminance: text 0.638, background 0.969, contrast ratio ≈ 1.48:1. That is far below 4.5:1, and the text is also small, so it is practically unreadable for low-vision users. The address is essential information.
- **Extract:**

  ```
  color: #d8d0c6;
  ```
- **Fix:** Use a dark colour such as color: #6b5a4a (about 6.6:1 on #fffaf2), or keep the original tone only for decoration and place the address in a readable colour.
- **Verification:** confirmed by review — The .mentions rule (color #d8d0c6, font-size 0.8rem) is applied to the copyright/address paragraph inside the footer in index.html line 61, over the #fffaf2 background. My recalculation gives about 1.47:1, far below 4.5:1, and no other stylesheet or inline style overrides it.

### A11Y-09 · 🟡 Minor · No skip link before the main content

- **Where:** `index.html:18`
- **Rule:** RGAA 12.7; WCAG 2.4.1
- **Finding:** The page has no link to skip to the main content, so keyboard users must tab through the header before reaching the content. The header is short and has no navigation menu, so the impact is limited, but the page offers no bypass mechanism.
- **Extract:**

  ```
  <main>
  ```
- **Fix:** Add as the first child of body: <a class="skip-link" href="#main">Aller au contenu</a>, give the main element id="main" (<main id="main">), and make the link visible on focus in CSS.
- **Verification:** confirmed by review — Line 18 opens `<main>` and there is no skip link anywhere in index.html; the header contains only the logo, h1 and slogan with no navigation. The absence is real but the impact is limited on this single short page, so minor.

### A11Y-10 · 🟡 Minor · Heading level skipped: h1 directly followed by h4

- **Where:** `index.html:24`
- **Rule:** RGAA 9.1; WCAG 1.3.1
- **Finding:** The document outline goes from h1 (header) straight to h4 ("Bienvenue"), skipping h2 and h3. The other sections use h2, so the h4 is an out-of-order level, and screen-reader users navigating by headings get a wrong hierarchy. The h4 is also styled through the h2, h4 CSS rule (style.css line 19), so the level is chosen for looks.
- **Extract:**

  ```
  <h4>Bienvenue</h4>
  ```
- **Fix:** Use <h2>Bienvenue</h2> to match the other sections, and adjust the CSS size by class if needed.
- **Verification:** confirmed by review — Line 24 is `<h4>Bienvenue</h4>` directly after the h1 in the header, with no h2/h3 in between, and style.css line 19 applies the h2, h4 rule. The heading-level skip is real but has a limited, cosmetic-to-navigation impact, so minor.

### A11Y-11 · 🟡 Minor · Email field lacks autocomplete on personal data

- **Where:** `index.html:49`
- **Rule:** RGAA 11.13; WCAG 1.3.5
- **Finding:** The email input collects personal data but has no autocomplete attribute, so browsers and password managers cannot autofill it. This adds effort for users with motor or cognitive disabilities.
- **Extract:**

  ```
  <input type="email" name="email" placeholder="Votre e-mail">
  ```
- **Fix:** Add autocomplete="email" to the input: <input type="email" name="email" autocomplete="email">.
- **Verification:** confirmed by review — Line 49 is an email input collecting personal data with no autocomplete attribute, as confirmed in index.html. This is a deviation from good practice (WCAG 1.3.5) with low impact, so minor.

## Security — 4 findings

### SEC-01 · 🟠 Major · jQuery loaded from a CDN without Subresource Integrity

- **Where:** `index.html:9`
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures; OWASP Third Party JavaScript Management Cheat Sheet
- **Finding:** The page executes a script from a third-party CDN without an integrity attribute. If the CDN or its delivery is compromised, the attacker runs arbitrary JavaScript on every visit, with access to the page content and the newsletter form. The Google Fonts stylesheet on line 7 is also loaded from a third-party host without any integrity control (less critical since it is CSS, and SRI is not practical for it).
- **Extract:**

  ```
  <script src="https://code.jquery.com/jquery-3.7.1.js"></script>
  ```
- **Fix:** Add an integrity hash and crossorigin attribute, computed from the exact file served (e.g. sha384 from the jQuery download page):
    <script src="https://code.jquery.com/jquery-3.7.1.min.js" integrity="sha384-<hash-of-the-file>" crossorigin="anonymous"></script>
  Or, better, host jquery-3.7.1 locally in the repository and drop the external dependency.
- **Verification:** confirmed by review — Line 9 loads https://code.jquery.com/jquery-3.7.1.js with no integrity or crossorigin attribute, and the page also has the newsletter form and dynamically loaded Maps script that jQuery handles. Missing SRI for a third-party executable script is a real OWASP A08 issue, so major stands.

### SEC-02 · 🟠 Major · Hardcoded Google Maps API key committed in client-side script

- **Where:** `script.js:1`
- **Rule:** OWASP A05:2021 – Security Misconfiguration; OWASP Secrets Management Cheat Sheet
- **Finding:** A Google Cloud API key is hardcoded in the committed script.js (also flagged by gitleaks as gcp-api-key). Any visitor or repository reader can extract it and reuse it on other sites or APIs, which can exhaust the quota and generate billing on the owner's project. Whether the key is restricted (HTTP referrer, enabled APIs) cannot be verified from the repository, and the key stays in git history even if removed.
- **Extract:**

  ```
  const MAPS_API_KEY = "AIz************";
  ```
- **Fix:** Restrict the key in Google Cloud Console (HTTP referrer limited to the production domain, only the Maps JavaScript API enabled), rotate it since it is already public in git history, and do not commit it: serve the key from server-side configuration or an environment-specific file excluded by .gitignore, e.g. inject it at build/deploy time into a non-versioned config.js.
- **Verification:** confirmed by review — Line 1 contains the literal key string, and line 41 sends it in the public Maps script URL, so any visitor can read it. No key restriction is visible in the repository, so the quota and billing risk cannot be ruled out; the major severity is kept.

### SEC-03 · 🟠 Major · DOM-based XSS through the "prenom" URL parameter written with innerHTML

- **Where:** `script.js:13`
- **Rule:** OWASP A03:2021 – Injection (XSS); OWASP DOM based XSS Prevention Cheat Sheet
- **Finding:** The value of the query parameter "prenom" (line 11) is concatenated into an HTML string and assigned to innerHTML (line 14 completes the concatenation). A crafted link such as index.html?prenom=<img src=x onerror=alert(document.domain)> executes arbitrary JavaScript in the site origin when a visitor opens it, e.g. in a phishing campaign. The impact is limited by the absence of authentication on the site, but it still allows defacement and redirection of visitors on the bakery's domain.
- **Extract:**

  ```
  document.getElementById("message-accueil").innerHTML =
  ```
- **Fix:** Replace the innerHTML assignment with textContent so the value is never parsed as HTML:
    const msg = document.getElementById("message-accueil");
    msg.textContent = "Bonjour " + prenom + ", ravi de vous revoir !";
  Optionally also limit the length of prenom and strip unexpected characters.
- **Verification:** confirmed by review — The "prenom" query parameter (line 11) is concatenated into an HTML string with no escaping or sanitization and assigned to innerHTML on #message-accueil (lines 13-14), which runs on index.html load (script.js is loaded at index.html line 64). No CSP or other mitigation exists in the repository, so a crafted link executes script in the site origin.

### SEC-04 · 🟡 Minor · No Content Security Policy or security headers configured

- **Where:** `index.html:3`
- **Rule:** OWASP A05:2021 – Security Misconfiguration; OWASP Content Security Policy Cheat Sheet
- **Finding:** Nothing in the repository defines a Content-Security-Policy, X-Frame-Options or X-Content-Type-Options policy: no CSP meta tag in the head and no server configuration (the README only shows python -m http.server). Without CSP, the DOM XSS above is not contained, and the page could be framed for clickjacking. Note that the static page cannot set HTTP headers itself, so this must be configured on the hosting server.
- **Extract:**

  ```
  <head>
  ```
- **Fix:** Add a restrictive policy on the production server (preferred), for example:
    Content-Security-Policy: default-src 'self'; script-src 'self' https://code.jquery.com https://maps.googleapis.com; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; frame-ancestors 'none'
    X-Content-Type-Options: nosniff
  Or at least a meta tag in index.html, and move inline handlers (onclick on line 40) to addEventListener so 'unsafe-inline' is not needed.
- **Verification:** confirmed by review — The head (line 3) has no CSP meta tag, and search finds no header configuration (_headers, .htaccess, nginx, etc.) in the repo; the README only shows python -m http.server and says the project is not for deployment. This is a defense-in-depth gap with low practical impact for this static pedagogical site, so minor.

## Green IT — 7 findings

### GREEN-01 · 🔴 Critical · Hero photo is a 3.83 MB PNG at 1600 px, displayed at about 736 px

- **Where:** `index.html:20`
- **Rule:** RGESN 4.6; CNUMR BP 034 (images in a suitable format and size)
- **Finding:** img/devanture.png weighs 3.83 MB (1600×1100 px) and is a photograph saved as PNG. It is displayed at 100% of the content width of a section capped at 48rem with 1rem padding (about 736 px CSS), so roughly 2× more pixels than needed at 1x and 4× at 2x density. The page is therefore dominated by one useless multi-megabyte download on every visit, with no srcset, no WebP/AVIF alternative and no sized variant.
- **Extract:**

  ```
  <img src="img/devanture.png" alt="La devanture de la boulangerie, rue des Lilas">
  ```
- **Fix:** Re-encode the photo as WebP (or AVIF) at 736 and 1472 px wide, and serve it responsively:
  <img src="img/devanture-736.webp" srcset="img/devanture-736.webp 736w, img/devanture-1472.webp 1472w" sizes="(max-width: 768px) 100vw, 736px" width="1600" height="1100" alt="La devanture de la boulangerie, rue des Lilas">
  Keep the PNG out of the delivered assets.
- **Verification:** confirmed by review — The inventory confirms img/devanture.png is 3.83 MB at 1600×1100, and style.css `.hero img { width: 100% }` inside a 48rem section with 1rem padding displays it at about 736 px, loaded on every visit with no srcset or modern format. Several megabytes of unnecessary transfer meets the critical Green IT threshold; however the claim of "4× at 2x density" is arithmetically wrong (1600 px vs 1472 px needed), though the core finding holds.

### GREEN-02 · 🟠 Major · Three font families and unused Roboto weights loaded from Google Fonts

- **Where:** `index.html:7`
- **Rule:** RGESN 4.7 (limit web fonts); CNUMR BP 071 (limit the number of fonts and styles)
- **Finding:** Three web font families are requested from a third-party CDN, and the Roboto request loads six weights (100, 300, 400, 500, 700, 900) while style.css uses only the body text in the default 400 weight. Playfair Display is requested as a full variable axis (100..900) while only the default weights of h2/h4 are used. Lobster serves a single h1 (the bakery name). Each extra face is an additional download and a render-blocking stylesheet request on every visit.
- **Extract:**

  ```
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900&display=swap">
  ```
- **Fix:** Keep only what is rendered: request Roboto at 400 only, Playfair Display at 400/700 instead of the full axis, and drop Lobster in favour of a system font or a single SVG title, e.g.:
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Roboto:wght@400&display=swap">
  Or self-host the two remaining woff2 files to avoid a second CDN.
- **Verification:** confirmed by review — Line 7 requests three families from Google Fonts, with Roboto at six weights and Playfair as a full 100..900 axis, while style.css uses Roboto only at body default weight, h2/h4 in Playfair and h1 in Lobster. The render-blocking request and extra font downloads are real, though the waste is a few hundred kB rather than megabytes, so major is at the top of the range.

### GREEN-03 · 🟠 Major · jQuery 3.7.1 uncompressed build loaded for four one-line DOM operations

- **Where:** `index.html:9`
- **Rule:** RGESN 4.6; CNUMR BP 081 (avoid heavy libraries for simple needs); CNUMR BP 060 (limit blocking resources)
- **Finding:** The full jQuery library (non-minified jquery-3.7.1.js, the development build, several hundred kB) is loaded synchronously in <head> from a second CDN. In script.js it is only used for $("#statut-ouverture").text(...), $("#panneau-commande").removeAttr("hidden"), $("#form-newsletter").on("submit", ...) and the $ selector in rafraichirStatut(); all of these are native DOM calls. The library is thus downloaded and parsed on every visit for a handful of operations, and it blocks rendering until it is fetched.
- **Extract:**

  ```
  <script src="https://code.jquery.com/jquery-3.7.1.js"></script>
  ```
- **Fix:** Remove the jQuery script tag and rewrite the four calls with the DOM API, e.g.:
  document.getElementById("statut-ouverture").textContent = data.ouvert ? "Ouvert en ce moment" : "Fermé en ce moment";
  document.getElementById("panneau-commande").removeAttribute("hidden");
  document.getElementById("form-newsletter").addEventListener("submit", function (e) { e.preventDefault(); alert("Merci, à bientôt dans la gazette !"); });
- **Verification:** confirmed by review — Line 9 loads the uncompressed jquery-3.7.1.js synchronously in head, and script.js only uses jQuery for .text(), .removeAttr("hidden"), .on("submit") and the $ selector (lines 31, 36, 52, 31), all replaceable by native DOM calls. This is a distinct Green IT issue from the SRI finding SEC-01 on the same line, so major stands.

### GREEN-04 · 🟠 Major · Logo PNG of 775 kB at 600 px displayed at 120 px

- **Where:** `index.html:13`
- **Rule:** RGESN 4.6; CNUMR BP 034
- **Finding:** img/logo.png weighs 775.2 kB for a 600×600 px image, while style.css forces it to 120 px wide (.logo { width: 120px }). That is 5× the displayed size, and even a 2x screen needs only 240 px. The logo is loaded on every visit for a result a few kilobytes at most would give; a logo of this kind is also more suitable as SVG.
- **Extract:**

  ```
  <img src="img/logo.png" class="logo">
  ```
- **Fix:** Provide a logo at the displayed size (240 px for retina) in an optimized format, or as SVG if the artwork is vector, and declare its intrinsic size:
  <img src="img/logo-240.webp" width="120" height="120" class="logo" alt="">
  (or replace it with img/logo.svg and remove img/logo.png from the repository)
- **Verification:** confirmed by review — The inventory confirms img/logo.png is 775.2 kB at 600×600, and style.css `.logo { width: 120px }` displays it at 120 px. The waste is real (about 775 kB per visit, less than one megabyte), so major rather than critical.

### GREEN-05 · 🟠 Major · Status polling every second, never stopped, for a static file

- **Where:** `script.js:59`
- **Rule:** RGESN 4.6; CNUMR BP 063 (limit polling and requests); CNUMR BP 052 (cache)
- **Finding:** rafraichirStatut() fetches horaires.json every 1000 ms for as long as the page is open, even in a background tab: about 3,600 requests per hour per visitor, each one a full HTTP round trip with headers. The file is static and only changes on the server side if someone edits it, so the result hardly changes. The first call is also duplicated (line 58 then the interval). No Cache-Control or ETag is involved in this loop, so every poll goes to the network.
- **Extract:**

  ```
  setInterval(rafraichirStatut, 1000);
  ```
- **Fix:** Fetch the status once, and refresh rarely (or only when the tab becomes visible):
  rafraichirStatut();
  setInterval(rafraichirStatut, 5 * 60 * 1000);
  // or: document.addEventListener("visibilitychange", () => { if (!document.hidden) rafraichirStatut(); });
  Also serve horaires.json with a short Cache-Control max-age.
- **Verification:** confirmed by review — setInterval(rafraichirStatut, 1000) at line 59 polls horaires.json every second with no clearInterval or visibility check, and line 58 duplicates the first call. The file is a 19-byte static file, so the waste is in request count rather than payload size, which fits major rather than critical; the server-side caching behaviour is not visible in the repository.

### GREEN-06 · 🟠 Major · Google Maps JavaScript API loaded eagerly on every visit for a static address

- **Where:** `script.js:60`
- **Rule:** RGESN 4.7 (limit third-party resources); CNUMR BP 097 (avoid heavy third-party widgets); CNUMR BP 041 (lazy-load below the fold)
- **Finding:** The interactive Google Maps library is injected unconditionally at page load (chargerCarte() at line 60), although the map sits at the very bottom of the page (#plan, after the newsletter) and is a static one-point display of a shop address. Each visit therefore downloads a large third-party script and its tiles and runs its initialization, for a need that a link or a static image would meet. The map is also a costly gadget for a simple need (locate the bakery).
- **Extract:**

  ```
  chargerCarte();
  ```
- **Fix:** Load the map only when the section is near the viewport, and prefer a light alternative for a single address:
  const obs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) { obs.disconnect(); chargerCarte(); }
  });
  obs.observe(document.getElementById("carte"));
  Or replace the widget with a static map image plus a link "Ouvrir dans Google Maps" (no third-party script on load).
- **Verification:** confirmed by review — chargerCarte() at line 60 injects the Google Maps JS API script unconditionally at load, while the #carte div sits at the bottom of index.html (line 56, after the newsletter) and shows a single static address point (lines 46-49). The third-party load on every visit is a real cost; major is kept as a reasonable rating, though the impact is moderate.

### GREEN-07 · 🟡 Minor · Hero image has no width/height attributes, so layout shifts while loading

- **Where:** `index.html:20`
- **Rule:** CNUMR BP 036 (dimensions of images); RGESN 4.6
- **Finding:** The hero image has no width and height attributes, so the browser cannot reserve its space before the 3.83 MB file arrives; the layout then shifts. The same applies to the logo (index.html line 13) and to the separator (line 28). Declared dimensions (1600×1100 is known from the inventory) let the browser reserve the box and avoid reflow.
- **Extract:**

  ```
  <img src="img/devanture.png" alt="La devanture de la boulangerie, rue des Lilas">
  ```
- **Fix:** Add the intrinsic dimensions from the file: <img src="img/devanture.png" width="1600" height="1100" alt="La devanture de la boulangerie, rue des Lilas"> (CSS width:100% keeps the responsive display).
- **Verification:** confirmed by review — Line 20's hero img has no width or height attributes, and the same is true of the logo (line 13) and separator (line 28), as confirmed in index.html. Missing dimensions cause reflow while the heavy image loads (CNUMR BP 036), a minor performance and rendering cost.

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.

- no package.json with dependencies: npm audit not applicable.

### Agent summaries

<details><summary>Accessibility</summary>

## Accessibility audit (RGAA 4.1 / WCAG 2.2)

**Examined:** `index.html`, `script.js`, `style.css`, `img/separateur.svg`, `horaires.json` and `README.md`, all read in full. I checked the whole checklist against them. The two images were checked from their markup. `devanture.png` and `logo.png` were not inspected visually.

**Findings reported (11):**

- **Critical (3):**
  - The logo `<img>` has no `alt` attribute (RGAA 1.1).
  - The newsletter email field has no label, only a placeholder (RGAA 11.1).
  - The "Commander" action is a `<div>` with an `onclick`, with no role, no tabindex and no keyboard handling. The revealed panel is not announced (RGAA 7.3).
- **Major (6):**
  - The `<html>` element has no `lang` attribute (RGAA 8.3).
  - Slogan contrast is about 1.76:1 (RGAA 3.2).
  - Footer contrast, which carries the address, is about 1.48:1 (RGAA 3.2).
  - `outline: none` on `input:focus` and `button:focus` with no replacement (RGAA 10.7).
  - `#statut-ouverture` changes every second without `aria-live` (RGAA 7.5).
- **Minor (3):**
  - The heading goes from h1 to h4 (RGAA 9.1).
  - The email field has no `autocomplete` (RGAA 11.13).
  - There is no skip link (RGAA 12.7).

Contrast ratios were computed from the WCAG relative-luminance formula using the CSS colours. The primary button (#fff on #8b4513, about 7.1:1) and body text (#3a2a1a on #fffaf2) pass.

**Checked, no finding:** the hero image alt is meaningful, the separator SVG has `alt=""`, the viewport does not block zoom, the page title is specific, there is no positive tabindex, no table, no autoplay media, no `prefers-reduced-motion` problem (there is no animation), and no duplicated id.

**Outside my axis (not reported, for the other agents):**
- The Google Maps API key is hard-coded in `script.js` line 1 (gitleaks flags it). I did not quote it.
- `script.js` line 14 writes the URL `prenom` parameter into `innerHTML` (XSS).
- jQuery is loaded from a CDN without SRI.
- `devanture.png` is 3.8 MB, and `setInterval` refetches `horaires.json` every second (Green IT).

**Not verifiable without running the page in a browser:**
- Whether the Google Map (`#carte`) is accessible. The Maps JS API injects its own DOM, and the container has no accessible name or text alternative. The address is in the footer, which partly compensates.
- The real rendering of focus on the newsletter form, and how screen readers announce the revealed panel.
- The newsletter confirmation uses `alert()`, which is usually announced by assistive technologies. I did not report it.
- The content of the images (logo and building photo) and whether the photo's alt text is accurate.

</details>

<details><summary>Security</summary>

Summary of the security audit (axis: secrets, injection, XSS, authentication, access control, input validation, configuration, dependencies, data exposure).

**What I examined**
- Read in full: `script.js`, `index.html`, `horaires.json`, `style.css`, `README.md`, `.gitattributes`.
- Inventory checks: gitleaks reported one hit (the Maps key in `script.js` line 1), and npm audit does not apply because there is no `package.json`. I confirmed the gitleaks hit in the file and found nothing else it missed. The key is the only secret in the repository.
- The images (`devanture.png`, `logo.png`) and `separateur.svg` are not code and were not inspected beyond their inventory entries.

**Findings reported (4)**
1. **Major, OWASP A05:2021**: Google Maps API key hardcoded and committed in `script.js` line 1. Restrictions cannot be verified from the repo, and the key remains in git history.
2. **Major, OWASP A03:2021**: DOM XSS in `script.js` line 13. The `prenom` URL parameter is concatenated into HTML and assigned to `innerHTML`.
3. **Major, OWASP A08:2021**: jQuery 3.7.1 loaded from `code.jquery.com` in `index.html` line 9 with no SRI attribute. The Google Fonts stylesheet on line 7 has the same exposure, noted in the description.
4. **Minor, OWASP A05:2021**: no Content-Security-Policy or other security headers anywhere in the repo. This is partly a hosting-side concern, so the fix covers both the server and the page.

**Checked with no finding**
- Injection: no SQL, no shell, no `eval`/`new Function`, no user-controlled file paths. `$(...).text()` and `textContent` are safe.
- Authentication, sessions, cookies, JWT: none exist in this static site.
- Access control, IDOR, uploads, redirects, SSRF: no server-side code and no such features.
- CORS, TLS, debug output, deserialization: nothing in the repo applies.
- Newsletter form: `alert` only, no data sent anywhere.
- Dependencies: no manifest or lockfile, so nothing to audit beyond the jQuery CDN (covered in finding 3). The README's "ne pas déployer" note is a project disclaimer, not a finding.

**Not verifiable from the repository**
- Whether the Maps key is restricted by referrer or API in Google Cloud Console (this decides the real impact of finding 1).
- The actual HTTP headers and TLS configuration of the production host.
- Whether the XSS in finding 2 is exploitable in a live browser. The analysis is from code reading; I did not run it.
- The contents of the image files, which I did not open.

</details>

<details><summary>Green IT</summary>

## Green IT audit summary

**Examined:** every text file in the repository (`index.html`, `script.js`, `style.css`, `README.md`, `horaires.json`, `img/separateur.svg`, `.gitattributes`). The two PNGs are binary, so I used their inventory weight and dimensions. The inventory shows no `package.json`, no Docker, no CI, no build output and no source maps, so those checklist items do not apply.

**Findings reported (7):**
- **Critical:** the hero photo `devanture.png` is a 3.83 MB PNG at 1600×1100, displayed at about 736 px, with no WebP/AVIF or srcset.
- **Major:** the logo `logo.png` is 775 kB at 600 px, displayed at 120 px.
- **Major:** `setInterval(rafraichirStatut, 1000)` re-fetches a static `horaires.json` every second, indefinitely, and the first call is duplicated.
- **Major:** the Google Maps API is loaded eagerly at page load for a static address at the bottom of the page.
- **Major:** the full, non-minified jQuery 3.7.1 is loaded from a second CDN for four native DOM operations.
- **Major:** three Google Font families are loaded, with the Roboto weights and the full Playfair axis largely unused.
- **Minor:** the hero image has no width/height attributes, which causes layout shift.

**Checked and not reported:** no unused CSS selectors or dead JS functions (every selector and function is referenced); no scroll/resize listeners, animations, loops with DOM writes or server code; the Google Fonts URL already uses `display=swap`.

**Out of my axis (not reported, for the other agents):**
- The Google API key is hardcoded in `script.js` line 1 (the gitleaks hit). This is a security issue.
- `script.js` line 14 inserts the `prenom` URL parameter via `innerHTML`, which is an XSS risk.
- `index.html` line 40 uses an inline `onclick`, and `style.css` removes focus outlines (accessibility).

**Not verifiable from the repository:**
- Real transfer sizes after server compression. No server or deployment configuration exists (the README only documents `python -m http.server`), so gzip/brotli and Cache-Control headers cannot be confirmed. I did not report them as findings for that reason.
- The exact download size of the remote jQuery and Google Fonts files, and the real visual impact of the Maps widget, which would need a browser measurement (for example Lighthouse or DevTools network throttling).
- The precise WebP/AVIF savings for the images, which requires re-encoding them.

</details>

### Cost of the audit

23 model requests in 109 s: 187,561 input tokens (including 99,158 read from the cache) and 46,052 output tokens.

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
