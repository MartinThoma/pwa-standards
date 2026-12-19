#!/usr/bin/env node
// Creates a new app from template/: copies it and puts the new app's name everywhere the template
// says "Tally". The result passes `make check` and `make test` right away; then replace the example
// feature (src/model.js, the counter in index.html and src/main.js, tests/model.test.js and the
// feature steps of scripts/browser-test.js) with the app's own.
//
// Usage: node scripts/create-pwa.mjs <target-dir> --name "My App" [--short-name "MyApp"]
//                                    [--description "…"] [--author "Jane Doe"]
// Node.js standard library only.

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const TEMPLATE = join(dirname(fileURLToPath(import.meta.url)), "..", "template");
const SKIP = new Set(["node_modules", "test-output"]);

/** "My Notes App" -> "my-notes-app": the package name, cache prefix and storage key. */
export function createSlug(name) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseArguments(argv) {
  const options = { target: null };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) options[arg.slice(2)] = argv[++i];
    else options.target = arg;
  }
  return options;
}

function getGitAuthor() {
  try {
    return execFileSync("git", ["config", "user.name"], { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

/** Applies `[pattern, replacement]` pairs to a file of the new app. */
function replaceInFile(root, path, replacements) {
  const file = join(root, path);
  let text = readFileSync(file, "utf8");
  for (const [pattern, replacement] of replacements) text = text.replace(pattern, replacement);
  writeFileSync(file, text);
}

export async function createPwa({ target, name, shortName = name, description, author = getGitAuthor() }) {
  if (!target || !name) throw new Error('Usage: create-pwa.mjs <target-dir> --name "My App"');
  const root = resolve(target);
  if (existsSync(root) && readdirSync(root).some((entry) => entry !== ".git")) {
    throw new Error(`${root} is not empty`);
  }
  if (shortName.length > 12) throw new Error(`--short-name "${shortName}" is longer than 12 characters (MAN-02)`);
  const slug = createSlug(name);
  cpSync(TEMPLATE, root, { recursive: true, filter: (source) => !SKIP.has(source.split(/[\\/]/).pop()) });

  const json = JSON.stringify; // safe quoting for names with quotes or backslashes
  const words = [/\bTally\b/g, name];
  replaceInFile(root, "package.json", [[/"name": "tally"/, `"name": ${json(slug)}`]]);
  replaceInFile(root, "package-lock.json", [[/"name": "tally"/g, `"name": ${json(slug)}`]]);
  replaceInFile(root, "manifest.webmanifest", [
    [/"name": "Tally"/, `"name": ${json(name)}`],
    [/"short_name": "Tally"/, `"short_name": ${json(shortName)}`],
  ]);
  replaceInFile(root, "src/version.js", [[/APP_NAME = "Tally"/, `APP_NAME = ${json(name)}`]]);
  replaceInFile(root, "src/main.js", [[/STORAGE_KEY = "tally"/, `STORAGE_KEY = ${json(slug)}`]]);
  for (const path of ["index.html", "README.md", "PRODUCT.md", "DESIGN.md", "Makefile", "src/styles.css"]) {
    replaceInFile(root, path, [words]);
  }
  if (description) {
    const text = description.replace(/"/g, "&quot;");
    replaceInFile(root, "index.html", [[/(<meta name="description" content=")[^"]*/, `$1${text}`]]);
    replaceInFile(root, "manifest.webmanifest", [[/"description": "[^"]*"/, `"description": ${json(description)}`]]);
    replaceInFile(root, "package.json", [[/"description": "[^"]*"/, `"description": ${json(description)}`]]);
  }
  replaceInFile(root, "LICENSE", [[/YEAR/, String(new Date().getFullYear())], [/AUTHOR/, author || "AUTHOR"]]);

  const { writeManifest } = await import(pathToFileURL(join(root, "scripts", "build-manifest.js")).href);
  writeManifest();
  return { root, slug };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const options = parseArguments(process.argv.slice(2));
  try {
    const { root, slug } = await createPwa({
      target: options.target,
      name: options.name,
      shortName: options["short-name"],
      description: options.description,
      author: options.author,
    });
    console.log(`Created ${root} (package and cache name "${slug}").

Next:
  cd ${options.target}
  make check && make test          # passes right away
  make install && make icons       # after drawing icons/icon.svg and icons/icon-maskable.svg
  make run                         # http://localhost:8000/
Then replace the example counter with the app (see AGENTS.md) and fill in PRODUCT.md and DESIGN.md.`);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
