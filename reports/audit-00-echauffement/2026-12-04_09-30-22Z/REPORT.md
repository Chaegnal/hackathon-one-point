# Audit report — audit-00-echauffement

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-00-echauffement` (commit `21e195e`) — 9 files.  
> Generated on 2026-12-04 at 09:30 UTC by `claude-opus-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 1 | 6 | 3 | **10** |
| Security | 1 | 2 | 1 | **4** |
| Green IT | 2 | 3 | 1 | **6** |
| **Total** | **4** | **11** | **5** | **20** |

This small static bakery page has serious problems on all three axes, with one critical finding on each. On security, the 'prenom' URL parameter is written into innerHTML without escaping, which makes a working DOM-based XSS. Exposure is increased by jQuery loaded without SRI, a Google Maps API key committed to the repository, and no Content Security Policy. On accessibility, the 'Commander' control is a clickable div that keyboard and screen reader users cannot use, so they cannot get the ordering phone number; there are also several basic WCAG failures (no lang, missing alt and label, very low contrast, focus outline removed). On Green IT, the page is weighed down by a 3.83 MB hero PNG, a 775 kB logo, horaires.json polled every second with no end, and heavy third-party scripts (unminified jQuery, Google Maps, unused font weights).

**Where to start:**

1. Fix the DOM-based XSS by inserting the 'prenom' parameter with textContent instead of innerHTML (SEC-01).
2. Replace the clickable div with a real <button> that exposes aria-expanded, and move the inline onclick to script.js so a strict Content Security Policy can then be added (A11Y-01, SEC-04).
3. Stop polling horaires.json every second and compute the open/closed status on the client from the HORAIRES constant, announced through a live region (GREEN-02, A11Y-09).
4. Resize the hero photo and the logo, convert them to a modern format with srcset and width/height, and give the logo an empty alt (GREEN-01, GREEN-04, A11Y-03).
5. Remove jQuery in favour of native DOM APIs, restrict or rotate the committed Maps API key, and replace the interactive map with a static image or link (GREEN-03, SEC-02, SEC-03, GREEN-05).
6. Fix the basic accessibility failures: add lang="fr", a label and autocomplete="email" on the newsletter field, a visible focus style, contrast of at least 4.5:1 for the slogan and footer, and a consistent heading hierarchy (A11Y-02, A11Y-04, A11Y-10, A11Y-06, A11Y-05, A11Y-07, A11Y-08).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🔴 Critical | "Commander" control is a clickable div, unusable with keyboard or screen reader | `index.html:40` |
| A11Y-02 | 🟠 Major | Missing lang attribute on <html> | `index.html:2` |
| A11Y-03 | 🟠 Major | Logo image without alt attribute | `index.html:13` |
| A11Y-04 | 🟠 Major | Newsletter email field has no label (placeholder only) | `index.html:49` |
| A11Y-05 | 🟠 Major | Slogan text contrast too low (about 1.75:1) | `style.css:28` |
| A11Y-06 | 🟠 Major | Focus outline removed on inputs and buttons with no replacement | `style.css:64` |
| A11Y-07 | 🟠 Major | Footer legal/address text contrast too low (about 1.47:1) | `style.css:78` |
| A11Y-08 | 🟡 Minor | Heading hierarchy skips from h1 to h4 | `index.html:24` |
| A11Y-09 | 🟡 Minor | Opening status updated dynamically without a live region | `index.html:33` |
| A11Y-10 | 🟡 Minor | Email field lacks autocomplete="email" | `index.html:49` |
| SEC-01 | 🔴 Critical | DOM-based XSS: "prenom" URL parameter injected into innerHTML | `script.js:13` |
| SEC-02 | 🟠 Major | jQuery loaded from third-party CDN without Subresource Integrity | `index.html:9` |
| SEC-03 | 🟠 Major | Google Maps API key hardcoded and committed in source | `script.js:1` |
| SEC-04 | 🟡 Minor | No Content Security Policy; inline event handler prevents a strict CSP | `index.html:40` |
| GREEN-01 | 🔴 Critical | Hero photo served as a 3.83 MB PNG (1600×1100) with no modern format or srcset (corrected extract, replaces finding #1) | `index.html:20` |
| GREEN-02 | 🔴 Critical | Polling horaires.json every second, forever, for a static status | `script.js:59` |
| GREEN-03 | 🟠 Major | Full unminified jQuery loaded, render-blocking, for three trivial calls | `index.html:9` |
| GREEN-04 | 🟠 Major | 775 kB, 600×600 PNG logo displayed at 120 px | `index.html:13` |
| GREEN-05 | 🟠 Major | Interactive Google Maps API loaded at every page load just to show a fixed address | `script.js:60` |
| GREEN-06 | 🟡 Minor | Three Google Fonts families with full weight ranges (Playfair 100–900, Roboto 6 weights) | `index.html:7` |

## Accessibility — 10 findings

### A11Y-01 · 🔴 Critical · "Commander" control is a clickable div, unusable with keyboard or screen reader

- **Where:** `index.html:40`
- **Rule:** RGAA 7.1 / RGAA 7.3 / WCAG 2.1.1, 4.1.2
- **Finding:** The order action is a <div> with only an onclick handler. It has no role, no tabindex and no keyboard handling, so keyboard users cannot reach or trigger it, and screen readers do not announce it as a button. The ordering phone number in #panneau-commande appears nowhere else on the page, so these users cannot get it. The expanded/collapsed state is also not exposed.
- **Extract:**

  ```
  <div class="bouton" onclick="ouvrirCommande()">Commander</div>
  ```
- **Fix:** Use a native button that exposes its state: `<button type="button" class="bouton" aria-expanded="false" aria-controls="panneau-commande" onclick="ouvrirCommande(this)">Commander</button>`. In ouvrirCommande, also call `btn.setAttribute('aria-expanded','true')`.
- **Verification:** confirmed by review — The div.bouton has only an onclick, with no role, no tabindex and no key handler. style.css only adds cursor:pointer. The phone number in the hidden #panneau-commande (line 42) appears nowhere else, so keyboard users cannot get to it.

### A11Y-02 · 🟠 Major · Missing lang attribute on <html>

- **Where:** `index.html:2`
- **Rule:** RGAA 8.3 / WCAG 3.1.1
- **Finding:** The page does not declare its language. Screen readers fall back to the user's default voice, so this French content may be read with English pronunciation and become hard to understand.
- **Extract:**

  ```
  <html>
  ```
- **Fix:** Declare the language: `<html lang="fr">`.
- **Verification:** confirmed by review — Line 2 is a bare `<html>` with no lang attribute, and the content is in French.

### A11Y-03 · 🟠 Major · Logo image without alt attribute

- **Where:** `index.html:13`
- **Rule:** RGAA 1.1 / WCAG 1.1.1
- **Finding:** The logo <img> has no alt attribute, so screen readers announce the file name ("logo.png"). The bakery name is already given by the <h1> right after it, which makes the logo redundant.
- **Extract:**

  ```
  <img src="img/logo.png" class="logo">
  ```
- **Fix:** The adjacent <h1> already gives the name, so mark the logo as decorative: `<img src="img/logo.png" class="logo" alt="">`. Use `alt="Au Fournil des Lilas"` instead if the <h1> is ever removed.
- **Verification:** confirmed by review — The logo `<img>` on line 13 has no alt attribute at all. The `<h1>` that follows already gives the name, so it should have alt="".

### A11Y-04 · 🟠 Major · Newsletter email field has no label (placeholder only)

- **Where:** `index.html:49`
- **Rule:** RGAA 11.1 / RGAA 11.2 / WCAG 1.3.1, 3.3.2, 4.1.2
- **Finding:** The only field of the form has no <label>, aria-label or aria-labelledby. The placeholder is not a reliable accessible name, and it disappears as soon as the user types, so the field has no persistent visible label.
- **Extract:**

  ```
  <input type="email" name="email" placeholder="Votre e-mail">
  ```
- **Fix:** `<label for="email-newsletter">Votre e-mail</label><input type="email" id="email-newsletter" name="email" autocomplete="email" required>`
- **Verification:** confirmed by review — The email input has only a placeholder. There is no label, aria-label or aria-labelledby anywhere in the form.

### A11Y-05 · 🟠 Major · Slogan text contrast too low (about 1.75:1)

- **Where:** `style.css:28`
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Finding:** The slogan (#c9bfb3, normal-size italic) sits on the body background #fffaf2. The contrast ratio is about 1.75:1, far below the required 4.5:1, so users with low vision can barely read it.
- **Extract:**

  ```
  color: #c9bfb3;
  ```
- **Fix:** Use a darker color, for example `color: #6b5a48;` (about 6.5:1 on #fffaf2), or reuse the body text color #3a2a1a.
- **Verification:** confirmed by review — .slogan uses #c9bfb3 on the body background #fffaf2, which I computed at about 1.74:1, far below 4.5:1 for normal-size text. The slogan is a visible paragraph in index.html:15.

### A11Y-06 · 🟠 Major · Focus outline removed on inputs and buttons with no replacement

- **Where:** `style.css:64`
- **Rule:** RGAA 10.7 / WCAG 2.4.7
- **Finding:** The rule `input:focus, button:focus { outline: none; }` hides the focus indicator on the email field and the subscribe button. No alternative style is provided, so keyboard users cannot see where the focus is.
- **Extract:**

  ```
  outline: none;
  ```
- **Fix:** Remove the rule or replace it with a visible style: `input:focus-visible, button:focus-visible, .bouton:focus-visible { outline: 3px solid #8b4513; outline-offset: 2px; }`
- **Verification:** confirmed by review — Lines 63-65 set `outline: none` on input:focus and button:focus. No :focus or :focus-visible replacement style exists anywhere in the repository, and the rule affects the email field and the subscribe button (index.html:49-50).

### A11Y-07 · 🟠 Major · Footer legal/address text contrast too low (about 1.47:1)

- **Where:** `style.css:78`
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Finding:** The footer text .mentions (#d8d0c6, 0.8rem) sits on the #fffaf2 background. The contrast ratio is about 1.47:1, against a required 4.5:1. This small text contains the only postal address of the shop, which is essential information.
- **Extract:**

  ```
  color: #d8d0c6;
  ```
- **Fix:** Use `color: #5e4e3e;` (about 7.5:1 on #fffaf2) and keep a font size of at least 0.875rem.
- **Verification:** confirmed by review — .mentions uses #d8d0c6 at 0.8rem on #fffaf2, which I computed at about 1.47:1. The footer paragraph (index.html:61) contains the shop's postal address.

### A11Y-08 · 🟡 Minor · Heading hierarchy skips from h1 to h4

- **Where:** `index.html:24`
- **Rule:** RGAA 9.1 / WCAG 1.3.1
- **Finding:** The "Bienvenue" section heading is an <h4> right after the page <h1>, skipping levels 2 and 3. All the other sections use <h2>, so the outline that screen reader users navigate by is inconsistent.
- **Extract:**

  ```
  <h4>Bienvenue</h4>
  ```
- **Fix:** Use `<h2>Bienvenue</h2>`, and change the `h2, h4` selector in style.css to `h2` if needed.
- **Verification:** confirmed by review — The "Bienvenue" section uses an `<h4>` right after the `<h1>`, while the other sections use `<h2>`. The heading hierarchy is broken.

### A11Y-09 · 🟡 Minor · Opening status updated dynamically without a live region

- **Where:** `index.html:33`
- **Rule:** RGAA 7.5 / WCAG 4.1.3
- **Finding:** script.js line 31 replaces the "Chargement…" loading text with "Ouvert/Fermé en ce moment", but the element has no role="status" or aria-live. Screen reader users are not told when the status has loaded or changed.
- **Extract:**

  ```
  <p id="statut-ouverture">Chargement…</p>
  ```
- **Fix:** `<p id="statut-ouverture" role="status">Chargement…</p>`. In script.js, update the text only when the value actually changes, so the status is not announced again every second by the setInterval.
- **Verification:** confirmed by review — script.js line 31 replaces the text of #statut-ouverture after a fetch, and it is polled every second (line 59). The `<p>` has no role="status" or aria-live, so the change is not announced.

### A11Y-10 · 🟡 Minor · Email field lacks autocomplete="email"

- **Where:** `index.html:49`
- **Rule:** RGAA 11.13 / WCAG 1.3.5
- **Finding:** This field collects the user's own email address but does not state its purpose with autocomplete. As a result, browsers and assistive tools cannot reliably autofill it, which helps users with motor or cognitive impairments.
- **Extract:**

  ```
  <input type="email" name="email" placeholder="Votre e-mail">
  ```
- **Fix:** Add `autocomplete="email"` to the input.
- **Verification:** confirmed by review — The input collects the user's own email but has no autocomplete="email". This goes against RGAA 11.13 / WCAG 1.3.5, with low impact.

## Security — 4 findings

### SEC-01 · 🔴 Critical · DOM-based XSS: "prenom" URL parameter injected into innerHTML

- **Where:** `script.js:13`
- **Rule:** OWASP A03:2021 – Injection (Cross-Site Scripting, DOM based XSS Prevention Cheat Sheet)
- **Finding:** The value of the `prenom` query-string parameter (line 11) is concatenated without escaping into `innerHTML` (lines 13-14). A crafted link such as `index.html?prenom=<img src=x onerror=...>` runs arbitrary JavaScript in the site's origin for anyone who opens it. That enables phishing content injection, redirection, and abuse of the page's Maps API key. This works as is and needs no other conditions.
- **Extract:**

  ```
  document.getElementById("message-accueil").innerHTML =
  ```
- **Fix:** Insert the value as text, not HTML: `document.getElementById("message-accueil").textContent = "Bonjour " + prenom + ", ravi de vous revoir !";`. You can also limit its length and characters, for example `prenom.slice(0, 40)`. Add a CSP as a second layer of defence.
- **Verification:** confirmed by review — Line 11 reads the `prenom` query parameter and lines 13-14 concatenate it into innerHTML of #message-accueil without escaping. No CSP exists anywhere in the repo, so a crafted link like `?prenom=<img src=x onerror=...>` runs script.

### SEC-02 · 🟠 Major · jQuery loaded from third-party CDN without Subresource Integrity

- **Where:** `index.html:9`
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures (Third Party JavaScript Management Cheat Sheet)
- **Finding:** jQuery is loaded from code.jquery.com with no `integrity` or `crossorigin` attribute. If the CDN is compromised or the file is tampered with, arbitrary script runs with full control of the page. The browser has no way to detect the change.
- **Extract:**

  ```
  <script src="https://code.jquery.com/jquery-3.7.1.js"></script>
  ```
- **Fix:** Pin the file with SRI: `<script src="https://code.jquery.com/jquery-3.7.1.min.js" integrity="sha384-<hash published by jquery.com>" crossorigin="anonymous"></script>`. Alternatively, host a local copy of jQuery. Even better, remove the dependency: the two jQuery calls in script.js can be rewritten with native DOM APIs.
- **Verification:** confirmed by review — The jQuery script from code.jquery.com has no integrity or crossorigin attribute. Exploiting this requires the CDN to be compromised, which makes major appropriate.

### SEC-03 · 🟠 Major · Google Maps API key hardcoded and committed in source

- **Where:** `script.js:1`
- **Rule:** OWASP A05:2021 – Security Misconfiguration (Secrets Management Cheat Sheet)
- **Finding:** A Google Cloud API key, which gitleaks flagged as gcp-api-key, is hardcoded in the client script. It is now part of the git history. Anyone who reads the repository or the deployed page can reuse it. If the key has no HTTP-referrer and API restriction in the Google Cloud console, others can use it for quota theft and billing abuse on the owner's project. The restrictions cannot be checked from the repository.
- **Extract:**

  ```
  const MAPS_API_KEY = "AIz************";
  ```
- **Fix:** Rotate the key in the Google Cloud console because it is now in the git history. Restrict the new key to the "Maps JavaScript API" only, and add an HTTP-referrer restriction for the site's domain(s). Inject the key at build or deploy time, for example from a config file that is not committed, rather than keeping it in tracked source. Set a quota and budget alerts.
- **Verification:** confirmed by review — A Google API key is hardcoded on line 1 and sent in the Maps script URL on line 41. Whether it can be abused depends on referrer/API restrictions that the repo cannot show, so major is the right severity.

### SEC-04 · 🟡 Minor · No Content Security Policy; inline event handler prevents a strict CSP

- **Where:** `index.html:40`
- **Rule:** OWASP A05:2021 – Security Misconfiguration (Content Security Policy Cheat Sheet)
- **Finding:** The page sets no Content-Security-Policy: there is no meta tag in `<head>`, and the repository has no server configuration. Nothing limits the impact of the XSS in script.js or of a tampered third-party script. The inline `onclick` handler would also force `'unsafe-inline'` in any CSP added later.
- **Extract:**

  ```
  <div class="bouton" onclick="ouvrirCommande()">Commander</div>
  ```
- **Fix:** Replace the inline handler with `document.querySelector('.bouton').addEventListener('click', ouvrirCommande);` in script.js. Then add a policy, ideally as an HTTP header, or else `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://code.jquery.com https://maps.googleapis.com; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://*.googleapis.com https://*.gstatic.com; connect-src 'self' https://maps.googleapis.com">`.
- **Verification:** confirmed by review — There is no CSP meta tag in `<head>` and no server config in the repo. The inline onclick on line 40 would require 'unsafe-inline', and the DOM XSS in script.js line 13 (innerHTML with the prenom parameter) is not mitigated.

## Green IT — 6 findings

### GREEN-01 · 🔴 Critical · Hero photo served as a 3.83 MB PNG (1600×1100) with no modern format or srcset (corrected extract, replaces finding #1)

- **Where:** `index.html:20`
- **Rule:** RGESN 5.1 / CNUMR BP 080 (optimize images), CNUMR BP 034 (do not resize images in the browser)
- **Finding:** img/devanture.png is a photograph stored as PNG and weighs 3.83 MB (1600×1100 px). Every visitor downloads it, including mobile users. The section is capped at max-width 48rem (768 px) in style.css, and the image has no srcset/sizes and no width/height. On its own it is about 83% of the repository's 4.59 MB. (This duplicates finding #1, whose extract had a typo.)
- **Extract:**

  ```
  <img src="img/devanture.png" alt="La devanture de la boulangerie, rue des Lilas">
  ```
- **Fix:** Re-encode the photo as AVIF/WebP with a JPEG fallback, in several widths (480, 768, 1536 px, around 40–150 kB each), and serve it with <picture>, srcset/sizes="(max-width: 48rem) 100vw, 48rem" and width="1600" height="1100".
- **Verification:** confirmed by review — img/devanture.png is a 3.83 MB, 1600×1100 PNG, loaded with no srcset, sizes or dimensions. Its section is capped at max-width 48rem in style.css, so several useless megabytes are downloaded on every visit.

### GREEN-02 · 🔴 Critical · Polling horaires.json every second, forever, for a static status

- **Where:** `script.js:59`
- **Rule:** CNUMR BP 4 (avoid unnecessary requests) / RGESN 6.1
- **Finding:** rafraichirStatut() fetches horaires.json every 1000 ms, and the interval is never cleared. Each open tab sends 3,600 HTTP requests an hour, even when the tab is in the background. The data is a static file ({ "ouvert": true }), and the open/closed status only changes a few times a day. It could also be computed on the client from the HORAIRES constant already in the script.
- **Extract:**

  ```
  setInterval(rafraichirStatut, 1000);
  ```
- **Fix:** Remove the polling. Compute the status locally from the current day and time and the opening hours, and at most refresh it at the next opening or closing time:
  function majStatut(){ document.getElementById('statut-ouverture').textContent = estOuvert(new Date()) ? 'Ouvert en ce moment' : 'Fermé en ce moment'; }
  majStatut(); setTimeout(majStatut, msJusquAuProchainChangement());
  If a server call is really needed, poll every few minutes at most, and only while document.visibilityState === 'visible'.
- **Verification:** confirmed by review — Line 59 runs rafraichirStatut every 1000 ms and the interval is never cleared or paused when the tab is hidden. Each call fetches the static 19-byte horaires.json, so every open tab sends about 3,600 requests an hour, and the total grows with users and time spent on the page.

### GREEN-03 · 🟠 Major · Full unminified jQuery loaded, render-blocking, for three trivial calls

- **Where:** `index.html:9`
- **Rule:** CNUMR BP 9 (prefer native code / avoid heavy libraries), CNUMR BP 082 (minify JS) / RGESN 2.2
- **Finding:** The page loads the uncompressed development build of jQuery 3.7.1 (about 280 kB before compression) from an extra domain, synchronously in <head>, so it blocks rendering. script.js uses jQuery only three times: .text() on line 31, .removeAttr() on line 36 and .on('submit') on line 52. Native DOM APIs do all three.
- **Extract:**

  ```
  <script src="https://code.jquery.com/jquery-3.7.1.js"></script>
  ```
- **Fix:** Remove the jQuery <script> tag and use native code:
  document.getElementById('statut-ouverture').textContent = …;
  document.getElementById('panneau-commande').hidden = false;
  document.getElementById('form-newsletter').addEventListener('submit', e => { e.preventDefault(); … });
- **Verification:** confirmed by review — The unminified jquery-3.7.1.js is loaded synchronously in `<head>`. script.js uses $ only on lines 31, 36 and 52 (.text, .removeAttr, .on('submit')), and native DOM APIs can do all three.

### GREEN-04 · 🟠 Major · 775 kB, 600×600 PNG logo displayed at 120 px

- **Where:** `index.html:13`
- **Rule:** CNUMR BP 034 (do not resize images in the browser) / RGESN 5.1
- **Finding:** img/logo.png weighs 775.2 kB at 600×600 px, but style.css (.logo { width: 120px; }) shows it at 120 px. That is 25 times more pixels than needed, even 5 times more than a 2x screen needs. It is loaded on every page view and has no width/height attributes.
- **Extract:**

  ```
  <img src="img/logo.png" class="logo">
  ```
- **Fix:** Export the logo as SVG if it is vector art. Otherwise export a 240×240 WebP/PNG (under 15 kB) and declare its size: <img src="img/logo-240.webp" width="120" height="120" alt="…" class="logo">.
- **Verification:** confirmed by review — img/logo.png is 775.2 kB at 600×600, while .logo { width: 120px } in style.css shows it at 120 px. That is 25 times the needed pixels.

### GREEN-05 · 🟠 Major · Interactive Google Maps API loaded at every page load just to show a fixed address

- **Where:** `script.js:60`
- **Rule:** CNUMR BP 4 / RGESN 2.1 (functional sobriety, avoid unnecessary third-party services)
- **Finding:** chargerCarte() runs on every visit and injects the Google Maps JavaScript API (lines 40–42). The API then downloads several hundred kB of scripts, map tiles and fonts from Google domains, even when the user never scrolls to the 'Nous trouver' section at the bottom of the page. All this only shows one fixed address, which a static image or a link shows just as well.
- **Extract:**

  ```
  chargerCarte();
  ```
- **Fix:** Replace the interactive map with a lightweight static image (an optimized WebP screenshot with loading="lazy") plus a link: <a href="https://www.openstreetmap.org/?mlat=48.8771&mlon=2.3925#map=17/48.8771/2.3925">Voir le plan</a>. If an interactive map is really wanted, load it only when the user clicks a 'Afficher la carte' button.
- **Verification:** confirmed by review — chargerCarte() runs on line 60 on every load, with no lazy-loading or IntersectionObserver, and injects the full Google Maps JS API. The API is used only to center a map on one fixed point inside the 'Nous trouver' section near the bottom of index.html (lines 55-56).

### GREEN-06 · 🟡 Minor · Three Google Fonts families with full weight ranges (Playfair 100–900, Roboto 6 weights)

- **Where:** `index.html:7`
- **Rule:** CNUMR BP 029 (limit the number of fonts / prefer system fonts) / RGESN 2.2
- **Finding:** The page asks for three web font families: Playfair Display over the whole 100–900 axis, Lobster, and Roboto in 6 weights. style.css only uses Roboto in regular for the body, Lobster for h1 and Playfair for h2/h4 at the default bold weight. The extra weights add font files and a render-blocking stylesheet from two more Google domains (fonts.googleapis.com and fonts.gstatic.com).
- **Extract:**

  ```
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900&display=swap">
  ```
- **Fix:** Use a system font stack for the body: font-family: system-ui, -apple-system, "Segoe UI", sans-serif. Keep at most one decorative font, loaded only in the weight you use, ideally self-hosted as WOFF2 and subset to latin, e.g. family=Playfair+Display:wght@700&display=swap. You can drop Lobster or reuse Playfair for h1.
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — The page does request three families and every Roboto weight from 100 to 900 through a render-blocking third-party stylesheet. All three families are actually used, though, and browsers download only the font faces they need, so unused weights cost little more than the CSS. The impact is minor.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Accessibility | No skip link to the main content | `index.html:11` | The header holds only a logo, an h1 and a slogan, with no links or focusable elements. Keyboard users therefore have no block to bypass. The page also has a `<main>` landmark, which is an accepted bypass technique (ARIA11). |
| REJ-02 | Green IT | Hero photo served as a 3.83 MB PNG (1600×1100) with no modern format or srcset | `index.html:20` | This duplicates GREEN-01: same image, same problem, same line, and GREEN-01 has the corrected extract (this one has a stray "The " at the end). GREEN-01 is kept. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.

- no package.json with dependencies: npm audit not applicable.

### Agent summaries

<details><summary>Accessibility</summary>

I read the four files that affect the interface (`index.html`, `style.css`, `script.js`, `img/separateur.svg`) in full and recorded 11 accessibility findings. One is critical: keyboard and screen reader users cannot open the ordering panel.

**Findings**
- **Critical:** the "Commander" control is a clickable `<div>` (`index.html` line 40). It can't be reached or triggered with the keyboard, and screen readers don't announce it as a button. The ordering phone number it reveals appears nowhere else on the page.
- **Major:**
  - The `<html>` tag has no `lang` attribute.
  - The logo image has no `alt`, so screen readers read out the file name.
  - The newsletter email field has no label, only a placeholder.
  - `outline: none` removes the focus indicator on the field and button, with no replacement.
  - The slogan text contrast is about 1.75:1, against the 4.5:1 required.
  - The footer text contrast is about 1.47:1, and that text holds the shop's only postal address.
- **Minor:**
  - The "Bienvenue" heading jumps from `<h1>` straight to `<h4>`.
  - The email field has no `autocomplete="email"`.
  - The opening status is updated by script, but nothing tells screen reader users when it changes (no `role="status"` or `aria-live`).
  - There is no skip link to the main content.

**Checked and found fine**
- **Images:** the shop-front photo has a meaningful `alt`, and the separator SVG is correctly marked as decorative (`alt=""`).
- **Page setup:** the viewport setting doesn't block zooming, and there is a single `<h1>`.
- **Page structure:** `<header>`, `<main>` and `<footer>` are present. There's no `<nav>`, but this single page has no navigation menu.
- **Lists and tables:** the opening hours are a real `<ul>`, and there are no layout tables.
- **Other:** there is no positive `tabindex`, no duplicated id, no autoplay and no carousel. The order button's contrast (white on #8b4513, about 7.1:1) passes. The newsletter confirmation uses `alert()`, which screen readers do announce.

**What I couldn't verify without running the page in a browser**
- How accessible the embedded Google Map is (keyboard use inside it, its title, its alternative). The address does appear as text in the footer.
- Whether the decorative fonts (Lobster, Playfair Display) read well, and how the page behaves at 200% zoom or 320 px wide (reflow).
- Whether the status update every second disturbs screen reader users once a live region is added. The suggested fix only updates the text when the value actually changes, to avoid repeated announcements.
- Contrast ratios are calculated from the CSS hex values, not measured on screen.

The GCP API key in `script.js` was not assessed: it belongs to the security axis.

</details>

<details><summary>Security</summary>

This small static site has four security problems: one critical, two major and one minor.

**Findings**
1. **Critical – script injection through the welcome message** (`script.js:13`). The `prenom` value from the page URL is inserted into the page as HTML without escaping. A crafted link like `index.html?prenom=<img src=x onerror=...>` runs any JavaScript for whoever opens it. The fix is to use `textContent` instead of `innerHTML`.
2. **Major – Google Maps API key hardcoded and committed** (`script.js:1`). This confirms the gitleaks alert. The key is in the git history, so it should be replaced with a new one. The new key should be limited to the Maps JavaScript API and to the site's own domain, and kept out of tracked source.
3. **Major – jQuery loaded from code.jquery.com without an integrity check** (`index.html:9`). The page has no `integrity` or `crossorigin` attribute, so a tampered file from that site would run unnoticed. jQuery 3.7.1 itself has no known vulnerabilities.
4. **Minor – no Content Security Policy** (`index.html:40`). Nothing limits what scripts can do on the page, and the inline `onclick` handler would block a strict policy later.

**What I examined:** I read every text file in full: `script.js`, `index.html`, `horaires.json`, `README.md`, `.gitattributes` and `img/separateur.svg`. The SVG has no script or external reference. `horaires.json` is static and is only rendered with `.text()`, which is safe. The opening-hours list is built with `textContent`, which is also safe. The newsletter form sends nothing anywhere: it only shows an alert. There is no server code, package manifest, Dockerfile, CI or nginx config, so injection, authentication, CORS and dependency checks don't apply. I did not check `style.css` or the two PNG images, which are not relevant to security.

**What I could not verify:**
- **API key restrictions:** I can't tell whether the key has referrer or API restrictions in the Google Cloud console. That decides how much harm it can do.
- **HTTP headers:** the README only describes local hosting (`python -m http.server`). Security headers such as CSP, HSTS, X-Content-Type-Options, frame-ancestors and Referrer-Policy depend on how the site is actually hosted.
- **Google Maps and Google Fonts:** these files are generated dynamically, so integrity checks can't be applied to them; only a Content Security Policy can restrict them. Loading Google Fonts also sends visitors' IP addresses to Google, which is a privacy and GDPR question rather than a code flaw.

</details>

<details><summary>Green IT</summary>

Two raster images make up almost all of the page weight, and a status poll fires every second. Together they account for most of the eco-design waste on this one-page site. I recorded 7 findings, but they cover 6 distinct problems: finding #1 has a typo in its extract ("The " added at the end), so it will fail the automatic check. Finding #2 is the corrected copy; delete #1 from the report.

| # | Problem | Severity | Where |
|---|---|---|---|
| 2 | The shop-front photo (`devanture.png`) is a PNG of 3.83 MB at 1600×1100 px. It has no WebP/AVIF version, no `srcset` and no width/height, and it never displays wider than 768 px. | critical | `index.html:20` |
| 4 | `horaires.json` is fetched every second and never stopped: 3,600 requests an hour per open tab. The data is a static file, and the open/closed status could be computed from the opening hours already in the script. | critical | `script.js:59` |
| 3 | The logo is a PNG of 775 kB at 600×600 px, shown at 120 px, with no width/height. | major | `index.html:13` |
| 5 | The full, unminified jQuery 3.7.1 is loaded in the page head, so it blocks rendering, from another domain. It is used for only three calls that plain JavaScript does just as well. | major | `index.html:9` |
| 6 | Three Google Fonts families are requested with every weight (Playfair 100–900, Roboto in 6 weights). The CSS uses about three styles. | major | `index.html:7` |
| 7 | The Google Maps API loads on every visit, even if the user never scrolls to the map, just to show one fixed address. A static image or a link would do. | major | `script.js:60` |

**What I examined:** I read all six text files in full (`index.html`, `script.js`, `style.css`, `horaires.json`, `README.md`, `.gitattributes`). For the two images, I compared their weight and dimensions from the inventory with their display size in the CSS. The page loads resources from three third-party providers: Google Fonts, code.jquery.com and Google Maps. There is no `package.json`, no build step and no Docker or CI setup, so the dependency, build and CI checks don't apply. `separateur.svg` is tiny (196 B), so lazy loading it would gain nothing.

**What I could not verify:**
- **Compression and HTTP caching:** the repository has no server configuration; the README only runs `python -m http.server`, which does no gzip/brotli and sets no `Cache-Control`. How the site would be served in production can't be judged from the repository.
- **Real transfer sizes:** the weights of Google Maps, the fonts and jQuery are estimates. Measuring them would take a browser network capture, for example with Lighthouse or EcoIndex.
- **Gains from re-encoding:** the savings from converting the two images also need an actual re-encoding test.

</details>

### Cost of the audit

23 model requests in 111 s: 154,149 input tokens (including 103,768 read from the cache) and 26,423 output tokens.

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
