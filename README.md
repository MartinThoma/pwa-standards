# PWA standards

Rules, a reference app and a checker for small **offline-first progressive web apps**: static
files, no backend, no build step, installable on phones and desktops, and updated reliably
even when a CDN caches old files for hours.

The standards are made to be applied by coding agents (Claude Code, Codex, Cursor, Copilot …) as
well as by people:

- **[STANDARDS.md](skills/pwa-standards/STANDARDS.md)** has every rule with a stable ID (`SW-02`),
  a level (MUST / SHOULD) and the reason it exists.
- **[template/](skills/pwa-standards/template/)** is a complete, tested app ("Tally", a counter). It
  implements every rule: service worker, update flow, install button and version dialog, icons, CSP,
  dev server, unit tests and a headless-Chrome test of offline use and of updates behind a stale CDN.
- **[check-pwa.mjs](skills/pwa-standards/template/scripts/check-pwa.mjs)** checks an app and prints
  the rule ID of each failure. It uses Node.js only, with no install. Every app gets a copy, so
  `make check` works in CI.
- **[create-pwa.mjs](skills/pwa-standards/scripts/create-pwa.mjs)** creates a new app from the template.
- **[ADOPT.md](skills/pwa-standards/ADOPT.md)** brings an existing app up to the standards, step by step.
- **[SKILL.md](skills/pwa-standards/SKILL.md)** tells an agent when and how to use all of the above.

![The template app](skills/pwa-standards/template/docs/screenshot.png)

## Use it

### Claude Code: install the plugin

```
/plugin marketplace add MartinThoma/pwa-standards
/plugin install pwa-standards@pwa-standards
```

Claude then uses the skill on its own when you ask for a PWA, offline support, an install button,
or a review. To offer it to everyone working on a project, commit `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "pwa-standards": { "source": { "source": "github", "repo": "MartinThoma/pwa-standards" } }
  },
  "enabledPlugins": { "pwa-standards@pwa-standards": true }
}
```

This does not install anything by itself. After trusting the project folder, each person still
installs the plugin once (`/plugin install pwa-standards@pwa-standards`).

### Claude Code without the plugin system, or other agents that read skills

The skill folder is self-contained. Copy or symlink it:

```sh
git clone https://github.com/MartinThoma/pwa-standards.git
ln -s "$PWD/pwa-standards/skills/pwa-standards" ~/.claude/skills/pwa-standards   # all projects
# or: cp -r pwa-standards/skills/pwa-standards <project>/.claude/skills/            # one project
```

### Any agent: point the app's AGENTS.md at the standards

Every app made from the template has an `AGENTS.md` that names the standards version and lists
its deviations, plus a `CLAUDE.md` containing `@AGENTS.md`. For an agent without the skill, add the link:

```markdown
This app follows the PWA standards 1.1.0:
https://github.com/MartinThoma/pwa-standards/blob/main/skills/pwa-standards/STANDARDS.md
Run `make check` (rule IDs of failures), `make test` and, for releases, `make test-browser`.
```

### By hand

```sh
make new-app DIR=../my-app NAME="My App"     # then: cd ../my-app && make check test run
make check-app APP=../existing-app           # what an existing app is missing, by rule ID
```

Node.js 22 or later is needed. Playwright and Google Chrome are needed only for
`make test-browser` and `make icons`.

## What the rules cover

| prefix | topic                                                                    |
|--------|--------------------------------------------------------------------------|
| ARCH   | static files, no bundler, ES modules, nothing from other origins          |
| FILE   | repository layout, generated asset manifest                               |
| MAN    | web app manifest fields                                                   |
| ICON   | SVG sources, maskable safe zone, rendered PNGs, iOS icon                  |
| HTML   | page head, Content-Security-Policy, works without a service worker        |
| SW     | precaching with `?v=<build>`, cache naming, no self-activation             |
| VER    | semver plus content-hash build, shown to the user                         |
| UPD    | update checks that get past CDNs, no reload while work is open            |
| INS    | install button and version dialog on every browser                        |
| UX     | dark mode, safe areas, touch targets, reduced motion, languages           |
| DEV    | LAN dev server with an allow-list                                         |
| TEST   | `node --test` and a headless-Chrome test of offline use and updates       |
| CMD    | the same `make` targets in every app, CI                                  |
| DOC    | README with screenshots, PRODUCT.md, DESIGN.md, AGENTS.md                 |
| STYLE  | naming, comments that keep the why                                        |
| DEP    | any HTTPS static host, no server configuration                            |

## Keeping apps up to date

The standards are versioned (see [CHANGELOG.md](CHANGELOG.md)). To move an app to a new version,
copy the generic files from the template again: `sw.js`, `src/update.js`, `src/install.js`,
`src/i18n.js`, `src/pwa-messages.js`, `src/toast.js`, `scripts/build-manifest.js`, `scripts/serve.js`,
`scripts/icons.js`, `scripts/check-pwa.mjs` and `tests/pwa.test.js`, `tests/update.test.js`,
`tests/install.test.js` and `tests/i18n.test.js`.
Then raise the version in the app's `AGENTS.md`, and run `make manifest check test test-browser`.

## Contributing

See [AGENTS.md](AGENTS.md); it applies to people too. In short, a change to a rule changes
STANDARDS.md, the template and the checker together, and `make test` keeps them in agreement.

## License

MIT
