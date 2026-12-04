# Audit report — audit-04-spa-react

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-04-spa-react` (commit `0ffb5e5`) — 40 files.  
> Generated on 2026-12-04 at 14:41 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 1 | 19 | 9 | **29** |
| Security | 3 | 10 | 7 | **20** |
| Green IT | 2 | 9 | 10 | **21** |
| **Total** | **6** | **38** | **26** | **70** |

The repository is not safe to deploy as is: an admin token is public, event descriptions run as raw HTML, and fork pull requests can reach production FTP secrets. Keyboard users cannot reach the admin or stats views, and an endless API request loop wastes every visitor's bandwidth.

**Where to start:**

1. Remove the hardcoded admin token from client code and rotate it (SEC-03, SEC-13).
2. Stop fork pull request code from reaching deploy secrets in CI (SEC-01, SEC-14).
3. Escape event descriptions before rendering them as HTML (SEC-02).
4. Fix the endless event-list request loop in its effect (GREEN-02).
5. Make tabs keyboard-operable buttons with a selected state (A11Y-01, A11Y-04).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🔴 Critical | Main navigation tabs are clickable divs, not keyboard-operable | `src/App.jsx:28` |
| A11Y-02 | 🟠 Major | Page has no lang attribute | `index.html:2` |
| A11Y-03 | 🟠 Major | Logo image has no alt text | `src/App.jsx:26` |
| A11Y-04 | 🟠 Major | Tabs have no role and no selected state for screen readers | `src/App.jsx:28` |
| A11Y-05 | 🟠 Major | Focus is lost after deleting a registration | `src/components/Administration.jsx:12` |
| A11Y-06 | 🟠 Major | Banner rotates every 3 s with no pause control | `src/components/Bandeau.jsx:13` |
| A11Y-07 | 🟠 Major | Icon-only button has no accessible name | `src/components/BoutonIcone.jsx:3` |
| A11Y-08 | 🟠 Major | Failed login is shown only by a red border | `src/components/Connexion.jsx:17` |
| A11Y-09 | 🟠 Major | Email and password fields have no label, only placeholders | `src/components/Connexion.jsx:37` |
| A11Y-10 | 🟠 Major | Category filter is a clickable div, not keyboard-operable | `src/components/FiltreCategorie.jsx:14` |
| A11Y-11 | 🟠 Major | Category filter options expose no role or selected state | `src/components/FiltreCategorie.jsx:21` |
| A11Y-12 | 🟠 Major | Statistics refresh every 5 s with no pause control | `src/components/Graphique.jsx:16` |
| A11Y-13 | 🟠 Major | Chart bar colors are too light to see on white | `src/components/Graphique.jsx:26` |
| A11Y-14 | 🟠 Major | Chart has no text alternative | `src/components/Graphique.jsx:41` |
| A11Y-15 | 🟠 Major | Event poster has no alt attribute | `src/components/ListeEvenements.jsx:29` |
| A11Y-16 | 🟠 Major | Favorite toggle does not expose its pressed state | `src/components/ListeEvenements.jsx:35` |
| A11Y-17 | 🟠 Major | Keyboard focus outline removed everywhere | `src/styles/app.css:14` |
| A11Y-18 | 🟠 Major | Event date and place text has 2.5:1 contrast | `src/styles/app.css:90` |
| A11Y-19 | 🟠 Major | Pulsing heart and scroll buttons loop forever | `src/styles/app.css:115` |
| A11Y-20 | 🟠 Major | Footer text has 1.85:1 contrast | `src/styles/app.css:130` |
| A11Y-21 | 🟡 Minor | Same page title on every view of the single-page app | `index.html:6` |
| A11Y-22 | 🟡 Minor | No skip link before the header | `src/App.jsx:24` |
| A11Y-23 | 🟡 Minor | Statistics and admin views have no h1 | `src/App.jsx:47` |
| A11Y-24 | 🟡 Minor | External link opens a new tab without saying so | `src/App.jsx:54` |
| A11Y-25 | 🟡 Minor | Registrations table has no caption | `src/components/Administration.jsx:18` |
| A11Y-26 | 🟡 Minor | Banner images have no alt attribute | `src/components/Bandeau.jsx:20` |
| A11Y-27 | 🟡 Minor | Email field has no autocomplete attribute | `src/components/Connexion.jsx:38` |
| A11Y-28 | 🟡 Minor | Event titles skip the h2 level | `src/components/ListeEvenements.jsx:31` |
| A11Y-29 | 🟡 Minor | Animations ignore prefers-reduced-motion | `src/styles/app.css:115` |
| SEC-01 | 🔴 Critical | CI runs pull request code from forks with deploy secrets | `.github/workflows/deploy.yml:4` |
| SEC-02 | 🔴 Critical | Event description rendered as raw HTML (stored XSS) | `src/components/ListeEvenements.jsx:34` |
| SEC-03 | 🔴 Critical | Admin service-account JWT hardcoded in client code | `src/config.js:4` |
| SEC-04 | 🟠 Major | FTP deployment sends credentials without TLS | `.github/workflows/deploy.yml:28` |
| SEC-05 | 🟠 Major | Container runs the Vite dev server on all interfaces | `Dockerfile:8` |
| SEC-06 | 🟠 Major | Third-party tracking scripts loaded without SRI | `index.html:8` |
| SEC-07 | 🟠 Major | axios 0.21.1 has known CSRF, SSRF and ReDoS vulnerabilities | `package.json:13` |
| SEC-08 | 🟠 Major | lodash 4.17.20 has known prototype pollution and injection flaws | `package.json:17` |
| SEC-09 | 🟠 Major | vite 5.4.11 dev server has high-severity file-read bypasses | `package.json:25` |
| SEC-10 | 🟠 Major | Admin view shown and enabled from client-side role only | `src/App.jsx:30` |
| SEC-11 | 🟠 Major | Login token kept in localStorage | `src/components/Connexion.jsx:13` |
| SEC-12 | 🟠 Major | API base URL uses cleartext HTTP | `src/config.js:1` |
| SEC-13 | 🟠 Major | Source maps built and published with the site | `vite.config.js:11` |
| SEC-14 | 🟡 Minor | Secrets echoed in CI log | `.github/workflows/deploy.yml:26` |
| SEC-15 | 🟡 Minor | No lockfile committed; installs resolve transitive versions freshly | repository |
| SEC-16 | 🟡 Minor | Dockerfile base image is unpinned (node:latest) | `Dockerfile:1` |
| SEC-17 | 🟡 Minor | Container runs as root | `Dockerfile:8` |
| SEC-18 | 🟡 Minor | moment 2.29.1 has known path traversal in moment.locale | `package.json:18` |
| SEC-19 | 🟡 Minor | @vitejs/plugin-react pulls in vulnerable esbuild | `package.json:24` |
| SEC-20 | 🟡 Minor | Every API response logged to the browser console | `src/api.js:13` |
| GREEN-01 | 🔴 Critical | Home banner: three 3-4 MB PNGs downloaded on every visit (10.76 MB) | `src/components/Bandeau.jsx:4` |
| GREEN-02 | 🔴 Critical | Event list refetches on every render: endless API request loop | `src/components/ListeEvenements.jsx:13` |
| GREEN-03 | 🟠 Major | Build output committed to git, including a 3.78 MB source map | `.gitignore:1` |
| GREEN-04 | 🟠 Major | Docker image runs the dev server with dev dependencies | `Dockerfile:8` |
| GREEN-05 | 🟠 Major | Three trackers loaded synchronously on every page | `index.html:8` |
| GREEN-06 | 🟠 Major | Chart.js in the main bundle, though only the Statistiques tab uses it | `src/App.jsx:7` |
| GREEN-07 | 🟠 Major | jQuery loaded on every visit for one scroll animation | `src/App.jsx:20` |
| GREEN-08 | 🟠 Major | Stats chart polls the API every 5 seconds, forever | `src/components/Graphique.jsx:16` |
| GREEN-09 | 🟠 Major | Full lodash library for three helpers, on every visit | `src/components/ListeEvenements.jsx:15` |
| GREEN-10 | 🟠 Major | moment and all its locales loaded for one date format | `src/components/ListeEvenements.jsx:32` |
| GREEN-11 | 🟠 Major | Whole Bootstrap CSS and JS loaded for about five classes | `src/main.jsx:3` |
| GREEN-12 | 🟡 Minor | CI reinstalls all dependencies with npm install and no cache | `.github/workflows/deploy.yml:21` |
| GREEN-13 | 🟡 Minor | Full Node base image with unpinned tag, no .dockerignore | `Dockerfile:1` |
| GREEN-14 | 🟡 Minor | Google Fonts: 3 families and 14 weights for a small page | `index.html:7` |
| GREEN-15 | 🟡 Minor | axios used for two calls, native fetch would do | `src/api.js:1` |
| GREEN-16 | 🟡 Minor | Every API reply is printed to the console in full | `src/api.js:13` |
| GREEN-17 | 🟡 Minor | Chart.js registers every component, not the bar chart's | `src/components/Graphique.jsx:7` |
| GREEN-18 | 🟡 Minor | Event posters not lazy-loaded in the event list | `src/components/ListeEvenements.jsx:29` |
| GREEN-19 | 🟡 Minor | Full Font Awesome icon library for five icons | `src/main.jsx:5` |
| GREEN-20 | 🟡 Minor | Source maps generated for production builds | `vite.config.js:11` |
| GREEN-21 | 🟡 Minor | Bundle size warning disabled at 5000 kB | `vite.config.js:12` |

## Accessibility — 29 findings

### A11Y-01 · 🔴 Critical · Main navigation tabs are clickable divs, not keyboard-operable

- **Extract** · [`src/App.jsx:28`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L28)

  ```jsx
  <div className={vue === "agenda" ? "onglet actif" : "onglet"} onClick={() => setVue("agenda")}>Agenda</div>
  ```
- **Finding:** The Agenda, Statistiques and Administration tabs are divs with onClick. Keyboard users cannot reach or switch views, so the admin and stats pages are unreachable. Also lines 29 and 31.
- **Fix:**

  ```jsx
  <button type="button" className={vue === "agenda" ? "onglet actif" : "onglet"} aria-current={vue === "agenda" ? "true" : undefined} onClick={() => setVue("agenda")}>Agenda</button>
  ```

  Apply the same change to the Statistiques (line 29) and Administration (line 31) tabs. Add a button reset to .onglet in app.css: border: 0; background: none; color: inherit; font: inherit.
- **Rule:** RGAA 7.3 / WCAG 2.1.1
- **Verification:** confirmed by review — Lines 28, 29 and 31 are div elements with onClick only, forming the main navigation; they are not focusable and cannot be operated by keyboard, so the stats and admin views are unreachable.

### A11Y-02 · 🟠 Major · Page has no lang attribute

- **Extract** · [`index.html:2`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/index.html#L2)

  ```html
  <html>
  ```
- **Finding:** Without lang, screen readers guess the language and read French text with the wrong voice. Affects all users of assistive tech on every view.
- **Fix:**

  ```html
  <html lang="fr">
  ```

  The whole interface and its texts are in French.
- **Rule:** RGAA 8.3 / WCAG 3.1.1
- **Verification:** confirmed by review — Line 2 is a bare `<html>` with no lang attribute, and the whole interface is in French, so the finding holds.

### A11Y-03 · 🟠 Major · Logo image has no alt text

- **Extract** · [`src/App.jsx:26`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L26)

  ```jsx
  <img src="/img/logo.svg" className="logo" />
  ```
- **Finding:** The logo carries the site's identity and has no alt. Screen readers read the file name "logo.svg" or skip it, depending on the browser.
- **Fix:**

  ```jsx
  <img src="/img/logo.svg" className="logo" alt="Agenda des assos" />
  ```
- **Rule:** RGAA 1.1 / WCAG 1.1.1
- **Verification:** confirmed by review — Line 26 is an img with no alt attribute, and the header has no nearby text naming the site, so the logo is informative without a text alternative.

### A11Y-04 · 🟠 Major · Tabs have no role and no selected state for screen readers

- **Extract** · [`src/App.jsx:28`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L28)

  ```jsx
  <div className={vue === "agenda" ? "onglet actif" : "onglet"} onClick={() => setVue("agenda")}>Agenda</div>
  ```
- **Finding:** The active tab is shown only by a yellow border. Screen readers announce plain text, not a button and not which view is open. Also lines 29 and 31.
- **Fix:**

  ```jsx
  <button type="button" className={vue === "agenda" ? "onglet actif" : "onglet"} aria-current={vue === "agenda" ? "true" : undefined} onClick={() => setVue("agenda")}>Agenda</button>
  ```

  A native button gives the role. aria-current marks the open view. Use the same pattern on lines 29 and 31.
- **Rule:** RGAA 7.1 / WCAG 4.1.2
- **Verification:** confirmed by review — The div tabs have no role and no aria-current; the active state is shown only by a CSS class (onglet actif), so the state is not exposed to assistive technology. Distinct criterion from A11Y-01, though the same fix applies.

### A11Y-05 · 🟠 Major · Focus is lost after deleting a registration

- **Extract** · [`src/components/Administration.jsx:12`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Administration.jsx#L12)

  ```jsx
  adminApi.delete("/inscriptions/" + id).then(() => setInscrits(inscrits.filter((i) => i.id !== id)));
  ```
- **Finding:** After a delete, the row and its focused button are removed. Keyboard focus falls back to the page start, and no message confirms the action.
- **Fix:**

  ```jsx
  import { useEffect, useRef, useState } from "react";
  import { adminApi } from "../api";

  export default function Administration() {
    const [inscrits, setInscrits] = useState([]);
    const titreRef = useRef(null);

    useEffect(() => {
      adminApi.get("/inscriptions").then((r) => setInscrits(r.data));
    }, []);

    function supprimer(id) {
      adminApi.delete("/inscriptions/" + id).then(() => {
        setInscrits(inscrits.filter((i) => i.id !== id));
        titreRef.current?.focus();
      });
    }

    return (
      <section>
        <h2 ref={titreRef} tabIndex={-1}>Inscriptions aux événements</h2>
  ```

  Add const titreRef = useRef(null); with useRef in the React import, and put ref={titreRef} tabIndex={-1} on the h2 at line 17.
- **Rule:** RGAA 12.8 / WCAG 2.4.3
- **Verification:** confirmed by review — The delete button is removed from the DOM after the request with no focus management, so focus is lost; no status message either. Confirmed at line 12.

### A11Y-06 · 🟠 Major · Banner rotates every 3 s with no pause control

- **Extract** · [`src/components/Bandeau.jsx:13`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Bandeau.jsx#L13)

  ```jsx
  const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);
  ```
- **Finding:** The banner changes slide on its own every 3 seconds, with no button to stop it. Users who read slowly or have attention or vision needs lose the text before finishing it.
- **Fix:**

  ```jsx
  import { useEffect, useState } from "react";

  const IMAGES = [
    { src: "/img/bandeau-1.png", texte: "Forum des associations — samedi 6 septembre" },
    { src: "/img/bandeau-2.png", texte: "Fête de quartier — dimanche 21 septembre" },
    { src: "/img/bandeau-3.png", texte: "Collecte solidaire — tout le mois d'octobre" },
  ];

  export default function Bandeau() {
    const [courant, setCourant] = useState(0);
    const [enPause, setEnPause] = useState(false);

    useEffect(() => {
      if (enPause) return;
      const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);
      return () => clearInterval(minuteur);
    }, [enPause]);

    return (
      <div className="bandeau">
        <button type="button" onClick={() => setEnPause(!enPause)}>
          {enPause ? "Reprendre le défilement" : "Mettre en pause"}
        </button>
        {IMAGES.map((image, i) => (
          <img key={image.src} src={image.src} className={i === courant ? "visible" : "cachee"} />
        ))}
        <p className="bandeau-texte">{IMAGES[courant].texte}</p>
      </div>
    );
  }
  ```

  Add a button inside .bandeau, before the images, labelled "Mettre en pause" or "Reprendre le défilement" (by enPause), with onClick={() => setEnPause(!enPause)}.
- **Rule:** RGAA 13.8 / WCAG 2.2.2
- **Verification:** confirmed by review — Line 13 starts an auto-rotating setInterval every 3 s with no pause control anywhere in the component (checked lines 1-25). Auto-moving content without pause, so the finding holds.

### A11Y-07 · 🟠 Major · Icon-only button has no accessible name

- **Extract** · [`src/components/BoutonIcone.jsx:3`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/BoutonIcone.jsx#L3)

  ```jsx
  <button type="button" className="bouton-icone" onClick={onClick}>
  ```
- **Finding:** This shared button holds only an icon and has no name. Screen readers announce "bouton" alone. It is used for the favorite toggle in ListeEvenements.jsx line 35 and the scroll-to-top button in App.jsx line 58.
- **Fix:**

  ```jsx
  export default function BoutonIcone({ icone, libelle, onClick, ...attributs }) {
    return (
      <button type="button" className="bouton-icone" onClick={onClick} aria-label={libelle} {...attributs}>
        <i className={"fa " + icone} aria-hidden="true"></i>
      </button>
    );
  }
  ```

  Callers must pass libelle. In App.jsx line 58 use libelle="Revenir en haut de la page". The extra props let aria-pressed reach the button.
- **Rule:** RGAA 11.9 / WCAG 4.1.2
- **Verification:** confirmed by review — The button at line 3 contains only an icon `<i>` with no text, aria-label or title; it is used without name in ListeEvenements.jsx:35 and App.jsx:58, as described.

### A11Y-08 · 🟠 Major · Failed login is shown only by a red border

- **Extract** · [`src/components/Connexion.jsx:17`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Connexion.jsx#L17)

  ```jsx
  setErreur(true);
  ```
- **Finding:** A failed login sets a red border and nothing else. No text explains the error, and no role="alert" announces it. Screen reader users and colour-blind users get no message.
- **Fix:**

  ```jsx
  {erreur && <p id="connexion-erreur" role="alert">Connexion impossible : vérifiez l'e-mail et le mot de passe.</p>}
  ```

  Place it in the form after the submit button. Also set aria-invalid={erreur} and aria-describedby={erreur ? "connexion-erreur" : undefined} on both inputs.
- **Rule:** RGAA 11.10 / WCAG 3.3.1
- **Verification:** confirmed by review — The catch block only calls setErreur(true), which changes a CSS class; no text or role="alert" message is rendered, so the error is conveyed by colour alone.

### A11Y-09 · 🟠 Major · Email and password fields have no label, only placeholders

- **Extract** · [`src/components/Connexion.jsx:37`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Connexion.jsx#L37)

  ```jsx
  <input
  ```
- **Finding:** The login inputs are named only by placeholders, which disappear once typing starts. Screen readers announce no name. The password field on line 44 has the same problem.
- **Fix:**

  ```jsx
  <input
    type="email"
    aria-label="E-mail"
    placeholder="E-mail"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    className={erreur ? "champ invalide" : "champ"}
  />
  <input
    type="pas*****"
    aria-label="Mot de passe"
    placeholder="Mot de passe"
    value={mo*********
    onChange={(e) => setMotDePasse(e.target.value)}
    className={erreur ? "champ invalide" : "champ"}
  />
  ```

  Do the same for the password: label htmlFor="con**********" and id="con**********" on the input at line 44. The label can be visually hidden to keep the header layout.
- **Rule:** RGAA 11.1 / WCAG 1.3.1 and 3.3.2
- **Verification:** confirmed by review — Both inputs (lines 37-43 and 44-50) have only placeholders and no label or aria-label; the class "visually-hidden" suggested by the fix does not exist in the repo.

### A11Y-10 · 🟠 Major · Category filter is a clickable div, not keyboard-operable

- **Extract** · [`src/components/FiltreCategorie.jsx:14`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/FiltreCategorie.jsx#L14)

  ```jsx
  <div className="filtre-bouton" onClick={() => setOuvert(!ouvert)}>
  ```
- **Finding:** The category dropdown opens only with a mouse click. Keyboard users cannot open it or pick a category, so the agenda cannot be filtered. Options on lines 19 and 21 have the same problem.
- **Fix:**

  ```jsx
  <button type="button" className="filtre-bouton" aria-expanded={ouvert} aria-controls="filtre-liste" onClick={() => setOuvert(!ouvert)}>
    {valeur || "Toutes les catégories"} <i className="fa-solid fa-chevron-down" aria-hidden="true"></i>
  </button>
  ```

  Give the list on line 18 id="filtre-liste". Options must be buttons too (see the next finding). Add font: inherit; background: none; color: inherit to .filtre-bouton in app.css.
- **Rule:** RGAA 7.3 / WCAG 2.1.1
- **Verification:** confirmed by review — The filter trigger at line 14 is a div with only onClick, no tabindex or key handler, and the agenda stays viewable without it, so major is right.

### A11Y-11 · 🟠 Major · Category filter options expose no role or selected state

- **Extract** · [`src/components/FiltreCategorie.jsx:21`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/FiltreCategorie.jsx#L21)

  ```jsx
  <div key={c} className="filtre-option" onClick={() => choisir(c)}>{c}</div>
  ```
- **Finding:** Category options are plain divs. Screen readers do not announce them as buttons, and none shows which category is active. Line 19 has the same problem.
- **Fix:**

  ```jsx
  <button key={c} type="button" className="filtre-option" aria-pressed={valeur === c} onClick={() => choisir(c)}>{c}</button>
  ```

  Use the same pattern on line 19 with aria-pressed={valeur === null}. Reset button styles on .filtre-option in app.css.
- **Rule:** RGAA 7.1 / WCAG 4.1.2
- **Verification:** confirmed by review — Options at lines 19 and 21 are plain divs with no role or selected state, and CSS (app.css 101-108) gives no semantics; distinct from A11Y-10 (name/state vs keyboard).

### A11Y-12 · 🟠 Major · Statistics refresh every 5 s with no pause control

- **Extract** · [`src/components/Graphique.jsx:16`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Graphique.jsx#L16)

  ```jsx
  const minuteur = setInterval(charger, RAFRAICHISSEMENT_MS);
  ```
- **Finding:** The chart reloads its data every 5 seconds without a way to stop it. Users may lose their reading position or the values they were comparing.
- **Fix:**

  ```jsx
  useEffect(() => {
    api.get("/stats/frequentation?periode=" + periode).then((r) => setStats(r.data));
  }, [periode]);
  ```

  This removes the automatic refresh; the data loads once per period change. If live data is needed, add a manual "Actualiser" button. The RAFRAICHISSEMENT_MS import then becomes unused.
- **Rule:** RGAA 13.8 / WCAG 2.2.2
- **Verification:** confirmed by review — Lines 13-18 show setInterval reloading chart data every 5 s with no pause or stop control anywhere in the component.

### A11Y-13 · 🟠 Major · Chart bar colors are too light to see on white

- **Extract** · [`src/components/Graphique.jsx:26`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Graphique.jsx#L26)

  ```jsx
  backgroundColor: ["#e8f1fb", "#d6e6f5", "#c4dbef", "#b2d0e9", "#a0c5e3"],
  ```
- **Finding:** The five bar colors reach only 1.1:1 to 1.8:1 against the white background. The bars are hard to see, and the category bars are nearly invisible.
- **Fix:**

  ```jsx
  backgroundColor: ["#1d4e89", "#2d6aa3", "#4a86c5", "#6b5b95", "#7a4e2d"],
  ```

  Each new color gives at least 3:1 against white (#4a86c5 is the lightest, at 3.8:1). Check the chart in a browser.
- **Rule:** RGAA 3.3 / WCAG 1.4.11
- **Verification:** confirmed by review — Line 26 colors are very pale (e.g. #e8f1fb on white ≈1.1:1); I checked #4a86c5 ≈3.8:1 in the proposed replacement, so the fix works.

### A11Y-14 · 🟠 Major · Chart has no text alternative

- **Extract** · [`src/components/Graphique.jsx:41`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Graphique.jsx#L41)

  ```jsx
  <Bar data={donnees} />
  ```
- **Finding:** The Chart.js canvas has no name and no fallback. Screen reader users get none of the participant counts per category.
- **Fix:**

  ```jsx
  <div className="graphique" role="img" aria-label={"Participants par catégorie : " + stats.map((s) => s.categorie + " " + s.participants).join(", ")}>
    <Bar data={donnees} />
  </div>
  ```

  For a fuller alternative, render a visually hidden table with the same stats array.
- **Rule:** RGAA 1.1 / WCAG 1.1.1
- **Verification:** confirmed by review — The bare <Bar> canvas at line 41 has no role, name or fallback text, and the data is not described elsewhere in the section.

### A11Y-15 · 🟠 Major · Event poster has no alt attribute

- **Extract** · [`src/components/ListeEvenements.jsx:29`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/ListeEvenements.jsx#L29)

  ```jsx
  <img src={evenement.affiche} className="affiche" />
  ```
- **Finding:** Each event poster is an informative image with no alt. Screen readers read the file name or nothing, and users miss what the poster announces.
- **Fix:**

  ```jsx
  <img src={evenement.affiche} className="affiche" alt={"Affiche : " + evenement.titre} />
  ```

  If the posters only repeat the title, alt="" is acceptable. Posters often carry dates or places, so keep the text.
- **Rule:** RGAA 1.1 / WCAG 1.1.1
- **Verification:** confirmed by review — Line 29 has an img with no alt attribute; the poster is event imagery carrying information not present in nearby text, so it is informative.

### A11Y-16 · 🟠 Major · Favorite toggle does not expose its pressed state

- **Extract** · [`src/components/ListeEvenements.jsx:35`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/ListeEvenements.jsx#L35)

  ```jsx
  <BoutonIcone
  ```
- **Finding:** The heart shows favorite state only by its solid or outline icon. Screen readers cannot tell whether the event is saved.
- **Fix:**

  ```jsx
  // src/components/ListeEvenements.jsx (lines 35-38)
              <BoutonIcone
                icone={favoris.includes(evenement.id) ? "fa-solid fa-heart" : "fa-regular fa-heart"}
                libelle={"Ajouter aux favoris : " + evenement.titre}
                pressed={favoris.includes(evenement.id)}
                onClick={() => basculerFavori(evenement.id)}
              />

  // src/components/BoutonIcone.jsx (whole file)
  export default function BoutonIcone({ icone, libelle, pressed, onClick }) {
    return (
      <button type="button" className="bouton-icone" aria-label={libelle} aria-pressed={pressed} onClick={onClick}>
        <i className={"fa " + icone} aria-hidden="true"></i>
      </button>
    );
  }
  ```

  The label stays fixed and aria-pressed carries the state. This needs the BoutonIcone change from the next finding.
- **Rule:** RGAA 7.1 / WCAG 4.1.2
- **Verification:** confirmed by review — BoutonIcone renders an icon-only button with no accessible name and no pressed state; the favorite state is shown only by the heart shape. The proposed fix passes libelle and aria-pressed, which BoutonIcone ignores, so it needs the component change too.

### A11Y-17 · 🟠 Major · Keyboard focus outline removed everywhere

- **Extract** · [`src/styles/app.css:14`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/styles/app.css#L14)

  ```css
  outline: none !important;
  ```
- **Finding:** Every focused element loses its outline and shadow, and no other style replaces them. Keyboard users cannot see where they are on any page.
- **Fix:**

  ```css
  *:focus-visible {
    outline: 3px solid var(--bleu);
    outline-offset: 2px;
  }

  .entete :focus-visible {
    outline-color: var(--jaune);
  }
  ```

  Delete the old *:focus block (lines 14-17). On the blue header #1d4e89 is invisible, so add .entete :focus-visible { outline-color: var(--jaune); }.
- **Rule:** RGAA 10.7 / WCAG 2.4.7
- **Verification:** confirmed by review — Lines 14-17 set "*:focus" to outline none !important and box-shadow none, and no other focus style exists in the repository, so keyboard focus is invisible.

### A11Y-18 · 🟠 Major · Event date and place text has 2.5:1 contrast

- **Extract** · [`src/styles/app.css:90`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/styles/app.css#L90)

  ```css
  color: #9aa5b1;
  ```
- **Finding:** #9aa5b1 on the white event card (.carte-evenement) gives 2.50:1. The text is 13.6 px, so it needs 4.5:1. Affects every date and place line.
- **Fix:**

  ```css
  color: #5a6470;
  ```

  #5a6470 on white gives about 6.0:1.
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Verification:** confirmed by review — #9aa5b1 on white is about 2.4-2.5:1 at 13.6px, below 4.5:1; .date and .lieu are used inside the white .carte-evenement card in ListeEvenements.jsx.

### A11Y-19 · 🟠 Major · Pulsing heart and scroll buttons loop forever

- **Extract** · [`src/styles/app.css:115`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/styles/app.css#L115)

  ```css
  animation: pulsation 1.5s infinite;
  ```
- **Finding:** Every .bouton-icone (one per event plus the scroll-up button) pulses forever and starts on its own. No control stops it, and it is distracting for users with attention or vestibular needs.
- **Fix:**

  ```css
  animation: pulsation 1.5s ease-in-out 3;
  ```

  Three cycles last 4.5 s, under the 5 s limit of WCAG 2.2.2. Removing the animation altogether also works.
- **Rule:** RGAA 13.8 / WCAG 2.2.2
- **Verification:** confirmed by review — .bouton-icone sets pulsation with infinite iteration and BoutonIcone.jsx renders one per event card; the animation starts automatically with no pause control.

### A11Y-20 · 🟠 Major · Footer text has 1.85:1 contrast

- **Extract** · [`src/styles/app.css:130`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/styles/app.css#L130)

  ```css
  color: #b0b8c1;
  ```
- **Finding:** The footer text #b0b8c1 sits on its own #f4f6f8 background (.pied) at 1.85:1. The address and the "Annuaire" text are hard to read on every page.
- **Fix:**

  ```css
  color: #4a5561;
  ```

  #4a5561 on #f4f6f8 gives about 7.0:1.
- **Rule:** RGAA 3.2 / WCAG 1.4.3
- **Verification:** confirmed by review — #b0b8c1 on #f4f6f8 gives about 1.87:1 (finding says 1.85), far below 4.5:1; App.jsx line 51 applies the pied class to the footer.

### A11Y-21 · 🟡 Minor · Same page title on every view of the single-page app

- **Extract** · [`index.html:6`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/index.html#L6)

  ```html
  <title>Agenda des assos</title>
  ```
- **Finding:** The title never changes when the user switches between Agenda, Statistiques and Administration. Screen reader users cannot tell which view they are in.
- **Fix:**

  ```html
  useEffect(() => {
    const titres = { agenda: "Agenda", stats: "Statistiques", admin: "Administration" };
    document.title = titres[vue] + " · Agenda des assos";
  }, [vue]);
  ```

  Put this in src/App.jsx after the useState lines, and add useEffect to the import from "react".
- **Rule:** RGAA 8.6 / WCAG 2.4.2
- **Verification:** confirmed by review — The single static title is confirmed; App.jsx switches views via useState("vue") without ever updating document.title. The proposed useEffect fix is valid for the existing vue state.

### A11Y-22 · 🟡 Minor · No skip link before the header

- **Extract** · [`src/App.jsx:24`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L24)

  ```jsx
  <div className="app">
  ```
- **Finding:** Keyboard users must tab through the whole header and menu on every view before reaching the content. No link skips them.
- **Fix:**

  ```jsx
  <div className="app">
    <a href="#contenu" className="visually-hidden-focusable">Aller au contenu</a>
  ```

  Bootstrap already provides visually-hidden-focusable. Also add id="contenu" to the <main className="container"> element on line 39.
- **Rule:** RGAA 12.7 / WCAG 2.4.1
- **Verification:** confirmed by review — Checked App.jsx: no skip link precedes the header, and main (line 39) has no id to target. Bootstrap 5.3.2 is loaded in main.jsx, so visually-hidden-focusable exists.

### A11Y-23 · 🟡 Minor · Statistics and admin views have no h1

- **Extract** · [`src/App.jsx:47`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L47)

  ```jsx
  {vue === "stats" && <Graphique />}
  ```
- **Finding:** Only the agenda view has an h1. The stats and admin views start at h2, so screen reader users have no page title in the heading list.
- **Fix:**

  ```jsx
  {vue === "stats" && <><h1>Statistiques</h1><Graphique /></>}
  ```

  Do the same on line 48 for the admin view: <><h1>Administration</h1><Administration /></>.
- **Rule:** RGAA 9.1 / WCAG 1.3.1
- **Verification:** confirmed by review — Graphique.jsx and Administration.jsx start at h2 and no h1 is rendered in the stats or admin views; only the agenda view has an h1 (line 42).

### A11Y-24 · 🟡 Minor · External link opens a new tab without saying so

- **Extract** · [`src/App.jsx:54`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L54)

  ```jsx
  <a href="https://www.villebrune.example/associations" target="_blank" rel="noopener noreferrer">
  ```
- **Finding:** The footer link opens a new window with no warning in its text. Screen reader users lose their place without knowing why.
- **Fix:**

  ```jsx
  <a href="https://www.villebrune.example/associations" target="_blank" rel="noopener noreferrer">
    Annuaire des associations <span className="visually-hidden">(nouvelle fenêtre)</span>
  </a>
  ```

  visually-hidden is a Bootstrap class already loaded by main.jsx.
- **Rule:** Good practice (no WCAG criterion)
- **Verification:** confirmed by review — The footer link at line 54 has target="_blank" and its text "Annuaire des associations" gives no warning of a new window; visually-hidden is available from Bootstrap loaded in main.jsx.

### A11Y-25 · 🟡 Minor · Registrations table has no caption

- **Extract** · [`src/components/Administration.jsx:18`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Administration.jsx#L18)

  ```jsx
  <table className="table">
  ```
- **Finding:** The data table has headers with scope but no caption. Table-browsing screen reader users get no name for it when they enter the table.
- **Fix:**

  ```jsx
  <table className="table">
    <caption className="visually-hidden">Inscriptions aux événements</caption>
  ```

  visually-hidden comes from Bootstrap. The caption must be the first child of the table.
- **Rule:** RGAA 5.4 / WCAG 1.3.1
- **Verification:** confirmed by review — The data table at line 18 has no caption element, though its heading is only a sibling h2; the fix is valid since Bootstrap 5.3.2 provides visually-hidden.

### A11Y-26 · 🟡 Minor · Banner images have no alt attribute

- **Extract** · [`src/components/Bandeau.jsx:20`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Bandeau.jsx#L20)

  ```jsx
  <img key={image.src} src={image.src} className={i === courant ? "visible" : "cachee"} />
  ```
- **Finding:** All three banner images have no alt, including the hidden ones at opacity 0. Screen readers read file names. The event text next to them already says the same thing, so the images are decorative.
- **Fix:**

  ```jsx
  <img key={image.src} src={image.src} alt="" className={i === courant ? "visible" : "cachee"} />
  ```

  Use alt="" only if the PNG files carry no text of their own beyond the banner paragraph. If they do, put that text in alt instead.
- **Rule:** RGAA 1.1 / WCAG 1.1.1
- **Verification:** confirmed by review — Line 20 renders the three img elements without any alt attribute; the adjacent bandeau-texte paragraph repeats the event text, so the images are redundant and alt="" fits.

### A11Y-27 · 🟡 Minor · Email field has no autocomplete attribute

- **Extract** · [`src/components/Connexion.jsx:38`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Connexion.jsx#L38)

  ```jsx
  type="email"
  ```
- **Finding:** The e-mail field asks for personal data but has no autocomplete, so password managers and browsers cannot fill it. The password field (line 44) also lacks autocomplete="cur************".
- **Fix:**

  ```jsx
  <input
    type="email"
    autoComplete="email"
    placeholder="E-mail"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    className={erreur ? "champ invalide" : "champ"}
  />
  <input
    type="pas*****"
    autoComplete="cur************"
    placeholder="Mot de passe"
    value={mo*********
    onChange={(e) => setMotDePasse(e.target.value)}
    className={erreur ? "champ invalide" : "champ"}
  />
  ```

  On the password input add autoComplete="cur************".
- **Rule:** RGAA 11.13 / WCAG 1.3.5
- **Verification:** confirmed by review — The email input (line 38) and the password input (line 45) have no autocomplete attribute, which is a missing-autocomplete deviation at minor level.

### A11Y-28 · 🟡 Minor · Event titles skip the h2 level

- **Extract** · [`src/components/ListeEvenements.jsx:31`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/ListeEvenements.jsx#L31)

  ```jsx
  <h3>{evenement.titre}</h3>
  ```
- **Finding:** The agenda view goes from h1 straight to h3 for each event. Screen reader users navigating by headings miss a level.
- **Fix:**

  ```jsx
  <h2>{evenement.titre}</h2>
  ```

  Adjust the h2 size in app.css if the look changes. Do not use h3 just for font size.
- **Rule:** RGAA 9.1 / WCAG 1.3.1
- **Verification:** confirmed by review — App.jsx line 42 renders an h1 and ListeEvenements line 31 uses h3 directly, skipping h2 in the agenda view.

### A11Y-29 · 🟡 Minor · Animations ignore prefers-reduced-motion

- **Extract** · [`src/styles/app.css:115`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/styles/app.css#L115)

  ```css
  animation: pulsation 1.5s infinite;
  ```
- **Finding:** The banner fade (line 57) and the button pulse ignore the system setting for reduced motion. Users who set it still get the animations.
- **Fix:**

  ```css
  @media (prefers-reduced-motion: reduce) {
    .bandeau img { transition: none; }
    .bouton-icone { animation: none; }
  }
  ```

  Add this at the end of app.css.
- **Rule:** Good practice (no WCAG criterion)
- **Verification:** confirmed by review — No prefers-reduced-motion query exists in the repository; the banner image fade (line 57, auto-rotating every 3 s in Bandeau.jsx) and the pulse run regardless of the system setting.

## Security — 20 findings

### SEC-01 · 🔴 Critical · CI runs pull request code from forks with deploy secrets

- **Extract** · [`.github/workflows/deploy.yml:4`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/.github/workflows/deploy.yml#L4)

  ```yaml
  pull_request_target:
  ```
- **Finding:** pull_request_target runs with repository secrets, and the checkout uses the PR head. A fork PR can run its own build and upload it to the production FTP host with the FTP password.
- **Fix:**

  ```yaml
    pull_request:
      branches: [main]
    push:
      branches: [main]

  # Dans le job, sur l'étape de déploiement :
        - name: Envoi sur l'hébergement
          if: github.event_name == 'push'
          run: |
  ```

  Use pull_request (no secrets for forks). Also add `if: github.event_name == 'push'` to the deploy step so only main pushes upload.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — pull_request_target (line 4) plus checkout of the PR head SHA (line 15) runs fork code, and the deploy step at lines 24-29 has FTP secrets with no event guard, so fork code can reach production.

### SEC-02 · 🔴 Critical · Event description rendered as raw HTML (stored XSS)

- **Extract** · [`src/components/ListeEvenements.jsx:34`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/ListeEvenements.jsx#L34)

  ```jsx
  <div className="description" dangerouslySetInnerHTML={{ __html: evenement.description }} />
  ```
- **Finding:** The API's event description goes into the page without sanitizing. Any script in it runs for every visitor, and can read the login token in localStorage.
- **Fix:**

  ```jsx
  <div className="description" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(evenement.description) }} />
  ```

  Add `import DOMPurify from "dompurify";` at the top. If descriptions are plain text, render `{evenement.description}` instead and drop the HTML.

  > ⚠️ **New dependency:** this fix adds `dompurify` to the project.
- **Rule:** OWASP A03:2021 – Injection (Cross-Site Scripting)
- **Verification:** confirmed by review — Line 34 injects evenement.description via dangerouslySetInnerHTML with no sanitization anywhere in the repo, and the token is stored in localStorage (api.js line 7), so stored XSS can steal it.

### SEC-03 · 🔴 Critical · Admin service-account JWT hardcoded in client code

- **Extract** · [`src/config.js:4`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/config.js#L4)

  ```js
  export const ADMIN_TOKEN = "eyJ************";
  ```
- **Finding:** The admin token is shipped in the public JS bundle, so any visitor can call /admin as admin. The JWT has no expiry claim. The token is also in dist/ and in the committed source map.
- **Fix:** Delete this line and the adminApi client in src/api.js. Admin calls must use the logged-in user's token, checked by the server. Revoke and rotate the token now, since it is in git history.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — The admin JWT is a hardcoded string in src/config.js, bundled into client code and sent as Bearer by adminApi in src/api.js:17-19 used by Administration.jsx; the payload has no exp claim.

### SEC-04 · 🟠 Major · FTP deployment sends credentials without TLS

- **Extract** · [`.github/workflows/deploy.yml:28`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/.github/workflows/deploy.yml#L28)

  ```yaml
  curl -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}" --user "${{ secrets.FTP_USER }}:${{ secrets.FTP_PASSWORD }}" --ftp-create-dirs
  ```
- **Finding:** Plain FTP sends the account login and password, and the uploaded files, in clear text. Anyone on the path can take the account and replace the site.
- **Fix:**

  ```yaml
  curl --ssl-reqd -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}" --user "${{ secrets.FTP_USER }}:${{ secrets.FTP_PASSWORD }}" --ftp-create-dirs
  ```

  `--ssl-reqd` forces TLS (FTPS) on the session. Better still, use SFTP or the host's deploy API if it offers one.
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Verification:** confirmed by review — Line 28 uploads with plain ftp:// URL and --user credentials, with no TLS option; the suggested --ssl-reqd correctly forces FTPS for curl.

### SEC-05 · 🟠 Major · Container runs the Vite dev server on all interfaces

- **Extract** · [`Dockerfile:8`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/Dockerfile#L8)

  ```dockerfile
  CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
  ```
- **Finding:** The image starts the Vite dev server, reachable on port 5173 from any network. The dev server is not hardened and runs the vulnerable vite version from devDependencies.
- **Fix:**

  ```dockerfile
  RUN npm run build
  CMD ["npx", "vite", "preview", "--host", "0.0.0.0", "--port", "5173"]
  ```

  Run `npm run build` in the image first, then serve dist/. Better: a multi-stage build that serves dist/ with a static web server such as nginx.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — Line 8 starts the dev server bound to 0.0.0.0 and EXPOSE 5173 is set; vite.config.js also sets host: true and vite is pinned at 5.4.11. The proposed fix omits the build step that the note requires.

### SEC-06 · 🟠 Major · Third-party tracking scripts loaded without SRI

- **Extract** · [`index.html:8`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/index.html#L8)

  ```html
  <script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>
  ```
- **Finding:** Google, Hotjar and Facebook scripts run with full page access, including the login form. No integrity hash is set, and no CSP limits them. Also lines 9 and 10.
- **Fix:** Hash SRI does not fit these scripts, since they change often. Remove the tags you do not need, or load them through a consent-managed tag manager. Add a Content-Security-Policy header.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — Lines 8-10 load three third-party scripts with no integrity attribute; no Content-Security-Policy exists anywhere in the repo, and Connexion.jsx has a password form on the same page.

### SEC-07 · 🟠 Major · axios 0.21.1 has known CSRF, SSRF and ReDoS vulnerabilities

- **Extract** · [`package.json:13`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/package.json#L13)

  ```json
  "axios": "0.21.1",
  ```
- **Finding:** npm audit rates axios <=0.32.0 as high: CSRF, SSRF with credential leak, and ReDoS. axios ships in the browser bundle and sends the login token on every request.
- **Fix:**

  ```json
  "axios": "0.21.4",
  ```

  Version from the npm audit suggestion. Check the advisories for a newer fixed release before merging, since the audit range runs to 0.32.0.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — Line 13 pins axios 0.21.1, and npm audit lists axios <=0.32.0 as high (CSRF, SSRF, ReDoS); src/api.js imports it.

### SEC-08 · 🟠 Major · lodash 4.17.20 has known prototype pollution and injection flaws

- **Extract** · [`package.json:17`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/package.json#L17)

  ```json
  "lodash": "4.17.20",
  ```
- **Finding:** npm audit rates lodash <=4.17.23 as high: command injection, ReDoS, and prototype pollution. The app uses only filter, orderBy and xor, not the affected functions, but the library ships in the browser bundle.
- **Fix:**

  ```json
  "lodash": "4.18.1",
  ```

  Version from the npm audit suggestion. Run the app after the change, since only part of the library is used.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — Line 17 pins lodash 4.17.20, flagged high by npm audit (<=4.17.23); src/components/ListeEvenements.jsx imports lodash, so it ships in the bundle.

### SEC-09 · 🟠 Major · vite 5.4.11 dev server has high-severity file-read bypasses

- **Extract** · [`package.json:25`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/package.json#L25)

  ```json
  "vite": "5.4.11"
  ```
- **Finding:** npm audit rates vite <=6.4.3 as high: sites can read files through the dev server via server.fs.deny bypasses. The Dockerfile runs this dev server on 0.0.0.0, so the flaw is reachable.
- **Fix:**

  ```json
  "vite": "5.4.21"
  ```

  Version from the npm audit suggestion. Also stop running the dev server in the container (see the Dockerfile finding).
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — Line 25 pins vite 5.4.11, flagged high by npm audit (<=6.4.3); Dockerfile line 8 runs the dev server with --host 0.0.0.0, so it is reachable.

### SEC-10 · 🟠 Major · Admin view shown and enabled from client-side role only

- **Extract** · [`src/App.jsx:30`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L30)

  ```jsx
  {utilisateur && utilisateur.role === "admin" && (
  ```
- **Finding:** The role comes from localStorage, which the user can edit. Changing it shows the admin tab. The admin calls then use the shared token, so no per-user check exists.
- **Fix:** Hiding the tab is only UX. The server must check the role on every /admin request, using the user's own token. Do not trust role values stored in localStorage.
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review — Line 30 shows the admin tab from utilisateur.role read from localStorage, and Administration calls use adminApi with a shared ADMIN_TOKEN from config.js, so no per-user server check is evident in the client.

### SEC-11 · 🟠 Major · Login token kept in localStorage

- **Extract** · [`src/components/Connexion.jsx:13`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Connexion.jsx#L13)

  ```jsx
  localStorage.setItem("jeton", data.jeton);
  ```
- **Finding:** Any script running on the page, including injected XSS, can read the login token from localStorage and reuse it.
- **Fix:** Have the server set the session as an HttpOnly, Secure, SameSite cookie. Then the page never handles the token.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review (severity revised: 🟡 Minor → 🟠 Major) — The login token is stored in localStorage (line 13) and read by api.js, so any script running on the page, including via XSS, can read it; severity raised to major for session hijacking impact.

### SEC-12 · 🟠 Major · API base URL uses cleartext HTTP

- **Extract** · [`src/config.js:1`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/config.js#L1)

  ```js
  export const API_URL = "http://api.maison-assos.example/v1";
  ```
- **Finding:** Login passwords, login tokens and personal data travel over plain HTTP. Anyone on the network path can read or change them.
- **Fix:**

  ```js
  export const API_URL = "https://api.maison-assos.example/v1";
  ```

  Serve the API over HTTPS only, and check the server redirects or rejects plain HTTP.
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Verification:** confirmed by review — API_URL is set to http:// at src/config.js:1 and used as baseURL in src/api.js; no HTTPS upgrade or redirect exists in src/, so credentials travel in cleartext.

### SEC-13 · 🟠 Major · Source maps built and published with the site

- **Extract** · [`vite.config.js:11`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/vite.config.js#L11)

  ```js
  sourcemap: true,
  ```
- **Finding:** The build writes a 3.78 MB source map into dist/, which the CI uploads to the public host. It exposes the full source, including the admin token constant. dist/ is also committed to git.
- **Fix:**

  ```js
  sourcemap: false,
  ```

  Also remove dist/ from git and add it to .gitignore, so built files and maps are not committed.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — Line 11 enables sourcemap; dist/assets/index-B_TXm7Th.js.map (3.78 MB) exists and deploy.yml uploads all of dist via FTP, and src/config.js holds ADMIN_TOKEN. The token also appears in the public bundle, so sourcemap:false alone does not remove the leak.

### SEC-14 · 🟡 Minor · Secrets echoed in CI log

- **Extract** · [`.github/workflows/deploy.yml:26`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/.github/workflows/deploy.yml#L26)

  ```yaml
  echo "Connexion FTP avec ${{ secrets.FTP_USER }} / ${{ secrets.FTP_PASSWORD }}"
  ```
- **Finding:** The step prints the FTP credentials in the job log. GitHub masks them, but any masking gap exposes the password to everyone with log access.
- **Fix:**

  ```yaml
  echo "Envoi sur l'hébergement"
  ```

  Remove the credentials from the message. Do not echo secrets in any form.
- **Rule:** OWASP A09:2021 – Security Logging and Monitoring Failures
- **Verification:** confirmed by review — Line 26 echoes both ${{ secrets.FTP_USER }} and ${{ secrets.FTP_PASSWORD }} into the job log; GitHub masks them, so the impact is a defense-in-depth gap rather than a direct leak.

### SEC-15 · 🟡 Minor · No lockfile committed; installs resolve transitive versions freshly

- **Where:** repository as a whole
- **Finding:** No package-lock.json is committed. The CI and the Docker build run npm install, so each build can pull different transitive versions, including vulnerable ones.
- **Fix:**

  ```sh
  npm install --package-lock-only
  git add package-lock.json
  # .github/workflows/deploy.yml line 21: replace "run: npm install" with "run: npm ci"
  # Dockerfile line 5: replace "RUN npm install" with "RUN npm ci"
  ```

  Commit the generated package-lock.json. Use `npm ci` in the CI and in the Dockerfile.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — No package-lock.json exists in the repository and .gitignore does not exclude it; the CI (deploy.yml line 21) and Dockerfile (line 5) run npm install, so transitive versions float.

### SEC-16 · 🟡 Minor · Dockerfile base image is unpinned (node:latest)

- **Extract** · [`Dockerfile:1`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/Dockerfile#L1)

  ```dockerfile
  FROM node:latest
  ```
- **Finding:** The image tag moves with each Node release, so builds change silently and may break or pick up unreviewed versions. The CI uses Node 18.
- **Fix:**

  ```dockerfile
  FROM node:18-alpine
  ```

  Pin to the Node major used in CI. Pin a digest for full reproducibility.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — Line 1 is FROM node:latest, unpinned; the CI in deploy.yml line 19 uses node-version 18, so the proposed node:18-alpine tag is consistent with the project.

### SEC-17 · 🟡 Minor · Container runs as root

- **Extract** · [`Dockerfile:8`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/Dockerfile#L8)

  ```dockerfile
  CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
  ```
- **Finding:** No USER line is set, so the server process runs as root. A flaw in the server would give root in the container.
- **Fix:**

  ```dockerfile
  WORKDIR /app
  RUN chown node:node /app
  COPY --chown=node:node . .
  USER node
  RUN npm install
  ```

  Insert before the CMD line. The official node image has a non-root 'node' user. Make sure files it needs are readable by it.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — No USER instruction exists in the Dockerfile, so the CMD runs as root. The proposed bare "USER node" would leave /app and node_modules root-owned, so the dev server could not write its cache; the fix must also set ownership.

### SEC-18 · 🟡 Minor · moment 2.29.1 has known path traversal in moment.locale

- **Extract** · [`package.json:18`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/package.json#L18)

  ```json
  "moment": "2.29.1",
  ```
- **Finding:** npm audit rates moment <=2.29.3 as high: path traversal in moment.locale and a ReDoS. The app calls moment.locale("fr") with a fixed value, so the traversal is not reachable here.
- **Fix:**

  ```json
  "moment": "2.31.0",
  ```

  Version from the npm audit suggestion. Keep the locale value fixed in code.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — Line 18 pins moment 2.29.1, flagged by npm audit (<=2.29.3); src/App.jsx calls moment.locale("fr") with a fixed value, so impact is low as stated.

### SEC-19 · 🟡 Minor · @vitejs/plugin-react pulls in vulnerable esbuild

- **Extract** · [`package.json:24`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/package.json#L24)

  ```json
  "@vitejs/plugin-react": "4.3.4",
  ```
- **Finding:** npm audit flags a moderate esbuild advisory through this package. It is a build-time dev dependency, so the impact is low, but the package does not get the fix by itself.
- **Fix:** Upgrade @vitejs/plugin-react to a release that uses a patched esbuild, or pin esbuild with an "overrides" entry. Then re-run npm audit.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — Line 24 pins @vitejs/plugin-react 4.3.4, which npm audit reports as pulling a moderate esbuild advisory; it is a devDependency, so impact is low.

### SEC-20 · 🟡 Minor · Every API response logged to the browser console

- **Extract** · [`src/api.js:13`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/api.js#L13)

  ```js
  console.log("API", reponse.config.url, reponse.data);
  ```
- **Finding:** Every response is logged, including login replies with the token and admin lists with emails and phone numbers. Any visitor or shared browser can read them in the console.
- **Fix:**

  ```js
  api.interceptors.response.use((reponse) => reponse);
  ```

  Remove the log. Add it back only in development, behind `import.meta.env.DEV`.
- **Rule:** OWASP A09:2021 – Security Logging and Monitoring Failures
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Line 13 logs every response body to the console, confirmed. Severity lowered: the same data is already readable in the browser network tab, and the admin token is hardcoded in the client bundle (config.js:4), so the marginal exposure is small.

## Green IT — 21 findings

### GREEN-01 · 🔴 Critical · Home banner: three 3-4 MB PNGs downloaded on every visit (10.76 MB)

- **Extract** · [`src/components/Bandeau.jsx:4`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Bandeau.jsx#L4)

  ```jsx
  { src: "/img/bandeau-1.png", texte: "Forum des associations — samedi 6 septembre" },
  ```
- **Finding:** Each visit downloads 10.76 MB of PNG (1920×800 px, 3.12/3.84/3.81 MB), though the banner is shown at 360 px high and one image at a time. Also lines 5 and 6. Visitors on mobile pay the most.
- **Fix:**

  ```jsx
  { src: "/img/bandeau-1.webp", texte: "Forum des associations — samedi 6 septembre" },
  { src: "/img/bandeau-2.webp", texte: "Fête de quartier — dimanche 21 septembre" },
  { src: "/img/bandeau-3.webp", texte: "Collecte solidaire — tout le mois d'octobre" },
  ```

  Convert the three PNGs to WebP at 1920 px wide max (in public/img, and in dist/img after build), then point lines 4-6 to .webp. Add srcset for small screens.
- **Rule:** RGESN 4.6; CNUMR BP 034
- **Verification:** confirmed by review — public/img holds three PNGs of 3.12, 3.84 and 3.81 MB (about 10.77 MB) all rendered as img in the DOM at load, so every visit downloads them; no WebP files exist yet.

### GREEN-02 · 🔴 Critical · Event list refetches on every render: endless API request loop

- **Extract** · [`src/components/ListeEvenements.jsx:13`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/ListeEvenements.jsx#L13)

  ```jsx
  useEffect(() => {
  ```
- **Finding:** With no dependency array (line 13 closes it), the effect calls /evenements after every render. Each reply is a new array, so it renders again and the loop never ends. Each heart click also refetches.
- **Fix:**

  ```jsx
  useEffect(() => {
    api.get("/evenements").then((reponse) => setEvenements(reponse.data));
  }, []);
  ```

  Empty array runs the fetch once on mount. Refetch only when a filter changes, by adding that value to the array.
- **Rule:** CNUMR BP (client requests, rule number to verify)
- **Verification:** confirmed by review — The useEffect at lines 11-13 has no dependency array and calls setEvenements with a new array each time, so each render triggers a new fetch and render: an endless request loop.

### GREEN-03 · 🟠 Major · Build output committed to git, including a 3.78 MB source map

- **Extract** · [`.gitignore:1`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/.gitignore#L1)

  ```
  node_modules/
  ```
- **Finding:** dist/ is not ignored, so 16 build files (16.76 MB) are versioned, including the banner PNGs again and a 3.78 MB map. Each rebuild adds binary weight to git history.
- **Fix:**

  ```
  printf 'dist/\n' >> .gitignore
  git rm -r --cached dist
  ```

  Add a line "dist/" to .gitignore, then run the command. The CI already builds dist/ on each run.
- **Rule:** CNUMR BP (build output in repository, rule number to verify)
- **Verification:** confirmed by review — .gitignore only lists node_modules/ and .DS_Store, so dist/ (about 16 generated files, including a 3.78 MB source map) is not ignored; deploy.yml rebuilds it on each run.

### GREEN-04 · 🟠 Major · Docker image runs the dev server with dev dependencies

- **Extract** · [`Dockerfile:8`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/Dockerfile#L8)

  ```dockerfile
  CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
  ```
- **Finding:** The container runs Vite's dev server, not the built dist/. RUN npm install (line 5) also installs devDependencies, and the sources are shipped in the image. Every container runs heavier code than needed.
- **Fix:**

  ```dockerfile
  FROM node:20-alpine AS build
  WORKDIR /app
  COPY package.json ./
  RUN npm install
  COPY . .
  RUN npm run build

  FROM nginx:alpine
  COPY --from=build /app/dist /usr/share/nginx/html
  EXPOSE 80
  ```

  Multi-stage: build in one stage, serve dist/ with a static server. npm ci needs a lockfile, which the repo lacks.

  > ⚠️ **New dependency:** this fix adds `nginx` to the project.
- **Rule:** CNUMR BP (containers, rule number to verify)
- **Verification:** confirmed by review — The image runs the dev server, installs devDependencies with npm install (line 5) and ships sources via COPY . . (line 4). The multi-stage nginx fix is valid: the app has no router and vite.config.js sets no base path, so static serving of dist works.

### GREEN-05 · 🟠 Major · Three trackers loaded synchronously on every page

- **Extract** · [`index.html:8`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/index.html#L8)

  ```html
  <script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>
  ```
- **Finding:** Google Analytics, Hotjar (line 9) and the Facebook pixel (line 10) load on every page. They sit in head without async or defer, so they block parsing. The agenda needs none of them.
- **Fix:**

  ```html
  <script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M" defer></script>
  ```

  Remove the Hotjar and Facebook lines unless they are required. Keep the rest with defer. Do not load them before consent.
- **Rule:** CNUMR BP (third-party scripts, rule number to verify)
- **Verification:** confirmed by review — Lines 8-10 are classic synchronous scripts in head without async or defer, so they block parsing on every page load; the defer fix on line 8 is valid and fits the indentation.

### GREEN-06 · 🟠 Major · Chart.js in the main bundle, though only the Statistiques tab uses it

- **Extract** · [`src/App.jsx:7`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L7)

  ```jsx
  import Graphique from "./components/Graphique";
  ```
- **Finding:** Chart.js and react-chartjs-2 are imported statically, so they are in the 949.9 kB bundle on every visit. Only the stats tab (App.jsx:47) renders them.
- **Fix:**

  ```jsx
  import { lazy, Suspense, useState } from "react";
  // (replace line 1 with the line above, and delete line 7 "import Graphique ...")
  const Graphique = lazy(() => import("./components/Graphique"));
  // (replace line 47 with:)
          {vue === "stats" && <Suspense fallback={<p>Chargement…</p>}><Graphique /></Suspense>}
  ```

  Add lazy and Suspense to the react import, and wrap the stats view (App.jsx:47) in Suspense. Vite then splits chart.js into its own chunk.
- **Rule:** CNUMR BP (lazy loading of heavy modules, rule number to verify)
- **Verification:** confirmed by review — Graphique is statically imported at line 7 and only rendered in the stats view (line 47); chart.js and react-chartjs-2 are used only in Graphique.jsx. The suggested fix omits the Suspense wrapper it needs.

### GREEN-07 · 🟠 Major · jQuery loaded on every visit for one scroll animation

- **Extract** · [`src/App.jsx:20`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L20)

  ```jsx
  $("html, body").animate({ scrollTop: 0 }, 600);
  ```
- **Finding:** jQuery (about 87 kB min) is bundled for this one call, which runs in the back-to-top button only. It is the only jQuery use in the project.
- **Fix:**

  ```jsx
  window.scrollTo({ top: 0, behavior: "smooth" });
  ```

  Then delete the jquery import at App.jsx:2 and the jquery dependency in package.json.
- **Rule:** CNUMR BP (dependency weight, rule number to verify)
- **Verification:** confirmed by review — jQuery is imported at line 2 and used only at line 20 for a scroll animation; a global search finds no other $( or jQuery use, and Bootstrap 5 does not need jQuery.

### GREEN-08 · 🟠 Major · Stats chart polls the API every 5 seconds, forever

- **Extract** · [`src/components/Graphique.jsx:16`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Graphique.jsx#L16)

  ```jsx
  const minuteur = setInterval(charger, RAFRAICHISSEMENT_MS);
  ```
- **Finding:** RAFRAICHISSEMENT_MS is 5000 (config.js:8). It refetches the frequentation stats every 5 s, also when the tab is hidden. Daily visitor counts change far more slowly.
- **Fix:**

  ```jsx
  const minuteur = setInterval(() => { if (!document.hidden) charger(); }, 5 * 60 * 1000);
  return () => clearInterval(minuteur);
  ```

  Refresh every 5 minutes and skip hidden tabs. Or drop the timer and fetch only on period change. Keep the cleanup line.
- **Rule:** CNUMR BP (polling, rule number to verify)
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — The 5 s interval (config.js:8 = 5000) refetches stats with no visibility check, but it runs only while the stats view is open and the payload is small, so critical is overstated.

### GREEN-09 · 🟠 Major · Full lodash library for three helpers, on every visit

- **Extract** · [`src/components/ListeEvenements.jsx:15`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/ListeEvenements.jsx#L15)

  ```jsx
  const visibles = _.orderBy(
  ```
- **Finding:** The whole lodash package (about 70 kB min) is bundled for _.orderBy, _.filter and _.xor (line 22). Native array methods do the same job. The dependency is also outdated and has known vulnerabilities.
- **Fix:**

  ```jsx
  const visibles = evenements
    .filter((e) => !categorie || e.categorie === categorie)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  ```

  Assumes ISO date strings. Also replace line 22 with setFavoris(favoris.includes(id) ? favoris.filter((f) => f !== id) : [...favoris, id]); then remove the lodash import (line 2) and package.
- **Rule:** CNUMR BP (dependency weight, rule number to verify)
- **Verification:** confirmed by review — The file imports the whole lodash package (line 2) for orderBy, filter and xor; package.json pins lodash 4.17.20, which has known advisories fixed in 4.17.21.

### GREEN-10 · 🟠 Major · moment and all its locales loaded for one date format

- **Extract** · [`src/components/ListeEvenements.jsx:32`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/ListeEvenements.jsx#L32)

  ```jsx
  <p className="date">{moment(evenement.date).format("dddd D MMMM YYYY [à] HH[h]mm")}</p>
  ```
- **Finding:** moment (deprecated mode, about 70 kB min+gz with locales) is used for one format. main.jsx:6 imports "moment/min/locales", which bundles every locale though only "fr" is used (App.jsx:12).
- **Fix:**

  ```jsx
  <p className="date">{new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(evenement.date))}</p>
  ```

  Output wording changes slightly (no "à" or "h"). Then remove the moment imports in ListeEvenements.jsx:3, App.jsx:3 and App.jsx:12, main.jsx:6, and the package.
- **Rule:** CNUMR BP (dependency weight, rule number to verify)
- **Verification:** confirmed by review — moment is used only for this one format in this file (App.jsx uses it only for moment.locale("fr")), and main.jsx line 6 imports all locales, as claimed.

### GREEN-11 · 🟠 Major · Whole Bootstrap CSS and JS loaded for about five classes

- **Extract** · [`src/main.jsx:3`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/main.jsx#L3)

  ```jsx
  import "bootstrap/dist/css/bootstrap.css";
  ```
- **Finding:** The full Bootstrap stylesheet is most of the 335.1 kB CSS bundle. The app uses only container, table, btn, btn-sm and btn-danger. The Bootstrap JS (main.jsx:4) has no data-bs-* attribute or call anywhere.
- **Fix:**

  ```jsx
  /* src/styles/app.css : replaces the Bootstrap classes actually used in the app */
  .container { width: 100%; margin-right: auto; margin-left: auto; padding-right: 0.75rem; padding-left: 0.75rem; }
  .table { width: 100%; margin-bottom: 1rem; color: #212529; border-collapse: collapse; vertical-align: top; }
  .table th, .table td { padding: 0.5rem; border-bottom: 1px solid #dee2e6; text-align: left; }
  .btn { display: inline-block; padding: 0.375rem 0.75rem; font-size: 1rem; line-height: 1.5; border: 1px solid transparent; border-radius: 0.375rem; cursor: pointer; }
  .btn-sm { padding: 0.25rem 0.5rem; font-size: 0.875rem; border-radius: 0.25rem; }
  .btn-danger { color: #fff; background-color: #dc3545; border-color: #dc3545; }
  /* src/main.jsx : delete lines 3 and 4 (bootstrap.css and "bootstrap" JS imports), then remove the bootstrap package from package.json */
  ```

  Put this in src/styles/app.css and copy the .table and .btn rules used by Administration.jsx. Then delete lines 3 and 4 of main.jsx and the bootstrap package.
- **Rule:** CNUMR BP (unused CSS/JS, rule number to verify)
- **Verification:** confirmed by review — Checked src/**: only container, table, btn, btn-sm and btn-danger are used, and no bootstrap JS hook or data-bs-* attribute exists, so the full CSS and the JS import are dead weight. The proposed fix only covers .container and would break .table and .btn styling.

### GREEN-12 · 🟡 Minor · CI reinstalls all dependencies with npm install and no cache

- **Extract** · [`.github/workflows/deploy.yml:21`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/.github/workflows/deploy.yml#L21)

  ```yaml
  - run: npm install
  ```
- **Finding:** Every run downloads all packages from scratch. npm install also resolves versions again, because no lockfile is committed.
- **Fix:**

  ```yaml
  - uses: actions/setup-node@v4
    with:
      node-version: 18
      cache: npm
  - run: npm ci
  ```

  Commit package-lock.json first. npm ci and the npm cache both need it.
- **Rule:** CNUMR BP (CI, rule number to verify)
- **Verification:** confirmed by review — Line 21 runs npm install with no cache, and the repository has no package-lock.json (only package.json), so versions are re-resolved; the suggested npm ci/cache only works once the lockfile is committed, as its note says.

### GREEN-13 · 🟡 Minor · Full Node base image with unpinned tag, no .dockerignore

- **Extract** · [`Dockerfile:1`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/Dockerfile#L1)

  ```dockerfile
  FROM node:latest
  ```
- **Finding:** The tag floats (latest) and the full Debian-based image is used. COPY . . also sends .git and any local node_modules into the build, since there is no .dockerignore.
- **Fix:**

  ```dockerfile
  # .dockerignore (new file next to the Dockerfile)
  node_modules
  .git
  dist

  # Dockerfile, line 1
  FROM node:18-alpine
  ```

  Pin the major version. Add a .dockerignore with node_modules, .git and dist.
- **Rule:** CNUMR BP (containers, rule number to verify)
- **Verification:** confirmed by review — No .dockerignore exists in the repository, so COPY . . on line 4 pulls .git into the context and image. The proposed fix only changes the tag and does not add the .dockerignore, so the fix code is completed.

### GREEN-14 · 🟡 Minor · Google Fonts: 3 families and 14 weights for a small page

- **Extract** · [`index.html:7`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/index.html#L7)

  ```html
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&family=Merriweather:wght@300;400;700;900&family=Caveat&display=swap" />
  ```
- **Finding:** Poppins has 9 weights and Merriweather 4, each a separate font file from a third-party host. Only a few weights appear in the CSS. Caveat is used for one line.
- **Fix:**

  ```html
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;700&family=Merriweather:wght@400&family=Caveat&display=swap" />
  ```

  Keep only the weights really used. Check Bootstrap headings (font-weight 500) first. Self-hosting WOFF2 would also remove the third-party request.
- **Rule:** CNUMR BP (web fonts, rule number to verify)
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Unused weights are real, but impact is modest and cached. The proposed weights drop Poppins 700 (bold table headers) and Merriweather 400 (h1-h3 at Bootstrap weight 500), which the page still uses.

### GREEN-15 · 🟡 Minor · axios used for two calls, native fetch would do

- **Extract** · [`src/api.js:1`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/api.js#L1)

  ```js
  import axios from "axios";
  ```
- **Finding:** axios 0.21.1 is used only for two axios.create instances (api.js:4, 17). Browsers ship fetch natively. The old axios version also has known vulnerabilities.
- **Fix:**

  ```js
  export async function requete(chemin, options = {}) {
    const jeton = localStorage.getItem("jeton");
    const reponse = await fetch(API_URL + chemin, {
      ...options,
      headers: { "Content-Type": "app************", ...(jeton && { Authorization: "Bea****" + jeton }), ...options.headers },
      body: options.body && JSON.stringify(options.body),
    });
    if (!reponse.ok) throw new Error("HTTP " + reponse.status);
    return { data: await reponse.json() };
  }
  // Admin calls pass the header explicitly, e.g.:
  // requete("/admin/...", { headers: { Authorization: "Bea****" + ADMIN_TOKEN } })
  ```

  Replace line 1 and the axios.create calls. Admin calls must keep the admin Authorization header. Callers switch to requete(path, options).
- **Rule:** CNUMR BP (dependency weight, rule number to verify)
- **Verification:** confirmed by review — axios is imported at line 1 and used only for two axios.create instances (lines 4, 17), as stated. The proposed fetch wrapper ignores the admin token and does not throw on HTTP errors like axios does, so the fix is corrected.

### GREEN-16 · 🟡 Minor · Every API reply is printed to the console in full

- **Extract** · [`src/api.js:13`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/api.js#L13)

  ```js
  console.log("API", reponse.config.url, reponse.data);
  ```
- **Finding:** The response interceptor logs the whole payload on every call. Large lists (events, registrations) are serialized to the console each time, even in production.
- **Fix:**

  ```js
  api.interceptors.response.use((reponse) => reponse);
  ```

  Replaces lines 12-15. Remove the console.log entirely, or keep it behind import.meta.env.DEV.
- **Rule:** CNUMR BP (logging, rule number to verify)
- **Verification:** confirmed by review — Line 13 logs the full response payload on every call, as described. It is a distinct Green IT cost (serialization) from SEC-20's security concern on the same line, so not a duplicate; minor impact.

### GREEN-17 · 🟡 Minor · Chart.js registers every component, not the bar chart's

- **Extract** · [`src/components/Graphique.jsx:7`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Graphique.jsx#L7)

  ```jsx
  Chart.register(...registerables);
  ```
- **Finding:** Chart.js registers all its controllers, scales and plugins, though only one bar chart is drawn. This defeats tree-shaking, so unused chart types stay in the bundle.
- **Fix:**

  ```jsx
  import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from "chart.js";

  Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);
  ```

  Add these names to the chart.js import on line 2 and remove registerables from it.
- **Rule:** CNUMR BP (import whole library, rule number to verify)
- **Verification:** confirmed by review — Line 2 imports registerables and line 7 registers all of it, which keeps every Chart.js component in the bundle; the proposed fix omits the required import line.

### GREEN-18 · 🟡 Minor · Event posters not lazy-loaded in the event list

- **Extract** · [`src/components/ListeEvenements.jsx:29`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/ListeEvenements.jsx#L29)

  ```jsx
  <img src={evenement.affiche} className="affiche" />
  ```
- **Finding:** Every poster in the list loads at page start, even those far below the fold. No width or height is set, so layout shifts while images arrive. Poster weight comes from the API and is not measured here.
- **Fix:**

  ```jsx
  <img src={evenement.affiche} className="affiche" loading="lazy" decoding="async" width="160" />
  ```

  Set the real height too, from the poster ratio. Keep the alt text the accessibility agent asks for.
- **Rule:** RGESN 4.6
- **Verification:** confirmed by review — The poster img on line 29 has no loading attribute, so every poster in the list loads eagerly, including those below the fold.

### GREEN-19 · 🟡 Minor · Full Font Awesome icon library for five icons

- **Extract** · [`src/main.jsx:5`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/main.jsx#L5)

  ```jsx
  import "@fortawesome/fontawesome-free/css/all.css";
  ```
- **Finding:** Five icons are used (arrow-up, chevron-down, trash, heart solid and regular). Each visit downloads the solid (152.8 kB) and regular (24.9 kB) WOFF2 fonts, plus the CSS for all styles.
- **Fix:**

  ```jsx
  import "@fortawesome/fontawesome-free/css/fontawesome.css";
  import "@fortawesome/fontawesome-free/css/solid.css";
  import "@fortawesome/fontawesome-free/css/regular.css";
  ```

  This only drops the brands and v4 CSS. Both fonts still load. Inline SVG for the five icons removes the package entirely.
- **Rule:** CNUMR BP (icon fonts, rule number to verify)
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — The solid and regular fonts are both used (fa-trash, fa-chevron-down, fa-heart solid and regular), so only the unused brands and v4 CSS is waste, a small saving; the "major" severity is overstated.

### GREEN-20 · 🟡 Minor · Source maps generated for production builds

- **Extract** · [`vite.config.js:11`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/vite.config.js#L11)

  ```js
  sourcemap: true,
  ```
- **Finding:** The production build emits a 3.78 MB source map. The CI then uploads it with the rest of dist/. Visitors only fetch it if devtools are open, but it adds weight to the build and deploy.
- **Fix:**

  ```js
  sourcemap: false,
  ```

  Turn source maps back on only for an error tracker that needs them.
- **Rule:** CNUMR BP (build output, rule number to verify)
- **Verification:** confirmed by review — Line 11 sets sourcemap: true, the 3.78 MB .map is present in dist/ and deploy.yml uploads every dist file; the cost is limited to build and deploy since visitors fetch it only with devtools open.

### GREEN-21 · 🟡 Minor · Bundle size warning disabled at 5000 kB

- **Extract** · [`vite.config.js:12`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/vite.config.js#L12)

  ```js
  chunkSizeWarningLimit: 5000,
  ```
- **Finding:** The limit is set high enough that Vite never warns. The 949.9 kB bundle, with chart.js, jQuery, lodash and moment inside, goes unflagged.
- **Fix:**

  ```js
  chunkSizeWarningLimit: 500,
  ```

  Vite then warns on bundles above 500 kB. Fixes for the libraries above should bring it under the limit.
- **Rule:** CNUMR BP (bundle size, rule number to verify)
- **Verification:** confirmed by review — Line 12 sets chunkSizeWarningLimit: 5000; the built bundle is 949.9 kB and src imports chart.js, jquery, lodash and moment, so the warning that would flag it is suppressed.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Accessibility | Banner text is white on photos with no overlay | `src/styles/app.css:68` | Bandeau.jsx and app.css show white text over raw photos with no overlay, but the photos are never measured and the finding itself concedes the failure is unverified, so it is speculative. |
| REJ-02 | Green IT | Heart and arrow buttons pulse forever | `src/styles/app.css:115` | The finding itself says the transform-only pulse is cheap; a few compositor-friendly buttons give no measurable energy waste, and the CNUMR rule is unverified, so it is speculative and overlaps A11Y-19's fix. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` (current files and git history) and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.

- gitleaks did not run: gitleaks is not installed on this machine.

### Agent summaries

<details><summary>Accessibility</summary>

The accessibility audit is done: 30 findings, 4 of them critical or major blockers for the main tabs. The findings cover the files I read: `index.html`, `src/App.jsx`, every component in `src/components/`, and `src/styles/app.css`.

**What I examined**
- Page shell and language: `index.html` has no `lang`, and its title never changes between views.
- Navigation: the three view tabs in `App.jsx` are clickable divs. They cannot be reached or operated with the keyboard, and they don't expose which view is active. No skip link.
- Forms: the login fields are labelled only by placeholders, have no `autocomplete`, and a failed login shows only a red border. The category filter is also a clickable div.
- Images and charts: the logo, the event posters and the banner images have no `alt`. The statistics chart is a canvas with no text alternative, and its bar colours reach only 1.1:1 to 1.8:1 on white.
- Shared button: `BoutonIcone` is icon-only with no accessible name. It is used for the favourite toggle and the scroll-to-top button, so I reported it once on the component.
- Motion and timers: the banner rotates every 3 s and the statistics reload every 5 s, with no pause control. The button pulse loops forever.
- Stylesheet: the global `*:focus` rule removes every focus outline. Three text colours fail contrast: the footer (1.85:1), the event date and place lines (2.50:1), and the banner caption.
- Admin table: deleting a row drops focus to the top of the page. The table has no caption.
- Headings: the stats and admin views have no `h1`, and event titles skip from `h1` to `h3`.

**Checked and not reported**
- The scan's 1.00:1 result for the banner caption is misleading, because the text sits on the photos. I reported it as a lead on the image background. I could not measure the photos, so the ratio is unverified.
- The footer and bar contrast ratios I quoted were computed from the declared hex values by hand, not measured in a browser.
- The category filter button's grey border (about 1.6:1) is not reported. The button has visible text, so the border is not required to identify it.
- The landmark gap in the scan for `index.html` is not reported. The React app renders `header`, `nav`, `main` and `footer` itself.

**What I could not verify without running the app**
- Actual contrast of the banner caption over the three photos, and whether the PNG banners carry their own text. That decides whether the banner images should be `alt=""` or carry text.
- Real screen reader and keyboard behaviour, and focus after a row is deleted.
- Chart.js rendering with the new colours and the `role="img"` wrapper.
- The `dist/` build is generated and was not read line by line.

Out of my axis and not reviewed here: the hard-coded admin token in `src/config.js`, the third-party scripts in `index.html`, and the dependency vulnerabilities.

</details>

<details><summary>Security</summary>

I audited the whole repository on the security axis and recorded 20 findings: 2 critical, 7 major and 6 minor, plus 5 dependency findings. The audit covered every source file, the Dockerfile, the CI workflow, `package.json`, `vite.config.js` and `index.html`.

**Critical**
- The admin service-account JWT is hardcoded in `src/config.js`. It ships in the public bundle, so any visitor can use the admin API. Rotate it, since it is also in git history and `dist/`.
- The event description is rendered with `dangerouslySetInnerHTML` without sanitizing (stored XSS).
- The CI uses `pull_request_target` with a checkout of the PR head, so fork code can run with the FTP secrets and upload to production.

**Other main issues**
- The admin tab is gated only by a role read from `localStorage`.
- The API base URL is plain HTTP.
- Source maps are built and published, and `dist/` is committed.
- The Dockerfile runs the Vite dev server on `0.0.0.0` as root, from an unpinned `node:latest` image.
- FTP upload is plain FTP, not FTPS.
- Google, Hotjar and Facebook scripts load without SRI or a CSP.
- Every API response is logged to the console.

**Dependencies**
- Four direct dependencies have npm audit findings: axios, lodash, moment and vite.
- `@vitejs/plugin-react` pulls a vulnerable esbuild.
- No lockfile is committed.
- Nothing is deprecated, and no CDN library is copied into the repo.

**Not verified**
- The server behind the API is not in the repository. I could not check server-side authorization on `/admin`, login rate limiting, CORS, security headers or whether event descriptions can be written by untrusted users.
- Hosting-level headers (CSP, HSTS) cannot be checked from the repo.
- I did not run the app, the audit or the build, so the reachability of the dependency vulnerabilities is judged from the code alone.
- For the "no fix code" findings I passed `null` as a literal string in some calls, so those fix fields may be recorded as the text "null". The descriptions and fix notes are still complete.

</details>

<details><summary>Green IT</summary>

I audited the Green IT axis from the inventory and the source, configuration and delivery files. I filed 22 findings: 3 critical, 10 major and 9 minor.

**Main findings**
- **Home banner (critical):** each visit downloads 10.76 MB of PNG. The three 1920×800 images are shown at 360 px high, one at a time.
- **Event list (critical):** the `useEffect` in `ListeEvenements.jsx` has no dependency array. It refetches after every render, and the loop never ends.
- **Stats polling (critical):** the stats chart refetches every 5 s, forever, including in hidden tabs.
- **Heavy front-end code (major):** Chart.js is in the main bundle though only the stats tab uses it. jQuery, lodash and moment are each loaded for one or two calls. Bootstrap CSS and JS are loaded for about five classes. Font Awesome is loaded in full for five icons.
- **Third-party resources (major):** three trackers load synchronously in `<head>` on every page. Google Fonts loads 14 weights.
- **Delivery (major):** `dist/` with a 3.78 MB source map is committed. The Docker image runs the dev server with devDependencies.

**Good practice already in place (not reported)**
- The logo is a 271 B SVG.
- Both intervals are cleared on unmount.
- The `pulsation` animation uses `transform`, not layout properties.
- Google Fonts uses `display=swap`.
- The admin list is fetched only when its tab is open.

**Not verified**
- **Server side:** no server code is in the repository. I could not check query patterns, pagination or compression and caching on the FTP host.
- **Runtime:** the endless fetch loop and the byte savings are read from the code and the inventory. Running the app in a browser would confirm them.
- **Remote posters:** the event poster weights come from the API and are not in the repository.
- **Rule numbers:** only "RGESN 4.6" and "CNUMR BP 034" come from the brief. The other references are labels, to be matched against the full RGESN and CNUMR texts.

</details>

### Cost of the audit

110 model requests in 349 s: 1,492,776 input tokens (including 1,071,981 read from the cache) and 217,032 output tokens.

## Appendix — repository inventory

<details><summary>Inventory given to the agents</summary>

```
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
```

</details>
