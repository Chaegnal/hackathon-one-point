# Audit report — audit-04-spa-react

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-04-spa-react` (commit `0ffb5e5`) — 40 files.  
> Generated on 2026-12-04 at 12:34 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 1 | 15 | 8 | **24** |
| Security | 4 | 9 | 9 | **22** |
| Green IT | 3 | 7 | 13 | **23** |
| **Total** | **8** | **31** | **30** | **69** |

The project is in a critical state: a hardcoded admin token is public in the source and bundle, and any visitor gets admin rights because the server does not check roles. Accessibility barriers and an endless request loop also need fixing.

**Where to start:**

1. Rotate the hardcoded admin JWT and remove dist/ from git history (SEC-04, SEC-06).
2. Enforce admin role checks on the server for every admin request (SEC-02, SEC-03).
3. Stop running deploy on untrusted pull requests with production secrets (SEC-01).
4. Fix the endless event request loop in the useEffect dependencies (GREEN-03).
5. Escape event descriptions before rendering them as HTML (SEC-11).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🔴 Critical | View tabs are clickable divs, not keyboard reachable | `src/App.jsx:28` |
| A11Y-02 | 🟠 Major | Page language not declared | `index.html:2` |
| A11Y-03 | 🟠 Major | Header logo image has no alt | `src/App.jsx:26` |
| A11Y-04 | 🟠 Major | Focus is lost when an admin row is deleted | `src/components/Administration.jsx:12` |
| A11Y-05 | 🟠 Major | Banner carousel auto-advances with no pause control | `src/components/Bandeau.jsx:13` |
| A11Y-06 | 🟠 Major | Banner images have no alt and stay readable when hidden | `src/components/Bandeau.jsx:20` |
| A11Y-07 | 🟠 Major | Icon-only button has no accessible name | `src/components/BoutonIcone.jsx:3` |
| A11Y-08 | 🟠 Major | Login email field has no label | `src/components/Connexion.jsx:37` |
| A11Y-09 | 🟠 Major | Login error shown only by a red border | `src/components/Connexion.jsx:51` |
| A11Y-10 | 🟠 Major | Category filter menu is not keyboard operable | `src/components/FiltreCategorie.jsx:14` |
| A11Y-11 | 🟠 Major | Chart bar colors are almost white on white | `src/components/Graphique.jsx:26` |
| A11Y-12 | 🟠 Major | Chart has no text alternative or data table | `src/components/Graphique.jsx:41` |
| A11Y-13 | 🟠 Major | Event poster image has no alt | `src/components/ListeEvenements.jsx:29` |
| A11Y-14 | 🟠 Major | Focus outline removed on every element | `src/styles/app.css:15` |
| A11Y-15 | 🟠 Major | Event date and place text too light on white cards | `src/styles/app.css:90` |
| A11Y-16 | 🟠 Major | Footer text too light on light grey background | `src/styles/app.css:130` |
| A11Y-17 | 🟡 Minor | No skip link before the header | `src/App.jsx:24` |
| A11Y-18 | 🟡 Minor | Statistics and admin views have no h1 | `src/App.jsx:47` |
| A11Y-19 | 🟡 Minor | New-window link does not announce the new window | `src/App.jsx:55` |
| A11Y-20 | 🟡 Minor | Repeated "Supprimer" buttons do not name their row | `src/components/Administration.jsx:37` |
| A11Y-21 | 🟡 Minor | Login fields lack autocomplete on personal data | `src/components/Connexion.jsx:38` |
| A11Y-22 | 🟡 Minor | Stats chart reloads and redraws every 5 seconds | `src/components/Graphique.jsx:16` |
| A11Y-23 | 🟡 Minor | Event title skips heading level h2 | `src/components/ListeEvenements.jsx:31` |
| A11Y-24 | 🟡 Minor | Infinite pulse animation on icon buttons | `src/styles/app.css:115` |
| SEC-01 | 🔴 Critical | Deploy runs on untrusted pull requests with production secrets | `.github/workflows/deploy.yml:4` |
| SEC-02 | 🔴 Critical | Admin token sent with every admin request from the browser | `src/api.js:19` |
| SEC-03 | 🔴 Critical | Admin tab shown from a role stored in localStorage | `src/App.jsx:30` |
| SEC-04 | 🔴 Critical | Hardcoded admin JWT in frontend source | `src/config.js:4` |
| SEC-05 | 🟠 Major | Deploy sends FTP credentials and files in cleartext | `.github/workflows/deploy.yml:28` |
| SEC-06 | 🟠 Major | Generated build output tracked in git | `.gitignore:1` |
| SEC-07 | 🟠 Major | Vite dev server exposed on all interfaces in the container | `Dockerfile:8` |
| SEC-08 | 🟠 Major | Third-party scripts loaded without SRI | `index.html:8` |
| SEC-09 | 🟠 Major | Vulnerable direct dependency: axios 0.21.1 | `package.json:13` |
| SEC-10 | 🟠 Major | Vulnerable dev dependency: vite 5.4.11 (dev server file read) | `package.json:25` |
| SEC-11 | 🟠 Major | Stored XSS through dangerouslySetInnerHTML on event descriptions | `src/components/ListeEvenements.jsx:34` |
| SEC-12 | 🟠 Major | API base URL uses cleartext HTTP | `src/config.js:1` |
| SEC-13 | 🟠 Major | Source maps built and published to production | `vite.config.js:11` |
| SEC-14 | 🟡 Minor | CI workflow has no permissions block | `.github/workflows/deploy.yml:9` |
| SEC-15 | 🟡 Minor | FTP password echoed in CI logs | `.github/workflows/deploy.yml:26` |
| SEC-16 | 🟡 Minor | No lockfile committed | repository |
| SEC-17 | 🟡 Minor | Unpinned base image node:latest | `Dockerfile:1` |
| SEC-18 | 🟡 Minor | No .dockerignore: local files copied into the image | `Dockerfile:4` |
| SEC-19 | 🟡 Minor | Container runs as root | `Dockerfile:8` |
| SEC-20 | 🟡 Minor | Vulnerable direct dependency: lodash 4.17.20 | `package.json:17` |
| SEC-21 | 🟡 Minor | Vulnerable direct dependency: moment 2.29.1 | `package.json:18` |
| SEC-22 | 🟡 Minor | Full API response logged to the browser console | `src/api.js:13` |
| GREEN-01 | 🔴 Critical | Banner PNGs are oversized: 3–3.8 MB each, shown at 360 px high | `public/img/bandeau-1.png` |
| GREEN-02 | 🔴 Critical | Banner downloads three 3–3.8 MB PNGs on every visit | `src/components/Bandeau.jsx:20` |
| GREEN-03 | 🔴 Critical | Event list refetches on every render: endless request loop | `src/components/ListeEvenements.jsx:12` |
| GREEN-04 | 🟠 Major | Container runs the Vite dev server instead of the built site | `Dockerfile:8` |
| GREEN-05 | 🟠 Major | Three tracking scripts loaded on every page but never called | `index.html:8` |
| GREEN-06 | 🟠 Major | jQuery loaded for a single scroll animation | `src/App.jsx:2` |
| GREEN-07 | 🟠 Major | Chart and admin screens bundled into the initial load | `src/App.jsx:7` |
| GREEN-08 | 🟠 Major | Statistics polled every 5 s, even when the tab is hidden | `src/components/Graphique.jsx:16` |
| GREEN-09 | 🟠 Major | Full Bootstrap CSS shipped for four classes | `src/main.jsx:3` |
| GREEN-10 | 🟠 Major | moment with all locales loaded for two date calls | `src/main.jsx:6` |
| GREEN-11 | 🟡 Minor | CI installs dependencies without any npm cache | `.github/workflows/deploy.yml:17` |
| GREEN-12 | 🟡 Minor | Build output committed to the repository | `.gitignore:1` |
| GREEN-13 | 🟡 Minor | Docker image: full node:latest, devDependencies, no multi-stage build | `Dockerfile:1` |
| GREEN-14 | 🟡 Minor | Three font families with nine Poppins weights requested | `index.html:7` |
| GREEN-15 | 🟡 Minor | Full axios client used for two calls | `src/api.js:1` |
| GREEN-16 | 🟡 Minor | Banner rotates on an endless 3 s timer | `src/components/Bandeau.jsx:13` |
| GREEN-17 | 🟡 Minor | Full lodash imported for three helpers | `src/components/ListeEvenements.jsx:2` |
| GREEN-18 | 🟡 Minor | Event posters loaded eagerly with no size or lazy loading | `src/components/ListeEvenements.jsx:29` |
| GREEN-19 | 🟡 Minor | Bootstrap JavaScript loaded with no component using it | `src/main.jsx:4` |
| GREEN-20 | 🟡 Minor | Full Font Awesome library loaded for about five icons | `src/main.jsx:5` |
| GREEN-21 | 🟡 Minor | Infinite pulse animation on every icon button | `src/styles/app.css:115` |
| GREEN-22 | 🟡 Minor | Source maps built and published with the site | `vite.config.js:11` |
| GREEN-23 | 🟡 Minor | Bundle size warning raised to 5000 kB | `vite.config.js:12` |

## Accessibility — 24 findings

### A11Y-01 · 🔴 Critical · View tabs are clickable divs, not keyboard reachable

- **Extract** · [`src/App.jsx:28`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L28)

  ```jsx
  <div className={vue === "agenda" ? "onglet actif" : "onglet"} onClick={() => setVue("agenda")}>Agenda</div>
  ```
- **Finding:** Agenda, Statistiques and Administration tabs are divs with onClick. Keyboard users cannot focus or activate them, so they cannot switch views. Same pattern on lines 29 and 31.
- **Fix:**

  ```jsx
  <button type="button" className={vue === "agenda" ? "onglet actif" : "onglet"} aria-current={vue === "agenda" ? "page" : undefined} onClick={() => setVue("agenda")}>Agenda</button>
  ```

  Apply the same change to lines 29 and 31. Add a button reset (border, background, font) to .onglet in app.css.
- **Rule:** RGAA 7.1.1
- **Verification:** confirmed by review — Lines 28, 29 and 31 are divs with onClick and no keyboard handling, so keyboard users cannot reach the Statistiques or Administration views.

### A11Y-02 · 🟠 Major · Page language not declared

- **Extract** · [`index.html:2`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/index.html#L2)

  ```html
  <html>
  ```
- **Finding:** The html element has no lang attribute. Screen readers cannot pick the French voice and pronunciation for the whole interface.
- **Fix:**

  ```html
  <html lang="fr">
  ```
- **Rule:** RGAA 8.3
- **Verification:** confirmed by review — Line 2 is a bare <html> tag with no lang attribute, while the page content is French, so the finding holds.

### A11Y-03 · 🟠 Major · Header logo image has no alt

- **Extract** · [`src/App.jsx:26`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L26)

  ```jsx
  <img src="/img/logo.svg" className="logo" />
  ```
- **Finding:** The site logo has no alt attribute. Screen reader users hear the file name or nothing for the site identity. The logo shows the text "Assos".
- **Fix:**

  ```jsx
  <img src="/img/logo.svg" className="logo" alt="Assos" />
  ```
- **Rule:** RGAA 1.1
- **Verification:** confirmed by review — The img at line 26 has no alt attribute, and the SVG shows the text "Assos", so the fix's alt value is accurate.

### A11Y-04 · 🟠 Major · Focus is lost when an admin row is deleted

- **Extract** · [`src/components/Administration.jsx:12`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Administration.jsx#L12)

  ```jsx
  adminApi.delete("/inscriptions/" + id).then(() => setInscrits(inscrits.filter((i) => i.id !== id)));
  ```
- **Finding:** After a delete, the row holding the focused button is removed. Focus falls back to the body, so keyboard users must tab from the top again.
- **Fix:**

  ```jsx
  <h2 id="titre-inscriptions" tabIndex={-1}>Inscriptions aux événements</h2>  // line 17

  adminApi.delete("/inscriptions/" + id).then(() => {  // line 12
    setInscrits(inscrits.filter((i) => i.id !== id));
    document.getElementById("titre-inscriptions")?.focus();
  });
  ```

  Give the h2 on line 17 id="titre-inscriptions" and tabIndex={-1}. Add a role="status" message for the confirmation.
- **Rule:** RGAA 7.3
- **Verification:** confirmed by review — Line 12 removes the row holding the focused button and nothing moves focus afterwards; the suggested focus target h2 has no id or tabIndex, so the proposed fix does nothing as written.

### A11Y-05 · 🟠 Major · Banner carousel auto-advances with no pause control

- **Extract** · [`src/components/Bandeau.jsx:13`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Bandeau.jsx#L13)

  ```jsx
  const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);
  ```
- **Finding:** The banner changes image and caption every 3 seconds with no way to pause, stop or hide it. Users who read slowly or have attention needs lose the text.
- **Fix:**

  ```jsx
  export default function Bandeau() {
    const [courant, setCourant] = useState(0);
    const [pause, setPause] = useState(false);

    useEffect(() => {
      if (pause) return undefined;
      const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);
      return () => clearInterval(minuteur);
    }, [pause]);

    return (
      <div className="bandeau">
        {IMAGES.map((image, i) => (
          <img key={image.src} src={image.src} alt="" className={i === courant ? "visible" : "cachee"} />
        ))}
        <p className="bandeau-texte">{IMAGES[courant].texte}</p>
        <button type="button" onClick={() => setPause((p) => !p)}>
          {pause ? "Reprendre" : "Mettre en pause"}
        </button>
      </div>
    );
  }
  ```

  Add a button in the JSX that toggles pause (label "Mettre en pause" / "Reprendre"). This replaces lines 12-15.
- **Rule:** WCAG 2.2.2
- **Verification:** confirmed by review — Line 13 starts a 3 s auto-rotation with no pause control anywhere in the component, and the caption text changes with it; WCAG 2.2.2 applies. The proposed fix_code adds an unused pause state and no toggle button, so it is incomplete.

### A11Y-06 · 🟠 Major · Banner images have no alt and stay readable when hidden

- **Extract** · [`src/components/Bandeau.jsx:20`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Bandeau.jsx#L20)

  ```jsx
  <img key={image.src} src={image.src} className={i === courant ? "visible" : "cachee"} />
  ```
- **Finding:** The three banner images have no alt. The hidden ones use opacity 0, so screen readers still read them and announce file names or nothing.
- **Fix:**

  ```jsx
  <img key={image.src} src={image.src} alt="" className={i === courant ? "visible" : "cachee"} />
  ```

  The caption paragraph below gives the event, so alt="" is enough. If the posters show extra info, use it as alt instead.
- **Rule:** RGAA 1.1
- **Verification:** confirmed by review — Line 20 is an img with no alt attribute; the CSS only sets opacity 0 on .cachee (app.css line 61), so hidden images stay in the accessibility tree. The proposed alt="" fix is valid.

### A11Y-07 · 🟠 Major · Icon-only button has no accessible name

- **Extract** · [`src/components/BoutonIcone.jsx:3`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/BoutonIcone.jsx#L3)

  ```jsx
  <button type="button" className="bouton-icone" onClick={onClick}>
  ```
- **Finding:** The shared icon button has no name. Used for the scroll-to-top button and each event's favorite heart, so screen reader users hear only "button". Favorite state is shown by icon alone.
- **Fix:**

  ```jsx
  export default function BoutonIcone({ icone, libelle, etat, onClick }) {
    return (
      <button type="button" className="bouton-icone" aria-label={libelle} aria-pressed={etat} onClick={onClick}>
        <i className={"fa " + icone} aria-hidden="true"></i>
      </button>
    );
  }
  ```

  Callers must pass libelle. In App.jsx line 58 use libelle="Remonter en haut de page". In ListeEvenements.jsx pass libelle="Mettre en favori" and etat={favoris.includes(evenement.id)}.
- **Rule:** RGAA 6.1
- **Verification:** confirmed by review — The button at line 3 has only an icon `<i>` and no text or aria-label; both callers (App.jsx:58 and ListeEvenements.jsx:35) pass no label, so the button has no accessible name.

### A11Y-08 · 🟠 Major · Login email field has no label

- **Extract** · [`src/components/Connexion.jsx:37`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Connexion.jsx#L37)

  ```jsx
  <input
  ```
- **Finding:** The email field has only a placeholder. The placeholder disappears once typing starts and is not a reliable name. Same issue on the password field, line 44.
- **Fix:**

  ```jsx
  <input
    type="email"
    placeholder="E-mail"
    aria-label="E-mail"
    autoComplete="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    className={erreur ? "champ invalide" : "champ"}
  />
  <input
    type="pas*****"
    placeholder="Mot de passe"
    aria-label="Mot de passe"
    autoComplete="cur************"
    value={mo*********
    onChange={(e) => setMotDePasse(e.target.value)}
    className={erreur ? "champ invalide" : "champ"}
  />
  ```

  Use a visible &lt;label&gt; with htmlFor/id if the layout allows it. aria-label is the minimal fix. Apply the same to the password field.
- **Rule:** RGAA 11.1
- **Verification:** confirmed by review — The email input (lines 37-43) and password input (lines 44-50) have only placeholders and no label, aria-label or wrapping label in the file.

### A11Y-09 · 🟠 Major · Login error shown only by a red border

- **Extract** · [`src/components/Connexion.jsx:51`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Connexion.jsx#L51)

  ```jsx
  <button type="submit">Connexion</button>
  ```
- **Finding:** A failed login only changes the field border to red (line 17 sets the state). No text explains the error and nothing is announced to screen readers.
- **Fix:**

  ```jsx
  <button type="submit">Connexion</button>
  {erreur && <p role="alert">Adresse e-mail ou mot de passe incorrect.</p>}
  ```

  Keep the red border, but the text message is what counts. Reset erreur before each new submit.
- **Rule:** RGAA 11.10
- **Verification:** confirmed by review — On failure, catch sets erreur (line 17) which only toggles the CSS class "invalide"; no text message or live region exists in the file.

### A11Y-10 · 🟠 Major · Category filter menu is not keyboard operable

- **Extract** · [`src/components/FiltreCategorie.jsx:14`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/FiltreCategorie.jsx#L14)

  ```jsx
  <div className="filtre-bouton" onClick={() => setOuvert(!ouvert)}>
  ```
- **Finding:** The filter opener and its options are divs with onClick. Keyboard users cannot open the menu or choose a category. Same issue on lines 19 and 21. The menu state is not announced either.
- **Fix:**

  ```jsx
  <button type="button" className="filtre-bouton" aria-expanded={ouvert} onClick={() => setOuvert(!ouvert)}>
    {valeur || "Toutes les catégories"} <i className="fa-solid fa-chevron-down" aria-hidden="true"></i>
  </button>
  {ouvert && (
    <div className="filtre-liste">
      <button type="button" className="filtre-option" onClick={() => choisir(null)}>Toutes les catégories</button>
      {CATEGORIES.map((c) => (
        <button type="button" key={c} className="filtre-option" onClick={() => choisir(c)}>{c}</button>
      ))}
    </div>
  )}
  ```

  Replace the options (lines 19 and 21) with type="button" buttons too, and add the .filtre-option button reset in app.css.
- **Rule:** RGAA 7.1.1
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — Confirmed: the opener and options are divs with onClick, with no keyboard handler, tabIndex or role anywhere in the repo. Downgraded to major because the event list still displays unfiltered by default, so the impact is partial.

### A11Y-11 · 🟠 Major · Chart bar colors are almost white on white

- **Extract** · [`src/components/Graphique.jsx:26`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Graphique.jsx#L26)

  ```jsx
  backgroundColor: ["#e8f1fb", "#d6e6f5", "#c4dbef", "#b2d0e9", "#a0c5e3"],
  ```
- **Finding:** The five bar colors sit between about 1.15:1 (#e8f1fb on white) and 1.81:1 (#a0c5e3). All fail the 3:1 minimum for graphical objects, so bars are hard to see.
- **Fix:**

  ```jsx
  backgroundColor: ["#1d4e89", "#2b5f9e", "#3a72b5", "#4a7fc0", "#5a88bf"],
  ```

  Darkest shade is 8.4:1 on white and the lightest is about 3.7:1. Each bar stays distinct.
- **Rule:** WCAG 1.4.11
- **Verification:** confirmed by review — The bar colors on line 26 are very pale tints; the contrast ratios (about 1.15:1 to 1.81:1 on white) check out, and the bars are the only way to read the data.

### A11Y-12 · 🟠 Major · Chart has no text alternative or data table

- **Extract** · [`src/components/Graphique.jsx:41`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Graphique.jsx#L41)

  ```jsx
  <Bar data={donnees} />
  ```
- **Finding:** The attendance chart is a canvas with no name and no data table. Screen reader users get none of the participant counts.
- **Fix:**

  ```jsx
  <div className="graphique">
    <Bar data={donnees} role="img" aria-label="Graphique de fréquentation par catégorie" />
  </div>
  <table className="visually-hidden">
    <caption>Participants par catégorie</caption>
    <thead>
      <tr><th scope="col">Catégorie</th><th scope="col">Participants</th></tr>
    </thead>
    <tbody>
      {stats.map((s) => (
        <tr key={s.categorie}><td>{s.categorie}</td><td>{s.participants}</td></tr>
      ))}
    </tbody>
  </table>
  ```

  visually-hidden is a Bootstrap class already loaded. Keep it visible instead if sighted users need the table too.
- **Rule:** RGAA 1.1
- **Verification:** confirmed by review — The Bar canvas at line 41 has no role, name, or data table; Bootstrap 5.3.2 is loaded in main.jsx, so the visually-hidden class in the fix exists.

### A11Y-13 · 🟠 Major · Event poster image has no alt

- **Extract** · [`src/components/ListeEvenements.jsx:29`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/ListeEvenements.jsx#L29)

  ```jsx
  <img src={evenement.affiche} className="affiche" />
  ```
- **Finding:** Each event poster has no alt attribute. Screen readers announce the file name or nothing for every card.
- **Fix:**

  ```jsx
  <img src={evenement.affiche} alt="" className="affiche" />
  ```

  alt="" is right because the title, date, place and description are already in the card. Use a real description only if the poster adds info.
- **Rule:** RGAA 1.1
- **Verification:** confirmed by review — Line 29 img has no alt attribute, confirmed in the file; the title and details repeat in the card, so alt="" is an acceptable fix.

### A11Y-14 · 🟠 Major · Focus outline removed on every element

- **Extract** · [`src/styles/app.css:15`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/styles/app.css#L15)

  ```css
  outline: none !important;
  ```
- **Finding:** The global *:focus rule removes the outline and box-shadow with no replacement. Keyboard users cannot see which button, link or field has focus.
- **Fix:**

  ```css
  *:focus-visible {
    outline: 3px solid var(--bleu);
    outline-offset: 2px;
  }

  .entete :focus-visible {
    outline-color: #fff;
  }
  ```

  This replaces lines 15-16, so remove the box-shadow line. The header is blue: add ".entete :focus { outline-color: #fff; }".
- **Rule:** WCAG 2.4.7
- **Verification:** confirmed by review — Lines 14-17 apply outline:none !important and box-shadow:none to all :focus elements, with no replacement focus style anywhere in the repo.

### A11Y-15 · 🟠 Major · Event date and place text too light on white cards

- **Extract** · [`src/styles/app.css:90`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/styles/app.css#L90)

  ```css
  color: #9aa5b1;
  ```
- **Finding:** Date and place text (13.6px) is #9aa5b1 on the white card background (.carte-evenement sets #fff). Contrast is 2.50:1, below the 4.5:1 minimum for normal text.
- **Fix:**

  ```css
  color: #5a6470;
  ```

  #5a6470 gives about 6.0:1 on white.
- **Rule:** RGAA 3.2
- **Verification:** confirmed by review — #9aa5b1 on the #fff card (.carte-evenement, line 79) computes to about 2.5:1, below 4.5:1; the proposed #5a6470 gives about 6:1.

### A11Y-16 · 🟠 Major · Footer text too light on light grey background

- **Extract** · [`src/styles/app.css:130`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/styles/app.css#L130)

  ```css
  color: #b0b8c1;
  ```
- **Finding:** Footer address and link text is #b0b8c1 on #f4f6f8 (same rule). Contrast is 1.85:1, below the 4.5:1 minimum.
- **Fix:**

  ```css
  color: #4a5561;
  ```

  #4a5561 gives about 7.0:1 on #f4f6f8.
- **Rule:** RGAA 3.2
- **Verification:** confirmed by review — #b0b8c1 on the #f4f6f8 footer background (lines 129-130) computes to about 1.85:1, below 4.5:1; the proposed #4a5561 gives about 7:1.

### A11Y-17 · 🟡 Minor · No skip link before the header

- **Extract** · [`src/App.jsx:24`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L24)

  ```jsx
  <div className="app">
  ```
- **Finding:** The page has no link to skip the header, nav and banner. Keyboard users must tab through the menu and login form on every view.
- **Fix:**

  ```jsx
  <div className="app">
    <a href="#contenu" className="visually-hidden-focusable">Aller au contenu</a>
    ...
    <main id="contenu" className="container">
  ```

  Add id="contenu" to the main element (line 39). Add a .lien-evitement style that shows on focus.
- **Rule:** RGAA 12.7
- **Verification:** confirmed by review — No skip link exists in the file; the suggested fix links to #contenu but main (line 39) has no id, and .lien-evitement is undefined, so the fix must use Bootstrap's visually-hidden-focusable class and add the id.

### A11Y-18 · 🟡 Minor · Statistics and admin views have no h1

- **Extract** · [`src/App.jsx:47`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L47)

  ```jsx
  {vue === "stats" && <Graphique />}
  ```
- **Finding:** The h1 exists only in the agenda view. The statistics view (line 47) and the admin view (line 48) have no h1, so the page has no main title there.
- **Fix:**

  ```jsx
  {vue === "stats" && (<><h1>Statistiques</h1><Graphique /></>)}
  ```

  Give the admin view (line 48) an h1 too, for example "Administration".
- **Rule:** RGAA 9.1
- **Verification:** confirmed by review — The only h1 in src is at line 42 inside the agenda branch, so the stats (line 47) and admin (line 48) views have no main heading.

### A11Y-19 · 🟡 Minor · New-window link does not announce the new window

- **Extract** · [`src/App.jsx:55`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L55)

  ```jsx
  Annuaire des associations
  ```
- **Finding:** The footer link opens in a new tab (target="_blank") with no warning in its text. Screen reader users are not told the page changes.
- **Fix:**

  ```jsx
  Annuaire des associations <span className="visually-hidden">(nouvelle fenêtre)</span>
  ```
- **Rule:** RGAA 13.2
- **Verification:** confirmed by review — The link at line 54 has target="_blank" with no new-window warning in its text; the suggested visually-hidden class exists because Bootstrap is imported in main.jsx.

### A11Y-20 · 🟡 Minor · Repeated "Supprimer" buttons do not name their row

- **Extract** · [`src/components/Administration.jsx:37`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Administration.jsx#L37)

  ```jsx
  <i className="fa-solid fa-trash" aria-hidden="true"></i> Supprimer
  ```
- **Finding:** Every row has a button labelled "Supprimer". Out of context, screen reader users cannot tell which registration each button deletes.
- **Fix:**

  ```jsx
  <i className="fa-solid fa-trash" aria-hidden="true"></i> Supprimer<span className="visually-hidden"> l'inscription de {i.nom}</span>
  ```

  visually-hidden is a Bootstrap class already loaded in main.jsx.
- **Rule:** RGAA 6.2
- **Verification:** confirmed by review — Each row's button at line 37 reads only "Supprimer" with no row context; the map variable i is in scope, and visually-hidden is provided by Bootstrap imported in main.jsx.

### A11Y-21 · 🟡 Minor · Login fields lack autocomplete on personal data

- **Extract** · [`src/components/Connexion.jsx:38`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Connexion.jsx#L38)

  ```jsx
  type="email"
  ```
- **Finding:** Email and password inputs have no autocomplete attribute. Password managers and users with motor or cognitive needs cannot autofill them reliably.
- **Fix:**

  ```jsx
  type="email" autoComplete="email"
  ```

  On the password input (line 45) use autoComplete="cur************".
- **Rule:** RGAA 11.13
- **Verification:** confirmed by review — Neither input (lines 38-49) has an autocomplete attribute; the password input at line 45 is also missing one.

### A11Y-22 · 🟡 Minor · Stats chart reloads and redraws every 5 seconds

- **Extract** · [`src/components/Graphique.jsx:16`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Graphique.jsx#L16)

  ```jsx
  const minuteur = setInterval(charger, RAFRAICHISSEMENT_MS);
  ```
- **Finding:** The chart refetches and redraws with animation every 5 seconds, with no pause control and no announcement. Users reading the chart see it change under them.
- **Fix:**

  ```jsx
  useEffect(() => {
    api.get("/stats/frequentation?periode=" + periode).then((r) => setStats(r.data));
  }, [periode]);
  ```

  This replaces lines 13-18. The chart now loads once per period change. If a refresh is needed, add a visible pause button.
- **Rule:** WCAG 2.2.2
- **Verification:** confirmed by review — The 5-second setInterval on line 16 refetches and redraws the chart with no pause control, which is auto-updating content under WCAG 2.2.2; the impact is limited, so minor.

### A11Y-23 · 🟡 Minor · Event title skips heading level h2

- **Extract** · [`src/components/ListeEvenements.jsx:31`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/ListeEvenements.jsx#L31)

  ```jsx
  <h3>{evenement.titre}</h3>
  ```
- **Finding:** In the agenda view the page goes from h1 straight to h3. Screen reader users navigating by headings miss a level.
- **Fix:**

  ```jsx
  <h2>{evenement.titre}</h2>
  ```

  Event titles are sections of the agenda page, so h2 fits. Check the card style still looks right.
- **Rule:** RGAA 9.1
- **Verification:** confirmed by review — App.jsx renders h1 then ListeEvenements renders h3 with no h2 in between in the agenda view, so the level is skipped.

### A11Y-24 · 🟡 Minor · Infinite pulse animation on icon buttons

- **Extract** · [`src/styles/app.css:115`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/styles/app.css#L115)

  ```css
  animation: pulsation 1.5s infinite;
  ```
- **Finding:** Every icon button, including each favorite heart, pulses forever on load with no pause. prefers-reduced-motion is not handled anywhere in the stylesheet.
- **Fix:**

  ```css
    animation: pulsation 1.5s 2;
  }

  @media (prefers-reduced-motion: reduce) {
    .bouton-icone {
      animation: none;
    }
  }
  ```

  Two iterations last 3 s, under the 5 s limit. The media query replaces the closing brace of the rule. Adjust if the pulse is needed.
- **Rule:** WCAG 2.2.2
- **Verification:** confirmed by review — Line 115 sets an infinite pulse on .bouton-icone (used by BoutonIcone.jsx) and no prefers-reduced-motion rule exists in the stylesheet.

## Security — 22 findings

### SEC-01 · 🔴 Critical · Deploy runs on untrusted pull requests with production secrets

- **Extract** · [`.github/workflows/deploy.yml:4`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/.github/workflows/deploy.yml#L4)

  ```yaml
  ref: ${{ github.event.pull_request.head.sha }}
  ```
- **Finding:** pull_request_target (line 4) checks out the PR code, runs npm install and build, then uploads to the production FTP with secrets. A fork PR can run code and overwrite the live site.
- **Fix:**

  ```yaml
  on:
    push:
      branches: [main]
  ```

  Remove the pull_request_target trigger (line 4), keep only push on main. Also add "if: github.event_name == 'push'" to the deploy step.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — pull_request_target checks out the PR head, runs npm install/build, then the deploy step (no if guard) uses FTP secrets; the reported ref change alone leaves the PR-triggered deploy running.

### SEC-02 · 🔴 Critical · Admin token sent with every admin request from the browser

- **Extract** · [`src/api.js:19`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/api.js#L19)

  ```js
  headers: { Authorization: "Bea****" + ADMIN_TOKEN },
  ```
- **Finding:** Every visitor gets admin rights on /admin: the browser sends the shared admin token, so the server cannot tell who is calling. Admin routes must check the real user's role on the server.
- **Fix:**

  ```js
  export const adminApi = axios.create({
    baseURL: API_URL + "/admin",
  });

  adminApi.interceptors.request.use((config) => {
    const jeton = localStorage.getItem("jeton");
    if (jeton) config.headers.Authorization = "Bea****" + jeton;
    return config;
  });
  ```

  Remove ADMIN_TOKEN from the import on line 2. The server must check the admin role on every /admin route.
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review — Line 19 attaches ADMIN_TOKEN (a hardcoded JWT in src/config.js, line 4) to adminApi, used by Administration.jsx for list and delete, so any browser visitor gets admin calls.

### SEC-03 · 🔴 Critical · Admin tab shown from a role stored in localStorage

- **Extract** · [`src/App.jsx:30`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L30)

  ```jsx
  {utilisateur && utilisateur.role === "admin" && (
  ```
- **Finding:** The admin menu depends on a role read from localStorage, which the user can edit. This check is cosmetic only. Access must be enforced by the API on each request.
- **Fix:** No client fix is enough. Keep the menu check for display only, and make the server reject non-admin tokens on /admin.
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🔴 Critical) — The admin tab is gated only by a localStorage role, and the Administration view calls /admin with a hardcoded service token from config.js, so a user setting the role reaches admin data and deletion without a valid login.

### SEC-04 · 🔴 Critical · Hardcoded admin JWT in frontend source

- **Extract** · [`src/config.js:4`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/config.js#L4)

  ```js
  export const ADMIN_TOKEN = "eyJ************";
  ```
- **Finding:** A service admin token is committed in the source and is also in the built bundle (dist/assets/index-B_TXm7Th.js). Anyone who opens the site can read it. Its payload has no exp claim. Rotate it now, as it stays in git history.
- **Fix:**

  ```js
  // src/config.js: delete lines 3-4 (the ADMIN_TOKEN declaration).

  // src/api.js: remove ADMIN_TOKEN from the import (line 2) and replace lines 17-20 with:
  export const adminApi = axios.create({
    baseURL: API_URL + "/admin",
  });
  adminApi.interceptors.request.use((config) => {
    const jeton = localStorage.getItem("jeton");
    if (jeton) config.headers.Authorization = "Bea****" + jeton;
    return config;
  });
  ```

  Delete the line, then revoke and rotate the token on the server. Also remove the old build from dist/ and git history.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review — ADMIN_TOKEN is hardcoded at line 4, used in src/api.js:19 for the Authorization header, and the same token prefix appears in the built bundle.

### SEC-05 · 🟠 Major · Deploy sends FTP credentials and files in cleartext

- **Extract** · [`.github/workflows/deploy.yml:28`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/.github/workflows/deploy.yml#L28)

  ```yaml
  curl -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}" --user "${{ secrets.FTP_USER }}:${{ secrets.FTP_PASSWORD }}" --ftp-create-dirs
  ```
- **Finding:** Plain ftp:// sends the login and the site files without encryption. The password also appears in the process list on the runner.
- **Fix:**

  ```yaml
  - name: Envoi sur l'hébergement
    env:
      FTP_USER: ${{ secrets.FTP_USER }}
      FTP_PASSWORD: ${{ secrets.FTP_PASSWORD }}
    run: |
      for f in $(find dist -type f); do
        curl --ssl-reqd -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}" --user "$FTP_USER:$FTP_PASSWORD" --ftp-create-dirs
      done
  ```

  Set FTP_USER and FTP_PASSWORD in the step's env: block from the secrets. Better: use SFTP or FTPS if the host supports it.
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Verification:** confirmed by review — Line 28 uses plain ftp:// with --user on the command line, so credentials and files travel unencrypted and show in the process list; the proposed fix uses $FTP_USER/$FTP_PASSWORD never defined in the step.

### SEC-06 · 🟠 Major · Generated build output tracked in git

- **Extract** · [`.gitignore:1`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/.gitignore#L1)

  ```
  node_modules/
  ```
- **Finding:** dist/ is committed, including the bundle and source map that contain the admin token. Each build adds more copies to the history.
- **Fix:**

  ```
  echo "dist/" >> .gitignore
  echo ".env" >> .gitignore
  git rm -r --cached dist
  ```

  Then run git rm -r --cached dist. Removing it from history also needs a history rewrite and a token rotation.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review (severity revised: 🟡 Minor → 🟠 Major) — dist/ exists in the repo, is not ignored, and dist/assets/index-*.js contains the ADMIN_TOKEN string also hardcoded in src/config.js. Git tracking itself is not directly verifiable here.

### SEC-07 · 🟠 Major · Vite dev server exposed on all interfaces in the container

- **Extract** · [`Dockerfile:8`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/Dockerfile#L8)

  ```dockerfile
  CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
  ```
- **Finding:** The image runs the Vite dev server, not a built site, and binds it to 0.0.0.0. Dev servers are not hardened and expose the source tree and the flaws listed above.
- **Fix:**

  ```dockerfile
  FROM node:20-alpine AS build
  WORKDIR /app
  COPY package*.json ./
  RUN npm install
  COPY . .
  RUN npm run build

  FROM nginxinc/nginx-unprivileged:1.27-alpine
  COPY --from=build /app/dist /usr/share/nginx/html
  EXPOSE 8080
  ```

  Multi-stage build: serves the static dist/ with nginx on port 8080. Needs a lockfile for npm ci.

  > ⚠️ **New dependency:** this fix adds `nginx (nginxinc/nginx-unprivileged image)` to the project.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — Line 8 runs the Vite dev server bound to 0.0.0.0 and nothing in the Dockerfile restricts it; the proposed fix's "npm ci" fails because no package-lock.json exists in the repo.

### SEC-08 · 🟠 Major · Third-party scripts loaded without SRI

- **Extract** · [`index.html:8`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/index.html#L8)

  ```html
  <script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>
  ```
- **Finding:** Google Tag, Hotjar and Facebook scripts run with full page access and no integrity check. A compromised third-party file runs on the site. Also lines 9 and 10 have the same problem.
- **Fix:**

  ```html
  <script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>
  ```

  Replace the placeholder with the file's real hash. Hotjar and Facebook change their files often, so drop them or self-host them.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — Lines 8-10 load external scripts with no integrity attribute; the proposed sha384 placeholder is not usable, since gtag.js and similar URLs change, so SRI is not feasible and removal is the fix.

### SEC-09 · 🟠 Major · Vulnerable direct dependency: axios 0.21.1

- **Extract** · [`package.json:13`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/package.json#L13)

  ```json
  "axios": "0.21.1",
  ```
- **Finding:** npm audit flags high-severity CSRF, SSRF and credential leakage issues in axios <=0.32.0. Upgrade, then run npm audit again.
- **Fix:**

  ```json
  "axios": "1.8.2",
  ```

  Version from npm audit. Run npm install and test the API calls after the upgrade.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — axios is pinned to 0.21.1 at line 13 and used for all API calls carrying the bearer token (src/api.js); this old version has known advisories.

### SEC-10 · 🟠 Major · Vulnerable dev dependency: vite 5.4.11 (dev server file read)

- **Extract** · [`package.json:25`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/package.json#L25)

  ```json
  "vite": "5.4.11"
  ```
- **Finding:** npm audit flags server.fs.deny bypasses and cross-site request reads in vite <=6.4.3. The Dockerfile runs this dev server on all interfaces, so the flaw is reachable.
- **Fix:**

  ```json
  "vite": "5.4.21"
  ```

  Version from npm audit. Also stop running the dev server in the container (see Dockerfile finding).
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — vite 5.4.11 is pinned at line 25; the Dockerfile runs the dev server with --host 0.0.0.0 on port 5173, making the dev-server file-read flaws network-reachable.

### SEC-11 · 🟠 Major · Stored XSS through dangerouslySetInnerHTML on event descriptions

- **Extract** · [`src/components/ListeEvenements.jsx:34`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/ListeEvenements.jsx#L34)

  ```jsx
  <div className="description" dangerouslySetInnerHTML={{ __html: evenement.description }} />
  ```
- **Finding:** API event descriptions are injected as raw HTML, with no sanitizing. A script in a description runs for every visitor and can read the login token kept in localStorage.
- **Fix:**

  ```jsx
  <div className="description">{evenement.description}</div>
  ```

  Renders text only, so HTML formatting is lost. If formatting is needed, sanitize with DOMPurify before using dangerouslySetInnerHTML.
- **Rule:** OWASP A03:2021 – Injection
- **Verification:** confirmed by review — Line 34 injects evenement.description via dangerouslySetInnerHTML with no sanitizing; the backend is not in the repo, so exploitability depends on the API, and api.js keeps the token in localStorage.

### SEC-12 · 🟠 Major · API base URL uses cleartext HTTP

- **Extract** · [`src/config.js:1`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/config.js#L1)

  ```js
  export const API_URL = "http://api.maison-assos.example/v1";
  ```
- **Finding:** Login passwords, JWTs and personal data travel over plain HTTP. Anyone on the network path can read or change them. Use HTTPS only.
- **Fix:**

  ```js
  export const API_URL = "https://api.maison-assos.example/v1";
  ```

  The API must serve HTTPS. Add a redirect from HTTP to HTTPS on the server.
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Verification:** confirmed by review — API_URL at line 1 uses http://, and src/api.js sends all requests, including credentials via the jeton header, to this base URL.

### SEC-13 · 🟠 Major · Source maps built and published to production

- **Extract** · [`vite.config.js:11`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/vite.config.js#L11)

  ```js
  sourcemap: true,
  ```
- **Finding:** The build emits .js.map files, and the CI uploads all of dist/. Anyone can read the full source, including src/config.js and its admin token.
- **Fix:**

  ```js
  sourcemap: false,
  ```

  Also remove the admin token from source (see config.js finding). Keep source maps only in an internal error tracker, not on the public host.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — Line 11 has sourcemap: true; the dist/ build contains a .js.map and deploy.yml uploads every file in dist/ to the public FTP host, exposing the full source.

### SEC-14 · 🟡 Minor · CI workflow has no permissions block

- **Extract** · [`.github/workflows/deploy.yml:9`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/.github/workflows/deploy.yml#L9)

  ```yaml
  jobs:
  ```
- **Finding:** Without a permissions block, the GITHUB_TOKEN may get write access to the repository. The job needs only read access.
- **Fix:**

  ```yaml
  permissions:
    contents: read

  jobs:
  ```

  Add at the top level of the workflow, before jobs.
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures
- **Verification:** confirmed by review — No permissions key appears anywhere in the workflow, so the GITHUB_TOKEN keeps repository defaults; adding contents: read is a valid least-privilege fix.

### SEC-15 · 🟡 Minor · FTP password echoed in CI logs

- **Extract** · [`.github/workflows/deploy.yml:26`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/.github/workflows/deploy.yml#L26)

  ```yaml
  echo "Connexion FTP avec ${{ secrets.FTP_USER }} / ${{ secrets.FTP_PASSWORD }}"
  ```
- **Finding:** The step prints the FTP user and password in the build log. GitHub masks them only in exact matches, and anyone with log access can read the rest.
- **Fix:**

  ```yaml
  echo "Envoi sur l'hébergement"
  ```

  Delete the credential echo. Rotate the FTP password, since it may already be in past logs.
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Line 26 does echo the secrets in the log, but GitHub masks exact secret values, so the practical leak is limited; the claim that the rest is readable is overstated.

### SEC-16 · 🟡 Minor · No lockfile committed

- **Where:** repository as a whole
- **Finding:** There is no package-lock.json. Each npm install in the CI and the Docker build can pull different transitive versions, so builds are not reproducible.
- **Fix:**

  ```sh
  npm install --package-lock-only
  # then commit package-lock.json, and switch to a locked install:
  #   Dockerfile line 5:  RUN npm ci
  #   .github/workflows/deploy.yml line 21:  - run: npm ci
  ```

  Commit the generated package-lock.json. Use npm ci in the CI and Dockerfile instead of npm install.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review — The file listing has no package-lock.json and .gitignore does not exclude it; Dockerfile line 5 and deploy.yml line 21 both run "npm install" on a manifest with ranged-free but unlocked transitive deps.

### SEC-17 · 🟡 Minor · Unpinned base image node:latest

- **Extract** · [`Dockerfile:1`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/Dockerfile#L1)

  ```dockerfile
  FROM node:latest
  ```
- **Finding:** The tag node:latest changes without warning, so builds break or pick up unreviewed base image changes.
- **Fix:**

  ```dockerfile
  FROM node:18-alpine
  ```

  Pin to the Node major used in the CI (18 in deploy.yml, or 20 LTS). Pin a digest for full reproducibility.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — Line 1 is "FROM node:latest" with no pinned tag; the CI uses Node 18, so the tag is unpinned and drifts.

### SEC-18 · 🟡 Minor · No .dockerignore: local files copied into the image

- **Extract** · [`Dockerfile:4`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/Dockerfile#L4)

  ```dockerfile
  COPY . .
  ```
- **Finding:** COPY . . copies .git, node_modules and any local .env into the image. Secrets stored locally would be baked into the image.
- **Fix:**

  ```dockerfile
  .git
  node_modules
  dist
  .env
  .env.*
  ```

  Save as .dockerignore at the project root.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — No .dockerignore exists in the repository listing, so line 4 "COPY . ." sends node_modules, dist and any local files into the image; no .env is present, so the secret risk is hypothetical.

### SEC-19 · 🟡 Minor · Container runs as root

- **Extract** · [`Dockerfile:8`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/Dockerfile#L8)

  ```dockerfile
  CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
  ```
- **Finding:** The Dockerfile has no USER instruction, so the process runs as root. A flaw in the server gives root rights in the container.
- **Fix:**

  ```dockerfile
  RUN chown -R node:node /app
  USER node
  ```

  Add before CMD. The nginx-unprivileged image in the multi-stage fix already runs as non-root.
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Verification:** confirmed by review — The Dockerfile has no USER instruction, so the container process runs as root (node:latest default); the fix needs chown so the non-root user can write Vite's cache in node_modules.

### SEC-20 · 🟡 Minor · Vulnerable direct dependency: lodash 4.17.20

- **Extract** · [`package.json:17`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/package.json#L17)

  ```json
  "lodash": "4.17.20",
  ```
- **Finding:** npm audit flags high-severity command injection, ReDoS and prototype pollution in lodash <=4.17.23. Upgrade, then run npm audit again.
- **Fix:**

  ```json
  "lodash": "4.18.1",
  ```

  Version from npm audit. Only orderBy and filter are used in ListeEvenements.jsx.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — lodash 4.17.20 is pinned at line 17, but the app only calls orderBy, filter and xor on trusted data (ListeEvenements.jsx), so the template/ReDoS flaws are not reachable.

### SEC-21 · 🟡 Minor · Vulnerable direct dependency: moment 2.29.1

- **Extract** · [`package.json:18`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/package.json#L18)

  ```json
  "moment": "2.29.1",
  ```
- **Finding:** npm audit flags a path traversal in moment.locale and a ReDoS in moment <=2.29.3. Upgrade, then run npm audit again.
- **Fix:**

  ```json
  "moment": "2.30.1",
  ```

  Version from npm audit. moment is in maintenance mode, so plan a move to date-fns or Day.js later.
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — moment 2.29.1 is pinned at line 18, but the locale is hardcoded to "fr" and dates come from the API, so the path traversal and ReDoS are not user-reachable here.

### SEC-22 · 🟡 Minor · Full API response logged to the browser console

- **Extract** · [`src/api.js:13`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/api.js#L13)

  ```js
  console.log("API", reponse.config.url, reponse.data);
  ```
- **Finding:** Every response is logged, including the login reply with the JWT and the registrants' names, emails and phone numbers. The log stays in production builds.
- **Fix:**

  ```js
  api.interceptors.response.use((reponse) => reponse);
  ```

  Removes the log. Do not log response bodies in production.
- **Rule:** OWASP A09:2021 – Security Logging and Monitoring Failures
- **Verification:** confirmed by review — Line 13 logs every response body; Connexion.jsx line 12 posts to /auth/connexion, so the JWT (data.jeton) is logged, but only to the user's own browser console.

## Green IT — 23 findings

### GREEN-01 · 🔴 Critical · Banner PNGs are oversized: 3–3.8 MB each, shown at 360 px high

- **Where:** [`public/img/bandeau-1.png`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/public/img/bandeau-1.png)
- **Finding:** bandeau-1.png weighs 3.12 MB at 1920×800, shown 360 px high by the .bandeau CSS. bandeau-2.png (3.84 MB) and bandeau-3.png (3.81 MB) have the same problem. Use WebP at a smaller size.
- **Fix:**

  ```
  cwebp -q 75 -resize 1920 0 public/img/bandeau-1.png -o public/img/bandeau-1.webp
  cwebp -q 75 -resize 1920 0 public/img/bandeau-2.png -o public/img/bandeau-2.webp
  cwebp -q 75 -resize 1920 0 public/img/bandeau-3.png -o public/img/bandeau-3.webp

  // src/components/Bandeau.jsx, lines 4 to 6:
    { src: "/img/bandeau-1.webp", texte: "Forum des associations — samedi 6 septembre" },
    { src: "/img/bandeau-2.webp", texte: "Fête de quartier — dimanche 21 septembre" },
    { src: "/img/bandeau-3.webp", texte: "Collecte solidaire — tout le mois d'octobre" },
  ```

  Repeat for bandeau-2 and bandeau-3, then change the .png paths in Bandeau.jsx to .webp.
- **Rule:** CNUMR: image format and size (RGESN images criterion)
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🔴 Critical) — Confirmed: the three PNGs (3.12, 3.84, 3.81 MB, 1920×800) are all mounted as img in Bandeau.jsx with no lazy loading, so about 7.6 MB of hidden slides load on every visit; the CSS fixes height at 360px.

### GREEN-02 · 🔴 Critical · Banner downloads three 3–3.8 MB PNGs on every visit

- **Extract** · [`src/components/Bandeau.jsx:20`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Bandeau.jsx#L20)

  ```jsx
  <img key={image.src} src={image.src} className={i === courant ? "visible" : "cachee"} />
  ```
- **Finding:** All three banner images (3.12, 3.84 and 3.81 MB, about 10.8 MB) are mounted and downloaded at page load, though only one is visible. Also lines 19 and 21 (map). Each visit wastes about 7 MB.
- **Fix:**

  ```jsx
  <img key={IMAGES[courant].src} src={IMAGES[courant].src} width="1920" height="800" alt="" className="visible" />
  ```

  Replace the map at lines 19-21 with this. Point IMAGES to resized .webp files; the fade between slides is lost.
- **Rule:** CNUMR: image weight and lazy loading (RGESN images criterion)
- **Verification:** confirmed by review — The three PNGs are 3.12, 3.84 and 3.81 MB at 1920×800 (list_files), and all three img elements with src are mounted at load with no loading="lazy", so about 7 MB of hidden images is downloaded per visit.

### GREEN-03 · 🔴 Critical · Event list refetches on every render: endless request loop

- **Extract** · [`src/components/ListeEvenements.jsx:12`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/ListeEvenements.jsx#L12)

  ```jsx
  api.get("/evenements").then((reponse) => setEvenements(reponse.data));
  ```
- **Finding:** The useEffect has no dependency array, so each render calls /evenements and stores a new array, which renders again. Every visitor triggers an endless request loop, plus one extra call per favourite click (line 13 closes the effect).
- **Fix:**

  ```jsx
  useEffect(() => {
    api.get("/evenements").then((reponse) => setEvenements(reponse.data));
  }, []);
  ```

  Adds the empty dependency array so the list is fetched once on mount.
- **Rule:** CNUMR: avoid repeated network requests (RGESN network criterion)
- **Verification:** confirmed by review — useEffect at line 11-13 has no dependency array; each response sets a new array, which re-renders and re-runs the effect, so requests repeat indefinitely.

### GREEN-04 · 🟠 Major · Container runs the Vite dev server instead of the built site

- **Extract** · [`Dockerfile:8`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/Dockerfile#L8)

  ```dockerfile
  CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
  ```
- **Finding:** The dev server serves unminified modules, source maps and hot-reload code, and keeps a Node process busy. Production should serve the static dist/ build instead.
- **Fix:**

  ```dockerfile
  FROM node:18-alpine AS build
  WORKDIR /app
  COPY package*.json ./
  RUN npm install
  COPY . .
  RUN npm run build

  FROM nginx:alpine
  COPY --from=build /app/dist /usr/share/nginx/html
  EXPOSE 80
  CMD ["nginx", "-g", "daemon off;"]
  ```

  Use with the nginx final stage from the multi-stage Dockerfile fix (line 1). EXPOSE should then be 80.

  > ⚠️ **New dependency:** this fix adds `nginx` to the project.
- **Rule:** CNUMR: production build delivery (RGESN delivery criterion)
- **Verification:** confirmed by review — Line 8 runs the dev server in the final image; the proposed single CMD line is incomplete because node:latest has no nginx, so a full multi-stage build is needed.

### GREEN-05 · 🟠 Major · Three tracking scripts loaded on every page but never called

- **Extract** · [`index.html:8`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/index.html#L8)

  ```html
  <script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>
  ```
- **Finding:** Google Tag Manager, Hotjar and Facebook Pixel are loaded synchronously in the head (also lines 9 and 10). No code calls gtag, hotjar or fbq. They block rendering and add three external requests for nothing.
- **Fix:** Delete lines 8 to 10. If analytics is needed, add async and load it after consent.
- **Rule:** CNUMR: limit third-party scripts (RGESN third-party criterion)
- **Verification:** confirmed by review — Search finds no gtag, hotjar or fbq calls anywhere in the repo, yet lines 8-10 load three synchronous external scripts in the head.

### GREEN-06 · 🟠 Major · jQuery loaded for a single scroll animation

- **Extract** · [`src/App.jsx:2`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L2)

  ```jsx
  import $ from "jquery";
  ```
- **Finding:** jQuery 3.6 (about 87 kB minified) is shipped to every visitor for one call, $.animate at line 20. The browser does this natively.
- **Fix:**

  ```jsx
  window.scrollTo({ top: 0, behavior: "smooth" });
  ```

  Replaces line 20 inside remonter(). Then delete this import and remove jquery from package.json.
- **Rule:** CNUMR: lightweight dependencies (RGESN front-end criterion)
- **Verification:** confirmed by review — jQuery is imported at line 2 and used only for $.animate at line 20 in remonter(); no other use exists in src, and package.json lists jquery 3.6.0 as a dependency.

### GREEN-07 · 🟠 Major · Chart and admin screens bundled into the initial load

- **Extract** · [`src/App.jsx:7`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/App.jsx#L7)

  ```jsx
  import Graphique from "./components/Graphique";
  ```
- **Finding:** chart.js and react-chartjs-2 (via Graphique) and Administration (line 9) are imported eagerly. Every visitor downloads them, though few open the Statistiques or admin views.
- **Fix:**

  ```jsx
  // Ligne 1 : import { useState, lazy, Suspense } from "react";
  const Graphique = lazy(() => import("./components/Graphique"));       // ligne 7
  const Administration = lazy(() => import("./components/Administration")); // ligne 9
  // Lignes 47-48 :
          {vue === "stats" && <Suspense fallback={null}><Graphique /></Suspense>}
          {vue === "admin" && <Suspense fallback={null}><Administration /></Suspense>}
  ```

  Import lazy from react, do the same for Administration, and wrap both views in Suspense (App.jsx lines 47-48).
- **Rule:** CNUMR: load only what the page needs (RGESN front-end criterion)
- **Verification:** confirmed by review — Graphique (chart.js, react-chartjs-2) and Administration are imported eagerly at lines 7 and 9 with no lazy or Suspense anywhere in the repo; the one-line fix alone would break rendering without Suspense.

### GREEN-08 · 🟠 Major · Statistics polled every 5 s, even when the tab is hidden

- **Extract** · [`src/components/Graphique.jsx:16`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Graphique.jsx#L16)

  ```jsx
  const minuteur = setInterval(charger, RAFRAICHISSEMENT_MS);
  ```
- **Finding:** The stats endpoint is requested every 5 s for as long as the view is open, with no pause when the tab is hidden. Attendance stats change far more slowly than that.
- **Fix:**

  ```jsx
  const minuteur = setInterval(() => { if (!document.hidden) charger(); }, RAFRAICHISSEMENT_MS);
  ```

  Also set RAFRAICHISSEMENT_MS to 300000 in config.js (line 8): five minutes is enough for these stats.
- **Rule:** CNUMR: polling frequency and background requests
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — The 5-second polling on line 16 runs with no visibility check, which is real waste, but each request returns small JSON, so critical is overstated and major fits.

### GREEN-09 · 🟠 Major · Full Bootstrap CSS shipped for four classes

- **Extract** · [`src/main.jsx:3`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/main.jsx#L3)

  ```jsx
  import "bootstrap/dist/css/bootstrap.css";
  ```
- **Finding:** The whole Bootstrap stylesheet goes into the 335 kB CSS bundle, yet the app only uses .btn, .btn-sm, .btn-danger and .table (Administration.jsx:18 and :36). Most of it is dead CSS on every page.
- **Fix:** Delete this line. Copy the few .btn, .btn-sm, .btn-danger and .table rules you need into app.css.
- **Rule:** CNUMR: remove unused CSS (RGESN front-end criterion)
- **Verification:** confirmed by review — Full bootstrap.css is imported and render-blocking, but the claimed class list is incomplete: App.jsx:39 also uses Bootstrap's "container" class, which the fix note omits.

### GREEN-10 · 🟠 Major · moment with all locales loaded for two date calls

- **Extract** · [`src/main.jsx:6`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/main.jsx#L6)

  ```jsx
  import "moment/min/locales";
  ```
- **Finding:** moment (2.29.1) is used for one locale switch (App.jsx:12) and one date format (ListeEvenements.jsx:32). This line loads every locale into the bundle. Intl does the job natively.
- **Fix:**

  ```jsx
  <p className="date">{new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(evenement.date))}</p>
  ```

  Replaces ListeEvenements.jsx:32. Then delete moment import and locale call in App.jsx (lines 3 and 12) and this line.
- **Rule:** CNUMR: lightweight dependencies (RGESN front-end criterion)
- **Verification:** confirmed by review — Checked: moment is used only at App.jsx:3/12 (locale "fr") and ListeEvenements.jsx:32, and main.jsx:6 loads all locales; the finding is accurate.

### GREEN-11 · 🟡 Minor · CI installs dependencies without any npm cache

- **Extract** · [`.github/workflows/deploy.yml:17`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/.github/workflows/deploy.yml#L17)

  ```yaml
  - uses: actions/setup-node@v3
  ```
- **Finding:** setup-node has no npm cache, so every push downloads all dependencies again. There is also no lockfile, so the install is not reproducible.
- **Fix:**

  ```yaml
  - uses: actions/setup-node@v4
    with:
      node-version: 18
      cache: npm
  ```

  Needs a committed package-lock.json; without it the cache step fails. Then use npm ci instead of npm install.
- **Rule:** CNUMR: cache builds in CI (RGESN delivery criterion)
- **Verification:** confirmed by review — No npm cache is configured and no package-lock.json exists in the repo; the proposed cache: npm would make setup-node fail until a lockfile is committed, which the note acknowledges.

### GREEN-12 · 🟡 Minor · Build output committed to the repository

- **Extract** · [`.gitignore:1`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/.gitignore#L1)

  ```
  node_modules/
  ```
- **Finding:** dist/ is not ignored, so about 17 MB of build output (images, fonts, 3.78 MB source map) sits in git. Every build adds new copies to the history.
- **Fix:**

  ```
  echo "dist/" >> .gitignore
  git rm -r --cached dist
  ```

  Add the line dist/ to .gitignore first, then run this command.
- **Rule:** CNUMR: avoid versioning generated files (RGESN delivery criterion)
- **Verification:** confirmed by review — dist/ is not ignored and holds about 16.8 MB of generated files including a 3.78 MB source map; the size figure checks out. Distinct from SEC-06 as it concerns repository bloat, not secret exposure.

### GREEN-13 · 🟡 Minor · Docker image: full node:latest, devDependencies, no multi-stage build

- **Extract** · [`Dockerfile:1`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/Dockerfile#L1)

  ```dockerfile
  FROM node:latest
  ```
- **Finding:** The unpinned full Node image is used with npm install (devDependencies included) and COPY . . (node_modules, dist and .git too, since there is no .dockerignore). The image is large and changes without warning.
- **Fix:**

  ```dockerfile
  FROM node:18-alpine AS build
  WORKDIR /app
  COPY package*.json ./
  RUN npm install
  COPY . .
  RUN npm run build

  FROM nginx:alpine
  COPY --from=build /app/dist /usr/share/nginx/html
  ```

  Build in the first stage, serve dist/ from a small image. Add a .dockerignore listing node_modules, dist and .git.

  > ⚠️ **New dependency:** this fix adds `nginx` to the project.
- **Rule:** CNUMR: lightweight containers and images (RGESN hosting criterion)
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Line 1 uses full node:latest and the Dockerfile is single-stage with npm install and no .dockerignore, so the image is bloated; the unpinned-tag part duplicates SEC-17, and the impact is one-time image size rather than per-visit waste.

### GREEN-14 · 🟡 Minor · Three font families with nine Poppins weights requested

- **Extract** · [`index.html:7`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/index.html#L7)

  ```html
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&family=Merriweather:wght@300;400;700;900&family=Caveat&display=swap" />
  ```
- **Finding:** The request lists 14 font variants. The CSS uses Poppins for body text and Merriweather for headings, so most weights are never needed. Each extra variant adds to the Google Fonts request.
- **Fix:**

  ```html
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;700&family=Merriweather:wght@400;700&family=Caveat&display=swap" />
  ```

  Keeps only weights 400 and 700. Check the weights actually used in the rendered page before deploying.
- **Rule:** CNUMR: limit web fonts and weights (RGESN fonts criterion)
- **Verification:** confirmed by review — The CSS sets no font-weight anywhere, so only default weights (400, and 700 for headings and bold) are used; the 14-variant request is wasteful.

### GREEN-15 · 🟡 Minor · Full axios client used for two calls

- **Extract** · [`src/api.js:1`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/api.js#L1)

  ```js
  import axios from "axios";
  ```
- **Finding:** axios is bundled to serve axios.create and two interceptors. A short fetch wrapper covers the same needs. Callers would then use the returned JSON directly.
- **Fix:**

  ```js
  export async function appeler(chemin, { methode = "GET", corps } = {}) {
    const jeton = localStorage.getItem("jeton");
    const entetes = { "Content-Type": "application/json" };
    if (jeton) entetes.Authorization = "Bea****" + jeton;
    const reponse = await fetch(API_URL + chemin, { method: methode, headers: entetes, body: corps && JSON.stringify(corps) });
    if (!reponse.ok) throw new Error(reponse.status);
    if (reponse.status === 204) return null;
    return reponse.json();
  }
  ```

  Replaces axios here; adminApi and the callers in Connexion, Graphique, ListeEvenements and Administration must be updated too.
- **Rule:** CNUMR: lightweight dependencies (RGESN front-end criterion)
- **Verification:** confirmed by review — axios 0.21.1 (package.json line 13) is used only in api.js for two instances and about five callers use r.data; a lighter fetch wrapper is a valid minor green IT point, but the proposed wrapper crashes on empty (204) bodies.

### GREEN-16 · 🟡 Minor · Banner rotates on an endless 3 s timer

- **Extract** · [`src/components/Bandeau.jsx:13`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/Bandeau.jsx#L13)

  ```jsx
  const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);
  ```
- **Finding:** The carousel re-renders every 3 s and keeps running while the tab is hidden. Pausing it in the background saves CPU and battery.
- **Fix:**

  ```jsx
  const minuteur = setInterval(() => { if (!document.hidden) setCourant((c) => (c + 1) % IMAGES.length); }, 3000);
  ```

  Pauses rotation while the tab is hidden. A static banner would remove the timer entirely.
- **Rule:** CNUMR: limit permanent animations (RGESN front-end criterion)
- **Verification:** confirmed by review — The endless 3 s setInterval at line 13 runs regardless of tab visibility, as stated; impact is small (one state update every 3 s, and browsers throttle background timers), so minor. The document.hidden fix is valid.

### GREEN-17 · 🟡 Minor · Full lodash imported for three helpers

- **Extract** · [`src/components/ListeEvenements.jsx:2`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/ListeEvenements.jsx#L2)

  ```jsx
  import _ from "lodash";
  ```
- **Finding:** The whole lodash library is bundled for _.orderBy, _.filter and _.xor (lines 15, 16, 22). Native Array methods do the same and need no dependency.
- **Fix:**

  ```jsx
  import { useEffect, useState } from "react";
  import moment from "moment";
  import api from "../api";
  import BoutonIcone from "./BoutonIcone";

  export default function ListeEvenements({ categorie }) {
    const [evenements, setEvenements] = useState([]);
    const [favoris, setFavoris] = useState([]);

    useEffect(() => {
      api.get("/evenements").then((reponse) => setEvenements(reponse.data));
    });

    const visibles = evenements
      .filter((e) => !categorie || e.categorie === categorie)
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    function basculerFavori(id) {
      setFavoris(favoris.includes(id) ? favoris.filter((f) => f !== id) : [...favoris, id]);
    }
  ```

  Replaces lines 15-19. Line 22 becomes: setFavoris(favoris.includes(id) ? favoris.filter((f) => f !== id) : [...favoris, id]);
- **Rule:** CNUMR: lightweight dependencies (RGESN front-end criterion)
- **Verification:** confirmed by review — Default import of full lodash on line 2 is used only for orderBy, filter and xor; the proposed snippet leaves the import in place, so the corrected block removes it.

### GREEN-18 · 🟡 Minor · Event posters loaded eagerly with no size or lazy loading

- **Extract** · [`src/components/ListeEvenements.jsx:29`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/components/ListeEvenements.jsx#L29)

  ```jsx
  <img src={evenement.affiche} className="affiche" />
  ```
- **Finding:** Every poster in the list downloads at page load, including those far below the fold. No width or height is set, so the layout shifts as images arrive.
- **Fix:**

  ```jsx
  <img src={evenement.affiche} className="affiche" loading="lazy" width="160" />
  ```

  160 matches the .affiche width in app.css. Add height from the real poster ratio if it is known.
- **Rule:** CNUMR: lazy loading of images (RGESN images criterion)
- **Verification:** confirmed by review — Line 29 img has no loading attribute or dimensions; app.css sets .affiche width to 160px, so the proposed width matches.

### GREEN-19 · 🟡 Minor · Bootstrap JavaScript loaded with no component using it

- **Extract** · [`src/main.jsx:4`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/main.jsx#L4)

  ```jsx
  import "bootstrap";
  ```
- **Finding:** Bootstrap's JS bundle (with its Popper dependency) is loaded, but no data-bs-* attribute or Bootstrap component is used in src/. This is dead JavaScript on every page.
- **Fix:** Delete this line. Bootstrap is only used for CSS here.
- **Rule:** CNUMR: remove unused JavaScript (RGESN front-end criterion)
- **Verification:** confirmed by review — Searched src and the whole repo: no data-bs-* attribute or Bootstrap JS component is used, so the bootstrap JS bundle with Popper is dead code.

### GREEN-20 · 🟡 Minor · Full Font Awesome library loaded for about five icons

- **Extract** · [`src/main.jsx:5`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/main.jsx#L5)

  ```jsx
  import "@fortawesome/fontawesome-free/css/all.css";
  ```
- **Finding:** all.css pulls in four font families, including brands and v4 shims, for about five icons (arrow-up, heart, chevron-down, trash). The solid font alone is 152.8 kB (woff2). Only solid and regular are needed.
- **Fix:**

  ```jsx
  import "@fortawesome/fontawesome-free/css/fontawesome.css";
  import "@fortawesome/fontawesome-free/css/solid.css";
  import "@fortawesome/fontawesome-free/css/regular.css";
  ```

  Drops brands and v4 shims. Replacing the five icons with inline SVG would remove the font entirely.
- **Rule:** CNUMR: icon fonts loaded in full (RGESN fonts criterion)
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — Brands and v4 CSS are unused (no fa-brands/fab found), but browsers fetch @font-face files only when used, so the real waste is small CSS and dist files; the solid font is needed anyway.

### GREEN-21 · 🟡 Minor · Infinite pulse animation on every icon button

- **Extract** · [`src/styles/app.css:115`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/src/styles/app.css#L115)

  ```css
  animation: pulsation 1.5s infinite;
  ```
- **Finding:** Every .bouton-icone (one heart per event card, plus the back-to-top arrow) pulses forever. The browser keeps repainting while the page is idle.
- **Fix:**

  ```css
  animation: pulsation 1.5s 2;
  ```

  Runs two cycles and stops. Also add a prefers-reduced-motion rule.
- **Rule:** CNUMR: limit permanent animations (RGESN front-end criterion)
- **Verification:** confirmed by review — The infinite pulsation on .bouton-icone (line 115) is real; it is a distinct Green IT concern from the accessibility finding A11Y-24, so not a duplicate, and its impact is small.

### GREEN-22 · 🟡 Minor · Source maps built and published with the site

- **Extract** · [`vite.config.js:11`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/vite.config.js#L11)

  ```js
  sourcemap: true,
  ```
- **Finding:** A 3.78 MB .map file is built into dist/. deploy.yml uploads every file in dist/, so it reaches production. Browsers do not need it on each visit.
- **Fix:**

  ```js
  sourcemap: false,
  ```

  Stops the .map file being built and uploaded. Keep maps only for error tracking, outside the public site.
- **Rule:** CNUMR: minified and light delivery of assets (RGESN delivery criterion)
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — The 3.78 MB .map is built and uploaded to production by deploy.yml, but browsers only fetch it when DevTools is open, so the waste is storage/transfer rather than per-visit; major is overstated.

### GREEN-23 · 🟡 Minor · Bundle size warning raised to 5000 kB

- **Extract** · [`vite.config.js:12`](https://github.com/RoxaneGall/audit-04-spa-react/blob/0ffb5e54cfc6f98e36068d644d8202997bd12cc0/vite.config.js#L12)

  ```js
  chunkSizeWarningLimit: 5000,
  ```
- **Finding:** The limit hides Vite's size warning for a 949.9 kB JavaScript bundle. Nobody gets alerted when the bundle keeps growing.
- **Fix:**

  ```js
  chunkSizeWarningLimit: 500,
  ```

  Restores the default warning so large chunks show up in the build output.
- **Rule:** CNUMR: keep bundles small (RGESN front-end criterion)
- **Verification:** confirmed by review — Line 12 sets chunkSizeWarningLimit to 5000, suppressing Vite's default 500 kB warning for the 949.9 kB index bundle in dist/assets; the impact is a low-severity build-hygiene deviation.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Accessibility | White banner caption over photos with no overlay | `src/styles/app.css:68` | Contrast over the banner photos cannot be determined from the code; the 1.00:1 figure assumes a white background, and the finding itself requires measuring the rendered images. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.

- gitleaks did not run: gitleaks is not installed on this machine.

### Agent summaries

<details><summary>Accessibility</summary>

I recorded 25 findings on the accessibility axis. Two of them are critical: the view tabs and the category filter cannot be used from the keyboard.

**What I examined**
- Every source file for this axis: `index.html`, `src/App.jsx`, `src/main.jsx`, all components in `src/components/`, `src/config.js`, `src/api.js` and `src/styles/app.css`.
- The logo SVG, to choose its alt text.
- `dist/index.html` only as a check. It is generated from `index.html`, so I did not report it separately. It has the same missing `lang`.
- I checked the three pre-scan contrast pairs by hand. `.pied` (1.85:1) and `.date, .lieu` (2.50:1) are confirmed on their real backgrounds. `.bandeau-texte` is reported because the caption sits on photos with no overlay. Its contrast depends on the photo pixels, so it still needs measuring in a browser.
- I also checked the chart bar colours against white. The lightest is about 1.15:1 and the darkest tested, `#a0c5e3`, is about 1.81:1. All five fail 3:1.
- The pre-scan's "landmarks: none" and "0 h1" for `index.html` are false positives. `App.jsx` renders the `<main>` and an `<h1>` in the agenda view. I reported only the missing `<h1>` in the stats and admin views.

**What I could not verify without running the app in a browser**
- Whether the banner photos are light or dark behind the white caption, which sets its real contrast.
- Whether the focus ring on the blue header is visible after the proposed fix.
- Whether the chart's own animation on each 5-second refresh is noticeable in practice.
- Focus behaviour after tab switches and the category menu, which depends on the rendered DOM.
- The `fix_note` on the login-error finding contains `&lt;label&gt;` written as entities. Read it as `<label>`.

**Out of scope, for the other agents**
- `src/components/ListeEvenements.jsx` calls `useEffect` with no dependency array, so it refetches after every render. It is likely an endless request loop. This is a performance and Green IT issue, not accessibility.
- `src/config.js` has a hard-coded admin token and `src/App.jsx` loads Hotjar, Facebook and Google Analytics before consent. These are security and privacy issues.

</details>

<details><summary>Security</summary>

I reported 22 findings on the security axis: 2 critical in the admin token, 2 critical in the CI pipeline, and the rest major or minor.

**What I examined**
- Every source file on the security axis: `src/config.js`, `src/api.js`, `src/App.jsx`, `Connexion.jsx`, `Administration.jsx`, `ListeEvenements.jsx`, `Graphique.jsx`, `Bandeau.jsx`, `FiltreCategorie.jsx`, `main.jsx`, `index.html`, `vite.config.js`, `package.json`, `Dockerfile`, `.github/workflows/deploy.yml`, `.gitignore`, `.gitattributes`, and `README.md`.
- Generated files: I did not read them line by line. I searched them to confirm that the admin token is in `dist/assets/index-B_TXm7Th.js`. The source map is published by the CI, and I reported it from the config, not from its content.
- A pattern search for secrets, `eval`, `innerHTML`, `localStorage` and `console.log`. Nothing new turned up beyond the findings above.

**Main risks**
- The admin JWT is hardcoded in `src/config.js`, sent by the browser on every admin call, and visible in the bundle. The admin check is client-side only. Access to admin data depends on the server, which I cannot see.
- The CI runs on `pull_request_target`, checks out the PR code, and deploys it to production with the FTP secrets. It also echoes the FTP credentials and sends them over plain `ftp://`.
- `ListeEvenements.jsx` renders event descriptions as raw HTML, which is a stored XSS risk.

**Not verified (needs running the code or the server)**
- Whether the API checks roles on `/admin`, and whether the admin token is still valid.
- Whether an outside party can write event descriptions. The XSS severity depends on this.
- Whether the FTP password already appears in past CI logs.
- Real exposure of the npm audit findings: I used the inventory's results and did not run `npm audit` myself. gitleaks was not run.
- The CI uploads the source map and the build output to the public host. Whether the host serves them as static files is also unverified.

**Outside my axis, for the other agents**
- `ListeEvenements.jsx` line 12: `useEffect` has no dependency array, so the events are fetched again after every render. This is a performance problem.
- The README says "ne pas déployer", yet the CI deploys to a live FTP host.
- Hotjar, Facebook and Google tags load on every visit, which raises a privacy question.

</details>

<details><summary>Green IT</summary>

The audit is done: 23 findings (3 critical, 10 major, 10 minor), all on the front-end, the build and the delivery files. The repository has no server code, so there are no query or N+1 findings.

**What I examined:** every source file under `src/`, `index.html`, `package.json`, `vite.config.js`, `Dockerfile`, the deploy workflow, `app.css` and `.gitignore`. The image weights and the bundle and font sizes come from the inventory. I searched for calls to the tracker APIs, Bootstrap data attributes and timers to confirm the unused-code findings.

**Most important findings:**
- `ListeEvenements.jsx:12`: the effect has no dependency array, so it refetches on every render and loops endlessly. This is inferred from the code and should be confirmed in a browser.
- `Bandeau.jsx:20`: all three banner PNGs (about 10.8 MB) are downloaded on every visit, though only one is shown at a time.
- `Graphique.jsx:16`: the stats are polled every 5 s with no pause when the tab is hidden.

**Good practices already in place:** both timers are cleared on unmount, the logo is a 271 B SVG, the Google Fonts URL uses `display=swap`, and the banner uses `object-fit: cover`.

**Not verified, needs a browser or the hosting setup:**
- Whether the event list loop really fires, and how many requests it makes.
- Whether the banner PNGs are photos (PNG versus WebP or AVIF) and the real display width. The 360 px height comes from CSS.
- Gzip or Brotli and HTTP cache headers on the host, since the repo has no server config.
- The actual share of each library in the 950 kB bundle, and how many event or registration records the API returns (no pagination in the client).
- The `rule` values use theme names (for example "CNUMR: image weight and lazy loading"), not official numbers. I did not check the numbering against the RGESN or CNUMR texts, so the references need checking.
- Security issues found in passing (the admin token in `config.js`, the tracking scripts' privacy impact, the Docker dev server exposing sources) are left to the other axes.

</details>

### Cost of the audit

109 model requests in 342 s: 1,143,648 input tokens (including 754,970 read from the cache) and 209,985 output tokens.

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
- src/components/Bandeau.jsx:13 — content updated automatically — setInterval runs every 3 s: if it moves or changes visible content (carousel, scores, list, status), users need a control to pause, stop or hide it (WCAG 2.2.2), and the changes must not steal focus; check such a control exists
- src/components/Bandeau.jsx:20 — img without alt — <img src="image.src"> has no alt attribute
- src/components/BoutonIcone.jsx:3 — button without accessible name — <button> has no text, no image alt and no aria-label
- src/components/Connexion.jsx:37 — form field without label — <input type="email" name="?"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "E-mail")
- src/components/Connexion.jsx:44 — form field without label — <input type="pas*****" name="?"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Mot*********")
- src/components/FiltreCategorie.jsx:14 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- src/components/FiltreCategorie.jsx:19 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- src/components/FiltreCategorie.jsx:21 — clickable non-interactive element — <div onclick> without role and tabindex: not reachable or usable with the keyboard
- src/components/Graphique.jsx:16 — content updated automatically — setInterval runs every 5 s: if it moves or changes visible content (carousel, scores, list, status), users need a control to pause, stop or hide it (WCAG 2.2.2), and the changes must not steal focus; check such a control exists
- src/components/Graphique.jsx:41 — chart without text alternative — <Bar> draws a chart in a canvas with no aria-label, no role="img" and no fallback content: screen reader users get none of its data, add a summary or a data table; its series colors #e8f1fb, #d6e6f5, #c4dbef, #b2d0e9, #a0c5e3 are below 3:1 against white (WCAG 1.4.11)
- src/components/ListeEvenements.jsx:29 — img without alt — <img src="evenement.affiche"> has no alt attribute
- src/styles/app.css:15 — focus indicator removed — "*:focus" sets outline: none !important (the same rule declares another style: check it is a visible replacement)
- src/styles/app.css:57 — motion without prefers-reduced-motion — 2 CSS transition/animation declaration(s) (src/styles/app.css:57, src/styles/app.css:115) and no @media (prefers-reduced-motion) in the project

### Contrast (WCAG 1.4.3, computed from the declared CSS colors: 4 text/background pair(s) checked)
Failing, background declared in the CSS (reliable):
- src/styles/app.css:130 — ".pied" — text #b0b8c1 on #f4f6f8 (background of the same rule) — 1.85:1, required 4.5:1
Failing if the background is the assumed one: the element has no background of its own, so find in the markup the element it sits on (parent with a background color or an image) before reporting:
- src/styles/app.css:68 — ".bandeau-texte" — text #ffffff on #ffffff (no background declared, browser white) — 1.00:1, required 3:1
- src/styles/app.css:90 — ".date, .lieu" — text #9aa5b1 on #ffffff (no background declared, browser white) — 2.50:1, required 4.5:1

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
- @fortawesome/fontawesome-free: imported at src/main.jsx:5 (uses not counted)
- axios: imported at src/api.js:1 (2 uses)
- bootstrap: imported at src/main.jsx:3 (uses not counted), src/main.jsx:4 (uses not counted)
- chart.js: imported at src/components/Graphique.jsx:2 (uses not counted)
- jquery: imported at src/App.jsx:2 (uses not counted)
- lodash: imported at src/components/ListeEvenements.jsx:2 (3 uses)
- moment: imported at src/App.jsx:3 (1 use), src/components/ListeEvenements.jsx:3 (1 use), src/main.jsx:6 (uses not counted)
- react: imported at src/App.jsx:1 (uses not counted), src/components/Administration.jsx:1 (uses not counted), src/components/Bandeau.jsx:1 (uses not counted), src/components/Connexion.jsx:1 (uses not counted), src/components/FiltreCategorie.jsx:1 (uses not counted), src/components/Graphique.jsx:1 (uses not counted), src/components/ListeEvenements.jsx:1 (uses not counted), src/main.jsx:1 (2 uses)
- react-chartjs-2: imported at src/components/Graphique.jsx:3 (uses not counted)
- react-dom: imported at src/main.jsx:2 (uses not counted)
- @vitejs/plugin-react (dev): imported at vite.config.js:2 (1 use)
- vite (dev): imported at vite.config.js:1 (uses not counted)

### Third-party resources loaded by pages and style sheets
- index.html:7 — https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&family=Merriweather:wght@300;400;700;900&family=Caveat&display=swap
- index.html:8 — https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M
- index.html:9 — https://static.hotjar.example/c/hotjar-3812044.js?sv=6
- index.html:10 — https://connect.facebook.net/fr_FR/fbevents.js

### Server delivery
No Express server detected.

### Periodic timers (setInterval)
- src/components/Bandeau.jsx:13 — setInterval every 3000 ms: const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);
- src/components/Graphique.jsx:16 — setInterval: const minuteur = setInterval(charger, RAFRAICHISSEMENT_MS);

### Images without dimensions, or list images without lazy loading
- src/App.jsx:26 — no width/height: <img src="/img/logo.svg" className="logo" />
- src/components/Bandeau.jsx:20 — no width/height: <img key={image.src} src={image.src} className={i === courant ? "visible" : "cachee"} />
- src/components/ListeEvenements.jsx:29 — no width/height: <img src={evenement.affiche} className="affiche" />
```

</details>
