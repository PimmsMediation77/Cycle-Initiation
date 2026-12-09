#!/usr/bin/env node
/**
 * npm test : contrôles rapides de l'app avant un commit ou une version.
 * - syntaxe JavaScript de app/app.js
 * - fichiers référencés par app/index.html présents
 * - identifiants utilisés par app.js (#id) présents dans index.html
 * - numéro de version de index.html identique à celui de package.json
 */

import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = path.join(ROOT, "app");
const erreurs = [];

const syntaxe = spawnSync(process.execPath, ["--check", path.join(APP, "app.js")], { encoding: "utf8" });
if (syntaxe.status !== 0) erreurs.push(`Syntaxe de app.js :\n${syntaxe.stderr.trim()}`);

const html = readFileSync(path.join(APP, "index.html"), "utf8");
for (const [, ref] of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) {
  if (!existsSync(path.join(APP, ref))) erreurs.push(`Fichier introuvable référencé par index.html : ${ref}`);
}

const js = readFileSync(path.join(APP, "app.js"), "utf8");
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
for (const [, id] of js.matchAll(/\$\("#([\w-]+)"\)/g)) {
  if (!ids.has(id)) erreurs.push(`app.js utilise #${id}, absent de index.html`);
}

const version = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8")).version;
const versionHtml = html.match(/data-app-version="([^"]+)"/)?.[1];
if (versionHtml !== version) erreurs.push(`Version de index.html (${versionHtml}) différente de package.json (${version})`);

if (erreurs.length) {
  for (const e of erreurs) console.error(`✗ ${e}`);
  process.exit(1);
}
console.log(`✓ App contrôlée (v${version}) : syntaxe, fichiers, identifiants, version`);
