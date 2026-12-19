# Changelog

The standards use semantic versioning. A new MUST rule, or a MUST rule that becomes stricter,
is a major version. A new SHOULD rule or a template improvement that apps may adopt is a minor
version. Wording and fixes are a patch. Apps state the version they follow in their `AGENTS.md`.

## 1.1.0 (2026-12-19)

- New rule UX-06 (SHOULD): an app in several languages picks the browser's preferred language,
  sets `<html lang>`, and shows the install dialog and update messages in that language too.
- Template: new generic modules `src/i18n.js` (`detectLanguage`, `formatMessage` with plurals,
  `applyLanguage`, `data-i18n` attributes) and `src/pwa-messages.js` (the generic texts in English,
  German, French, Spanish, Indonesian and Simplified Chinese), with `tests/i18n.test.js`.
  `startUpdates()` and `startInstallButton()` take an optional `messages`; without it they show
  the same English texts as before. The template app "Tally" is translated as the example.
- Browser test: the main steps run with `locale: "en-US"`; a new step checks a German browser.
- Fix (template `styles.css`): `[hidden] { display: none !important; }`. Before, `.button`'s
  `display: inline-flex` beat the `hidden` attribute, so "Update now" and "Install now" showed
  in the version dialog even when they did not apply. The browser test now checks it. Apps
  copy that rule into their own `styles.css`.
- To upgrade an app: copy `src/update.js`, `src/install.js`, `src/i18n.js`, `src/pwa-messages.js`,
  `tests/i18n.test.js`, `tests/install.test.js` and `scripts/check-pwa.mjs` (install.js and
  update.js now import i18n.js). Nothing else has to change for an app in one language.

## 1.0.0 (2026-12-19)

First version, distilled from six offline-first web apps. Rules ARCH, FILE, MAN, ICON, HTML,
SW, VER, UPD, INS, UX, DEV, TEST, CMD, DOC, STYLE and DEP. Template app "Tally", checker
`check-pwa.mjs`, scaffolder `create-pwa.mjs`, Claude Code plugin.
