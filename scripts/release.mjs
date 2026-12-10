#!/usr/bin/env node
/**
 * npm run "do rel" : publication d'une nouvelle version.
 * Adapté de scripts/release.mjs d'Outil Stats, sans base de données.
 *
 * 1. Vérifie le dépôt Git (branche main, à jour avec origin) ; propose de commiter
 *    les modifications en cours avec les mêmes contrôles que « do commit »
 * 2. Lance npm test (contrôle de l'app)
 * 3. Demande la note de version pour les CoNum (obligatoire) : un résumé et des points clés
 * 4. Exécute commit-and-tag-version : numéro de version (package.json, app/index.html,
 *    app/releases/), CHANGELOG.md, notes de version (scripts/update-release-artifacts.mjs,
 *    page « Nouveautés » app/releases/), commit « chore(release) » et tag
 * 5. Pousse vers origin (tags inclus)
 * 6. Suit la publication GitHub Pages si gh est disponible
 *
 * Options :
 *   --release-as patch|minor|major|x.y.z   forcer le type de version
 *   --notes-file <fichier.json>            note de version : { "resume": "…", "points": ["…"] }
 *                                          (modèle : scripts/release-notes/exemple.json)
 *   -y, --yes                              répondre oui à toutes les questions
 *   --no-push                              ne pas pousser (version locale seulement)
 *   --skip-tests                           ne pas lancer npm test
 *   --dry-run                              contrôles seulement, rien n'est modifié
 */

import { execSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findBlockedFiles, findSuspectedSecrets, stagedFiles, suggestMessage } from "./commit-checks.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGE_JSON = path.join(ROOT, "package.json");

const args = process.argv.slice(2);
const flags = {
  dryRun: args.includes("--dry-run"),
  yes: args.includes("-y") || args.includes("--yes"),
  noPush: args.includes("--no-push"),
  skipTests: args.includes("--skip-tests"),
  releaseAs: getArgValue("--release-as"),
  notesFile: getArgValue("--notes-file"),
};

function getArgValue(name) {
  const idx = args.indexOf(name);
  return idx >= 0 ? args[idx + 1] : undefined;
}

function logStep(msg) { console.log(`\n▶ ${msg}`); }
function logInfo(msg) { console.log(`  ${msg}`); }
function logOk(msg) { console.log(`✓ ${msg}`); }
function fail(msg) {
  console.error(`\n✗ ${msg}`);
  process.exit(1);
}

function run(cmd, opts = {}) {
  logStep(cmd);
  if (flags.dryRun && !opts.runInDryRun) {
    logInfo("(dry-run) commande ignorée");
    return "";
  }
  try {
    return execSync(cmd, { cwd: ROOT, encoding: "utf8", stdio: opts.silent ? "pipe" : "inherit" });
  } catch {
    fail(`Échec : ${cmd}`);
  }
}

function runCapture(cmd) {
  return execSync(cmd, { cwd: ROOT, encoding: "utf8", stdio: "pipe" }).trim();
}

function commandExists(name) {
  try {
    execSync(process.platform === "win32" ? `where ${name}` : `command -v ${name}`, { stdio: "pipe" });
    return true;
  } catch {
    return false;
  }
}

async function confirm(question, defaultYes = false) {
  if (flags.yes) return true;
  const rl = createInterface({ input, output });
  const hint = defaultYes ? "[O/n]" : "[o/N]";
  const answer = (await rl.question(`${question} ${hint} `)).trim().toLowerCase();
  rl.close();
  if (!answer) return defaultYes;
  return ["o", "oui", "y", "yes"].includes(answer);
}

function hasRemote() {
  try {
    runCapture("git remote get-url origin");
    return true;
  } catch {
    return false;
  }
}

async function commitPendingChanges() {
  const status = runCapture("git status --porcelain");
  if (!status) return;

  console.log("\nModifications non commitées :\n");
  console.log(status);

  if (flags.dryRun) {
    logInfo("(dry-run) elles seraient commitées automatiquement avant la version");
    return;
  }
  if (!(await confirm("Les commiter automatiquement avant la version ?", true))) {
    fail('Commitez-les d\'abord (npm run "do commit") puis relancez.');
  }

  run("git add -A", { silent: true });
  const blocked = findBlockedFiles(stagedFiles());
  const secrets = findSuspectedSecrets();
  if (blocked.length || secrets.length) {
    for (const { path: p, reason } of blocked) console.error(`  ✗ ${p} : ${reason}`);
    for (const { path: p, label } of secrets) console.error(`  ⚠ ${p} : ${label}`);
    execSync("git reset -q", { cwd: ROOT });
    fail('Fichiers refusés ou secrets suspects : vérifiez avec npm run "do commit" avant la version.');
  }
  const message = suggestMessage(stagedFiles());
  run(`git commit -m ${JSON.stringify(message)}`);
  logOk("Modifications commitées");
}

async function checkGitState() {
  logStep("Vérification du dépôt Git");
  if (!existsSync(path.join(ROOT, ".git"))) fail("Ce dossier n'est pas un dépôt Git.");

  const branch = runCapture("git branch --show-current");
  if (branch !== "main") fail(`Branche actuelle : « ${branch} ». Passez sur main avant de publier.`);
  logOk(`Branche : ${branch}`);

  const remote = hasRemote();
  if (remote) run("git fetch origin", { silent: true, runInDryRun: true });
  else logInfo("Aucun dépôt distant (origin) : la version restera locale.");

  await commitPendingChanges();

  if (!flags.dryRun && runCapture("git status --porcelain")) {
    fail("Il reste des modifications non commitées.");
  }
  logOk("Arbre de travail propre");

  if (remote) {
    let counts = "0\t0";
    try {
      counts = runCapture("git rev-list --left-right --count origin/main...HEAD");
    } catch {
      logInfo("Branche main absente sur origin : elle sera créée au push.");
    }
    const [behind, ahead] = counts.split("\t").map(Number);
    if (behind > 0) fail(`En retard de ${behind} commit(s) sur origin/main : faites un git pull.`);
    if (ahead > 0) logInfo(`${ahead} commit(s) local(aux) seront poussés`);
    logOk(`Dépôt distant : ${runCapture("git remote get-url origin")}`);
  }
  return remote;
}

function runTests() {
  if (flags.skipTests) {
    logInfo("Contrôles ignorés (--skip-tests)");
    return;
  }
  run("npm test", { runInDryRun: true });
  logOk("Contrôles de l'app OK");
}

function hasTags() {
  try {
    return Boolean(runCapture("git tag --list v*"));
  } catch {
    return false;
  }
}

/* Note de version pour les CoNum : lue dans --notes-file, sinon demandée. Obligatoire. */
function verifierNote(note, origine) {
  const resume = String(note?.resume || "").trim();
  const points = (Array.isArray(note?.points) ? note.points : []).map((p) => String(p).trim()).filter(Boolean);
  if (!resume) fail(`Note de version sans résumé (${origine}).`);
  if (!points.length) fail(`Note de version sans point clé (${origine}).`);
  return { resume, points };
}

async function demanderNote() {
  logStep("Note de version (affichée dans « Nouveautés » pour les CoNum)");
  if (flags.notesFile) {
    const fichier = path.resolve(ROOT, flags.notesFile);
    if (!existsSync(fichier)) fail(`Fichier de note introuvable : ${fichier}`);
    let note;
    try { note = JSON.parse(readFileSync(fichier, "utf8")); } catch { fail(`Note illisible (JSON attendu) : ${fichier}`); }
    const ok = verifierNote(note, flags.notesFile);
    logInfo(`Résumé : ${ok.resume}`);
    for (const p of ok.points) logInfo(`• ${p}`);
    return ok;
  }
  if (flags.yes || flags.dryRun) {
    if (flags.dryRun) { logInfo("(dry-run) la note serait demandée ici"); return null; }
    fail('Avec -y, donnez la note avec --notes-file <fichier.json> (modèle : scripts/release-notes/exemple.json).');
  }
  const rl = createInterface({ input, output });
  const resume = (await rl.question("Résumé en une phrase, pour les CoNum : ")).trim();
  const points = [];
  console.log("Points clés, un par ligne (ligne vide pour terminer) :");
  for (;;) {
    const ligne = (await rl.question("  • ")).trim();
    if (!ligne) break;
    points.push(ligne);
  }
  rl.close();
  return verifierNote({ resume, points }, "saisie");
}

function runVersioning(note) {
  // La note passe par un fichier temporaire, lu par scripts/update-release-artifacts.mjs (postchangelog).
  const fichierNote = path.join(os.tmpdir(), `cycle-note-${process.pid}.json`);
  writeFileSync(fichierNote, JSON.stringify(note), "utf8");
  process.env.RELEASE_NOTES_FILE = fichierNote;
  // Première version : on garde le numéro de package.json au lieu de l'augmenter.
  const options = flags.releaseAs ? `--release-as ${flags.releaseAs}` : hasTags() ? "" : "--first-release";
  run(`npx commit-and-tag-version ${options}`.trim());
}

function currentVersion() {
  return JSON.parse(readFileSync(PACKAGE_JSON, "utf8")).version;
}

function githubRepo() {
  const match = runCapture("git remote get-url origin").match(/github\.com[:/](.+?)(?:\.git)?$/);
  return match ? match[1] : null;
}

async function findPagesRun(sha) {
  for (let i = 0; i < 24; i++) {
    const out = runCapture(`gh run list --workflow=deploy-pages.yml --commit ${sha} --limit 1 --json databaseId,url`);
    const [found] = JSON.parse(out);
    if (found) return found;
    await new Promise((r) => setTimeout(r, 5_000));
  }
  return undefined;
}

async function watchPages() {
  const repo = githubRepo();
  if (!repo) return;
  const [owner, name] = repo.split("/");
  const pagesUrl = `https://${owner.toLowerCase()}.github.io/${name}/`;

  logStep("Publication GitHub Pages");
  if (!commandExists("gh")) {
    logInfo(`Suivi : https://github.com/${repo}/actions`);
    logInfo(`Adresse : ${pagesUrl}`);
    return;
  }
  const sha = runCapture("git rev-parse HEAD");
  const pagesRun = await findPagesRun(sha);
  if (!pagesRun) {
    logInfo(`Aucune publication trouvée après 2 min : vérifiez https://github.com/${repo}/actions`);
    return;
  }
  logInfo(`Suivi : ${pagesRun.url}`);
  logInfo("Surveillance en cours (Ctrl+C pour quitter sans attendre)…");
  const watch = spawnSync("gh", ["run", "watch", String(pagesRun.databaseId), "--exit-status"], { cwd: ROOT, stdio: "inherit" });
  if (watch.status !== 0) fail(`La publication a échoué : ${pagesRun.url}`);
  logOk(`En ligne : ${pagesUrl}`);
}

async function main() {
  console.log("\n╔══════════════════════════════════════╗");
  console.log("║   Version Cycle Initiation           ║");
  console.log("╚══════════════════════════════════════╝");
  if (flags.dryRun) console.log("\n⚠ Mode dry-run : aucune modification\n");

  const remote = await checkGitState();
  runTests();
  const note = await demanderNote();

  if (flags.dryRun) {
    logOk("Dry-run terminé : rien n'a été modifié");
    return;
  }
  if (!(await confirm("\nCréer la nouvelle version ?", true))) {
    console.log("\nVersion annulée.");
    return;
  }

  runVersioning(note);
  const version = currentVersion();

  if (remote && !flags.noPush) {
    run("git push --follow-tags -u origin main");
    logOk(`v${version} poussée sur origin/main`);
    await watchPages();
  } else {
    logInfo(flags.noPush ? "Push ignoré (--no-push)" : "Pas de dépôt distant : rien n'a été poussé.");
  }

  console.log(`\n✓ Version v${version} terminée\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
