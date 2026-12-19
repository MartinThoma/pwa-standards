# Bringing an existing web app up to the PWA standards

Work in this order. After each step the app still works and can be deployed, so the migration
can stop or pause at any point. `CHECK` below means
`node <skill folder>/template/scripts/check-pwa.mjs .`, run in the app's root.

## 0. Take stock

1. Run `CHECK > test-output/check-before.txt` and keep the output.
2. Note what the app does that the template does not: a build step, a `dist/` folder, a server,
   libraries from a CDN, an i18n layer, stored data and its key names. Each of these either becomes
   a deviation (step 7) or is removed on the way.
3. Read the app's current service worker. Note the cache name and storage keys: users' existing
   data must survive the migration.

## 1. Commands and CI (CMD)

Copy `template/Makefile` and `template/.github/workflows/check.yml` and adapt the Makefile's
first comment line. Keep the app's own extra targets (for example `make model`) below the standard
ones. Copy `template/scripts/check-pwa.mjs` and `template/package.json` (keep the app's name,
version and dependencies), then add `.gitignore` entries. From now on, `make check` shows what is left.

## 2. Layout (ARCH, FILE)

- Move the app's code into `src/` and styles into `src/styles.css`. Apps that load plain
  `<script>` files in order can keep doing that at first. Converting them to ES modules
  (`<script type="module" src="src/main.js">` with `import`) is a later, separate step.
- Copy libraries loaded from a CDN into `vendor/`, add a `make vendor` target that copies them
  from `node_modules/`, and pin them in `devDependencies`.
- Replace absolute URLs (`/app.js`) with relative ones.
- An app that is deployed from a subfolder (`docs/`, `public/`) can keep that folder: make it
  the app root, or set `ENTRIES` in `scripts/build-manifest.js` and `ROOT`-relative paths
  accordingly, and record the layout as a deviation.

## 3. Service worker and versions (SW, VER, UPD)

This is the step that changes how users get updates. Do it in one commit.

1. Copy `template/sw.js`, `template/scripts/build-manifest.js`, `template/scripts/serve.js`,
   `template/src/update.js`, `template/src/install.js`, `template/src/i18n.js`,
   `template/src/pwa-messages.js`, `template/src/toast.js` (or wire `toast`
   to the app's own) and create `src/version.js` with `APP_NAME` and `VERSION`.
2. Set `name` in `package.json` to the old cache prefix (without the trailing dash) if the app had one,
   so the new worker deletes the old caches on activation. Set `version` to the app's
   current version.
3. Delete the old version and precache machinery: hand-kept file lists, `version.js` with a
   global, `make bump`, a Python or shell build that writes `sw.js`, and code that registers the
   worker or shows an update banner. `src/update.js` replaces all of it.
4. In the app's entry point, call `startUpdates({ isBusy, confirmLoss, onChange, toast })` and
   `startInstallButton(...)` as in `template/src/main.js`, and add the `#install` button and
   `#install-dialog` markup from `template/index.html`.
5. `make manifest`, `make test`, then test by hand: install the *old* version in Chrome, deploy
   the new one locally (`make run`), and check that the old installation updates to the new
   version and keeps its data.

Old workers that call `skipWaiting()` on install (SW-05) take over by themselves one last time.
That is expected; afterwards the new rules apply.

## 4. Manifest, icons, page head (MAN, ICON, HTML)

- Add `"id": "./"` only if the manifest has no `id` yet and the app was installed from
  `start_url: "./"`. Then the browser's computed id does not change. If the old `start_url` was
  different, keep the identity the browser computed from it as `id`, and record that in DESIGN.md.
- Create `icons/icon-maskable.svg`, copy `template/scripts/icons.js`, run `make icons`, and remove
  old icon files (for example `apple-touch-icon.png` becomes `icon-180.png`).
- Add the CSP meta from `template/index.html`. Open the app with DevTools; every
  "Refused to …" message names something to move into a file (inline scripts and `onclick=""`)
  or into `vendor/`.

## 5. Tests (TEST)

Copy `template/tests/pwa.test.js`, `tests/update.test.js` and `tests/install.test.js` unchanged. Port the
app's own tests to `node --test` if they use another runner. Copy `template/scripts/browser-test.js`,
keep its PWA steps, and replace the counter steps with the app's main flows.

## 6. Documentation (DOC)

Add `AGENTS.md` (start from `template/AGENTS.md`), a `CLAUDE.md` with the single line `@AGENTS.md`, and
`PRODUCT.md`/`DESIGN.md` if missing. The README needs a screenshot from `docs/`, which
`make test-browser` writes.

## 7. Deviations

What remains is either fixed or recorded in `AGENTS.md`:

```
## Deviations

- Deviation ARCH-02: plain scripts in load order; converting to modules is planned.
- Deviation FILE-01: the app lives in docs/ (GitHub Pages from /docs).
```

`make check` then reports those rules as "skip". A deviation is a decision with a reason, not a
to-do list. If many apps need the same deviation, the standard should change instead.
