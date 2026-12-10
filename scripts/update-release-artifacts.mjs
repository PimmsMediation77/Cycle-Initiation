#!/usr/bin/env node
/**
 * Notes de version : écrit app/releases/releases.json et app/releases/releases.js
 * (window.RELEASES_DATA), lus par la page app/releases/index.html (« Nouveautés »).
 * Sur le modèle des ateliers Bureautique (packages/atelier-core/scripts/update-release-artifacts.mjs),
 * avec en plus une note écrite pour les CoNum (résumé et points clés).
 *
 * Lancé par commit-and-tag-version après le changelog (.versionrc.cjs, postchangelog) :
 * la version de package.json est déjà la nouvelle. La note vient du fichier JSON
 * indiqué dans RELEASE_NOTES_FILE (posé par scripts/release.mjs) :
 *   { "resume": "Une phrase pour les CoNum", "points": ["…", "…"] }
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOSSIER = path.join(ROOT, "app", "releases");
const TAG_PREFIX = "v";
const CONVENTIONNEL = /^(?<type>[a-z]+)(\((?<scope>[^)]+)\))?(?<breaking>!)?: (?<description>.+)$/;

const LIBELLES = {
  feat: "Ajouté", fix: "Corrigé", perf: "Performance", refactor: "Refactorisation",
  docs: "Documentation", test: "Test", chore: "Maintenance", build: "Build", ci: "CI",
  style: "Style", revert: "Annulation", other: "Autre",
};

function git(args) {
  return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

function lireJson(fichier, defaut) {
  try { return JSON.parse(readFileSync(fichier, "utf8")); } catch { return defaut; }
}

function dernierTag() {
  try { return git(["describe", "--tags", "--abbrev=0", "--match", `${TAG_PREFIX}*`]); } catch { return ""; }
}

function typeDeVersion(avant, apres) {
  if (!avant) return "initial";
  const [a1, a2] = avant.split(".").map(Number);
  const [b1, b2] = apres.split(".").map(Number);
  if (b1 > a1) return "major";
  if (b2 > a2) return "minor";
  return "patch";
}

function commits(plage) {
  const brut = git(["log", ...(plage ? [plage] : []), "--pretty=format:%h%x1f%s%x1f%b%x1e"]);
  if (!brut) return [];
  return brut.split("\x1e").map((l) => l.trim()).filter(Boolean).map((l) => {
    const [hash = "", sujet = "", corps = ""] = l.split("\x1f");
    const m = sujet.trim().match(CONVENTIONNEL);
    const type = m?.groups?.type || "other";
    return {
      type,
      typeLabel: LIBELLES[type] || "Autre",
      scope: m?.groups?.scope || "",
      description: m?.groups?.description || sujet.trim(),
      breaking: Boolean(m?.groups?.breaking) || /BREAKING CHANGE:/i.test(corps),
      hash: hash.trim(),
    };
  }).filter((c) => !(c.type === "chore" && c.scope === "release"));
}

function lireNote() {
  const fichier = process.env.RELEASE_NOTES_FILE;
  if (!fichier) return { resume: "", points: [] };
  const note = lireJson(fichier, null);
  if (!note) throw new Error(`Note de version illisible : ${fichier}`);
  return {
    resume: String(note.resume || "").trim(),
    points: (Array.isArray(note.points) ? note.points : []).map((p) => String(p).trim()).filter(Boolean),
  };
}

export function mettreAJourNotes() {
  const version = String(lireJson(path.join(ROOT, "package.json"), {}).version || "");
  if (!version) throw new Error("Version introuvable dans package.json");
  const tag = dernierTag();
  // Le tag de la nouvelle version n'existe pas encore : le dernier tag est la version précédente.
  const precedente = tag && tag !== `${TAG_PREFIX}${version}` ? tag.slice(TAG_PREFIX.length) : "";
  const liste = commits(tag ? `${tag}..HEAD` : "");
  const note = lireNote();

  const entree = {
    version,
    tag: `${TAG_PREFIX}${version}`,
    date: new Date().toISOString().slice(0, 10),
    releaseType: typeDeVersion(precedente, version),
    // Avant la 1.0, une fonctionnalité ne fait monter que le dernier chiffre :
    // l'étiquette de la page suit donc le contenu, pas le numéro.
    nature: liste.some((c) => c.type === "feat" || c.breaking) ? "nouveautes" : "corrections",
    resume: note.resume,
    points: note.points,
    elements: liste.slice(0, 30),
  };

  const fichierJson = path.join(DOSSIER, "releases.json");
  const existant = lireJson(fichierJson, { releases: [] });
  const donnees = {
    version,
    updatedAt: new Date().toISOString(),
    releases: [entree, ...(existant.releases || []).filter((r) => r && r.version !== version)],
  };
  mkdirSync(DOSSIER, { recursive: true });
  writeFileSync(fichierJson, `${JSON.stringify(donnees, null, 2)}\n`, "utf8");
  writeFileSync(path.join(DOSSIER, "releases.js"), `window.RELEASES_DATA = ${JSON.stringify(donnees, null, 2)};\n`, "utf8");
  console.log(`[notes] Notes de version écrites pour v${version}.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  mettreAJourNotes();
}
