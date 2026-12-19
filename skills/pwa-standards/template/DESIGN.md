# Design: Tally

## Architecture

Follows the PWA standards 1.1.0 without deviations. App logic in `src/model.js` (no DOM, unit
tested), UI wiring in `src/main.js`. The count is stored in `localStorage` on every change, so
`isBusy()` is always false and updates are applied as soon as they are downloaded.

Languages (UX-06): `main.js` picks the language once at start with `detectLanguage()`
(`src/i18n.js`), merges the generic texts (`src/pwa-messages.js`) with the app's own
(`src/messages.js`), translates the page's `data-i18n` elements, sets `<html lang>`, and passes
the texts to `startUpdates()` and `startInstallButton()`. Dynamic texts go through `say()`.

## Visual design

- Tokens in `src/styles.css` (`--bg`, `--surface`, `--text`, `--muted`, `--line`, `--accent`,
  `--ok`, `--bad`), each with a light and a dark value.
- System font stack; the count uses tabular figures and scales with the viewport (`clamp`).
- Buttons are pills of at least 44 px; the two counting buttons are 88 px circles.
- One accent colour (blue). Green and red only mean "latest version" / "newer version available".

## Motion

Buttons shrink slightly while pressed; toasts fade in. All motion is off with `prefers-reduced-motion`.
