# Audit report — audit-00-echauffement

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-00-echauffement` (commit `21e195e`) — 9 files.  
> Generated on 2026-12-04 at 14:41 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 1 | 7 | 4 | **12** |
| Security | 1 | 2 | 1 | **4** |
| Green IT | 1 | 5 | 1 | **7** |
| **Total** | **3** | **14** | **6** | **23** |

The repository is not ready to ship as-is: a DOM XSS through the prenom URL parameter is its most serious risk. Heavy images, unneeded fonts and constant polling slow every visit, and the order action is unreachable by keyboard.

**Where to start:**

1. Replace innerHTML with safe text insertion for the prenom parameter (SEC-01).
2. Turn the Commander action into a real button reachable by keyboard (A11Y-01).
3. Replace the 3.83 MB hero PNG and oversized logo with optimized images (GREEN-01, GREEN-04).
4. Restrict the Google Maps API key and load the map only on demand (SEC-03, GREEN-06).
5. Add a lang attribute, a label to the email field, and visible focus styles (A11Y-02, A11Y-04, A11Y-07).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🔴 Critical | Main "Commander" action is a clickable div | `index.html:40` |
| A11Y-02 | 🟠 Major | Page has no lang attribute | `index.html:2` |
| A11Y-03 | 🟠 Major | Opening status changes are not announced | `index.html:33` |
| A11Y-04 | 🟠 Major | Email field labelled only by placeholder | `index.html:49` |
| A11Y-05 | 🟠 Major | Map has no text alternative | `index.html:56` |
| A11Y-06 | 🟠 Major | Slogan text contrast too low | `style.css:28` |
| A11Y-07 | 🟠 Major | Focus outline removed on inputs and buttons | `style.css:64` |
| A11Y-08 | 🟠 Major | Footer text contrast too low | `style.css:78` |
| A11Y-09 | 🟡 Minor | Logo image has no alt attribute | `index.html:13` |
| A11Y-10 | 🟡 Minor | No skip link before main content | `index.html:18` |
| A11Y-11 | 🟡 Minor | Heading level skipped from h1 to h4 | `index.html:24` |
| A11Y-12 | 🟡 Minor | Email field has no autocomplete attribute | `index.html:49` |
| SEC-01 | 🔴 Critical | DOM XSS: URL parameter "prenom" written with innerHTML | `script.js:13` |
| SEC-02 | 🟠 Major | jQuery loaded from CDN without Subresource Integrity | `index.html:9` |
| SEC-03 | 🟠 Major | Google Maps API key committed in client-side source | `script.js:1` |
| SEC-04 | 🟡 Minor | No Content-Security-Policy to limit script injection | `index.html:4` |
| GREEN-01 | 🔴 Critical | Hero photo saved as a 3.83 MB PNG, shown at about 736 px | `index.html:20` |
| GREEN-02 | 🟠 Major | Three Google font families loaded with unused weights | `index.html:7` |
| GREEN-03 | 🟠 Major | jQuery loaded in full for three DOM calls, blocking the head | `index.html:9` |
| GREEN-04 | 🟠 Major | Logo PNG of 775 kB, 600×600 px, displayed at 120 px | `index.html:13` |
| GREEN-05 | 🟠 Major | Status polled every second, forever, on a 19-byte file | `script.js:59` |
| GREEN-06 | 🟠 Major | Google Maps API loaded on every page load, below the fold | `script.js:60` |
| GREEN-07 | 🟡 Minor | Images without width and height attributes | `index.html:13` |

## Accessibility — 12 findings

### A11Y-01 · 🔴 Critical · Main "Commander" action is a clickable div

- **Extract** · [`index.html:40`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L40)

  ```html
  <div class="bouton" onclick="ouvrirCommande()">Commander</div>
  ```
- **Finding:** The order action is a div with only a click handler. Keyboard users cannot focus or activate it, and screen readers do not announce it as a button.
- **Fix:**

  ```html
  <button type="button" class="bouton" onclick="ouvrirCommande()">Commander</button>
  ```

  Add "border: 0; font: inherit;" to .bouton in style.css so the native button looks the same.
- **Rule:** RGAA 7.3 / WCAG 2.1.1
- **Verification:** confirmed by review — The main "Commander" action is a div with only an onclick handler, so it cannot be reached or activated by keyboard; the fix is valid, though style.css line 63-65 removes button focus outlines.

### A11Y-02 · 🟠 Major · Page has no lang attribute

- **Extract** · [`index.html:2`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L2)

  ```html
  <html>
  ```
- **Finding:** Without lang, screen readers cannot pick the French voice and may pronounce the French text with the wrong accent.
- **Fix:**

  ```html
  <html lang="fr">
  ```
- **Rule:** RGAA 8.3 / WCAG 3.1.1
- **Verification:** confirmed by review — Line 2 is a bare `<html>` with no lang attribute anywhere in the file, so the French content has no declared language.

### A11Y-03 · 🟠 Major · Opening status changes are not announced

- **Extract** · [`index.html:33`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L33)

  ```html
  <p id="statut-ouverture">Chargement…</p>
  ```
- **Finding:** The open/closed status is filled in by script after the page loads. Screen reader users are not told when it arrives or changes, since there is no live region.
- **Fix:**

  ```html
  <p id="statut-ouverture" role="status">Chargement…</p>
  ```

  Remove the 1-second timer first (script.js:59), or the status text is rewritten every second and may be re-read.
- **Rule:** RGAA 7.5 / WCAG 4.1.3
- **Verification:** confirmed by review — script.js line 31 fills #statut-ouverture asynchronously and no live region exists on it, so the status change is not announced; the 1 s setInterval at script.js line 59 is a real concern for the fix.

### A11Y-04 · 🟠 Major · Email field labelled only by placeholder

- **Extract** · [`index.html:49`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L49)

  ```html
  <input type="email" name="email" placeholder="Votre e-mail">
  ```
- **Finding:** The newsletter email field has no label. The placeholder disappears once typing starts and is not read as a label by most tools, so the field has no name.
- **Fix:**

  ```html
  <label for="email-newsletter">Votre e-mail</label>
  <input type="email" id="email-newsletter" name="email">
  ```

  Replaces the placeholder-only field with a visible label linked by id.
- **Rule:** RGAA 11.1 / WCAG 1.3.1 and 3.3.2
- **Verification:** confirmed by review — The newsletter email input has only a placeholder and no label or aria-label, and no label element precedes it in the form.

### A11Y-05 · 🟠 Major · Map has no text alternative

- **Extract** · [`index.html:56`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L56)

  ```html
  <div id="carte"></div>
  ```
- **Finding:** The "Nous trouver" map is an informative plan with no name. The address appears only in the footer, away from the map, so screen reader users may not find it.
- **Fix:**

  ```html
  <div id="carte" role="region" aria-label="Plan : 12 rue des Lilas, 75019 Paris"></div>
  ```

  Also write the address as text in this section, e.g. a paragraph after the map.
- **Rule:** RGAA 1.1 / WCAG 1.1.1
- **Verification:** confirmed by review — The informative map div #carte has no name or text alternative; the address appears only in the footer (line 61), so the map itself stays unlabelled.

### A11Y-06 · 🟠 Major · Slogan text contrast too low

- **Extract** · [`style.css:28`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/style.css#L28)

  ```css
  color: #c9bfb3;
  ```
- **Finding:** The slogan sits in the header, which has no background, so it shows on #fffaf2. Contrast is 1.74:1, below 4.5:1. Low-vision users can hardly read it.
- **Fix:**

  ```css
  color: #7a6a5a;
  ```

  Gives 5.0:1 on #fffaf2.
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Verification:** confirmed by review — The .slogan rule sets #c9bfb3 on the header with no background, so it sits on #fffaf2; I compute about 1.63:1 (the report says 1.74:1), still far below 4.5:1.

### A11Y-07 · 🟠 Major · Focus outline removed on inputs and buttons

- **Extract** · [`style.css:64`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/style.css#L64)

  ```css
  outline: none;
  ```
- **Finding:** Keyboard users cannot see which field or button has focus, since the outline is removed with no replacement. Affects the newsletter form.
- **Fix:**

  ```css
  outline: 3px solid #8b4513;
  ```

  #8b4513 gives 6.8:1 on the page background, which passes the 3:1 focus rule.
- **Rule:** RGAA 10.7 / WCAG 2.4.7
- **Verification:** confirmed by review — The rule input:focus, button:focus sets outline: none, and no other focus style exists in the repository; the newsletter input and submit button are affected.

### A11Y-08 · 🟠 Major · Footer text contrast too low

- **Extract** · [`style.css:78`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/style.css#L78)

  ```css
  color: #d8d0c6;
  ```
- **Finding:** The footer address and legal text sit on the page background #fffaf2. Contrast is 1.47:1, below 4.5:1, so the address is hard to read.
- **Fix:**

  ```css
  color: #7a6a5a;
  ```

  Gives 5.0:1 on #fffaf2.
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Verification:** confirmed by review — The .mentions footer text (0.8rem, about 12.8px) uses #d8d0c6 on the body background #fffaf2 with no override, giving a contrast well below 4.5:1.

### A11Y-09 · 🟡 Minor · Logo image has no alt attribute

- **Extract** · [`index.html:13`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L13)

  ```html
  <img src="img/logo.png" class="logo">
  ```
- **Finding:** Screen readers fall back to the file name "logo.png". The logo repeats the h1 right below, so it is decorative and needs alt="".
- **Fix:**

  ```html
  <img src="img/logo.png" class="logo" alt="">
  ```
- **Rule:** RGAA 1.1 / WCAG 1.1.1
- **Verification:** confirmed by review — The logo img has no alt, but the h1 "Au Fournil des Lilas" sits right below it, so the image is redundant and alt="" is the right value; severity minor as a decorative image.

### A11Y-10 · 🟡 Minor · No skip link before main content

- **Extract** · [`index.html:18`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L18)

  ```html
  <main>
  ```
- **Finding:** There is no link to jump to the main content. Keyboard users must tab through the header first. The gain is small since the header is short.
- **Fix:**

  ```html
  <a href="#contenu" class="skip-link">Aller au contenu</a>
  <main id="contenu">
  ```

  Add a .skip-link rule in style.css that hides it until it gets focus.
- **Rule:** RGAA 12.7 / WCAG 2.4.1
- **Verification:** confirmed by review — No skip link exists before the main element on line 18; the header is short, so the impact is minor.

### A11Y-11 · 🟡 Minor · Heading level skipped from h1 to h4

- **Extract** · [`index.html:24`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L24)

  ```html
  <h4>Bienvenue</h4>
  ```
- **Finding:** The heading outline jumps from h1 to h4. Screen reader users navigating by headings lose the level of this section.
- **Fix:**

  ```html
  <h2>Bienvenue</h2>
  ```

  style.css styles h2 and h4 with the same font, so only the default size changes.
- **Rule:** RGAA 9.1 / WCAG 1.3.1
- **Verification:** confirmed by review — Heading outline goes h1 (line 14) then h4 (line 24) then h2, skipping a level; style.css line 19 styles h2 and h4 with the same font so the fix is safe.

### A11Y-12 · 🟡 Minor · Email field has no autocomplete attribute

- **Extract** · [`index.html:49`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L49)

  ```html
  <input type="email" name="email" placeholder="Votre e-mail">
  ```
- **Finding:** The email field asks for personal data but has no autocomplete. Users with motor or memory difficulties cannot have it filled in automatically.
- **Fix:**

  ```html
  <input type="email" name="email" autocomplete="email" placeholder="Votre e-mail">
  ```
- **Rule:** RGAA 11.13 / WCAG 1.3.5
- **Verification:** confirmed by review — The email input on line 49 has no autocomplete attribute, which is a minor missing-purpose deviation.

## Security — 4 findings

### SEC-01 · 🔴 Critical · DOM XSS: URL parameter "prenom" written with innerHTML

- **Extract** · [`script.js:13`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/script.js#L13)

  ```js
  document.getElementById("message-accueil").innerHTML =
  ```
- **Finding:** The value of ?prenom= is read from the URL (line 11) and concatenated into innerHTML. A crafted link runs attacker JavaScript in the visitor's browser on this site.
- **Fix:**

  ```js
  document.getElementById("message-accueil").textContent =
    "Bonjour " + prenom + ", ravi de vous revoir !";
  ```

  textContent renders the value as plain text. The message stays the same, and no HTML is parsed.
- **Rule:** OWASP A03:2021 – Injection (Cross-Site Scripting); OWASP XSS Prevention Cheat Sheet
- **Verification:** confirmed by review — The ?prenom= value from the URL (line 11) is concatenated into innerHTML on line 13-14, so a crafted link executes script; the proposed textContent fix is valid and keeps the message.

### SEC-02 · 🟠 Major · jQuery loaded from CDN without Subresource Integrity

- **Extract** · [`index.html:9`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L9)

  ```html
  <script src="https://code.jquery.com/jquery-3.7.1.js"></script>
  ```
- **Finding:** The script comes from a third-party CDN with no integrity attribute. If the CDN is compromised, altered code runs on every page load, with access to the whole page.
- **Fix:**

  ```html
  <script src="https://code.jquery.com/jquery-3.7.1.js" integrity="sha384-REPLACE_WITH_REAL_HASH" crossorigin="anonymous"></script>
  ```

  Compute the hash of the exact file: curl -s https://code.jquery.com/jquery-3.7.1.js | openssl dgst -sha384 -binary | openssl base64 -A
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures (SRI)
- **Verification:** confirmed by review — The jQuery script from code.jquery.com on line 9 has no integrity attribute. The fix_code's sha384 value is a placeholder that must be computed with the note's command before pasting, or the script is blocked.

### SEC-03 · 🟠 Major · Google Maps API key committed in client-side source

- **Extract** · [`script.js:1`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/script.js#L1)

  ```js
  const MAPS_API_KEY = "AIz************";
  ```
- **Finding:** A Google API key is hardcoded in the repository and sent to every visitor. Anyone can reuse it on their own site and run up quota or billing unless the key is restricted.
- **Fix:**

  ```js
  const MAPS_API_KEY = document.querySelector('meta[name="map*********"]')?.content ?? "";
  ```

  Inject the key at deploy time, not in git. Rotate the exposed key and restrict it to your site's HTTP referrers in Google Cloud.
- **Rule:** OWASP A05:2021 – Security Misconfiguration (hardcoded credential)
- **Verification:** confirmed by review — A full Google API key (AIza… format) is hardcoded on line 1 and sent to every visitor via the Maps script URL on line 41. The proposed fix throws at load if the meta tag is absent, which would stop the whole script, so it needs a null-safe read.

### SEC-04 · 🟡 Minor · No Content-Security-Policy to limit script injection

- **Extract** · [`index.html:4`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L4)

  ```html
  <meta charset="utf-8">
  ```
- **Finding:** The page sets no CSP, so the XSS sink in script.js would run any injected script. The repo has no server config that adds one.
- **Fix:**

  ```html
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://code.jquery.com https://maps.googleapis.com; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://*.googleapis.com https://*.gstatic.com; connect-src 'self' https://maps.googleapis.com">
  <meta charset="utf-8">
  ```

  Inline onclick (index.html:40) is blocked by this policy: move it to a listener in script.js. Test the Maps tiles. Prefer a CSP HTTP header from the host.
- **Rule:** OWASP A05:2021 – Security Misconfiguration (OWASP HTTP Headers Cheat Sheet, CSP)
- **Verification:** confirmed by review — No CSP meta tag or server config exists in the repo (list_files shows none), and script.js line 13 has a real innerHTML sink, so the missing CSP is a valid defence-in-depth gap; the note covers the onclick breakage.

## Green IT — 7 findings

### GREEN-01 · 🔴 Critical · Hero photo saved as a 3.83 MB PNG, shown at about 736 px

- **Extract** · [`index.html:20`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L20)

  ```html
  <img src="img/devanture.png" alt="La devanture de la boulangerie, rue des Lilas">
  ```
- **Finding:** A 3.83 MB PNG photo (1600×1100 px) is downloaded on every visit, while .hero img is 100% wide, about 736 px. The page weighs 4.59 MB in total, mostly from this file.
- **Fix:**

  ```html
  <img src="img/devanture.webp" width="1472" height="1012" alt="La devanture de la boulangerie, rue des Lilas">
  ```

  Export the photo as WebP at 1472 px wide (2× the 736 px display). Keep it eager: it is above the fold. Add an AVIF source if wanted.
- **Rule:** CNUMR: images in a modern format, sized to display (WebP/AVIF, srcset); RGESN: images
- **Verification:** confirmed by review — img/devanture.png is 3.83 MB at 1600×1100 while .hero img is 100% of a 736 px content width (section max-width 48rem minus 1rem padding each side); height must be 1012, not 1011, for a 1472 px width.

### GREEN-02 · 🟠 Major · Three Google font families loaded with unused weights

- **Extract** · [`index.html:7`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L7)

  ```html
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900&display=swap">
  ```
- **Finding:** Three families are fetched on every page. Roboto asks for six weights and Playfair for the full 100–900 range, but style.css uses only the body weight and the default bold headings. The rest is wasted.
- **Fix:**

  ```html
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lobster&family=Playfair+Display:wght@700&family=Roboto:wght@400;700&display=swap">
  ```

  Keep only the weights used (check the rendered page first). display=swap is already set, which is good. Self-hosting the fonts would cut one third-party origin.
- **Rule:** CNUMR: limit the number of web fonts and weights; RGESN: fonts
- **Verification:** confirmed by review — The request loads Roboto with six weights and Playfair with 100–900, while style.css uses only regular and bold weights (h2/h4 default bold), so the fix_code's weights cover the used set.

### GREEN-03 · 🟠 Major · jQuery loaded in full for three DOM calls, blocking the head

- **Extract** · [`index.html:9`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L9)

  ```html
  <script src="https://code.jquery.com/jquery-3.7.1.js"></script>
  ```
- **Finding:** The uncompressed jQuery build (.js, not .min.js) is loaded from a CDN in the head without defer. script.js uses it only at lines 31, 36 and 52, for three calls that native DOM APIs do in one line each.
- **Fix:**

  ```html
  document.getElementById("statut-ouverture").textContent = data.ouvert ? "Ouvert en ce moment" : "Fermé en ce moment";
  document.getElementById("panneau-commande").removeAttribute("hidden");
  document.getElementById("form-newsletter").addEventListener("submit", function (e) { e.preventDefault(); alert("Merci, à bientôt dans la gazette !"); });
  ```

  Replace script.js lines 31, 36 and 52 with these native calls, then delete the jQuery script tag on index.html line 9.
- **Rule:** CNUMR: heavy libraries and unused JS; CNUMR: render-blocking scripts; RGESN: third-party resources
- **Verification:** confirmed by review — script.js uses jQuery only at lines 31, 36 and 52, and the uncompressed jQuery script is loaded in the head without defer; the native replacements in fix_code are valid.

### GREEN-04 · 🟠 Major · Logo PNG of 775 kB, 600×600 px, displayed at 120 px

- **Extract** · [`index.html:13`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L13)

  ```html
  <img src="img/logo.png" class="logo">
  ```
- **Finding:** The logo is 775.2 kB at 600×600 px, but .logo sets width 120px. It has about 25 times more pixels than shown, and it is downloaded on every visit.
- **Fix:**

  ```html
  <img src="img/logo.webp" width="120" height="120" class="logo" alt="">
  ```

  Export a WebP at 240 px (2× the display) and keep the same class. Add the alt text the accessibility axis asks for.
- **Rule:** CNUMR: images sized to display; RGESN: images
- **Verification:** confirmed by review — logo.png is 775.2 kB at 600×600 while style.css line 24 sets .logo width 120px, so the logo is about 25 times oversized; the fix_code's alt text contradicts A11Y-09, which requires alt="" for this redundant logo.

### GREEN-05 · 🟠 Major · Status polled every second, forever, on a 19-byte file

- **Extract** · [`script.js:59`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/script.js#L59)

  ```js
  setInterval(rafraichirStatut, 1000);
  ```
- **Finding:** Every open tab fetches horaires.json once per second, with no end and no pause in background tabs. The opening status changes only a few times a day, so almost all requests are wasted.
- **Fix:**

  ```js
  setInterval(function () { if (!document.hidden) rafraichirStatut(); }, 300000);
  ```

  Poll every 5 minutes and skip hidden tabs. Keep the initial call on line 58. Better still, drop the polling and compute the status from HORAIRES on load.
- **Rule:** CNUMR: periodic requests and polling frequency; RGESN: network requests
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — setInterval on line 59 re-fetches the 19-byte horaires.json every second indefinitely, which is wasteful. It is not megabytes per visit, so critical is overstated and major fits.

### GREEN-06 · 🟠 Major · Google Maps API loaded on every page load, below the fold

- **Extract** · [`script.js:60`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/script.js#L60)

  ```js
  chargerCarte();
  ```
- **Finding:** The interactive Google Maps script loads at startup, though the map is the last section and shows one address. Every visit pays for a third-party script from maps.googleapis.com, even if the user never scrolls down.
- **Fix:**

  ```js
  const observateurCarte = new IntersectionObserver(function (entrees) { if (entrees[0].isIntersecting) { observateurCarte.disconnect(); chargerCarte(); } });
  observateurCarte.observe(document.getElementById("carte"));
  ```

  Load the map only when #carte nears the viewport (native API, no dependency). A static image with a link to the map would be lighter still.
- **Rule:** CNUMR: third-party widgets loaded on demand; CNUMR: functional sobriety (gadgets); RGESN: third-party resources
- **Verification:** confirmed by review — chargerCarte() on line 60 unconditionally injects the Maps API script at startup while #carte sits at the bottom of the page (index.html line 56). The IntersectionObserver fix is valid, since the script runs at end of body and the element exists.

### GREEN-07 · 🟡 Minor · Images without width and height attributes

- **Extract** · [`index.html:13`](https://github.com/RoxaneGall/audit-00-echauffement/blob/21e195e820821ffeaf26a27a31693b718ba310be/index.html#L13)

  ```html
  <img src="img/logo.png" class="logo">
  ```
- **Finding:** Also lines 20 and 28. Without width and height the browser cannot reserve space before the image loads, which causes layout shifts and extra reflows.
- **Fix:**

  ```html
  <img src="img/logo.png" width="600" height="600" class="logo">
  ```

  Use the real intrinsic size of each file. Update the values when the images are resized (see the logo and hero findings).
- **Rule:** CNUMR: declare image dimensions; RGESN: images
- **Verification:** confirmed by review — The img tags on lines 13, 20 and 28 have no width or height attributes, which is a minor layout-shift deviation; the intrinsic 600×600 values in fix_code match the current file.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Accessibility | Status text rewritten every second with no pause | `script.js:59` | The polled text is always the same string, so nothing visible changes for the user, and #statut-ouverture is a plain <p> with no live region. The polling waste is already covered by GREEN-05. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` (current files and git history) and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.

- gitleaks did not run: gitleaks is not installed on this machine.
- no package.json with dependencies: npm audit not applicable.

### Agent summaries

<details><summary>Accessibility</summary>

I read `index.html`, `script.js`, `style.css`, `img/separateur.svg` and `horaires.json` in full, and checked each pre-scan item against the source. I recorded 13 findings: 1 critical, 6 major and 6 minor.

**Checked and not reported:**
- **Hero image alt:** the alt text describes the shop front, so it is meaningful.
- **Separator SVG:** it has `alt=""`, which is correct for a decorative image.
- **Contrast of `.bouton`:** white on `#8b4513` is about 7.1:1, so it passes.
- **Viewport meta:** it does not block zoom.
- **`#message-accueil` and `#liste-horaires`:** the pre-scan flags them as not announced, but script.js sets them once at load and they do not change afterwards. No live region is needed.
- **Page title:** "Au Fournil des Lilas" is specific enough for a single-page site.
- **Contrast pairs:** both failing pairs are on elements with no background of their own, so the page background `#fffaf2` applies. I confirmed this in the markup and the CSS, then reported them. My own calculation gives 1.74:1 for the slogan, which matches the pre-scan.

**Not verified (needs a browser or a screen reader):**
- The real rendering of the Google Maps widget and whether its controls can be reached with the keyboard.
- Whether the `role="status"` fix re-announces the text, which depends on the screen reader.
- The visual effect of the h4→h2 change, the outline colour, and the 24×24 px target size of the button.
- The `alert()` on newsletter submit. It is a native dialog, so I did not report it.

Outside my axis, I saw but did not report: the Google Maps API key is hard-coded in script.js, the `prenom` query value is written via `innerHTML`, jQuery loads without integrity, and the status is polled every second. The security and Green IT agents should look at these.

</details>

<details><summary>Security</summary>

Summary of the security audit

**What I examined**
- All the files that carry code or configuration: `index.html`, `script.js`, `style.css`, `README.md`, `horaires.json` and `.gitattributes`. The images and the SVG are assets, not code.
- The security facts from the inventory. The only DOM sink flagged is `script.js:13`, and I followed the value from `script.js:11` to that call.
- The dependency section. There is no `package.json` and no lockfile, so npm audit does not apply. The only external library is jQuery 3.7.1, loaded from a CDN. OSV reports no known vulnerability for it, so the issue is the missing SRI, not the version.

**Findings reported (4)**
1. **Critical, DOM XSS** (`script.js:13`): the `prenom` URL parameter is concatenated into `innerHTML`. A crafted link runs JavaScript on the site.
2. **Major, hardcoded Google Maps API key** (`script.js:1`): the key is committed and sent to every visitor. It should be restricted by referrer and rotated. The key is also in git history, so rotation is needed even after removal.
3. **Major, jQuery from a CDN without SRI** (`index.html:9`): the script has no `integrity` attribute. The hash placeholder in the fix must be replaced with the real hash.
4. **Minor, no Content-Security-Policy** (`index.html:4`): this would limit the impact of the XSS above. The proposed policy breaks the inline `onclick` at `index.html:40`, so that handler must move into `script.js` first.

**Checked and not reported**
- No authentication, sessions, cookies, server routes or database: none exist in the repo, so the related checklist items do not apply.
- The newsletter form (`index.html:48`) only calls `alert()` and sends nothing, so it collects no data.
- No eval, no shell, no `Math.random` tokens, no open redirects, no CORS, no secrets in CI or `.env`.
- The Google Fonts stylesheet has no SRI. Google serves CSS that varies by user agent, so SRI cannot be applied to it. The Maps script is injected dynamically and cannot take SRI either.

**What I could not verify**
- Whether the Maps key is restricted in the Google Cloud console. That needs the console, not the repo.
- The real SRI hash for jQuery. I did not compute it, so the fix contains a placeholder.
- The production headers and the hosting setup. The README only mentions `python -m http.server`, so no real header configuration is visible.
- The `setInterval` polling every second (`script.js:59`) is a performance and Green IT concern, not a security one. I left it for the other axes.

</details>

<details><summary>Green IT</summary>

## Green IT audit summary

**Scope:** I read `index.html`, `script.js`, `style.css`, `horaires.json` and `README.md` in full, and used the inventory's weights, dimensions and facts. There is no `package.json`, no server code and no build or Docker configuration, so the server-side and delivery checks had nothing to cover.

**Findings reported (7):**
- **Critical:** the hero photo is a 3.83 MB PNG shown at about 736 px (index.html:20).
- **Critical:** `setInterval(rafraichirStatut, 1000)` fetches `horaires.json` every second, forever, even in background tabs (script.js:59).
- **Major:** the 775 kB logo is 600×600 px but displayed at 120 px (index.html:13).
- **Major:** the uncompressed jQuery build is loaded in the head without `defer`, for three DOM calls (index.html:9).
- **Major:** the Google Maps script loads on every visit, though the map is at the bottom of the page (script.js:60).
- **Major:** three font families with unused weights are loaded on every page (index.html:7).
- **Minor:** images without `width`/`height` (index.html:13, also lines 20 and 28).

**Good practices already in place (not findings):**
- `display=swap` on the Google Fonts request.
- The separator is an SVG of 196 B.
- The CSS is small and has no framework and no unused selectors.
- There are no animations, and no third-party iframes.
- `horaires.json` is 19 B.
- The hero image is correctly not lazy-loaded, since it is above the fold.

**Not verified (needs a browser or a deployed host):**
- Real transfer sizes after compression, and the actual jQuery and Maps payloads.
- Cache headers and compression on the host. The README runs `python -m http.server`, which sends no compression or cache configuration, and the project says it is not for deployment. No delivery finding was made because nothing in the repository configures delivery.
- Which Roboto and Playfair weights are really used on screen. The font finding assumes the default weights.

**Out of my axis, for the other agents:**
- The Google Maps API key is hard-coded in `script.js:1` (security).
- `script.js:13` writes the `prenom` URL parameter with `innerHTML` (security).

**Caveat on references:** I cited the CNUMR and RGESN rules by topic, not by number, because I could not check the numbered criteria against the reference documents here. Please map them to their IDs before the report is published.

</details>

### Cost of the audit

24 model requests in 142 s: 259,496 input tokens (including 137,361 read from the cache) and 63,630 output tokens.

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
Not run: gitleaks is not installed on this machine.

## gitleaks on the git history (secrets removed but still in the history)
Not run: gitleaks is not installed on this machine.

## npm audit (known vulnerabilities of the dependencies)
Note: no package.json with dependencies: npm audit not applicable.

## Dependency health (npm registry, deps.dev and OSV: deprecated, abandoned, and libraries outside package.json)
### Deprecated packages (npm registry)
None.

### Possibly abandoned: no release for 5 years or more (npm registry and deps.dev; a lead to confirm, not a finding: a stable package can go years without a release)
None.

### Libraries loaded outside package.json (CDN or copied into the repository; npm audit does not see them)
- jquery 3.7.1 — CDN at index.html:9 — no known vulnerability (OSV) — latest 4.1.0

## Accessibility pre-scan
Static pre-scan computed by code, for the accessibility agent. These are starting points: check each one in the file before reporting it, and look for what a static scan cannot see. Headings inside a template loop are counted once.

### Pages (templates assembled with their includes)
- index.html
  - <html lang>: MISSING (index.html:2)
  - <title>: "Au Fournil des Lilas"
  - landmarks: header, main, footer
  - headings: h1 → h4 → h2 → h2 → h2 → h2; 1 h1; skipped levels: h1 → h4 at index.html:24
  - skip link as first link: no

### Elements and focus
- index.html:13 — img without alt — <img src="img/logo.png"> has no alt attribute
- index.html:25 — dynamic content not announced — <p id="message-accueil"> has its content or state changed by a script (script.js:13) but has no aria-live or live role: screen reader users are not told it changed
- index.html:33 — dynamic content not announced — <p id="statut-ouverture"> has its content or state changed by a script (script.js:31) but has no aria-live or live role: screen reader users are not told it changed
- index.html:34 — dynamic content not announced — <ul id="liste-horaires"> has its content or state changed by a script (script.js:19) but has no aria-live or live role: screen reader users are not told it changed
- index.html:40 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- index.html:49 — form field without label — <input type="email" name="email"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Votre e-mail")
- index.html:49 — personal data field without autocomplete — <input name="email"> asks for personal data but has no autocomplete attribute: add autocomplete="email" so that it can be filled in automatically
- script.js:59 — content updated automatically — setInterval runs every 1 s: if it moves or changes visible content (carousel, scores, list, status), users need a control to pause, stop or hide it (WCAG 2.2.2), and the changes must not steal focus; check such a control exists
- style.css:64 — focus indicator removed — "input:focus, button:focus" sets outline: none with no replacement style in the same rule

### Contrast (WCAG 1.4.3, computed from the declared CSS colors: 4 text/background pair(s) checked)
Failing if the background is the assumed one: the element has no background of its own, so find in the markup the element it sits on (parent with a background color or an image) before reporting:
- style.css:28 — ".slogan" — text #c9bfb3 on #fffaf2 (page background) — 1.74:1, required 4.5:1
- style.css:78 — ".mentions" — text #d8d0c6 on #fffaf2 (page background) — 1.47:1, required 4.5:1

## Security facts (computed by code and given to the Security agent only: leads to check in the code, not findings)

### Express routes (full path, middleware in front of the handler, warnings)
No Express route found.

### Server settings
No Express server detected.

### HTML written into the page (DOM XSS sinks)
- script.js:13 — document.getElementById("message-accueil").innerHTML = — uses `prenom` (from URLSearchParams, line 11)

## Green IT facts (computed by code and given to the Green IT agent only: leads to check in the code, not findings)

### Heavy assets (≥ 100.0 kB)
- img/devanture.png — 3.83 MB, 1600×1100 px
- img/logo.png — 775.2 kB, 600×600 px

### Dependency usage (import sites, and uses of the imported name in that file; "uses not counted": named or side-effect import, count them in the file)
No declared dependency.

### Third-party resources loaded by pages and style sheets
- index.html:7 — https://fonts.googleapis.com/css2?family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900&display=swap [web fonts — 3 families (Playfair Display: 100–900 (variable range); Lobster: one weight; Roboto: 6 weights)]
- index.html:9 — https://code.jquery.com/jquery-3.7.1.js

### Server delivery
No Express server detected.

### Periodic timers (setInterval)
- script.js:59 — setInterval every 1000 ms, no clearInterval in the file: setInterval(rafraichirStatut, 1000);

### Images without dimensions, or list images without lazy loading
- index.html:13 — no width/height: <img src="img/logo.png" class="logo">
- index.html:20 — no width/height: <img src="img/devanture.png" alt="La devanture de la boulangerie, rue des Lilas">
- index.html:28 — no width/height: <img src="img/separateur.svg" alt="" class="separateur">

### Weight of each page (at most: local files loaded by one visit, includes followed, every background of the style sheets it loads counted)
- index.html — 4.59 MB of local files (heaviest: img/devanture.png 3.83 MB, img/logo.png 775.2 kB), 2 third-party resource(s)

### Images much larger than their display size
- index.html:13 — img/logo.png: 600×600 px, 775.2 kB, displayed 120px wide (.logo in style.css:23) → about 5× too large

### Delivery chain (Docker, web server, CI, build output, sessions)
Nothing detected.
```

</details>
