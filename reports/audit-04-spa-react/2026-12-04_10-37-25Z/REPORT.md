# Audit report — audit-04-spa-react

> Automatic audit on three axes: accessibility, security, green IT.  
> Audited repository: `audit-04-spa-react` (commit `0ffb5e5`) — 40 files.  
> Generated on 2026-12-04 at 10:37 UTC by `claude-haiku-5-5` agents, each finding having been reviewed by a verifier agent.

## Summary

| Axis | 🔴 Critical | 🟠 Major | 🟡 Minor | Total |
|---|---:|---:|---:|---:|
| Accessibility | 2 | 13 | 7 | **22** |
| Security | 4 | 12 | 6 | **22** |
| Green IT | 2 | 6 | 13 | **21** |
| **Total** | **8** | **31** | **26** | **65** |

The repository is in a critical state on all three axes. Security is the most urgent: a non-expiring admin JWT is hardcoded in src/config.js and shipped in the public bundle, admin access is gated only by a role read from localStorage, and the deploy workflow runs untrusted pull request code with production FTP secrets. Accessibility problems block core features, since the Statistiques and Administration views cannot be reached by keyboard, icon-only buttons have no accessible name, and focus is invisible across the app. On Green IT, an endless request loop on the agenda and about 10.8 MB of uncompressed banner PNGs waste bandwidth and CPU on the main page.

**Where to start:**

1. Revoke and rotate the hardcoded admin JWT, remove it from src/config.js and the git history, and stop shipping source maps to production (SEC-04, SEC-02, SEC-16).
2. Replace the pull_request_target trigger in deploy.yml and stop passing or echoing FTP credentials so untrusted pull requests cannot reach production secrets (SEC-01, SEC-05, SEC-06).
3. Enforce the admin role on the server for every /admin request instead of trusting the localStorage role (SEC-03, SEC-13).
4. Add a dependency array to the useEffect in ListeEvenements.jsx so events are fetched once instead of in an endless loop (GREEN-02).
5. Rebuild the view navigation with real buttons, aria-current and a visible focus style, since keyboard users cannot reach the statistics and admin views and no focus indicator exists (A11Y-01, A11Y-13).
6. Give the scroll-to-top and favourite buttons an accessible name and compress or convert the banner PNGs to a web format (A11Y-02, GREEN-01).

**List of findings:**

| Id | Severity | Finding | Location |
|---|---|---|---|
| A11Y-01 | 🔴 Critical | View navigation built from clickable divs: not keyboard accessible, no state exposed | `src/App.jsx:28` |
| A11Y-02 | 🔴 Critical | Icon-only buttons have no accessible name (scroll-to-top and favourite) | `src/components/BoutonIcone.jsx:3` |
| A11Y-03 | 🟠 Major | Page language missing on the <html> element | `index.html:2` |
| A11Y-04 | 🟠 Major | No skip link before the header and navigation | `src/App.jsx:24` |
| A11Y-05 | 🟠 Major | Logo image without alt attribute (meaningful brand image) | `src/App.jsx:26` |
| A11Y-06 | 🟠 Major | Banner carousel advances automatically with no pause control | `src/components/Bandeau.jsx:13` |
| A11Y-07 | 🟠 Major | Decorative banner images have no alt attribute | `src/components/Bandeau.jsx:20` |
| A11Y-08 | 🟠 Major | Login fields labelled only by placeholder; no autocomplete | `src/components/Connexion.jsx:37` |
| A11Y-09 | 🟠 Major | Login error shown only by a red border, with no message and no announcement | `src/components/Connexion.jsx:42` |
| A11Y-10 | 🟠 Major | Category filter built from clickable divs: not keyboard accessible | `src/components/FiltreCategorie.jsx:14` |
| A11Y-11 | 🟠 Major | Statistics chart has no text alternative | `src/components/Graphique.jsx:41` |
| A11Y-12 | 🟠 Major | Event posters have no alt attribute | `src/components/ListeEvenements.jsx:29` |
| A11Y-13 | 🟠 Major | Focus indicator removed on every element | `src/styles/app.css:15` |
| A11Y-14 | 🟠 Major | Event date and place text too light on white cards (2.50:1) | `src/styles/app.css:90` |
| A11Y-15 | 🟠 Major | Footer text too light on the footer background (1.85:1) | `src/styles/app.css:130` |
| A11Y-16 | 🟡 Minor | Generic page title that does not reflect the active view | `index.html:6` |
| A11Y-17 | 🟡 Minor | No h1 on the Statistiques and Administration views | `src/App.jsx:42` |
| A11Y-18 | 🟡 Minor | External link opens a new tab without warning | `src/App.jsx:54` |
| A11Y-19 | 🟡 Minor | Login inputs lack autocomplete attributes on personal data | `src/components/Connexion.jsx:38` |
| A11Y-20 | 🟡 Minor | Chart bars too light to be distinguished from the white background | `src/components/Graphique.jsx:26` |
| A11Y-21 | 🟡 Minor | Favourite toggle exposes its state only through the icon shape | `src/components/ListeEvenements.jsx:35` |
| A11Y-22 | 🟡 Minor | Infinite pulsing animation with no reduced-motion or pause control | `src/styles/app.css:115` |
| SEC-01 | 🔴 Critical | Pull_request_target workflow checks out untrusted PR code and deploys with production secrets | `.github/workflows/deploy.yml:4` |
| SEC-02 | 🔴 Critical | Admin API calls authenticated with a static bearer token held by the browser | `src/api.js:19` |
| SEC-03 | 🔴 Critical | Administration tab gated only by a role read from localStorage | `src/App.jsx:30` |
| SEC-04 | 🔴 Critical | Hardcoded admin JWT committed in source and shipped to every browser | `src/config.js:4` |
| SEC-05 | 🟠 Major | Deploy step echoes FTP credentials and passes the password on the command line | `.github/workflows/deploy.yml:26` |
| SEC-06 | 🟠 Major | FTP deployment uses unencrypted FTP, exposing credentials and content | `.github/workflows/deploy.yml:28` |
| SEC-07 | 🟠 Major | Missing lockfile: dependency versions are not pinned for CI builds | repository |
| SEC-08 | 🟠 Major | Vite dev server exposed on all interfaces in the container image | `Dockerfile:8` |
| SEC-09 | 🟠 Major | Container runs as root with no USER directive | `Dockerfile:8` |
| SEC-10 | 🟠 Major | Third-party scripts loaded without Subresource Integrity | `index.html:8` |
| SEC-11 | 🟠 Major | axios 0.21.1 has known CSRF, SSRF and credential-leak vulnerabilities | `package.json:13` |
| SEC-12 | 🟠 Major | vite 5.4.11 (dev server) has known server.fs.deny bypass and file-read advisories | `package.json:25` |
| SEC-13 | 🟠 Major | Authentication token and user object stored in localStorage | `src/components/Connexion.jsx:13` |
| SEC-14 | 🟠 Major | Unescaped API HTML rendered with dangerouslySetInnerHTML (stored XSS) | `src/components/ListeEvenements.jsx:34` |
| SEC-15 | 🟠 Major | API served over plain HTTP, so logins and bearer tokens travel in clear text | `src/config.js:1` |
| SEC-16 | 🟠 Major | Source maps published to production with the built bundle | `vite.config.js:11` |
| SEC-17 | 🟡 Minor | CI actions pinned to mutable tags and workflow has no permissions block | `.github/workflows/deploy.yml:13` |
| SEC-18 | 🟡 Minor | Unpinned base image node:latest | `Dockerfile:1` |
| SEC-19 | 🟡 Minor | No Content-Security-Policy on a page that loads third-party scripts and renders HTML | `index.html:4` |
| SEC-20 | 🟡 Minor | lodash 4.17.20 has known command injection, ReDoS and prototype pollution vulnerabilities | `package.json:17` |
| SEC-21 | 🟡 Minor | moment 2.29.1 has a known path traversal and ReDoS advisory | `package.json:18` |
| SEC-22 | 🟡 Minor | API responses, including login tokens and registrant data, logged to the browser console | `src/api.js:13` |
| GREEN-01 | 🔴 Critical | Banner loads 10.8 MB of uncompressed PNG, two thirds hidden at first paint | `src/components/Bandeau.jsx:4` |
| GREEN-02 | 🔴 Critical | Infinite request loop: events fetched after every render | `src/components/ListeEvenements.jsx:11` |
| GREEN-03 | 🟠 Major | Build artefacts and duplicated images committed to the repository | `.gitignore:1` |
| GREEN-04 | 🟠 Major | Heavy image: full node:latest, devDependencies installed, whole repo copied | `Dockerfile:1` |
| GREEN-05 | 🟠 Major | Three third-party trackers loaded synchronously in the head | `index.html:8` |
| GREEN-06 | 🟠 Major | Statistics refreshed every 5 seconds | `src/components/Graphique.jsx:16` |
| GREEN-07 | 🟠 Major | Full Bootstrap CSS and JS loaded for three classes | `src/main.jsx:3` |
| GREEN-08 | 🟠 Major | Entire moment locale set bundled for one French date format | `src/main.jsx:6` |
| GREEN-09 | 🟡 Minor | CI reinstalls dependencies on every run with no cache or lockfile | `.github/workflows/deploy.yml:21` |
| GREEN-10 | 🟡 Minor | Full Google Fonts request for three families, many unused weights | `index.html:7` |
| GREEN-11 | 🟡 Minor | Every API response payload logged to the console | `src/api.js:13` |
| GREEN-12 | 🟡 Minor | jQuery (whole library) loaded for a single scroll animation | `src/App.jsx:2` |
| GREEN-13 | 🟡 Minor | All registrations loaded without pagination and kept in full | `src/components/Administration.jsx:8` |
| GREEN-14 | 🟡 Minor | Banner carousel auto-plays on a 3-second timer | `src/components/Bandeau.jsx:13` |
| GREEN-15 | 🟡 Minor | Chart.js registers every chart component for a single bar chart | `src/components/Graphique.jsx:7` |
| GREEN-16 | 🟡 Minor | Lodash imported whole for three array helpers | `src/components/ListeEvenements.jsx:2` |
| GREEN-17 | 🟡 Minor | Events list fetched in full with no pagination, filtered in memory | `src/components/ListeEvenements.jsx:12` |
| GREEN-18 | 🟡 Minor | Event posters loaded eagerly, no lazy loading or dimensions | `src/components/ListeEvenements.jsx:29` |
| GREEN-19 | 🟡 Minor | Complete Font Awesome library imported for five icons | `src/main.jsx:5` |
| GREEN-20 | 🟡 Minor | Source maps shipped to production (3.78 MB) | `vite.config.js:11` |
| GREEN-21 | 🟡 Minor | Chunk size warning disabled to hide an oversized bundle | `vite.config.js:12` |

## Accessibility — 22 findings

### A11Y-01 · 🔴 Critical · View navigation built from clickable divs: not keyboard accessible, no state exposed

- **Where:** `src/App.jsx:28`
- **Rule:** RGAA 7.3; WCAG 2.1.1, 4.1.2
- **Finding:** The three navigation items "Agenda", "Statistiques" (line 29) and "Administration" (line 31) are <div onClick> elements with no role, no tabindex and no key handler. Keyboard and screen reader users cannot reach or activate the Statistiques and Administration views at all, which blocks the statistics and admin features. The active view is shown only by a yellow border (.onglet.actif), with no aria-current. The pre-scan reports lines 28, 29 and 31; this is one problem in the nav block.
- **Extract:**

  ```
  <div className={vue === "agenda" ? "onglet actif" : "onglet"} onClick={() => setVue("agenda")}>Agenda</div>
  ```
- **Fix:** Use real buttons (or links) inside the nav and expose the state: <button type="button" className={vue === "agenda" ? "onglet actif" : "onglet"} aria-current={vue === "agenda" ? "page" : undefined} onClick={() => setVue("agenda")}>Agenda</button>, and the same for the other two items.
- **Verification:** confirmed by review — The nav items at lines 28, 29 and 31 are plain div elements with onClick only, with no role, tabindex, key handler or aria-current, so the Statistiques and Administration views cannot be reached by keyboard or announced by screen readers.

### A11Y-02 · 🔴 Critical · Icon-only buttons have no accessible name (scroll-to-top and favourite)

- **Where:** `src/components/BoutonIcone.jsx:3`
- **Rule:** RGAA 11.9; WCAG 4.1.2
- **Finding:** BoutonIcone renders a button whose only content is a Font Awesome <i> element with no text, no aria-label and no title. It is used for the scroll-to-top button (App.jsx:58) and for the favourite toggle on each event (ListeEvenements.jsx:35). Screen reader users hear an unnamed button and cannot tell what it does, so the favourite feature cannot be used. The pre-scan reports this component (line 3); the other pre-scan items about App.jsx:58 and ListeEvenements.jsx:35 (a <boutonicone> with onclick) are false positives: this is a real <button>, which is keyboard operable.
- **Extract:**

  ```
  <button type="button" className="bouton-icone" onClick={onClick}>
  ```
- **Fix:** Add a required label prop and use it: export default function BoutonIcone({ icone, onClick, libelle }) { return <button type="button" className="bouton-icone" aria-label={libelle} onClick={onClick}><i className={"fa " + icone} aria-hidden="true"></i></button>; }, and pass libelle="Remonter en haut de page" in App.jsx and libelle="Ajouter aux favoris" or "Retirer des favoris" in ListeEvenements.jsx.
- **Verification:** confirmed by review — BoutonIcone.jsx renders a <button> whose only content is an empty <i className="fa ..."> element, with no aria-label, title or visually hidden text; a repository-wide search finds no aria-label, sr-only, visually-hidden or title= anywhere. It is used for the scroll-to-top button (App.jsx:58) and the favourite toggle (ListeEvenements.jsx:35), so the favourite feature, which is essential content, is unnamed for screen reader users. The extract matches line 3 exactly.

### A11Y-03 · 🟠 Major · Page language missing on the <html> element

- **Where:** `index.html:2`
- **Rule:** RGAA 8.3; WCAG 3.1.1
- **Finding:** The <html> element has no lang attribute, although the whole interface is in French. Screen readers cannot select the right voice and pronunciation rules, and the page language is not known for translation and text-to-speech. The pre-scan reports the same thing (index.html:2).
- **Extract:**

  ```
  <html>
  ```
- **Fix:** Write <html lang="fr"> on the first line of the document.
- **Verification:** confirmed by review — Line 2 is a bare "<html>" with no lang attribute, and no other file sets the language, while the interface is in French. The finding is accurate and the major severity is appropriate.

### A11Y-04 · 🟠 Major · No skip link before the header and navigation

- **Where:** `src/App.jsx:24`
- **Rule:** RGAA 12.7; WCAG 2.4.1
- **Finding:** The page starts with a header that holds the view navigation and the login form (email, password, submit). No skip link to the main content exists, so keyboard users must tab through all of these controls on every page load. The pre-scan confirms that there is no skip link as the first link.
- **Extract:**

  ```
  <div className="app">
  ```
- **Fix:** Add as the first child of the .app div: <a href="#contenu" className="lien-evitement">Aller au contenu</a>, and set id="contenu" on <main className="container" id="contenu">. Add a CSS rule that shows the link when it has focus (.lien-evitement:not(:focus) visually hidden).
- **Verification:** confirmed by review — The render starts directly with the div.app, header, and nav; a search of src/ finds no "skip" link or anchor to the main content, so keyboard users must tab through the navigation and login form on each load.

### A11Y-05 · 🟠 Major · Logo image without alt attribute (meaningful brand image)

- **Where:** `src/App.jsx:26`
- **Rule:** RGAA 1.1; WCAG 1.1.1
- **Finding:** The logo is an informative image: public/img/logo.svg contains the text "Assos" and identifies the site. Without an alt attribute, screen readers read the file name ("logo.svg") or nothing. The pre-scan confirms the missing alt.
- **Extract:**

  ```
  <img src="/img/logo.svg" className="logo" />
  ```
- **Fix:** Write <img src="/img/logo.svg" className="logo" alt="Agenda des assos" /> (or alt="Assos" if the logo is treated as the site name).
- **Verification:** confirmed by review — The img at line 26 has src="/img/logo.svg" and no alt attribute, and no alt is provided elsewhere for it; the logo is an informative brand image.

### A11Y-06 · 🟠 Major · Banner carousel advances automatically with no pause control

- **Where:** `src/components/Bandeau.jsx:13`
- **Rule:** RGAA 13.1; WCAG 2.2.2
- **Finding:** The banner changes its image and its text (p.bandeau-texte) every 3 seconds, starting on its own, for as long as the page is open. There is no button to pause, stop or hide it, and no way to keep one message still long enough to read it. Users with reading or attention difficulties, or who use a screen magnifier, cannot control this moving content.
- **Extract:**

  ```
  const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);
  ```
- **Fix:** Add a visible pause/play button before the carousel (labelled "Mettre en pause le bandeau" / "Reprendre le défilement", with aria-pressed or a label change), and stop the interval while paused. Also stop the rotation when the user prefers reduced motion: window.matchMedia("(prefers-reduced-motion: reduce)").matches.
- **Verification:** confirmed by review — The setInterval at line 13 advances the banner every 3 seconds with no start, pause, or stop control anywhere in Bandeau.jsx, and the text paragraph changes with the image. The moving content runs automatically for as long as the page is open, which matches the WCAG 2.2.2 concern as described.

### A11Y-07 · 🟠 Major · Decorative banner images have no alt attribute

- **Where:** `src/components/Bandeau.jsx:20`
- **Rule:** RGAA 1.2; WCAG 1.1.1
- **Finding:** The three banner images have no alt attribute. Their message is already given in text in p.bandeau-texte (line 22), so the images should be marked as decorative. As written, screen readers announce the file names ("bandeau-1.png", etc.) for each of the three images, which are hidden from sight but still in the accessibility tree (.cachee only sets opacity: 0).
- **Extract:**

  ```
  <img key={image.src} src={image.src} className={i === courant ? "visible" : "cachee"} />
  ```
- **Fix:** Write <img key={image.src} src={image.src} alt="" className={i === courant ? "visible" : "cachee"} />. Optionally add aria-hidden="true" to the hidden (.cachee) images.
- **Verification:** confirmed by review — The img element at line 20 has no alt attribute, and the .bandeau img.cachee rule in app.css only sets opacity: 0, so the hidden images remain in the accessibility tree. The message is duplicated in p.bandeau-texte, so the impact is partial, which keeps the major severity.

### A11Y-08 · 🟠 Major · Login fields labelled only by placeholder; no autocomplete

- **Where:** `src/components/Connexion.jsx:37`
- **Rule:** RGAA 11.1; WCAG 1.3.1, 3.3.2
- **Finding:** The e-mail (line 37) and password (line 44) inputs have no <label>, aria-label or aria-labelledby. Their only name is the placeholder ("E-mail", "Mot de passe"), which disappears as soon as the user types and is not a reliable accessible name. This is confirmed by the pre-scan. The login form is the only way to reach the administration view.
- **Extract:**

  ```
  <input
  ```
- **Fix:** Add visible labels: <label htmlFor="con************">E-mail</label> with <input id="con************" type="email" .../>, and <label htmlFor="con**********">Mot de passe</label> with <input id="con**********" type="pas*****" .../>. Keep the placeholders only as examples, if at all.
- **Verification:** confirmed by review — Both inputs (lines 37-43 and 44-50) have no label, aria-label or aria-labelledby; the only name is the placeholder, and a search of src/ finds no label for them. The admin tab is shown only to logged-in admins (App.jsx:30), so this form is the only entry point to the administration view.

### A11Y-09 · 🟠 Major · Login error shown only by a red border, with no message and no announcement

- **Where:** `src/components/Connexion.jsx:42`
- **Rule:** RGAA 11.10, 3.1; WCAG 3.3.1, 1.4.1
- **Finding:** When the login fails, the catch block (line 17) sets erreur to true, and the only signal is the class "champ invalide" which changes the border colour (.champ.invalide, app.css:123). There is no text explaining the error, no aria-invalid, and no role="alert" or aria-live region, so screen reader users learn nothing and colour-blind users see only a subtle change. The same class is on both fields (line 49 too).
- **Extract:**

  ```
  className={erreur ? "champ invalide" : "champ"}
  ```
- **Fix:** Add a message element with role="alert" (for example <p role="alert" className="erreur">Identifiants incorrects : vérifiez votre e-mail et votre mot de passe.</p>), set aria-invalid={erreur} and aria-describedby="connexion-erreur" on both inputs, and keep the red border only as an addition to the text.
- **Verification:** confirmed by review — On failure, the catch block sets erreur, which only toggles the "champ invalide" class (border colour, app.css:123-125). No error text, aria-invalid, role="alert" or aria-live exists in the file or elsewhere in src/, so the error is conveyed by colour alone. The same className also appears at line 49.

### A11Y-10 · 🟠 Major · Category filter built from clickable divs: not keyboard accessible

- **Where:** `src/components/FiltreCategorie.jsx:14`
- **Rule:** RGAA 7.3, 7.1; WCAG 2.1.1, 4.1.2
- **Finding:** The filter trigger (line 14) and each option (lines 19, 21) are plain divs with onClick, without role, tabindex or key handling. Keyboard users cannot open the category list or pick a category, so the agenda cannot be filtered. The list has no aria-expanded and no listbox or menu role, so the open/closed state is not exposed. The pre-scan lists lines 14, 19 and 21; this is one problem.
- **Extract:**

  ```
  <div className="filtre-bouton" onClick={() => setOuvert(!ouvert)}>
  ```
- **Fix:** Use a native select with a visible label (<label htmlFor="filtre-categorie">Catégorie</label> <select id="filtre-categorie" value={valeur || ""} onChange={(e) => onChange(e.target.value || null)}><option value="">Toutes les catégories</option>{CATEGORIES.map(...)}</select>), or make the trigger a <button aria-expanded={ouvert} aria-haspopup="listbox"> with each option a <button> and Escape to close.
- **Verification:** confirmed by review (severity revised: 🔴 Critical → 🟠 Major) — The trigger (line 14) and options (lines 19 and 21) are plain divs with onClick, with no role, tabIndex, or key handler; a search of the repository finds no keyboard handling for this filter, and the open state is not exposed via aria-expanded. The problem is real, but the agenda content remains visible and reachable without the filter, so the impact is partial rather than blocking; downgraded from critical to major.

### A11Y-11 · 🟠 Major · Statistics chart has no text alternative

- **Where:** `src/components/Graphique.jsx:41`
- **Rule:** RGAA 1.1, 1.6; WCAG 1.1.1
- **Finding:** The attendance chart is a canvas rendered by react-chartjs-2. The canvas has no role="img", no aria-label, no fallback content and no data table, so the only information it gives (participants per category, lines 21 and 25) is invisible to screen reader users. The section has an h2 but no text description of the figures.
- **Extract:**

  ```
  <Bar data={donnees} />
  ```
- **Fix:** Give the chart a text alternative: <Bar data={donnees} options={{ plugins: { ... } }} aria-label="Participants par catégorie" role="img" /> and add a visually hidden table or a list below it with the same values (categorie, participants) for each period.
- **Verification:** confirmed by review — Line 41 renders a bare <Bar /> canvas inside a div with no role, aria-label, fallback text or data table; the only figures (stats.map on lines 21 and 25) are available solely through the canvas. The h2 on line 33 does not describe the values, so the finding holds.

### A11Y-12 · 🟠 Major · Event posters have no alt attribute

- **Where:** `src/components/ListeEvenements.jsx:29`
- **Rule:** RGAA 1.1, 1.2; WCAG 1.1.1
- **Finding:** Each event card has a poster image with no alt attribute. Screen readers read the poster's file name or URL for every card. The event title, date and place are already in text (h3, p.date, p.lieu), so the poster is decorative in this context and should be marked as such. The pre-scan confirms the missing alt.
- **Extract:**

  ```
  <img src={evenement.affiche} className="affiche" />
  ```
- **Fix:** Write <img src={evenement.affiche} alt="" className="affiche" />. If the poster carries information not in the text, use alt="Affiche : {evenement.titre}" with a description of that information.
- **Verification:** confirmed by review — Line 29 renders <img src={evenement.affiche} className="affiche" /> with no alt attribute, and the title, date and place are already present as text in the card. Missing alt on a content image is a clear RGAA/WCAG failure affecting every card.

### A11Y-13 · 🟠 Major · Focus indicator removed on every element

- **Where:** `src/styles/app.css:15`
- **Rule:** RGAA 10.7; WCAG 2.4.7
- **Finding:** The universal rule "*:focus" removes the outline with !important and also the box-shadow (line 16). No other focus style is set anywhere in app.css, so the focused element is not visible for any control: the login fields, the submit button, the navigation, the filter and the favourite buttons. The pre-scan confirms this; box-shadow: none is not a replacement. Keyboard users cannot see where they are.
- **Extract:**

  ```
  outline: none !important;
  ```
- **Fix:** Remove the rule, or replace it with a visible one: *:focus-visible { outline: 3px solid #1d4e89; outline-offset: 2px; } (blue on white: 8.6:1, and on the blue header use outline-color: #ffd23f).
- **Verification:** confirmed by review — Lines 14-17 of app.css set "outline: none !important" and "box-shadow: none !important" on *:focus, which also overrides Bootstrap's focus styles loaded before it (main.jsx imports bootstrap then app.css). No other focus style exists in the repository's CSS, so keyboard focus is invisible on all controls.

### A11Y-14 · 🟠 Major · Event date and place text too light on white cards (2.50:1)

- **Where:** `src/styles/app.css:90`
- **Rule:** RGAA 3.2; WCAG 1.4.3
- **Finding:** .date and .lieu (font-size 0.85rem, normal weight) use #9aa5b1 on the card background (.carte-evenement, background #fff, line 79), which the markup confirms (p.date and p.lieu are inside article.carte-evenement > div.corps). The ratio is 2.50:1, against the 4.5:1 required. The date and place of each event, which are essential information, are hard to read.
- **Extract:**

  ```
  color: #9aa5b1;
  ```
- **Fix:** Use a darker grey, for example color: #5a6470 (about 6.1:1 on white), on lines 90 and the same rule.
- **Verification:** confirmed by review — I recomputed the WCAG relative luminance of #9aa5b1 (about 0.37) against #fff, giving a ratio of about 2.50:1. ListeEvenements.jsx lines 32-33 confirm p.date and p.lieu sit inside article.carte-evenement > div.corps, and the text is 0.85rem, so it fails the 4.5:1 threshold.

### A11Y-15 · 🟠 Major · Footer text too light on the footer background (1.85:1)

- **Where:** `src/styles/app.css:130`
- **Rule:** RGAA 3.2; WCAG 1.4.3
- **Finding:** .pied sets color #b0b8c1 on its own background #f4f6f8 (line 129): 1.85:1, against 4.5:1 required. The footer contains the postal address (App.jsx:52) and the "Annuaire des associations" link (App.jsx:55, which is not blue by default in this design). The pre-scan confirms the ratio.
- **Extract:**

  ```
  color: #b0b8c1;
  ```
- **Fix:** Use a darker text colour on that background, for example color: #4a5563 (about 7:1 on #f4f6f8).
- **Verification:** confirmed by review — I recomputed the contrast of #b0b8c1 on #f4f6f8 as about 1.85:1, and .pied (lines 127-131) applies this colour to the footer paragraphs containing the address, which are inherited by the text. The claim that the link is "not blue by default" is inaccurate, since Bootstrap (loaded in main.jsx) styles links, but the ratio finding on the address text stands.

### A11Y-16 · 🟡 Minor · Generic page title that does not reflect the active view

- **Where:** `index.html:6`
- **Rule:** RGAA 8.5; WCAG 2.4.2
- **Finding:** The title is the same whatever the view. Switching to "Statistiques" or "Administration" in App.jsx (state `vue`, no URL change, no document.title update) leaves the title unchanged, so users of screen readers and tabs cannot tell which view is open.
- **Extract:**

  ```
  <title>Agenda des assos</title>
  ```
- **Fix:** Update the title when the view changes, for example with a useEffect in App.jsx: document.title = "Agenda des assos – " + { agenda: "Agenda", stats: "Statistiques", admin: "Administration" }[vue];
- **Verification:** confirmed by review — App.jsx switches views through the `vue` state (lines 28-31, 40-48) with no URL change, and no document.title assignment exists anywhere in the repository, so the static title stays "Agenda des assos" in every view. Impact is limited, hence minor.

### A11Y-17 · 🟡 Minor · No h1 on the Statistiques and Administration views

- **Where:** `src/App.jsx:42`
- **Rule:** RGAA 9.1; WCAG 1.3.1, 2.4.6
- **Finding:** The only h1 of the application is rendered inside the agenda branch (line 42). When vue is "stats" or "admin", the page has no h1 and starts with an h2 (Graphique.jsx:33, Administration.jsx:17). The pre-scan reports "0 h1" for the page, which is correct for those views. The h1 should be present in every view.
- **Extract:**

  ```
  <h1>Agenda des associations</h1>
  ```
- **Fix:** Move the h1 out of the agenda branch, for example just above the three views: <h1>{{ agenda: "Agenda des associations", stats: "Statistiques", admin: "Administration" }[vue]}</h1>, and keep h2 for the sections inside each view.
- **Verification:** confirmed by review — The only h1 is inside the vue === "agenda" branch (line 42); the stats and admin branches render only Graphique (h2 at line 33) or Administration (h2), and Bandeau contains no h1, so those views have no h1.

### A11Y-18 · 🟡 Minor · External link opens a new tab without warning

- **Where:** `src/App.jsx:54`
- **Rule:** RGAA 13.2; WCAG 3.2.5
- **Finding:** The "Annuaire des associations" link has target="_blank" and its text does not say that it opens a new window. Users may be disoriented when a new tab opens without warning. The rel attribute is correct.
- **Extract:**

  ```
  <a href="https://www.villebrune.example/associations" target="_blank" rel="noopener noreferrer">
  ```
- **Fix:** Add the warning to the link text, for example: Annuaire des associations <span className="visually-hidden">(nouvelle fenêtre)</span> (Bootstrap provides the visually-hidden class). Or add a visible "(s'ouvre dans une nouvelle fenêtre)" hint.
- **Verification:** confirmed by review — The footer link at line 54 has target="_blank" and its visible text "Annuaire des associations" gives no indication that it opens a new window; rel="noopener noreferrer" is present as stated.

### A11Y-19 · 🟡 Minor · Login inputs lack autocomplete attributes on personal data

- **Where:** `src/components/Connexion.jsx:38`
- **Rule:** RGAA 11.13; WCAG 1.3.5
- **Finding:** Neither the e-mail field (line 38) nor the password field (line 45) declares an autocomplete value. Browsers and password managers cannot reliably fill them, which is harder for users with motor or cognitive difficulties.
- **Extract:**

  ```
  type="email"
  ```
- **Fix:** Add autocomplete="email" to the email input and autocomplete="cur************" to the password input.
- **Verification:** confirmed by review — The email input (type="email", line 38) and password input (type="pas*****", line 45) carry no autocomplete attribute, as the file shows. This is a minor deviation from a good practice (input purpose), with limited impact.

### A11Y-20 · 🟡 Minor · Chart bars too light to be distinguished from the white background

- **Where:** `src/components/Graphique.jsx:26`
- **Rule:** RGAA 3.3; WCAG 1.4.11
- **Finding:** The first bar colour #e8f1fb on the white chart background has a contrast ratio of about 1.14:1 (luminance 0.871 against 1.0), and #d6e6f5 is also very light. Bar length carries the data, so the bars must be distinguishable from the background at 3:1. The colours are only identified by their position, and the first bars nearly disappear.
- **Extract:**

  ```
  backgroundColor: ["#e8f1fb", "#d6e6f5", "#c4dbef", "#b2d0e9", "#a0c5e3"],
  ```
- **Fix:** Use darker fills, or add a border to the bars: borderColor: "#1d4e89", borderWidth: 1, with a palette where each colour reaches 3:1 against white, for example ["#1d4e89", "#2d6aa8", "#3f7fbf", "#5a94cf", "#7aa9d8"].
- **Verification:** confirmed by review — The first colour #e8f1fb has a relative luminance of about 0.87, giving roughly 1.14:1 against white, and no border or outline is set on the bars (no borderColor, and no .graphique background or CSS override in app.css). The bars therefore blend into the background, but the impact is limited because the bars are also positionally ordered and labelled by category.

### A11Y-21 · 🟡 Minor · Favourite toggle exposes its state only through the icon shape

- **Where:** `src/components/ListeEvenements.jsx:35`
- **Rule:** WCAG 4.1.2; RGAA 11.9
- **Finding:** The favourite button changes between a solid and a regular heart (line 36) to show whether the event is saved. Nothing in the markup says so: the button has no pressed state (aria-pressed) and no state-dependent name, so a screen reader user cannot tell whether the event is in favourites. Its missing name is reported on BoutonIcone.jsx:3.
- **Extract:**

  ```
  <BoutonIcone
  ```
- **Fix:** Pass a state-dependent label and an aria-pressed value from the component: aria-pressed={favoris.includes(evenement.id)} and libelle={favoris.includes(evenement.id) ? "Retirer des favoris" : "Ajouter aux favoris"}, with the same props forwarded in BoutonIcone.
- **Verification:** confirmed by review — The BoutonIcone at lines 35-38 receives only an icon class that flips between solid and regular heart, and BoutonIcone.jsx renders a plain button with no aria-pressed or aria-label, so the saved state is not exposed. The missing accessible name itself is the root cause in BoutonIcone.jsx and is not re-counted here.

### A11Y-22 · 🟡 Minor · Infinite pulsing animation with no reduced-motion or pause control

- **Where:** `src/styles/app.css:115`
- **Rule:** RGAA 13.1; WCAG 2.2.2, 2.3.3
- **Finding:** Every .bouton-icone (scroll-to-top button and each favourite button) scales up and down forever (pulsation, 1.5 s, infinite). This is moving content starting on its own, which cannot be stopped, and it is ignored when the user has asked for reduced motion. It can distract users with attention or vestibular difficulties.
- **Extract:**

  ```
  animation: pulsation 1.5s infinite;
  ```
- **Fix:** Remove the infinite animation, or disable it for users who prefer reduced motion: @media (prefers-reduced-motion: reduce) { .bouton-icone { animation: none; } }, and limit it to a short run after an action.
- **Verification:** confirmed by review — Line 115 applies an infinite 1.5 s pulsation scale animation to .bouton-icone, used by the scroll-to-top button in App.jsx line 58 (BoutonIcone.jsx line 3), with no prefers-reduced-motion rule or pause control anywhere in the CSS. The impact is limited to a small icon, so minor is the right severity.

## Security — 22 findings

### SEC-01 · 🔴 Critical · Pull_request_target workflow checks out untrusted PR code and deploys with production secrets

- **Where:** `.github/workflows/deploy.yml:4`
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures; OWASP CI/CD Security Top 10 CICD-SEC-4 (Poisoned Pipeline Execution)
- **Finding:** The workflow runs on pull_request_target, checks out the PR head SHA (line 15), then runs npm install, which executes the PR's lifecycle scripts with access to secrets. The deploy step has no branch condition, so a PR, including one from a fork, can run code that reads FTP_PASSWORD or uploads a modified dist/ to the production FTP host.
- **Extract:**

  ```
  pull_request_target:
  ```
- **Fix:** Use the "pull_request" trigger for builds without secrets, and restrict deployment to pushes on main with an explicit condition:
  on:
    push:
      branches: [main]
  jobs:
    build-deploy:
      if: github.event_name == 'push'
      permissions:
        contents: read
- **Verification:** confirmed by review — The workflow triggers on pull_request_target (line 4), checks out github.event.pull_request.head.sha (line 15), runs npm install and npm run build (lines 21-22), then runs the FTP upload step with secrets (lines 26-28) with no branch or fork condition. Secrets are exposed to fork-PR code under pull_request_target, so untrusted code can read them or upload a modified dist/.

### SEC-02 · 🔴 Critical · Admin API calls authenticated with a static bearer token held by the browser

- **Where:** `src/api.js:19`
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Finding:** The administration client sends the embedded admin token on every request to /admin, so privilege comes from a secret any visitor can read rather than from the logged-in user. Through it the page lists all registrants' names, e-mails and phone numbers (Administration.jsx:31-33) and can delete them (Administration.jsx:12). Nothing in the front end ties these requests to the logged-in user.
- **Extract:**

  ```
  headers: { Authorization: "Bea****" + ADMIN_TOKEN },
  ```
- **Fix:** Do not call /admin with a static token from the client. Send the logged-in user's own token and enforce the admin role on the server for each /admin route:
  const adminApi = axios.create({ baseURL: API_URL + "/admin" });
  adminApi.interceptors.request.use((config) => {
    config.headers.Authorization = "Bea****" + localStorage.getItem("jeton");
    return config;
  });
- **Verification:** confirmed by review — Line 19 hardcodes a static ADMIN_TOKEN as a Bearer header on adminApi, and src/config.js line 4 contains the token in clear text, so it ships in the client bundle. Administration.jsx uses adminApi for GET /inscriptions (lists names, e-mails, phones) and DELETE, and the only client-side guard is the role check in App.jsx line 30, which does not protect the endpoint itself.

### SEC-03 · 🔴 Critical · Administration tab gated only by a role read from localStorage

- **Where:** `src/App.jsx:30`
- **Rule:** OWASP A01:2021 – Broken Access Control
- **Finding:** The admin view is shown when utilisateur.role is "admin", and that object is restored from localStorage (App.jsx:16). Any user can set localStorage "utilisateur" to {"role":"admin"} in the browser console and open the Administration view. This is a client-side check only, and the server is not shown to re-check the role on the requests.
- **Extract:**

  ```
  {utilisateur && utilisateur.role === "admin" && (
  ```
- **Fix:** Keep the UI gate as cosmetic only. Enforce the role on the server for every admin endpoint, and do not trust the localStorage role. Re-validate the user with a server call (e.g. GET /auth/moi) on load and use its role for the tab.
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🔴 Critical) — The admin tab is gated only by utilisateur.role read from localStorage, but the Administration view calls adminApi, which sends a hardcoded ADMIN_TOKEN (src/config.js line 4, src/api.js line 19) and lists attendee names, emails and phone numbers. Setting the localStorage role therefore exposes personal data, which is a leak and worse than the stated major impact.

### SEC-04 · 🔴 Critical · Hardcoded admin JWT committed in source and shipped to every browser

- **Where:** `src/config.js:4`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures; OWASP A02:2021 – Cryptographic Failures (secret exposure)
- **Finding:** A long-lived service-account JWT with role "admin" is hardcoded in a tracked source file. It has no "exp" claim, so it never expires, and it is embedded in the public JS bundle (dist/assets/index-B_TXm7Th.js:234) and in the source map (dist/assets/index-B_TXm7Th.js.map), as gitleaks also reports. Anyone who reads the page source or the git history can call the admin API.
- **Extract:**

  ```
  export const ADMIN_TOKEN = "eyJ************";
  ```
- **Fix:** Remove the token from the front end and from git history (rotate it first, since it is already public). Issue short-lived admin tokens only after a real login, and add an "exp" claim. Keep service credentials on the server, never in src/:
  // src/config.js
  export const API_URL = import.meta.env.VITE_API_URL;
  // no ADMIN_TOKEN here
- **Verification:** confirmed by review — src/config.js:4 hardcodes the ADMIN_TOKEN string; its payload decodes to {"sub":"ser**********","role":"admin","iat":1704067200} with no exp claim. It is imported by src/api.js:19 into adminApi, used by Administration.jsx for admin inscription reads and deletes, and the same token string appears in the built bundle dist/assets/index-B_TXm7Th.js (line 234 match), so any visitor can extract it.

### SEC-05 · 🟠 Major · Deploy step echoes FTP credentials and passes the password on the command line

- **Where:** `.github/workflows/deploy.yml:26`
- **Rule:** OWASP A09:2021 – Security Logging and Monitoring Failures (secret in logs); OWASP A07:2021
- **Finding:** The step prints the FTP user and password to the job log. GitHub masks registered secrets, but the masking depends on exact string matching and fails for transformed or partial values. Line 28 also places the password in the curl arguments, where any local user can read it with ps while the upload runs.
- **Extract:**

  ```
  echo "Connexion FTP avec ${{ secrets.FTP_USER }} / ${{ secrets.FTP_PASSWORD }}"
  ```
- **Fix:** Remove the echo, and pass the credentials through environment variables rather than the command line:
          env:
            FTP_USER: ${{ secrets.FTP_USER }}
            FTP_PASSWORD: ${{ secrets.FTP_PASSWORD }}
          run: |
            for f in $(find dist -type f); do
              curl -T "$f" "ftps://ftp.maison-assos.example/www/${f#dist/}" --user "$FTP_USER:$FTP_PASSWORD" --ftp-create-dirs
            done
- **Verification:** confirmed by review — Line 26 explicitly echoes both secrets.FTP_USER and secrets.FTP_PASSWORD into the job log, and line 28 passes the password as a curl --user argument visible in the process list. GitHub masking reduces but does not remove the exposure, so the finding stands at major.

### SEC-06 · 🟠 Major · FTP deployment uses unencrypted FTP, exposing credentials and content

- **Where:** `.github/workflows/deploy.yml:28`
- **Rule:** OWASP A02:2021 – Cryptographic Failures
- **Finding:** The upload uses plain ftp://, so the account name and password travel in clear text and the uploaded files can be altered in transit. An attacker on the network path can capture the production credentials.
- **Extract:**

  ```
  curl -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}" --user "${{ secrets.FTP_USER }}:${{ secrets.FTP_PASSWORD }}" --ftp-create-dirs
  ```
- **Fix:** Use FTP over TLS (ftps://, with --ssl-reqd) or SFTP, and ideally key-based authentication:
  curl -T "$f" "ftps://ftp.maison-assos.example/www/${f#dist/}" --ssl-reqd --user "$FTP_USER:$FTP_PASSWORD" --ftp-create-dirs
- **Verification:** confirmed by review — Line 28 uploads with curl to ftp://ftp.maison-assos.example/..., a plaintext protocol, with no ftps:// or sftp alternative in the file. Credentials and uploaded content can therefore be intercepted or altered on the network path; the impact requires a network-position attacker, so major is appropriate.

### SEC-07 · 🟠 Major · Missing lockfile: dependency versions are not pinned for CI builds

- **Where:** repository as a whole
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures; OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** No package-lock.json is committed, and both the CI workflow (deploy.yml:21) and the Dockerfile (line 5) run npm install. Each build resolves the dependency tree afresh, so the transitive packages that are published (including malicious or vulnerable releases) reach production without review, and the build is not reproducible.
- **Fix:** Generate and commit the lockfile, then install with npm ci in CI and in the Dockerfile:
  npm install --package-lock-only && git add package-lock.json
  # Dockerfile: RUN npm ci
  # deploy.yml: - run: npm ci
- **Verification:** confirmed by review — The file listing shows no package-lock.json (or yarn/pnpm lockfile) anywhere in the repository, and .gitignore does not exclude one. The CI workflow (deploy.yml line 21, which deploys to production over FTP) and the Dockerfile (line 5) both run `npm install`, which resolves transitive dependencies afresh on each build. Direct dependencies are pinned to exact versions in package.json, which only partly mitigates the transitive resolution issue.

### SEC-08 · 🟠 Major · Vite dev server exposed on all interfaces in the container image

- **Where:** `Dockerfile:8`
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Finding:** The image runs the Vite development server on 0.0.0.0:5173 with the source tree copied in (COPY . .). The dev server is not hardened for production, and vite 5.4.11 has a known server.fs.deny bypass (see package.json:25), which can expose arbitrary project files, including any secrets, to the network.
- **Extract:**

  ```
  CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
  ```
- **Fix:** Build the app and serve the static dist/ with a production web server, not the dev server:
  FROM node:20-alpine AS build
  WORKDIR /app
  COPY package*.json ./
  RUN npm ci
  COPY . .
  RUN npm run build
  
  FROM nginx:1.27-alpine
  COPY --from=build /app/dist /usr/share/nginx/html
  EXPOSE 8080
- **Verification:** confirmed by review — The CMD starts the Vite dev server with --host 0.0.0.0 (vite.config.js also sets host: true), EXPOSE 5173 is declared, and COPY . . puts the source tree in the image. package.json pins vite 5.4.11, which predates the published server.fs bypass fix, so the exposure is real; the exploit detail comes from outside the repo.

### SEC-09 · 🟠 Major · Container runs as root with no USER directive

- **Where:** `Dockerfile:8`
- **Rule:** OWASP Docker Security Cheat Sheet – Rule #2 (run as non-root user)
- **Finding:** No USER instruction is set, so the process runs as root in the container. Any code execution through the exposed dev server or a dependency then runs with root privileges inside the container, and the copied source tree is writable by root.
- **Extract:**

  ```
  CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
  ```
- **Fix:** Add a non-root user before CMD (the official node image provides a "node" user):
  USER node
  CMD ["npx", "vite", "preview", "--host", "0.0.0.0", "--port", "8080"]
- **Verification:** confirmed by review — The Dockerfile has no USER instruction (only FROM, WORKDIR, COPY, RUN, EXPOSE, CMD), so the dev server runs as root by default. Impact is conditional on a prior code execution, which keeps it at major.

### SEC-10 · 🟠 Major · Third-party scripts loaded without Subresource Integrity

- **Where:** `index.html:8`
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures (SRI); OWASP Third Party JavaScript Management Cheat Sheet
- **Finding:** Three external scripts (Google Tag Manager, Hotjar, Facebook pixel; lines 8-10) run in the application origin with no integrity attribute. If a third-party host is compromised or the file changes, arbitrary code runs with access to localStorage (the JWT) and to the admin page. The same scripts are repeated in dist/index.html.
- **Extract:**

  ```
  <script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>
  ```
- **Fix:** Add integrity and crossorigin attributes with the hash of the pinned file, or drop the scripts. Better, self-host them after review. Example:
  <script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M" integrity="sha384-<hash>" crossorigin="anonymous"></script>
- **Verification:** confirmed by review — Lines 8-10 load three third-party scripts with no integrity attribute, and dist/index.html repeats them (lines 8-10). The JWT is stored in localStorage (Connexion.jsx:13, api.js:7), so a compromised third-party host would reach it; the impact needs a third-party compromise, which fits major.

### SEC-11 · 🟠 Major · axios 0.21.1 has known CSRF, SSRF and credential-leak vulnerabilities

- **Where:** `package.json:13`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit flags axios <=0.32.0 for CSRF, SSRF with credential leakage through absolute URLs, a ReDoS, and a NO_PROXY bypass. The app sends bearer tokens and login data through axios (api.js:4, api.js:17), so the credential-leak issue applies directly.
- **Extract:**

  ```
  "axios": "0.21.1",
  ```
- **Fix:** Upgrade to a patched release (the audit suggests axios@0.21.4 at minimum, and the current 1.x line is preferable):
  "axios": "^1.7.9",
- **Verification:** confirmed by review — package.json line 13 pins axios 0.21.1, a 2021 release with published advisories. The description overstates the exposure: all calls in src/api.js, Connexion.jsx, Administration.jsx and Graphique.jsx use relative paths on a constant baseURL, so the absolute-URL credential-leak path is not reachable with attacker input. Impact is therefore partial, which matches major.

### SEC-12 · 🟠 Major · vite 5.4.11 (dev server) has known server.fs.deny bypass and file-read advisories

- **Where:** `package.json:25`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit flags vite <=6.4.3 for server.fs.deny bypasses (including ?raw?? and an invalid request-target), and for cross-origin requests that can read dev-server responses. These allow reading files outside the allowed scope. The Dockerfile runs this dev server on 0.0.0.0 (Dockerfile:8), which makes the bypass reachable from the network.
- **Extract:**

  ```
  "vite": "5.4.11"
  ```
- **Fix:** Upgrade Vite to a patched release (the audit suggests vite@5.4.21 or later), and do not run the dev server in production:
  "vite": "^5.4.21"
- **Verification:** confirmed by review — package.json line 25 pins vite 5.4.11, which predates the server.fs.deny bypass advisories. Dockerfile line 8 runs "npm run dev" with "--host 0.0.0.0" (and vite.config.js sets host: true), so the dev server listens on all interfaces inside the container. The issue is limited to the dev container, not the production build, so major (conditional) fits.

### SEC-13 · 🟠 Major · Authentication token and user object stored in localStorage

- **Where:** `src/components/Connexion.jsx:13`
- **Rule:** OWASP A07:2021 – Identification and Authentication Failures; OWASP HTML5 Security Cheat Sheet (web storage)
- **Finding:** The JWT is kept in localStorage, where any script running on the origin can read it. Combined with the stored XSS (ListeEvenements.jsx:34) and the unsecured third-party scripts loaded in index.html, a single injected script can steal the session. The token also outlives the tab, as nothing expires it client-side.
- **Extract:**

  ```
  localStorage.setItem("jeton", data.jeton);
  ```
- **Fix:** Use an HttpOnly, Secure, SameSite=Strict cookie set by the server, so the page script cannot read it. Keep only non-sensitive display data (such as the first name) in the front end, and do not store the role there.
- **Verification:** confirmed by review — The token is written to localStorage at line 13 and read back in src/api.js:7 for the Authorization header, so any script on the origin can read it. The context claims also hold: ListeEvenements.jsx:34 injects unsanitised HTML via dangerouslySetInnerHTML, and index.html loads third-party scripts (lines 8-10). Major rather than critical, since exploitation needs an XSS vector to be present.

### SEC-14 · 🟠 Major · Unescaped API HTML rendered with dangerouslySetInnerHTML (stored XSS)

- **Where:** `src/components/ListeEvenements.jsx:34`
- **Rule:** OWASP A03:2021 – Injection (Cross-Site Scripting); OWASP XSS Prevention Cheat Sheet
- **Finding:** The event description from the API is injected as raw HTML without sanitization. Any stored HTML/JS in an event description runs in the application origin, where it can read the JWT in localStorage (Connexion.jsx:13) and the admin token bundled in the JS. This is the only dangerouslySetInnerHTML in the repository.
- **Extract:**

  ```
  <div className="description" dangerouslySetInnerHTML={{ __html: evenement.description }} />
  ```
- **Fix:** Render the description as text, or sanitize it with DOMPurify before injecting it:
  import DOMPurify from "dompurify";
  <div className="description" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(evenement.description) }} />
  Preferably store plain text and render it as <p>{evenement.description}</p>.
- **Verification:** confirmed by review — Line 34 injects evenement.description via dangerouslySetInnerHTML with no sanitization, and a repository-wide search finds no DOMPurify or sanitize call. Exploitation requires an attacker able to write event descriptions through the external API (no event-creation UI exists in the repo), so the impact is conditional, but the sink is real and the JWT is stored in localStorage.

### SEC-15 · 🟠 Major · API served over plain HTTP, so logins and bearer tokens travel in clear text

- **Where:** `src/config.js:1`
- **Rule:** OWASP A02:2021 – Cryptographic Failures; OWASP Transport Layer Security Cheat Sheet
- **Finding:** The API base URL uses http://, so the login e-mail and password (Connexion.jsx:12) and the JWT sent in the Authorization header (api.js:8, api.js:19) are not encrypted. Anyone on the network can capture them and reuse the session.
- **Extract:**

  ```
  export const API_URL = "http://api.maison-assos.example/v1";
  ```
- **Fix:** Use HTTPS only, and make the endpoint configurable per build:
  export const API_URL = import.meta.env.VITE_API_URL ?? "https://api.maison-assos.example/v1";
  Also enable HSTS on the API host.
- **Verification:** confirmed by review — src/config.js:1 sets API_URL to http://api.maison-assos.example/v1, and api.js uses it as baseURL for both the public and admin clients. Connexion.jsx:12 posts the email and password to /auth/connexion and api.js:8 and :19 send Bearer tokens, all over unencrypted HTTP; no HTTPS redirect or override exists in src, so the finding holds, though it requires a network-level attacker (hence major, not critical).

### SEC-16 · 🟠 Major · Source maps published to production with the built bundle

- **Where:** `vite.config.js:11`
- **Rule:** OWASP A05:2021 – Security Misconfiguration
- **Finding:** The build emits full source maps (dist/assets/index-B_TXm7Th.js.map, 3.78 MB). The CI then uploads every file in dist/ to the public FTP web root, so the original sources, including src/config.js with the admin token, can be downloaded by anyone. The dist/ folder is also committed (it is not in .gitignore).
- **Extract:**

  ```
  sourcemap: true,
  ```
- **Fix:** Disable source maps for production builds, and keep dist/ out of git:
  build: { sourcemap: false }
  # .gitignore
  dist/
- **Verification:** confirmed by review — vite.config.js line 11 sets sourcemap: true; deploy.yml uploads every file from `find dist -type f` (including the .js.map) to the public FTP www root, and src/config.js is in the sources. The admin token is also embedded as a literal in the minified bundle, so the source-map leak adds source exposure rather than a new secret exposure; severity kept at major.

### SEC-17 · 🟡 Minor · CI actions pinned to mutable tags and workflow has no permissions block

- **Where:** `.github/workflows/deploy.yml:13`
- **Rule:** OWASP A08:2021 – Software and Data Integrity Failures; OWASP CI/CD Security Top 10 CICD-SEC-6 (Insufficient credential hygiene)
- **Finding:** Actions are referenced by mutable tags (checkout@v3, setup-node@v3), so a compromised tag can run code with the job's secrets. The workflow also sets no permissions: block, so the GITHUB_TOKEN keeps the repository default scope, which may be write access.
- **Extract:**

  ```
  - uses: actions/checkout@v3
  ```
- **Fix:** Pin actions to a full commit SHA and restrict the token:
  permissions:
    contents: read
  steps:
    - uses: actions/checkout@<full-commit-sha>  # v4.x
- **Verification:** confirmed by review — The workflow uses actions/checkout@v3 and actions/setup-node@v3, which are mutable tags rather than commit SHAs, and contains no top-level or job-level permissions: block. This is a hardening deviation with a low-to-moderate impact, so minor is retained.

### SEC-18 · 🟡 Minor · Unpinned base image node:latest

- **Where:** `Dockerfile:1`
- **Rule:** OWASP Docker Security Cheat Sheet – Rule #1 (use trusted, pinned base images); OWASP A06:2021
- **Finding:** The base image follows whatever the latest Node.js major version is. Each rebuild can pull a different OS and runtime, which breaks reproducibility and can silently introduce unpatched or incompatible components. Combined with npm install and no lockfile, builds are not reproducible.
- **Extract:**

  ```
  FROM node:latest
  ```
- **Fix:** Pin the image to a specific version (ideally a digest):
  FROM node:20.11-alpine3.19
- **Verification:** confirmed by review — Line 1 is "FROM node:latest", an unpinned tag, and no package-lock.json exists in the repository, so npm install is not reproducible. This is a best-practice deviation with moderate impact, hence minor.

### SEC-19 · 🟡 Minor · No Content-Security-Policy on a page that loads third-party scripts and renders HTML

- **Where:** `index.html:4`
- **Rule:** OWASP A05:2021 – Security Misconfiguration; OWASP Content Security Policy Cheat Sheet
- **Finding:** The page sets no CSP, either as a meta tag or in the hosting headers (no server config is present in the repository). The page renders API HTML (ListeEvenements.jsx:34) and loads three third-party scripts, so a CSP would limit the impact of an XSS. Whether the FTP host sends a CSP header cannot be verified from the repository.
- **Extract:**

  ```
  <meta charset="UTF-8" />
  ```
- **Fix:** Add a restrictive policy, or send it as an HTTP header from the host:
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://www.googletagmanager.com https://static.hotjar.example https://connect.facebook.net; style-src 'self' https://fonts.googleapis.com; img-src 'self' data:; object-src 'none'; base-uri 'self'" />
- **Verification:** confirmed by review — No CSP meta tag exists in index.html or dist/index.html, and no header configuration appears in the repository (the Dockerfile only runs the Vite dev server). ListeEvenements.jsx:34 renders API HTML via dangerouslySetInnerHTML, so a CSP would be a useful defense-in-depth measure; minor is right since the hosting headers cannot be checked.

### SEC-20 · 🟡 Minor · lodash 4.17.20 has known command injection, ReDoS and prototype pollution vulnerabilities

- **Where:** `package.json:17`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit flags lodash <=4.17.23 for command injection, ReDoS, code injection through _.template imports and prototype pollution in _.unset, _.omit and _.pullAt. Lodash is used for filtering and sorting event data (ListeEvenements.jsx:2, 15-19), so the exposure depends on which functions receive untrusted input. Patching it is still required.
- **Extract:**

  ```
  "lodash": "4.17.20",
  ```
- **Fix:** Upgrade to the patched release suggested by the audit, or drop lodash and use native Array methods for the orderBy/filter calls:
  "lodash": "^4.18.1",
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — package.json line 17 pins lodash 4.17.20, which is affected by known advisories. In ListeEvenements.jsx lodash is only used for _.orderBy, _.filter and _.xor; the vulnerable functions named in the finding (_.template, _.unset, _.omit, _.pullAt, and the ReDoS-prone helpers) are never called, so practical exposure is negligible and the severity should be lowered to minor, though the outdated version should still be bumped.

### SEC-21 · 🟡 Minor · moment 2.29.1 has a known path traversal and ReDoS advisory

- **Where:** `package.json:18`
- **Rule:** OWASP A06:2021 – Vulnerable and Outdated Components
- **Finding:** npm audit flags moment <=2.29.3 for a path traversal in moment.locale and an inefficient regular expression. The app calls moment.locale("fr") with a constant (App.jsx:12), so the traversal needs an attacker-controlled locale name, which this app never passes. The version is still outdated and should be bumped.
- **Extract:**

  ```
  "moment": "2.29.1",
  ```
- **Fix:** Upgrade the dependency (the audit suggests moment@2.31.0 or later):
  "moment": "^2.30.1",
- **Verification:** confirmed by review — package.json line 18 pins moment 2.29.1, which predates known advisories. The app calls moment.locale("fr") with a constant in App.jsx line 12, so the path traversal needs input the app never supplies; the ReDoS is only marginally relevant to backend-provided dates. Minor severity is correct.

### SEC-22 · 🟡 Minor · API responses, including login tokens and registrant data, logged to the browser console

- **Where:** `src/api.js:13`
- **Rule:** OWASP A09:2021 – Security Logging and Monitoring Failures (sensitive data in logs)
- **Finding:** Every API response is logged in full, including the login response, which carries the JWT (Connexion.jsx:13), and the admin registrant list (names, e-mails, phone numbers). The logs remain visible in the browser console and in any error reporting tool that captures console output, such as the third-party analytics scripts.
- **Extract:**

  ```
  console.log("API", reponse.config.url, reponse.data);
  ```
- **Fix:** Remove the interceptor in production, or log only the URL and status:
  api.interceptors.response.use((r) => {
    if (import.meta.env.DEV) console.log("API", r.config.url, r.status);
    return r;
  });
- **Verification:** confirmed by review — placeholder

## Green IT — 21 findings

### GREEN-01 · 🔴 Critical · Banner loads 10.8 MB of uncompressed PNG, two thirds hidden at first paint

- **Where:** `src/components/Bandeau.jsx:4`
- **Rule:** RGESN (Contenus : images, format et poids adaptés) ; CNUMR BP on image formats (WebP/AVIF) and resizing to display size
- **Finding:** The three banner images referenced here are PNG files of 3.12 MB, 3.84 MB and 3.81 MB (public/img, 1920×800 px), i.e. about 10.8 MB, all rendered in the DOM by the component (Bandeau.jsx line 20). They are displayed in a 360 px-tall box (app.css line 48), so most of this data is never seen: two of the three images are hidden (opacity 0) at first paint, yet are downloaded on every visit. A PNG is also a poor format for these photographic banners.
- **Extract:**

  ```
  { src: "/img/bandeau-1.png", texte: "Forum des associations — samedi 6 septembre" },
  ```
- **Fix:** Convert the banners to WebP (or AVIF) with a quality setting, provide several widths and let the browser choose, and load only the visible one eagerly:
  <img src="/img/bandeau-1-960.webp" srcset="/img/bandeau-1-960.webp 960w, /img/bandeau-1-1920.webp 1920w" sizes="100vw" width="1920" height="800" loading={i === 0 ? "eager" : "lazy"} />
  Remove the three PNG originals from public/ and dist/.
- **Verification:** confirmed by review — The repository listing confirms bandeau-1/2/3.png at 3.12, 3.84 and 3.81 MB (about 10.8 MB, 1920×800). All three img elements are rendered at once with no lazy loading, and the box is 360px tall (app.css line 48), so all of this is downloaded on every visit, which meets the critical threshold for several useless megabytes per visit.

### GREEN-02 · 🔴 Critical · Infinite request loop: events fetched after every render

- **Where:** `src/components/ListeEvenements.jsx:11`
- **Rule:** RGESN (Architecture / requêtes réseau : limiter les requêtes) ; CNUMR BP on avoiding redundant and repeated requests
- **Finding:** The useEffect at line 11 has no dependency array, so it runs after every render and calls GET /evenements. Each response is a new array, so setEvenements triggers a re-render, which runs the effect again: the agenda sends requests in an endless loop for as long as the list is displayed (also re-triggered by every favourite click). This is massive, systematic network and CPU waste on the main page.
- **Extract:**

  ```
  });
  ```
- **Fix:** Pass an empty dependency array so the request runs once on mount, and ignore responses after unmount:
  useEffect(() => {
    let actif = true;
    api.get("/evenements").then((reponse) => { if (actif) setEvenements(reponse.data); });
    return () => { actif = false; };
  }, []);
- **Verification:** confirmed by review — The useEffect starting at line 11 has no dependency array (closing at line 13), so it runs after every render and calls api.get("/evenements") each time. Each response sets a new array reference, which forces a re-render and another request, producing an endless fetch loop on the main page.

### GREEN-03 · 🟠 Major · Build artefacts and duplicated images committed to the repository

- **Where:** `.gitignore:1`
- **Rule:** RGESN (Hébergement / livraison : ne pas versionner les artefacts générés) ; CNUMR BP on not versioning build outputs
- **Finding:** dist/ is not excluded, so the generated build is versioned: the three 1920×800 PNG banners appear twice (public/img and dist/img, about 21.6 MB in total), along with the 3.78 MB source map and all the font files. Every rebuild adds another copy of this weight to the git history, and the committed dist/ can drift from the source.
- **Extract:**

  ```
  node_modules/
  ```
- **Fix:** Add dist/ and the maps to .gitignore, and remove the committed build output from the index:
  dist/
  *.map
  git rm -r --cached dist
- **Verification:** confirmed by review — .gitignore only excludes node_modules/ and .DS_Store, so dist/ is not ignored, and dist/ is present in the repository tree with the duplicated banners (3.12, 3.84, 3.81 MB, same as public/img), the 3.78 MB source map and the font files. The deploy workflow rebuilds dist/ in CI (npm run build), so the committed copy is redundant and can drift; the issue is the missing ignore entry rather than line 1, which is correctly ignoring node_modules.

### GREEN-04 · 🟠 Major · Heavy image: full node:latest, devDependencies installed, whole repo copied

- **Where:** `Dockerfile:1`
- **Rule:** RGESN (Hébergement : image légère et reproductible) ; CNUMR BP on lightweight containers and multi-stage builds
- **Finding:** The image is based on the full, unpinned node:latest (the largest Node variant, changing over time). There is no multi-stage build, so devDependencies (vite, @vitejs/plugin-react) are installed and kept in the final image, and COPY . . with no .dockerignore also copies dist/, public/ (10.8 MB of PNG), the 3.78 MB source map and the .git folder. Without a lockfile (none in the repo), npm install resolves different versions on each build.
- **Extract:**

  ```
  FROM node:latest
  ```
- **Fix:** Use a pinned slim or alpine base, a multi-stage build (see the Dockerfile fix above) and a .dockerignore:
  node_modules
  .git
  dist
  *.map
  Use npm ci with a committed package-lock.json.
- **Verification:** confirmed by review — The Dockerfile uses the full unpinned node:latest with no multi-stage build, and no .dockerignore exists, so COPY . . brings dist/ (including the 3.78 MB source map) and public/ (about 10.8 MB of PNG) into the image; no package-lock.json exists, and npm install keeps devDependencies. The .git folder claim could not be verified because hidden directories are not listed, but the rest holds.

### GREEN-05 · 🟠 Major · Three third-party trackers loaded synchronously in the head

- **Where:** `index.html:8`
- **Rule:** RGESN (Fonctionnalités / ressources tierces : limiter les scripts tiers) ; CNUMR BP on third-party scripts and trackers
- **Finding:** Google Analytics (gtag), Hotjar and the Facebook pixel are loaded from three external domains (also lines 9 and 10) with no async or defer attribute, so each one can block HTML parsing before the app starts. They add network requests and data flows that serve no functional need of a local agenda, and each script's weight is paid on every visit.
- **Extract:**

  ```
  <script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>
  ```
- **Fix:** Remove the tracking scripts unless they are strictly needed and consented to. If they stay, load them after the page is interactive with async and only after consent, for example:
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>  (and inject Hotjar/Facebook only after consent)
- **Verification:** confirmed by review — Lines 8-10 are classic synchronous script tags in the head with no async or defer, so they block HTML parsing and load on every visit. The finding is accurate; it is a distinct green IT issue from the security SRI finding on the same line, so it is kept separately.

### GREEN-06 · 🟠 Major · Statistics refreshed every 5 seconds

- **Where:** `src/components/Graphique.jsx:16`
- **Rule:** RGESN (Fonctionnalités : requêtes réseau limitées) ; CNUMR BP on polling frequency and background requests
- **Finding:** The attendance chart calls /stats/frequentation every RAFRAICHISSEMENT_MS = 5000 ms (src/config.js line 8) while it is open, even though it aggregates 7, 30 or 365 days of data. The polling continues whether or not the tab is visible, and nothing is sent to the browser when data has not changed. This generates about 720 requests per hour per open tab for data that changes slowly.
- **Extract:**

  ```
  const minuteur = setInterval(charger, RAFRAICHISSEMENT_MS);
  ```
- **Fix:** Load the statistics once when the period changes, and refresh them at a realistic interval (e.g. 5 minutes), paused while the document is hidden:
  useEffect(() => {
    charger();
    const minuteur = setInterval(() => { if (!document.hidden) charger(); }, 5 * 60 * 1000);
    return () => clearInterval(minuteur);
  }, [periode]);
- **Verification:** confirmed by review — setInterval(charger, 5000) runs on line 16 with 5000 ms from config.js line 8, and there is no visibilitychange or document.hidden check anywhere in src. Polling does stop when the user leaves the stats tab (App.jsx line 47 unmounts the component and the cleanup clears the interval), but while the tab is open it repeatedly requests the aggregated stats, so the finding holds.

### GREEN-07 · 🟠 Major · Full Bootstrap CSS and JS loaded for three classes

- **Where:** `src/main.jsx:3`
- **Rule:** RGESN (Fonctionnalités / CSS et JS inutilisés) ; CNUMR BP on removing unused CSS and JavaScript
- **Finding:** The complete Bootstrap stylesheet is imported, but the app only uses the classes container, table, btn, btn-sm and btn-danger (App.jsx line 39, Administration.jsx lines 18 and 36). Line 4 also imports the whole Bootstrap JavaScript (import "bootstrap"), while no Bootstrap JS component is used (no data-bs-* attributes, no modal, dropdown or tooltip). The compiled CSS of 335.1 kB includes this unused code, and the JS bundle includes Bootstrap's runtime.
- **Extract:**

  ```
  import "bootstrap/dist/css/bootstrap.css";
  ```
- **Fix:** Remove the import "bootstrap"; line from main.jsx, and either drop Bootstrap or import only what is used. Write the 5 classes in app.css, or use a purged build (PurgeCSS or Vite CSS purge) so that the output contains only the used rules.
- **Verification:** confirmed by review — The repository uses only the Bootstrap classes container, table, btn, btn-sm and btn-danger (App.jsx line 39, Administration.jsx lines 18 and 36), while main.jsx imports the full bootstrap.css on line 3 and the whole Bootstrap JS on line 4. A search for data-bs-*, carousel, collapse, dropdown, modal, tooltip or navbar found no Bootstrap JS component in use, so the JS import is unused.

### GREEN-08 · 🟠 Major · Entire moment locale set bundled for one French date format

- **Where:** `src/main.jsx:6`
- **Rule:** RGESN (Fonctionnalités / dépendances : bibliothèque adaptée au besoin) ; CNUMR BP on importing only what is used
- **Finding:** This import loads every moment locale, while the app only formats dates in French (moment.locale("fr") in App.jsx line 12, and one format call in ListeEvenements.jsx line 32). Moment itself is also deprecated and listed in package.json (2.29.1, with known vulnerabilities). The locale data inflates the bundle for no benefit.
- **Extract:**

  ```
  import "moment/min/locales";
  ```
- **Fix:** Drop moment and use the native Intl API, which needs no bundled locale data:
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(evenement.date))
  Then remove moment from package.json, App.jsx line 3 and main.jsx line 6.
- **Verification:** confirmed by review — main.jsx line 6 imports "moment/min/locales", and the only locale used is "fr" (App.jsx line 12 moment.locale("fr"), one format call in ListeEvenements.jsx line 32). Importing only moment/locale/fr would avoid shipping the other locales; the moment deprecation/vulnerability remark is outside the Green IT axis and was not verified here.

### GREEN-09 · 🟡 Minor · CI reinstalls dependencies on every run with no cache or lockfile

- **Where:** `.github/workflows/deploy.yml:21`
- **Rule:** RGESN (Hébergement / intégration continue : éviter de refaire les traitements inutiles) ; CNUMR BP on caching CI dependencies
- **Finding:** Each run downloads the full dependency tree with npm install, since setup-node (lines 17-19) has no cache: 'npm' option. There is no package-lock.json in the repository (inventory: lockfile MISSING), so the cache cannot work and the resolved versions can differ between runs. The build is also repeated for each push and pull request.
- **Extract:**

  ```
  - run: npm install
  ```
- **Fix:** Commit package-lock.json, enable the cache and use a clean install:
  - uses: actions/setup-node@v4
    with:
      node-version: 20
      cache: npm
  - run: npm ci
- **Verification:** confirmed by review — Line 21 runs npm install and setup-node (lines 17-19) has no cache: 'npm' option. The repository listing has package.json but no package-lock.json, so the cache could not work and resolved versions may vary; the waste is limited to CI runs, so minor is appropriate.

### GREEN-10 · 🟡 Minor · Full Google Fonts request for three families, many unused weights

- **Where:** `index.html:7`
- **Rule:** RGESN (Contenus / polices : limiter le nombre et les variantes de polices) ; CNUMR BP on web fonts
- **Finding:** Three external font families are requested from a third-party CDN, with nine Poppins weights (100 to 900) and four Merriweather weights. The stylesheets only use regular, medium and bold text (body font in app.css line 7, headings in line 11, one Caveat style in line 69). Unused weights add to the CSS request, and each family costs a separate third-party connection. The browser only downloads the weights it actually renders, so the main cost is the extra third-party domain.
- **Extract:**

  ```
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&family=Merriweather:wght@300;400;700;900&family=Caveat&display=swap" />
  ```
- **Fix:** Keep only the weights used, or self-host one subset with the exact weights needed:
  https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;700&family=Merriweather:wght@700&display=swap  (or self-host the woff2 files in public/)
- **Verification:** confirmed by review — Line 7 requests nine Poppins weights and four Merriweather weights, and app.css uses only Poppins and Merriweather in body and heading rules (lines 7, 11, 69) with no explicit font-weight. The finding wrongly says "medium" text is used (no 500 weight appears anywhere), but the conclusion that most weights are unused and the impact is low still holds.

### GREEN-11 · 🟡 Minor · Every API response payload logged to the console

- **Where:** `src/api.js:13`
- **Rule:** RGESN (Fonctionnalités : code de débogage retiré en production) ; CNUMR BP on removing dead and debug code
- **Finding:** A debugging interceptor logs the URL and full data of every API response, in production too. This is leftover debug code: it costs processing on each response, keeps data in the console and exposes personal data (registrations, sessions) to anyone with devtools open.
- **Extract:**

  ```
  console.log("API", reponse.config.url, reponse.data);
  ```
- **Fix:** Remove the line, or make it conditional on development:
  if (import.meta.env.DEV) console.log("API", reponse.config.url, reponse.data);
- **Verification:** confirmed by review — Line 13 is an unconditional console.log of URL and full response data in the response interceptor, with no environment check, so it runs in production. It is leftover debug code with a small, cosmetic-to-minor green impact, consistent with a minor severity; it is a distinct Green IT concern from the Security finding SEC-22 on the same line.

### GREEN-12 · 🟡 Minor · jQuery (whole library) loaded for a single scroll animation

- **Where:** `src/App.jsx:2`
- **Rule:** RGESN (Fonctionnalités / dépendances : bibliothèque adaptée au besoin) ; CNUMR BP on avoiding heavy libraries for a single function
- **Finding:** jQuery 3.6.0 (declared in package.json line 16) is imported in the whole app and used only once, at App.jsx line 20, for $("html, body").animate({ scrollTop: 0 }, 600). The complete library is bundled into index-B_TXm7Th.js (949.9 kB) for this one call. Modern browsers do the same with a native API.
- **Extract:**

  ```
  import $ from "jquery";
  ```
- **Fix:** Remove jquery from package.json and replace the call with a native scroll:
  window.scrollTo({ top: 0, behavior: "smooth" });
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — The import at line 2 and the single $("html, body").animate call at line 20 are confirmed, and jquery 3.6.0 is in package.json. jQuery is roughly 90 kB minified within a 950 kB bundle, so the waste is real but limited, which makes it a minor rather than major issue.

### GREEN-13 · 🟡 Minor · All registrations loaded without pagination and kept in full

- **Where:** `src/components/Administration.jsx:8`
- **Rule:** RGESN (Architecture / données : pagination, durée de conservation limitée) ; CNUMR BP on pagination and data retention
- **Finding:** The administration table downloads every registration (name, e-mail, phone, event) at once, with no page size or limit. The whole history is transferred and rendered on each visit, which also keeps personal data in the browser memory longer than the task requires.
- **Extract:**

  ```
  adminApi.get("/inscriptions").then((r) => setInscrits(r.data));
  ```
- **Fix:** Paginate on the server and fetch one page at a time:
  adminApi.get("/inscriptions", { params: { page, taille: 25 } }).then((r) => setInscrits(r.data));
- **Verification:** confirmed by review — placeholder

### GREEN-14 · 🟡 Minor · Banner carousel auto-plays on a 3-second timer

- **Where:** `src/components/Bandeau.jsx:13`
- **Rule:** RGESN (Fonctionnalités : animations et carrousels non automatiques) ; CNUMR BP on avoiding autoplay carousels
- **Finding:** The banner rotates automatically every 3 seconds for as long as the page is open, re-rendering the component and forcing a repaint with a 1 s opacity transition, even when the tab is in the background. Each rotation reveals an image that is already downloaded, which is the autoplay pattern the eco-design practices advise against.
- **Extract:**

  ```
  const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);
  ```
- **Fix:** Stop the carousel when the tab is hidden, or give the user control and stop by default. At minimum pause on document.hidden and keep a single static image for users who prefer reduced motion:
  if (document.hidden) return;   // inside the interval callback
- **Verification:** confirmed by review — The 3-second setInterval at line 13 auto-rotates the banner with no non-autoplay alternative, a deviation from eco-design carousel practice. Its environmental impact is small (one small re-render and a 1 s opacity transition every 3 seconds), so it stays minor and is a separate Green IT problem from the accessibility finding A11Y-06 on the same line.

### GREEN-15 · 🟡 Minor · Chart.js registers every chart component for a single bar chart

- **Where:** `src/components/Graphique.jsx:7`
- **Rule:** RGESN (Fonctionnalités : gadgets et bibliothèques limités au besoin) ; CNUMR BP on importing only the modules used
- **Finding:** All Chart.js controllers, elements, scales and plugins are registered, although the page only draws one bar chart (line 41). This defeats tree-shaking of chart.js 4.4.0 and adds unused code to the bundle that is loaded when the statistics tab is opened.
- **Extract:**

  ```
  Chart.register(...registerables);
  ```
- **Fix:** Register only what is used:
  import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from "chart.js";
  Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);
- **Verification:** confirmed by review — Line 7 calls Chart.register(...registerables), which registers every Chart.js component although only a bar chart is drawn. The description is inaccurate in one respect: App.jsx line 7 imports Graphique statically (no lazy import), so the code is in the main bundle at startup rather than loaded when the statistics tab opens. The unused-code waste itself is real, so the finding is kept at minor.

### GREEN-16 · 🟡 Minor · Lodash imported whole for three array helpers

- **Where:** `src/components/ListeEvenements.jsx:2`
- **Rule:** RGESN (Fonctionnalités / dépendances : bibliothèque adaptée au besoin) ; CNUMR BP on importing only the functions used
- **Finding:** lodash (4.17.20) is imported with its default CommonJS export, which prevents tree-shaking, so the whole library goes into the bundle. It is used only for _.filter, _.orderBy and _.xor (lines 15-22), which have native equivalents. The dependency is also listed in package.json line 17.
- **Extract:**

  ```
  import _ from "lodash";
  ```
- **Fix:** Replace with native array methods and remove lodash from package.json:
  const visibles = evenements
    .filter((e) => !categorie || e.categorie === categorie)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const basculerFavori = (id) => setFavoris((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
- **Verification:** confirmed by review — Line 2 uses the default import import _ from "lodash", and package.json line 17 pins lodash 4.17.20; the file only uses _.filter, _.orderBy and _.xor, which have native equivalents. The default import of the CommonJS build limits tree-shaking, so the impact is a low-severity bundle-size deviation.

### GREEN-17 · 🟡 Minor · Events list fetched in full with no pagination, filtered in memory

- **Where:** `src/components/ListeEvenements.jsx:12`
- **Rule:** RGESN (Architecture / données : pagination et limitation des données transférées) ; CNUMR BP on pagination of lists
- **Finding:** The client requests every event with no limit or date range, then filters by category (line 16) and sorts (lines 15-19) in JavaScript. Transfer and memory grow with the total history of the association, while the user only sees a few upcoming events in one category.
- **Extract:**

  ```
  api.get("/evenements").then((reponse) => setEvenements(reponse.data));
  ```
- **Fix:** Ask the server for what is shown, and paginate or filter by date and category:
  api.get("/evenements", { params: { categorie, depuis: new Date().toISOString().slice(0, 10), limite: 20, page } })
  Keep the sort on the server (ORDER BY date) as well.
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — The client does request the whole /evenements collection without parameters and filters/sorts in memory (lines 15-19), but the backend is not in the repo, so whether the API paginates or the data volume is significant cannot be determined. The impact is real but its magnitude is unquantified, so the major severity is downgraded to minor.

### GREEN-18 · 🟡 Minor · Event posters loaded eagerly, no lazy loading or dimensions

- **Where:** `src/components/ListeEvenements.jsx:29`
- **Rule:** RGESN (Contenus : images, chargement différé) ; CNUMR BP on lazy loading of images below the fold
- **Finding:** Every event poster is requested as soon as the list renders, including those far below the fold, with no loading="lazy", no width/height and no srcset. Posters are displayed at 160 px wide (app.css line 84), so a full-size original is wasted for each card. The poster sizes are not in the inventory, so the weight cannot be quantified here.
- **Extract:**

  ```
  <img src={evenement.affiche} className="affiche" />
  ```
- **Fix:** Declare the displayed size and let the browser defer off-screen images:
  <img src={evenement.affiche} className="affiche" width="160" loading="lazy" decoding="async" alt="" />
  Serve a resized version (around 320 px wide) when the API provides one.
- **Verification:** confirmed by review — The img at line 29 has no loading="lazy", width or height, and app.css lines 83-86 display .affiche at 160px wide, so full-size posters are fetched for every card. Impact depends on unknown poster sizes, which fits the minor severity.

### GREEN-19 · 🟡 Minor · Complete Font Awesome library imported for five icons

- **Where:** `src/main.jsx:5`
- **Rule:** RGESN (Contenus / polices : icônes et polices limitées au besoin) ; CNUMR BP on icon libraries and web fonts
- **Finding:** all.css imports the whole Font Awesome catalogue (solid, regular, brands and v4 compatibility) for five icons used in the app: fa-arrow-up, fa-heart (solid and regular), fa-chevron-down and fa-trash. The dist build ships the complete set of fonts (fa-solid-900 woff2 152.8 kB, fa-brands ttf 203.1 kB, fa-solid ttf 409.9 kB, and others) and a 335.1 kB CSS file with bootstrap.
- **Extract:**

  ```
  import "@fortawesome/fontawesome-free/css/all.css";
  ```
- **Fix:** Import only the styles that are needed (solid.css and regular.css, not all.css), or replace the five icons with inline SVGs:
  import "@fortawesome/fontawesome-free/css/solid.css";
  import "@fortawesome/fontawesome-free/css/regular.css";
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — The app uses only five Font Awesome icons (fa-arrow-up, fa-solid/fa-regular fa-heart, fa-chevron-down, fa-solid fa-trash), so importing all.css is unnecessary. However, the unused brands and v4 font files are emitted in dist but only fetched by browsers when a glyph needs them (woff2 is preferred over ttf), so the per-visit waste is mainly the extra CSS rather than the several hundred kB of fonts the finding stresses; severity lowered to minor.

### GREEN-20 · 🟡 Minor · Source maps shipped to production (3.78 MB)

- **Where:** `vite.config.js:11`
- **Rule:** RGESN (Hébergement / livraison : livrer uniquement le nécessaire) ; CNUMR BP on minification and not shipping build artefacts
- **Finding:** The build produces dist/assets/index-B_TXm7Th.js.map of 3.78 MB, which the CI uploads to the production host with every other file in dist/ (deploy.yml line 27-29). The map is not needed to run the app, adds storage and transfer, and exposes the full source code. Note the bundle itself is 949.9 kB minified.
- **Extract:**

  ```
  sourcemap: true,
  ```
- **Fix:** Disable source maps for production builds, or generate them without publishing them:
  build: { sourcemap: false }   // or "hidden" and upload them only to an error tracker
- **Verification:** confirmed by review (severity revised: 🟠 Major → 🟡 Minor) — The 3.78 MB dist/assets/index-B_TXm7Th.js.map exists and is uploaded by the CI with all of dist/, as stated. However the map is only downloaded when developer tools are open, not on every visit, so the Green IT impact is a storage/deployment waste rather than a massive per-visit waste; downgraded from major to minor. Its security aspect is covered by SEC-16, but the waste angle is distinct, so it is not a duplicate.

### GREEN-21 · 🟡 Minor · Chunk size warning disabled to hide an oversized bundle

- **Where:** `vite.config.js:12`
- **Rule:** RGESN (Hébergement / livraison : taille des ressources maîtrisée) ; CNUMR BP on keeping JavaScript bundles small
- **Finding:** The warning limit is raised from its default 500 kB to 5000 kB, so the build no longer reports a 949.9 kB JavaScript bundle. The warning is the signal that would have flagged the unused libraries (jQuery, moment locales, lodash, Bootstrap JS) described above.
- **Extract:**

  ```
  chunkSizeWarningLimit: 5000,
  ```
- **Fix:** Remove the override, and split the heavy dependencies into a lazily loaded chunk (for example the chart, loaded only with the statistics tab):
  const Graphique = React.lazy(() => import("./components/Graphique"));
- **Verification:** confirmed by review — vite.config.js line 12 indeed sets chunkSizeWarningLimit: 5000, and the built dist/assets/index-B_TXm7Th.js is 949.9 kB, which would otherwise exceed the 500 kB default warning. The claim that the warning would have flagged unused libraries is an inference, but the suppression of the size signal is real; minor is the right severity.

## Findings rejected by the verification

These findings were proposed by an axis agent then rejected by the review. They are listed for transparency: they do not count in the summary.

| Id | Axis | Proposed finding | Location | Reason for rejection |
|---|---|---|---|---|
| REJ-01 | Accessibility | Banner caption (white on image without overlay) may fail contrast | `src/styles/app.css:68` | The finding itself admits the contrast was not measured and depends on unknown pixels of the banner photos (public/img/bandeau-1..3.png, 1920x800 PNG); no evidence of an actual failure is provided, so the issue is speculative. The pre-scan's "white background" premise is indeed wrong, but that does not establish a violation. |
| REJ-02 | Green IT | Docker container runs the Vite dev server in production | `Dockerfile:8` | The claim that the container serves production visitors is speculative: the CI workflow (deploy.yml) only builds and uploads dist/ over FTP without using Docker, and README.md states "Projet pédagogique : ne pas déployer", so the image has no production deployment path in the repo. The dev-server choice is a dev-environment concern, not a demonstrated production waste. |

## Method and limits

1. **Inventory** (code, no model): file tree, weight and dimensions of the files, detection of generated code, npm manifests, `gitleaks` and `npm audit`.
2. **One agent per axis**: each one explores the repository on its own with read tools (`list_files`, `read_file`, `search`) and a checklist taken from the standards (RGAA/WCAG, OWASP, RGESN/CNUMR).
3. **Verification**: an automatic check finds each quoted extract in its file and realigns the line number; then a contradicting agent reads the code again and confirms, corrects or rejects each finding.
4. **Report**: sorted by axis and severity, with a summary written from the retained findings only.

The audit is static: the code is neither run nor rendered in a browser. Contrasts are computed from the colors declared in the CSS, and weights are those of the repository files, not those of a loaded page. The values of the quoted secrets are masked.


### Agent summaries

<details><summary>Accessibility</summary>

## Accessibility audit: summary

I recorded 23 findings. I read every source file for this axis in full: `index.html`, `src/App.jsx`, the six components in `src/components/`, `src/styles/app.css`, and the entry points `src/main.jsx` and `src/config.js`. I also checked `public/img/logo.svg` (it contains the word "Assos", which is why its missing alt is reported) and the generated `dist/index.html`. I did not read the minified JS bundle or the source map, since they are generated. A final search for ARIA, tabindex, keyboard handlers, viewport zoom locks and media found nothing beyond the already-reviewed `aria-hidden` in `Administration.jsx`.

**Findings by severity**
- **Critical (3):** the view navigation in `App.jsx` is built from clickable divs, so the Statistiques and Administration views cannot be reached by keyboard. The category filter in `FiltreCategorie.jsx` has the same problem. The icon-only buttons in `BoutonIcone.jsx` have no accessible name.
- **Major (12):** missing `lang`, missing skip link, logo and event posters without alt, banner images without alt, carousel that cannot be paused, login fields labelled only by placeholder, login error shown only by colour, chart with no text alternative, global focus outline removed, and contrast failures on the event date/place text (2.50:1) and footer text (1.85:1). The banner caption (white on the photos) is also major, but see the caveat below.
- **Minor (8):** generic page title, missing h1 on two views, new-tab link not announced, missing autocomplete, favourite toggle without pressed state, light chart bars (1.14:1), infinite pulsation with no reduced-motion handling, and a duplicate-free set of smaller items already listed in the findings.

**Corrections to the automatic pre-scan**
- The pre-scan reports no landmarks and no headings on `index.html`. That is because it does not include `App.jsx`: the rendered app does have `<header>`, `<nav>`, `<main>` and `<footer>`, and one h1 in the agenda view.
- The `<boutonicone onclick>` items at `App.jsx:58` and `ListeEvenements.jsx:35` are false positives. `BoutonIcone` renders a real `<button>`, which is keyboard operable. Its real problem (no name) is reported once, on `BoutonIcone.jsx:3`.
- The `.bandeau-texte` ratio (1.00:1) uses the browser's default white, not the real background. The text sits on the banner photos with no overlay, so I reported it. The actual ratio depends on the pixels under the text.

**Correction to one of my own findings**
- The footer finding (`app.css:130`) says the "Annuaire des associations" link is not blue by default. That is wrong. The link has no colour in the CSS, so it keeps the browser's default link colour, which passes contrast. The finding itself is about the footer paragraphs, which do fail at 1.85:1, so it stands; the parenthetical remark about the link should be disregarded.

**What I could not verify without running the code or a browser**
- The real contrast of the white banner caption over each of the three PNG images (binary, not measurable here). Run axe or a colour picker on each image.
- Actual rendering of the focus state after removing the outline, and the real behaviour of the carousel, the chart and the login error message.
- Contrast of Bootstrap's `btn-danger` button in the admin table, which depends on the Bootstrap version actually loaded. I did not check it.
- `dist/index.html` is generated and has the same missing `lang`; I did not report it separately.

**Outside my axis (not reported)**
- `src/config.js` contains a hard-coded admin JWT (gitleaks finding), which belongs to the security axis.
- `index.html` loads three third-party trackers (Google Tag Manager, Hotjar, Facebook), which is a privacy and performance question.
- `ListeEvenements.jsx` calls `useEffect` without a dependency array, so the events request runs on every render. This is a performance issue.

</details>

<details><summary>Security</summary>

The security audit is complete. I reported 21 findings: 3 critical, 12 major and 6 minor.

**What I examined**
- Every source file in `src/` (config, API client, auth, admin, event list, filters, chart, banner, entry point), plus `index.html`, `package.json`, `vite.config.js`, `Dockerfile`, `.github/workflows/deploy.yml`, `.gitignore`, `.gitattributes` and the README.
- The gitleaks results. The token in `src/config.js:4` is confirmed in the source and found by gitleaks in the bundle and source map too. I searched the bundle and map for the token and did not read the 950 kB bundle or the 3.78 MB map line by line.
- The npm audit results: I reported one finding per vulnerable direct dependency (axios, lodash, moment, vite). I did not run `npm audit` myself, so these rest on the inventory.
- Greps for `innerHTML`, `dangerouslySetInnerHTML`, `eval`, `exec`, `localStorage`, `Math.random`, weak hashes and `http://`/`ftp://` URLs. Only one `dangerouslySetInnerHTML` exists.

**Main risks**
- A non-expiring admin JWT is hardcoded in the source and shipped in the public bundle and source map. The admin API is called from the browser with it.
- The deploy workflow runs on `pull_request_target`, checks out PR code and holds the production FTP secrets.
- Event descriptions are rendered as raw HTML (stored XSS), and the JWT sits in localStorage next to unsecured third-party scripts.

**What I could not verify from the repository**
- Server-side checks: the role check, brute-force protection, token expiry and revocation, and the handling of the `/admin` routes all live in a backend that is not in this repo. The client-side and token findings are established, but whether the server enforces the role cannot be confirmed here.
- HTTP response headers of the FTP-hosted site (CSP, HSTS, TLS settings) and whether the live API actually accepts `http://`.
- Whether the `dist/` directory is actually tracked by git: it is not in `.gitignore`, but I did not run `git ls-files`.

**Outside my axis (for the other agents)**
- `ListeEvenements.jsx:12-13`: the `useEffect` has no dependency array, so the event list is re-fetched on every render. It may loop indefinitely against the API.
- The README says "ne pas déployer" while the CI deploys to production on every push to main.
- The accessibility pre-scan items are not covered here.

</details>

<details><summary>Green IT</summary>

The audit of the Green IT axis is complete. I recorded 22 findings: 2 critical, 8 major and 12 minor.

**What I examined:** every source file relevant to the axis (`src/` components, `api.js`, `config.js`, `main.jsx`, `App.jsx`, `app.css`), `index.html`, `vite.config.js`, `package.json`, `Dockerfile`, `.github/workflows/deploy.yml`, `.gitignore`, and the generated `dist/index.html`. I used the inventory's sizes and dimensions for the weight figures and checked dependency usage with targeted searches. The generated bundle and map were not read line by line, only assessed by presence and weight.

**Main findings:**
- **Critical:** the events list in `ListeEvenements.jsx` has a `useEffect` with no dependency array, so it re-requests `/evenements` after every render, in an endless loop.
- **Critical:** the banner loads three PNGs totalling about 10.8 MB, two of which are hidden at first paint. It needs WebP or AVIF, responsive sizes and lazy loading.
- **Major:** the statistics chart polls every 5 seconds, whether or not the tab is visible.
- **Major:** Google Analytics, Hotjar and the Facebook pixel are loaded synchronously in `index.html`.
- **Major:** the 3.78 MB source map is published with every build.
- **Major:** jQuery serves one scroll animation, the moment locales bundle all languages for one French format, and the full Bootstrap CSS and JS and the full Font Awesome library are loaded for a handful of classes and icons.
- **Major:** the Docker image runs the Vite dev server, uses unpinned `node:latest` with no multi-stage build, and `dist/` and its duplicated images are committed to git.

**What I could not verify from the repository:**
- Whether the hosting sends gzip or brotli compression and HTTP cache headers. No server or hosting configuration exists in the repo.
- The real weight of event posters and API payloads, which are not in the inventory.
- The actual request loop and the number of requests per minute, which need a browser session to measure.
- The exact weight saved by WebP conversion and by removing unused libraries. These are estimates until measured with a build.

**Observed outside my axis, passed on:**
- A hardcoded admin token in `src/config.js` (line 4), which gitleaks also flagged.
- `deploy.yml` line 26 prints the FTP user and password to the log.
- The CI uses `pull_request_target` and checks out the pull request head.
- `axios`, `lodash`, `moment`, `vite` and `esbuild` have known vulnerabilities.
- The accessibility pre-scan items.

</details>

### Cost of the audit

110 model requests in 245 s: 1,167,395 input tokens (including 829,123 read from the cache) and 153,936 output tokens.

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
- src/components/Connexion.jsx:44 — form field without label — <input type="password" name="?"> has no <label for>, wrapping label, aria-label or aria-labelledby (only a placeholder: "Mot de passe")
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
```

</details>
