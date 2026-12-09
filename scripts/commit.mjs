#!/usr/bin/env node
/**
 * npm run "do commit" : commit de toutes les modifications, avec garde-fous.
 *
 * 1. Affiche la branche et les fichiers modifiés
 * 2. Indexe tout (git add -A) puis refuse les fichiers sensibles :
 *    .env, clés, sauvegardes, archives, Excel/CSV hors docs, fichiers > 5 Mo
 * 3. Signale les lignes ajoutées qui ressemblent à un secret (confirmation exigée)
 * 4. Propose un message conventionnel déduit des fichiers (type, zone, fichiers touchés) :
 *    Entrée pour l'accepter, « m » pour le modifier
 * 5. Commite
 *
 * Options :
 *   -m "<message>"   message du commit (sinon message proposé)
 *   -y, --yes        accepte la proposition sans question (les secrets suspects restent demandés)
 *   --dry-run        contrôles seulement, rien n'est commité ; l'index est vidé à la fin
 *
 * En cas d'arrêt, les fichiers restent modifiés mais ne sont plus indexés (git reset).
 */

import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  COMMIT_TYPES,
  findBlockedFiles,
  findSuspectedSecrets,
  isConventionalMessage,
  stagedFiles,
  suggestMessage,
} from "./commit-checks.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);

const args = process.argv.slice(2);
const flags = {
  yes: args.includes("-y") || args.includes("--yes"),
  dryRun: args.includes("--dry-run"),
  message: getArgValue("-m") ?? getArgValue("--message"),
};

function getArgValue(name) {
  const idx = args.indexOf(name);
  return idx >= 0 ? args[idx + 1] : undefined;
}

function git(gitArgs, { inherit = false } = {}) {
  const result = spawnSync("git", gitArgs, { encoding: "utf8", stdio: inherit ? "inherit" : "pipe" });
  if (result.status !== 0) {
    fail(`git ${gitArgs.join(" ")} a échoué${result.stderr ? ` : ${result.stderr.trim()}` : ""}`);
  }
  return result.stdout ?? "";
}

function logStep(msg) {
  console.log(`\n▶ ${msg}`);
}

function logOk(msg) {
  console.log(`✓ ${msg}`);
}

function fail(msg) {
  console.error(`\n✗ ${msg}`);
  process.exit(1);
}

/** Arrêt après indexation : désindexe pour laisser le dépôt comme avant. */
function abort(msg) {
  spawnSync("git", ["reset", "-q"]);
  fail(`${msg}\n  Rien n'a été commité ; les fichiers sont désindexés, vos modifications sont intactes.`);
}

async function ask(rl, question) {
  return (await rl.question(question)).trim();
}

async function confirm(rl, question, defaultYes) {
  const hint = defaultYes ? "[O/n]" : "[o/N]";
  const answer = (await ask(rl, `${question} ${hint} `)).toLowerCase();
  if (!answer) return defaultYes;
  return ["o", "oui", "y", "yes"].includes(answer);
}

/** Modification guidée du message proposé : Entrée garde chaque valeur proposée. */
async function editMessage(rl, proposal) {
  const [, defType, defScope = "", defDescription] = proposal.match(/^(\w+)(?:\(([^)]+)\))?: (.*)$/);
  console.log(`\nTypes : ${Object.keys(COMMIT_TYPES).join(" · ")} (feat et fix apparaissent dans le CHANGELOG)`);
  let type;
  while (!type) {
    const answer = (await ask(rl, `Type [${defType}] : `)).toLowerCase() || defType;
    if (COMMIT_TYPES[answer]) type = answer;
    else console.log("  Type inconnu.");
  }
  const scopeAnswer = await ask(rl, `Zone [${defScope || "aucune"}] (« - » pour aucune) : `);
  const scope = scopeAnswer === "-" ? "" : scopeAnswer || defScope;
  const description = (await ask(rl, `Description [${defDescription}] : `)) || defDescription;
  return `${type}${scope ? `(${scope})` : ""}: ${description}`;
}

async function main() {
  console.log("\n── Commit Cycle Initiation ──");

  const branch = git(["branch", "--show-current"]).trim();
  logOk(`Branche : ${branch || "(détachée)"}`);

  const status = git(["status", "--porcelain"]);
  if (!status.trim()) {
    logOk("Rien à commiter : l'arbre de travail est propre.");
    return;
  }

  logStep("Indexation des modifications (git add -A)");
  git(["add", "-A"]);
  const files = stagedFiles();
  if (!files.length) {
    logOk("Rien à commiter.");
    return;
  }
  console.log(git(["status", "--short"]).trimEnd());

  logStep("Contrôle des fichiers");
  const blocked = findBlockedFiles(files);
  if (blocked.length) {
    for (const { path: p, reason } of blocked) console.error(`  ✗ ${p} : ${reason}`);
    abort(
      "Fichier(s) refusé(s). Ajoutez-les à .gitignore, déplacez-les hors du projet, ou s'ils doivent vraiment être versionnés, commitez-les à la main (git add <fichier> puis git commit).",
    );
  }
  logOk(`${files.length} fichier(s) contrôlé(s)`);

  logStep("Recherche de secrets dans les lignes ajoutées");
  const secrets = findSuspectedSecrets();
  const rl = createInterface({ input, output });
  // Ctrl+C ou fin de saisie pendant une question : désindexer avant de quitter.
  let answered = false;
  rl.on("close", () => {
    if (!answered) abort("Commit interrompu.");
  });
  let message = flags.message?.trim();
  try {
    if (secrets.length) {
      for (const { path: p, line, label } of secrets) console.error(`  ⚠ ${p} : ${label}\n      ${line}`);
      // Toujours demandé, même avec --yes : un secret commité reste dans l'historique.
      if (!(await confirm(rl, "\nCes lignes ressemblent à des secrets. Commiter quand même ?", false))) {
        abort("Retirez les secrets (variables d'environnement, .env non versionné) puis relancez.");
      }
    } else {
      logOk("Aucun secret détecté");
    }

    if (message && !isConventionalMessage(message)) {
      console.log(`\n⚠ Message non conventionnel : « ${message} » (attendu : type(zone): description), remplacé par la proposition.`);
      message = undefined;
    }
    message ??= suggestMessage(files);

    console.log(`\nMessage : ${message}`);
    if (flags.dryRun) {
      spawnSync("git", ["reset", "-q"]);
      logOk("Dry-run : contrôles passés, rien n'a été commité (index vidé).");
      return;
    }
    while (!flags.yes) {
      const answer = (
        await ask(rl, `Commiter ${files.length} fichier(s) ? [Entrée] oui · m : modifier le message · n : annuler `)
      ).toLowerCase();
      if (!answer || ["o", "oui", "y", "yes"].includes(answer)) break;
      if (["n", "non", "no"].includes(answer)) abort("Commit annulé.");
      if (answer === "m") {
        message = await editMessage(rl, message);
        console.log(`\nMessage : ${message}`);
      }
    }
  } finally {
    answered = true;
    rl.close();
  }

  logStep("Commit");
  // Les hooks Git éventuels s'exécutent normalement.
  git(["commit", "-m", message], { inherit: true });
  logOk(`Commit créé : ${git(["log", "-1", "--format=%h %s"]).trim()}`);
}

main().catch((error) => abort(error instanceof Error ? error.message : String(error)));
