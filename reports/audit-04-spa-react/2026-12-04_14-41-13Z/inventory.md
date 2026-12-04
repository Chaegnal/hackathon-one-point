# Inventory — audit-04-spa-react

Repository: audit-04-spa-react (commit 0ffb5e5)
40 files, 27.53 MB in total (excluding .git and node_modules).

## Files
- .gitattributes — 60 B, 5 lines
- .github/workflows/deploy.yml — 750 B, 30 lines
- .gitignore — 24 B, 3 lines
- dist/assets/fa-brands-400-C99Yv4gD.woff2 — 114.6 kB, binary, GENERATED
- dist/assets/fa-brands-400-DtZKBM2a.ttf — 203.1 kB, binary, GENERATED
- dist/assets/fa-regular-400-BMFokQJ2.ttf — 66.4 kB, binary, GENERATED
- dist/assets/fa-regular-400-OOsPf1xj.woff2 — 24.9 kB, binary, GENERATED
- dist/assets/fa-solid-900-DAI24fNt.woff2 — 152.8 kB, binary, GENERATED
- dist/assets/fa-solid-900-DM0teJdg.ttf — 409.9 kB, binary, GENERATED
- dist/assets/fa-v4compatibility-aR9vOKaP.woff2 — 4.7 kB, binary, GENERATED
- dist/assets/fa-v4compatibility-F0dlVTLQ.ttf — 10.6 kB, binary, GENERATED
- dist/assets/index-B_TXm7Th.js — 949.9 kB, 253 lines, GENERATED
- dist/assets/index-B_TXm7Th.js.map — 3.78 MB, 1 lines, GENERATED
- dist/assets/index-DgmLivYl.css — 335.1 kB, 10 lines, GENERATED
- dist/img/bandeau-1.png — 3.12 MB, binary, image 1920×800 px, GENERATED
- dist/img/bandeau-2.png — 3.84 MB, binary, image 1920×800 px, GENERATED
- dist/img/bandeau-3.png — 3.81 MB, binary, image 1920×800 px, GENERATED
- dist/img/logo.svg — 271 B, 2 lines, GENERATED
- dist/index.html — 829 B, 18 lines, GENERATED
- Dockerfile — 122 B, 9 lines
- index.html — 731 B, 17 lines
- package.json — 570 B, 28 lines
- public/img/bandeau-1.png — 3.12 MB, binary, image 1920×800 px
- public/img/bandeau-2.png — 3.84 MB, binary, image 1920×800 px
- public/img/bandeau-3.png — 3.81 MB, binary, image 1920×800 px
- public/img/logo.svg — 271 B, 2 lines
- README.md — 408 B, 22 lines
- src/api.js — 575 B, 23 lines
- src/App.jsx — 2.2 kB, 63 lines
- src/components/Administration.jsx — 1.3 kB, 47 lines
- src/components/Bandeau.jsx — 840 B, 26 lines
- src/components/BoutonIcone.jsx — 200 B, 8 lines
- src/components/Connexion.jsx — 1.4 kB, 55 lines
- src/components/FiltreCategorie.jsx — 824 B, 28 lines
- src/components/Graphique.jsx — 1.4 kB, 46 lines
- src/components/ListeEvenements.jsx — 1.4 kB, 45 lines
- src/config.js — 452 B, 9 lines
- src/main.jsx — 384 B, 15 lines
- src/styles/app.css — 1.7 kB, 132 lines
- vite.config.js — 255 B, 15 lines

## npm manifests
- package.json (agenda-assos) — lockfile MISSING
  - dependencies: @fortawesome/fontawesome-free@6.5.1, axios@0.21.1, bootstrap@5.3.2, chart.js@4.4.0, jquery@3.6.0, lodash@4.17.20, moment@2.29.1, react@18.2.0, react-chartjs-2@5.2.0, react-dom@18.2.0
  - devDependencies: @vitejs/plugin-react@4.3.4, vite@5.4.11

## gitleaks (secret detection)
Not run: gitleaks is not installed on this machine.

## gitleaks on the git history (secrets removed but still in the history)
Not run: gitleaks is not installed on this machine.

## npm audit (known vulnerabilities of the dependencies)
Direct dependencies (declared in the package.json):
- axios <=0.32.0 — high — Axios Cross-Site Request Forgery Vulnerability; axios Inefficient Regular Expression Complexity vulnerability; axios Requests Vulnerable To Possible SSRF and Credential Leakage via Absolute URL; Axios has a NO_PROXY Hostname Normalization Bypass that Leads to SSRF — fix: axios@0.21.4 [package.json]
- lodash <=4.17.23 — high — Command Injection in lodash; Regular Expression Denial of Service (ReDoS) in lodash; lodash vulnerable to Code Injection via `_.template` imports key names; Lodash has Prototype Pollution Vulnerability in `_.unset`, `_.omit`, and `_.pullAt` functions — fix: lodash@4.18.1 [package.json]
- moment <=2.29.3 — high — Path Traversal: 'dir/../../filename' in moment.locale; Moment.js vulnerable to Inefficient Regular Expression Complexity — fix: moment@2.31.0 [package.json]
- vite <=6.4.3 — high — Websites were able to send any requests to the development server and read the response in vite; Vite bypasses server.fs.deny when using ?raw??; Vite has an `server.fs.deny` bypass with an invalid `request-target`; Vite's server.fs.deny bypassed with /. for files under project root — fix: vite@5.4.21 [package.json]
Vulnerable transitive dependencies, by the declared dependency that pulls them:
- @vitejs/plugin-react (not flagged by npm audit itself): esbuild (moderate) [package.json]
- vite: esbuild (moderate) [package.json]

## Dependency health (npm registry, deps.dev and OSV: deprecated, abandoned, and libraries outside package.json)
### Deprecated packages (npm registry)
None.

### Possibly abandoned: no release for 5 years or more (npm registry and deps.dev; a lead to confirm, not a finding: a stable package can go years without a release)
None.

### Libraries loaded outside package.json (CDN or copied into the repository; npm audit does not see them)
None found.

## Accessibility pre-scan
Static pre-scan computed by code, for the accessibility agent. These are starting points: check each one in the file before reporting it, and look for what a static scan cannot see. Headings inside a template loop are counted once.

### Pages (templates assembled with their includes)
- index.html
  - <html lang>: MISSING (index.html:2)
  - <title>: "Agenda des assos"
  - landmarks: none (no <main>)
  - headings: none; 0 h1
  - skip link as first link: no

### Elements and focus
- index.html:6 — same title on several pages — single-page app: its <title> "Agenda des assos" is never changed by the scripts (no document.title, Helmet, useHead or route meta title), so every view has the same title
- src/App.jsx:26 — img without alt — <img src="/img/logo.svg"> has no alt attribute
- src/App.jsx:28 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- src/App.jsx:28 — toggle state shown only visually — <div> changes its className with a condition (vue === "agenda" ? "onglet actif" : "onglet") but no state attribute (aria-pressed for a toggle button, aria-current or aria-selected for the active tab or item, aria-checked or aria-expanded where they fit) and no label or text that changes: screen reader users cannot tell its state
- src/App.jsx:29 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- src/App.jsx:29 — toggle state shown only visually — <div> changes its className with a condition (vue === "stats" ? "onglet actif" : "onglet") but no state attribute (aria-pressed for a toggle button, aria-current or aria-selected for the active tab or item, aria-checked or aria-expanded where they fit) and no label or text that changes: screen reader users cannot tell its state
- src/App.jsx:31 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- src/App.jsx:31 — toggle state shown only visually — <div> changes its className with a condition (vue === "admin" ? "onglet actif" : "onglet") but no state attribute (aria-pressed for a toggle button, aria-current or aria-selected for the active tab or item, aria-checked or aria-expanded where they fit) and no label or text that changes: screen reader users cannot tell its state
- src/App.jsx:54 — new window not announced — <a href="https://www.villebrune.example/associations" target="_blank"> opens a new window or tab without saying so in its text, aria-label or title
- src/components/Bandeau.jsx:13 — content updated automatically — setInterval runs every 3 s: if it moves or changes visible content (carousel, scores, list, status), users need a control to pause, stop or hide it (WCAG 2.2.2), and the changes must not steal focus; check such a control exists
- src/components/Bandeau.jsx:20 — img without alt — <img src="image.src"> has no alt attribute
- src/components/BoutonIcone.jsx:3 — button without accessible name — <button> has no text, no image alt and no aria-label
- src/components/Connexion.jsx:37 — form field without label — <input type="email" name="?"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "E-mail")
- src/components/Connexion.jsx:37 — personal data field without autocomplete — <input type="email"> asks for personal data but has no autocomplete attribute: add autocomplete="email" so that it can be filled in automatically
- src/components/Connexion.jsx:44 — form field without label — <input type="pas*****" name="?"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Mot*********")
- src/components/Connexion.jsx:44 — personal data field without autocomplete — <input type="pas*****"> asks for personal data but has no autocomplete attribute: add autocomplete="cur************" so that it can be filled in automatically
- src/components/FiltreCategorie.jsx:14 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- src/components/FiltreCategorie.jsx:19 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- src/components/FiltreCategorie.jsx:21 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- src/components/Graphique.jsx:16 — content updated automatically — setInterval runs every 5 s: if it moves or changes visible content (carousel, scores, list, status), users need a control to pause, stop or hide it (WCAG 2.2.2), and the changes must not steal focus; check such a control exists
- src/components/Graphique.jsx:41 — chart without text alternative — <Bar> draws a chart in a canvas with no aria-label, no role="img" and no fallback content: screen reader users get none of its data, add a summary or a data table; its series colors #e8f1fb, #d6e6f5, #c4dbef, #b2d0e9, #a0c5e3 are below 3:1 against white (WCAG 1.4.11)
- src/components/ListeEvenements.jsx:29 — img without alt — <img src="evenement.affiche"> has no alt attribute
- src/components/ListeEvenements.jsx:35 — toggle state shown only visually — <BoutonIcone> changes its icone with a condition (favoris.includes(evenement.id) ? "fa-solid fa-heart" : "fa-regular fa-heart") but no state attribute (aria-pressed for a toggle button, aria-current or aria-selected for the active tab or item, aria-checked or aria-expanded where they fit) and no label or text that changes: screen reader users cannot tell its state
- src/styles/app.css:15 — focus indicator removed — "*:focus" sets outline: none !important (the same rule declares another style: check it is a visible replacement)
- src/styles/app.css:57 — motion without prefers-reduced-motion — 2 CSS transition/animation declaration(s) (src/styles/app.css:57, src/styles/app.css:115) and no @media (prefers-reduced-motion) in the project

### Contrast (WCAG 1.4.3, computed from the declared CSS colors: 4 text/background pair(s) checked)
Failing, background declared in the CSS (reliable):
- src/styles/app.css:130 — ".pied" — text #b0b8c1 on #f4f6f8 (background of the same rule) — 1.85:1, required 4.5:1
Failing if the background is the assumed one: the element has no background of its own, so find in the markup the element it sits on (parent with a background color or an image) before reporting:
- src/styles/app.css:68 — ".bandeau-texte" — text #ffffff on #ffffff (no background declared, browser white) — 1.00:1, required 3:1
- src/styles/app.css:90 — ".date, .lieu" — text #9aa5b1 on #ffffff (no background declared, browser white) — 2.50:1, required 4.5:1

## Security facts (computed by code and given to the Security agent only: leads to check in the code, not findings)

### Express routes (full path, middleware in front of the handler, warnings)
No Express route found.

### Server settings
No Express server detected.

### HTML written into the page (DOM XSS sinks)
- src/components/ListeEvenements.jsx:34 — <div className="description" dangerouslySetInnerHTML={{ __html: evenement.description }} />

## Green IT facts (computed by code and given to the Green IT agent only: leads to check in the code, not findings)

### Heavy assets (≥ 100.0 kB)
- public/img/bandeau-2.png — 3.84 MB, 1920×800 px
- public/img/bandeau-3.png — 3.81 MB, 1920×800 px
- public/img/bandeau-1.png — 3.12 MB, 1920×800 px
- dist/assets/fa-solid-900-DM0teJdg.ttf — 409.9 kB
- dist/assets/fa-brands-400-DtZKBM2a.ttf — 203.1 kB
- dist/assets/fa-solid-900-DAI24fNt.woff2 — 152.8 kB
- dist/assets/fa-brands-400-C99Yv4gD.woff2 — 114.6 kB

### Dependency usage (import sites, and uses of the imported name in that file; "uses not counted": named or side-effect import, count them in the file)
- @fortawesome/fontawesome-free: imported at src/main.jsx:5 (uses not counted) [every icon font and style sheet: inline SVG for the few icons used]
- axios: imported at src/api.js:1 (2 uses) [HTTP client: fetch is native in browsers and in Node.js 18+]
- bootstrap: imported at src/main.jsx:3 (uses not counted), src/main.jsx:4 (uses not counted) [full CSS and JS framework: import only the components used]
- chart.js: imported at src/components/Graphique.jsx:2 (1 use) [large charting library: register only the components used]
- jquery: imported at src/App.jsx:2 (1 use) [about 87 kB min for DOM helpers: querySelector, classList, fetch]
- lodash: imported at src/components/ListeEvenements.jsx:2 (3 uses) [full library (about 70 kB min) usually used for a few functions: native Array/Object methods]
- moment: imported at src/App.jsx:3 (1 use), src/components/ListeEvenements.jsx:3 (1 use), src/main.jsx:6 (uses not counted) [heavy (about 70 kB min+gz with locales), in maintenance mode: Intl.DateTimeFormat or a light library]
- react: imported at src/App.jsx:1 (3 uses), src/components/Administration.jsx:1 (2 uses), src/components/Bandeau.jsx:1 (2 uses), src/components/Connexion.jsx:1 (3 uses), src/components/FiltreCategorie.jsx:1 (1 use), src/components/Graphique.jsx:1 (3 uses), src/components/ListeEvenements.jsx:1 (3 uses), src/main.jsx:1 (2 uses)
- react-chartjs-2: imported at src/components/Graphique.jsx:3 (1 use)
- react-dom: imported at src/main.jsx:2 (1 use)
- @vitejs/plugin-react (dev): imported at vite.config.js:2 (1 use)
- vite (dev): imported at vite.config.js:1 (1 use)

### Third-party resources loaded by pages and style sheets
- index.html:7 — https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&family=Merriweather:wght@300;400;700;900&family=Caveat&display=swap [web fonts — 3 families (Poppins: 9 weights; Merriweather: 4 weights; Caveat: one weight)]
- index.html:8 — https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M [tracker/analytics]
- index.html:9 — https://static.hotjar.example/c/hotjar-3812044.js?sv=6 [tracker/analytics]
- index.html:10 — https://connect.facebook.net/fr_FR/fbevents.js [tracker/analytics]

### Server delivery
No Express server detected.

### Periodic timers (setInterval)
- src/components/Bandeau.jsx:13 — setInterval every 3000 ms: const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);
- src/components/Graphique.jsx:16 — setInterval: const minuteur = setInterval(charger, RAFRAICHISSEMENT_MS);

### Images without dimensions, or list images without lazy loading
- src/App.jsx:26 — no width/height: <img src="/img/logo.svg" className="logo" />
- src/components/Bandeau.jsx:20 — no width/height, templated src without loading="lazy": <img key={image.src} src={image.src} className={i === courant ? "visible" : "cachee"} />
- src/components/ListeEvenements.jsx:29 — no width/height, templated src without loading="lazy": <img src={evenement.affiche} className="affiche" />

### Weight of each page (at most: local files loaded by one visit, includes followed, every background of the style sheets it loads counted)
- index.html — 384 B of local files, 4 third-party resource(s)

### Scripts and components that load heavy local media
- src/components/Bandeau.jsx — 10.76 MB: public/img/bandeau-2.png 3.84 MB, public/img/bandeau-3.png 3.81 MB, public/img/bandeau-1.png 3.12 MB

### React effects without a dependency array (run again after every render)
- src/components/ListeEvenements.jsx:11 — useEffect(() => {

### Infinite CSS animations
- src/styles/app.css:110 — .bouton-icone: border: 0; background: none; color: var(--bleu); font-size: 1.25rem; animation: pulsation 1.5s infinite;

### Delivery chain (Docker, web server, CI, build output, sessions)
- Dockerfile:1 — unpinned tag (latest), full base image (not slim/alpine/distroless): FROM node:latest
- Dockerfile — single stage build: build tools and sources end up in the image
- Dockerfile:5 — devDependencies installed in the image: RUN npm install
- Dockerfile:8 — the container runs a development server: CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
- Dockerfile — no .dockerignore: COPY . . sends the whole repository to the build
- .github/workflows/deploy.yml — dependencies installed without a cache on every run
- .github/workflows/deploy.yml:21 — npm install instead of npm ci: - run: npm install
- Build output committed: 16 files, 16.76 MB, including 1 source map(s) of 3.78 MB
- vite.config.js:11 — source maps generated for production: sourcemap: true,
- vite.config.js:12 — bundle size warning raised or disabled: chunkSizeWarningLimit: 5000,
