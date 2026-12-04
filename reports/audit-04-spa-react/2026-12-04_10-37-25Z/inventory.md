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
- src/config.js:4 — jwt — Uncovered a JSON Web Token, which may lead to unauthorized access to web applications and sensitive user data.
- dist/assets/index-B_TXm7Th.js:234 — jwt — Uncovered a JSON Web Token, which may lead to unauthorized access to web applications and sensitive user data.
- dist/assets/index-B_TXm7Th.js.map:1 — jwt — Uncovered a JSON Web Token, which may lead to unauthorized access to web applications and sensitive user data.

## npm audit (known vulnerabilities of the dependencies)
Direct dependencies (declared in the package.json):
- axios <=0.32.0 — high — Axios Cross-Site Request Forgery Vulnerability; axios Inefficient Regular Expression Complexity vulnerability; axios Requests Vulnerable To Possible SSRF and Credential Leakage via Absolute URL; Axios has a NO_PROXY Hostname Normalization Bypass that Leads to SSRF — fix: axios@0.21.4 [package.json]
- lodash <=4.17.23 — high — Command Injection in lodash; Regular Expression Denial of Service (ReDoS) in lodash; lodash vulnerable to Code Injection via `_.template` imports key names; Lodash has Prototype Pollution Vulnerability in `_.unset`, `_.omit`, and `_.pullAt` functions — fix: lodash@4.18.1 [package.json]
- moment <=2.29.3 — high — Path Traversal: 'dir/../../filename' in moment.locale; Moment.js vulnerable to Inefficient Regular Expression Complexity — fix: moment@2.31.0 [package.json]
- vite <=6.4.3 — high — Websites were able to send any requests to the development server and read the response in vite; Vite bypasses server.fs.deny when using ?raw??; Vite has an `server.fs.deny` bypass with an invalid `request-target`; Vite's server.fs.deny bypassed with /. for files under project root — fix: vite@5.4.21 [package.json]
Vulnerable transitive dependencies (pulled by the previous ones): esbuild (moderate).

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
- src/App.jsx:26 — img without alt — <img src="/img/logo.svg"> has no alt attribute
- src/App.jsx:28 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- src/App.jsx:29 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- src/App.jsx:31 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- src/App.jsx:58 — clickable non-interactive element — <boutonicone onclick> without role and tabindex: not reachable or usable with the keyboard
- src/components/Bandeau.jsx:20 — img without alt — <img src="image.src"> has no alt attribute
- src/components/BoutonIcone.jsx:3 — button without accessible name — <button> has no text, no image alt and no aria-label
- src/components/Connexion.jsx:37 — form field without label — <input type="email" name="?"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "E-mail")
- src/components/Connexion.jsx:44 — form field without label — <input type="pas*****" name="?"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Mot*********")
- src/components/FiltreCategorie.jsx:14 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- src/components/FiltreCategorie.jsx:19 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- src/components/FiltreCategorie.jsx:21 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- src/components/ListeEvenements.jsx:29 — img without alt — <img src="evenement.affiche"> has no alt attribute
- src/components/ListeEvenements.jsx:35 — clickable non-interactive element — <boutonicone onclick> without role and tabindex: not reachable or usable with the keyboard
- src/styles/app.css:15 — focus indicator removed — "*:focus" sets outline: none !important (the same rule declares another style: check it is a visible replacement)

### Contrast (WCAG 1.4.3, computed from the declared CSS colors: 4 text/background pair(s) checked)
Failing, background declared in the CSS (reliable):
- src/styles/app.css:130 — ".pied" — text #b0b8c1 on #f4f6f8 (background of the same rule) — 1.85:1, required 4.5:1
Failing if the background is the assumed one: the element has no background of its own, so find in the markup the element it sits on (parent with a background color or an image) before reporting:
- src/styles/app.css:68 — ".bandeau-texte" — text #ffffff on #ffffff (no background declared, browser white) — 1.00:1, required 3:1
- src/styles/app.css:90 — ".date, .lieu" — text #9aa5b1 on #ffffff (no background declared, browser white) — 2.50:1, required 4.5:1
