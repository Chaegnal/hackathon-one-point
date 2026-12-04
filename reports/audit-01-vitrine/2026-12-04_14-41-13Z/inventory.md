# Inventory — audit-01-vitrine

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
