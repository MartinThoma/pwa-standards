// Keeps the standard, the checker, the template and the scaffolder consistent with each other.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createPwa, createSlug } from "../skills/pwa-standards/scripts/create-pwa.mjs";
import {
  STANDARDS_VERSION,
  checkApp,
  listLocalReferences,
  parseDeviations,
  readPngSize,
} from "../skills/pwa-standards/template/scripts/check-pwa.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKILL = join(REPO, "skills", "pwa-standards");
const TEMPLATE = join(SKILL, "template");
const STANDARDS = readFileSync(join(SKILL, "STANDARDS.md"), "utf8");
const scratch = mkdtempSync(join(tmpdir(), "pwa-standards-"));
after(() => rmSync(scratch, { recursive: true, force: true }));

const getFailures = (results) =>
  results.filter((result) => result.level === "MUST" && !result.ok && !result.skipped).map((result) => `${result.id} ${result.message}`);

/** A copy of the template with `edit(root)` applied, for checks that must fail. */
function createBrokenCopy(name, edit) {
  const root = join(scratch, name);
  cpSync(TEMPLATE, root, { recursive: true, filter: (source) => !source.includes("node_modules") });
  edit(root);
  return root;
}

function replaceInCopy(root, path, from, to) {
  const file = join(root, path);
  const text = readFileSync(file, "utf8");
  assert.ok(text.includes(from), `${path} does not contain ${from}`);
  writeFileSync(file, text.replace(from, to));
}

test("every rule ID the checker reports is defined in STANDARDS.md", async () => {
  const ids = new Set((await checkApp(TEMPLATE)).map((result) => result.id));
  for (const id of ids) assert.match(STANDARDS, new RegExp(`\\*\\*${id} \\((MUST|SHOULD)`), `${id} is not defined`);
});

test("the checker's level of each rule matches STANDARDS.md", async () => {
  for (const result of await checkApp(TEMPLATE)) {
    const level = new RegExp(`\\*\\*${result.id} \\((MUST|SHOULD)`).exec(STANDARDS)?.[1];
    // A MUST rule may have SHOULD checks for parts of it, but never the other way round.
    if (level === "SHOULD") assert.equal(result.level, "SHOULD", `${result.id} is a SHOULD rule`);
  }
});

test("the standards, checker, plugin and template name the same version", () => {
  assert.match(STANDARDS, new RegExp(`^Version ${STANDARDS_VERSION.replaceAll(".", "\\.")}$`, "m"));
  assert.equal(JSON.parse(readFileSync(join(REPO, ".claude-plugin", "plugin.json"), "utf8")).version, STANDARDS_VERSION);
  assert.match(readFileSync(join(TEMPLATE, "AGENTS.md"), "utf8"), new RegExp(`PWA standards ${STANDARDS_VERSION}`));
  assert.match(readFileSync(join(REPO, "CHANGELOG.md"), "utf8"), new RegExp(`## ${STANDARDS_VERSION} `));
});

test("the template passes every check, SHOULD rules included", async () => {
  const failed = (await checkApp(TEMPLATE)).filter((result) => !result.ok);
  assert.deepEqual(failed.map((result) => `${result.id} ${result.message}`), []);
});

test("a new app from the scaffolder passes every MUST check and carries its own name", async () => {
  const { root, slug } = await createPwa({ target: join(scratch, "new-app"), name: "Café Notes", shortName: "Notes", author: "Jane Doe" });
  assert.equal(slug, "cafe-notes");
  assert.deepEqual(getFailures(await checkApp(root)), []);
  assert.match(readFileSync(join(root, "asset-manifest.js"), "utf8"), /"name": "cafe-notes"/);
  assert.match(readFileSync(join(root, "index.html"), "utf8"), /<title>Café Notes<\/title>/);
  assert.match(readFileSync(join(root, "LICENSE"), "utf8"), /Jane Doe/);
});

test("the scaffolder refuses a short name the home screen would cut off", async () => {
  await assert.rejects(createPwa({ target: join(scratch, "too-long"), name: "A Name Far Too Long" }), /MAN-02/);
});

for (const [id, rule, path, from, to] of [
  ["sw-skip-waiting-on-install", "SW-05", "sw.js", "await cache.put(url, response);", "await cache.put(url, response); self.skipWaiting();"],
  ["sw-plain-urls", "SW-02", "sw.js", "`${url}?v=${version}`", "url"],
  ["register-without-update-via-cache", "UPD-02", "src/update.js", 'updateViaCache: "none" }));\n  }\n\n  function', '}));\n  }\n\n  function'],
  ["inline-script-allowed", "HTML-03", "index.html", "script-src 'self'", "script-src 'self' 'unsafe-inline'"],
  ["cdn-script", "ARCH-03", "index.html", '<script type="module" src="src/main.js">', '<script src="https://cdn.example.org/lib.js"></script><script type="module" src="src/main.js">'],
  ["absolute-url", "ARCH-04", "index.html", 'href="src/styles.css"', 'href="/src/styles.css"'],
  ["manifest-without-id", "MAN-02", "manifest.webmanifest", '"id": "./",', ""],
  ["version-mismatch", "VER-01", "src/version.js", 'VERSION = "0.1.0"', 'VERSION = "0.2.0"'],
  ["stale-asset-manifest", "FILE-02", "src/model.js", "never below zero", "never below zero (changed)"],
  ["no-dark-mode", "UX-01", "src/styles.css", "prefers-color-scheme: dark", "prefers-contrast: more"],
  ["ci-without-tests", "CMD-02", ".github/workflows/check.yml", "      - run: make test\n", ""],
]) {
  test(`the checker catches a broken rule: ${id}`, async () => {
    const root = createBrokenCopy(id, (copy) => replaceInCopy(copy, path, from, to));
    assert.ok(getFailures(await checkApp(root)).some((failure) => failure.startsWith(`${rule} `)), `${rule} not reported`);
  });
}

// UX-06: an app in several languages shows the generic texts in that language and sets <html lang>.
for (const [id, path, from, to] of [
  ["translated-without-generic-texts", "src/main.js", "  messages: TEXTS,\n});\ninstall", "});\ninstall"],
  ["translated-without-html-lang", "src/main.js", "applyLanguage(LANGUAGE, TEXTS, { app: APP_NAME });", ""],
]) {
  test(`the checker catches an app that is only partly translated: ${id}`, async () => {
    const root = createBrokenCopy(id, (copy) => replaceInCopy(copy, path, from, to));
    const results = await checkApp(root);
    assert.ok(results.some((result) => result.id === "UX-06" && !result.ok), "UX-06 not reported");
  });
}

// UX-06 is about apps in several languages only.
test("the checker leaves an app in one language alone", async () => {
  const root = createBrokenCopy("one-language", (copy) => {
    writeFileSync(join(copy, "src", "main.js"), 'import { startUpdates } from "./update.js";\nstartUpdates({ isBusy: () => false });\n');
  });
  assert.ok(!(await checkApp(root)).some((result) => result.id === "UX-06"));
});

test("a deviation listed in AGENTS.md turns a failure into a skip", async () => {
  const root = createBrokenCopy("deviation", (copy) => {
    replaceInCopy(copy, "manifest.webmanifest", '"id": "./",', "");
    replaceInCopy(copy, "AGENTS.md", "None. To deviate", "- Deviation MAN-02: kept the old identity.\n\nTo deviate");
    execFileSync(process.execPath, [join(copy, "scripts", "build-manifest.js")]);
  });
  const results = await checkApp(root);
  assert.deepEqual(getFailures(results), []);
  assert.ok(results.some((result) => result.id === "MAN-02" && result.skipped));
});

test("parseDeviations reads only real rule IDs", () => {
  assert.deepEqual([...parseDeviations("- Deviation SW-05: reason\n- Deviation <RULE-ID>: x")], ["SW-05"]);
});

test("readPngSize reads the size of a PNG and rejects other files", () => {
  assert.deepEqual(readPngSize(readFileSync(join(TEMPLATE, "icons", "icon-192.png"))), { width: 192, height: 192 });
  assert.equal(readPngSize(Buffer.from("<svg/>")), null);
});

test("listLocalReferences ignores other origins, data URLs and fragments", () => {
  const html = '<link href="a.css?v=1"><script src="https://x.org/y.js"></script><img src="data:image/png;base64,"><use href="#i"><img src="b.png#x">';
  assert.deepEqual(listLocalReferences(html), ["a.css", "b.png"]);
});

for (const [id, name, slug] of [
  ["spaces", "My Notes App", "my-notes-app"],
  ["accents", "Café Crème", "cafe-creme"],
  ["punctuation", "Wippit!", "wippit"],
]) {
  test(`createSlug makes a package and cache name: ${id}`, () => {
    assert.equal(createSlug(name), slug);
  });
}
