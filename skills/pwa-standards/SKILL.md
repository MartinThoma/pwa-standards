---
name: pwa-standards
description: Standards, template and checker for offline-first progressive web apps (static files, no build step, installable, reliable updates behind CDNs). Use when creating a new PWA, adding offline support, a service worker, an install button, update handling or a web app manifest to a web app, migrating an existing web app to these standards, or reviewing a PWA. Also use when a repository's AGENTS.md says it follows the PWA standards.
---

# PWA standards

Everything this skill needs is in this folder. Paths below are relative to it.

- `STANDARDS.md`: the rules, each with an ID (`SW-02`), MUST/SHOULD and the reason. Read the
  sections that apply before changing PWA code, and name the rule IDs in commit messages and reviews.
- `template/`: the reference app ("Tally", a counter). Its `sw.js`, `src/update.js`, `src/install.js`,
  `src/i18n.js`, `src/pwa-messages.js`, `scripts/*`, `tests/pwa.test.js` and `tests/i18n.test.js`
  are generic: copy them unchanged.
- `template/scripts/check-pwa.mjs`: the checker. `node <this folder>/template/scripts/check-pwa.mjs <app-dir>`
  prints the rule ID of every failed check (Node.js only, no install).
- `scripts/create-pwa.mjs`: creates a new app from the template.
- `ADOPT.md`: how to bring an existing web app up to the standards.

## New app

1. `node <this folder>/scripts/create-pwa.mjs <target-dir> --name "<App Name>" --short-name "<≤12 chars>" --description "<one sentence>"`
2. In the new app: `make check && make test` (they pass right away).
3. Write `PRODUCT.md` (requirements) with the user first, then `DESIGN.md`.
4. Replace the example counter with the app: `src/model.js` (logic without DOM, unit tested),
   `src/main.js` (UI wiring; set `isBusy()` if the app has unsaved work), the `<main>` in
   `index.html`, `src/messages.js` (the app's texts in each language; only `en` for an app in one
   language, UX-06), `src/styles.css`, `tests/model.test.js`, and the "feature" steps in
   `scripts/browser-test.js`. Keep every PWA step of the browser test.
5. Draw `icons/icon.svg` and `icons/icon-maskable.svg` (artwork inside the central 80 %), set the
   colours in `manifest.webmanifest` and the `theme-color` metas, then `make install && make icons`.
6. `make manifest && make check && make test && make test-browser`. Look at `docs/screenshot*.png`.

## Existing app

Follow `ADOPT.md`. Start with `node <this folder>/template/scripts/check-pwa.mjs <app-dir>`, which
lists everything that is missing. Fix the failures in the order ADOPT.md gives, and run the checker again.

## Changing or reviewing an app that follows the standards

- Run `make check` and `make test` before and after the change. Run `make test-browser` for anything
  that touches `sw.js`, `src/update.js`, `src/install.js`, `src/i18n.js`, `src/pwa-messages.js`,
  `index.html` or the manifest.
- Never edit `asset-manifest.js`; run `make manifest`.
- A change to the generic files belongs in this standard (template and STANDARDS.md), not in one app.
- A rule the app breaks on purpose is listed in its `AGENTS.md` as `- Deviation <ID>: <reason>`.
- In a review, report each finding with its rule ID and level, e.g. "SW-05 (MUST): sw.js calls
  skipWaiting() in install; a running page would mix two versions."
