# Inventory — audit-00-echauffement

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
