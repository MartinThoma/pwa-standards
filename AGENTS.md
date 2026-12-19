# Working on the PWA standards

This repository is a Claude Code plugin marketplace with one plugin (the repository root) and one
skill, `skills/pwa-standards/`. The skill folder must stay self-contained: it is also copied on its
own into `~/.claude/skills/`, so nothing in it may refer to files outside it.

## Layout

- `skills/pwa-standards/SKILL.md`: when and how an agent uses the standards. Keep it short (well
  under 500 lines) and put details into the files it links to.
- `skills/pwa-standards/STANDARDS.md`: the rules. IDs never change meaning and are never reused; a
  rule that goes away is marked "(removed in x.y.z)".
- `skills/pwa-standards/template/`: the reference app. It is also what `create-pwa.mjs` copies.
- `skills/pwa-standards/template/scripts/check-pwa.mjs`: the checker (Node.js standard library only).
- `tests/standards.test.js`: keeps rules, checker, template, scaffolder and versions in agreement.

## Changing a rule

1. Change STANDARDS.md, the template, and the checker (if the rule can be checked) in one commit.
2. For a new check, add a case to "the checker catches a broken rule" in `tests/standards.test.js`
   that breaks a copy of the template and expects the rule ID.
3. Run the checker against real apps that follow the standards. A check that fails on code that
   meets the rule is wrong; make it accept equivalent code instead of the template's exact syntax.
4. Raise the version (rules in CHANGELOG.md) in STANDARDS.md, `STANDARDS_VERSION` in check-pwa.mjs,
   `.claude-plugin/plugin.json`, `template/AGENTS.md` and CHANGELOG.md. The tests check that they agree.
5. `make test`; for changes to the service worker, update, install or the page, also `make test-browser`.

## Conventions

- Function names start with a verb; predicates may start with `is`/`has`/`can`.
- Test names say which capability they check. Table-driven cases get an ID (`["sw-plain-urls", …]`).
- Comments keep the *why*, especially for cache and update behaviour.
- Writing is plain English for an international audience: short sentences, no idioms.
