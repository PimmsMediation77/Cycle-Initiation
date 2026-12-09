/**
 * Contrôles avant commit, partagés par scripts/commit.mjs (npm run "do commit")
 * et scripts/release.mjs (validation automatique avant release).
 *
 * Travaille sur l'index Git : appeler après `git add -A`.
 */

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Taille au-delà de laquelle un fichier ajouté est refusé (5 Mo). */
const MAX_FILE_BYTES = 5 * 1024 * 1024;

/** Fichiers autorisés malgré leur extension (illustrations de la documentation). */
const ALLOWED_PREFIXES = ["docs/assets/"];

const BLOCKED_FILES = [
  { test: (p) => /\.(pptx?|pdf|docx?)$/i.test(p), reason: "support de formation ou document interne (garder dans sources/, non versionné)" },
  { test: (p) => /(^|\/)\.env$/.test(p) || /(^|\/)\.env\.(?!example$)[^/]+$/.test(p), reason: "fichier d'environnement (secrets)" },
  { test: (p) => /\.(pem|key|p12|pfx)$/i.test(p), reason: "clé privée ou certificat" },
  { test: (p) => /\.(dump|gpg|bak|backup)$/i.test(p), reason: "sauvegarde de base" },
  { test: (p) => /\.zip$/i.test(p), reason: "archive (artefact de build ?)" },
  { test: (p) => /\.(xlsx|xls|xlsm|csv)$/i.test(p), reason: "fichier de données (peut contenir des données de bénéficiaires)" },
];

/** Valeur d'exemple ou masquée : pas un vrai secret. */
function isPlaceholder(value) {
  return /^[<[{$*.]|votre|mot_de_passe|password|example|exemple|xxx|changeme|\.\.\./i.test(value);
}

const SECRET_PATTERNS = [
  {
    label: "URL PostgreSQL avec mot de passe",
    find: (line) => {
      const m = line.match(/postgres(?:ql)?:\/\/[^:\s/@]+:([^@\s]+)@/);
      return m && !isPlaceholder(m[1]);
    },
  },
  {
    label: "variable secrète renseignée",
    find: (line) => {
      const m = line.match(
        /\b(JWT_SECRET|ADMIN_PASSWORD|ACCESS_CODE|BACKUP_PASSPHRASE|SUPABASE_SERVICE_ROLE_KEY|SUPABASE_DB_PASSWORD)\s*[=:]\s*["']?([^\s"'#,;)]{8,})/,
      );
      return m && !isPlaceholder(m[2]);
    },
  },
  { label: "clé privée", find: (line) => /-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(line) },
  { label: "jeton JWT / clé Supabase", find: (line) => /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}/.test(line) },
  { label: "clé secrète Supabase", find: (line) => /\bsb_secret_[A-Za-z0-9_-]{10,}/.test(line) },
  { label: "jeton GitHub", find: (line) => /\bgh[pousr]_[A-Za-z0-9]{30,}/.test(line) },
];

function git(args) {
  const result = spawnSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (result.status !== 0) {
    throw new Error(`git ${args.join(" ")} : ${result.stderr.trim()}`);
  }
  return result.stdout;
}

/** Fichiers indexés, hors suppressions : [{ status, path }]. */
export function stagedFiles() {
  return git(["diff", "--cached", "--name-status", "--no-renames"])
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [status, ...rest] = line.split("\t");
      return { status, path: rest.join("\t") };
    });
}

/** Fichiers interdits parmi ceux qui seraient ajoutés ou modifiés. */
export function findBlockedFiles(files) {
  const blocked = [];
  for (const { status, path } of files) {
    if (status === "D") continue;
    if (ALLOWED_PREFIXES.some((prefix) => path.startsWith(prefix))) continue;
    const rule = BLOCKED_FILES.find((r) => r.test(path));
    if (rule) {
      blocked.push({ path, reason: rule.reason });
      continue;
    }
    const size = Number(git(["cat-file", "-s", `:${path}`]).trim());
    if (size > MAX_FILE_BYTES) {
      blocked.push({ path, reason: `fichier volumineux (${(size / 1024 / 1024).toFixed(1)} Mo)` });
    }
  }
  return blocked;
}

/** Lignes ajoutées qui ressemblent à un secret : [{ path, line, label }]. */
export function findSuspectedSecrets() {
  const diff = git(["diff", "--cached", "-U0", "--no-color", "--no-ext-diff"]);
  const hits = [];
  let currentPath = "";
  for (const line of diff.split("\n")) {
    if (line.startsWith("+++ ")) {
      currentPath = line.replace(/^\+\+\+ (b\/)?/, "");
      continue;
    }
    if (!line.startsWith("+")) continue;
    const content = line.slice(1);
    for (const pattern of SECRET_PATTERNS) {
      if (pattern.find(content)) {
        hits.push({ path: currentPath, line: content.trim().slice(0, 120), label: pattern.label });
        break;
      }
    }
  }
  return hits;
}

/** Types de commit reconnus par commit-and-tag-version (CHANGELOG). */
export const COMMIT_TYPES = {
  feat: "nouvelle fonctionnalité (apparaît dans le CHANGELOG)",
  fix: "correction de bug (apparaît dans le CHANGELOG)",
  docs: "documentation",
  refactor: "réorganisation du code sans changement visible",
  style: "mise en forme, CSS",
  test: "tests",
  perf: "performance",
  build: "dépendances, build",
  ci: "intégration continue",
  chore: "maintenance diverse",
};

/** Zone (scope) déduite du chemin ; null si non reconnue. */
const ZONES = [
  [/^\.github\//, "ci"],
  [/^scripts\//, "scripts"],
  [/^docs\//, "docs"],
  [/^app\//, "app"],
];

function zoneOf(filePath) {
  return ZONES.find(([re]) => re.test(filePath))?.[1] ?? null;
}

/** Documentation (docs/, fichiers Markdown, CHANGELOG). */
const isDoc = (p) => p.startsWith("docs/") || /\.md$/i.test(p);
const isTest = (p) => /^tests?\//.test(p) || /\.(test|spec)\.[cm]?[jt]sx?$/.test(p);
const isStyle = (p) => /\.css$/i.test(p);
const isBuild = (p) => /(^|\/)package(-lock)?\.json$/.test(p) || /(^|\/)\.versionrc\.[cm]?js(on)?$/.test(p) || p === ".gitignore";
const isCi = (p) => p.startsWith(".github/");
const isScript = (p) => p.startsWith("scripts/");
const isSource = (p) => p.startsWith("app/") && !isTest(p) && !isDoc(p);

/** Lignes ajoutées dans l'index (hors binaires). */
function addedLines() {
  return git(["diff", "--cached", "--numstat"])
    .split("\n")
    .filter(Boolean)
    .reduce((sum, line) => sum + (Number(line.split("\t")[0]) || 0), 0);
}

/**
 * Message proposé à partir des fichiers indexés.
 * Type : docs, test, style, build, ci, chore (scripts) quand tous les fichiers sont de cette nature ;
 * sinon feat si du code est créé ou si l'ajout est important (> 150 lignes), fix sinon.
 */
export function suggestMessage(files) {
  const paths = files.map((f) => f.path);
  const all = (test) => paths.every(test);

  let type;
  if (all(isDoc)) type = "docs";
  else if (all(isTest)) type = "test";
  else if (all(isStyle)) type = "style";
  else if (all(isBuild)) type = "build";
  else if (all(isCi)) type = "ci";
  else if (all((p) => isScript(p) || isBuild(p) || isDoc(p))) type = "chore";
  else {
    const newSource = files.some((f) => f.status === "A" && isSource(f.path));
    type = newSource || addedLines() > 150 ? "feat" : "fix";
  }

  // Zone commune aux fichiers de code (docs et tests ignorés s'il y a du code).
  const codePaths = paths.filter((p) => !isDoc(p) && !isTest(p));
  const zones = new Set((codePaths.length ? codePaths : paths).map(zoneOf));
  const zone = zones.size === 1 ? [...zones][0] : null;
  const scope = zone && zone !== type ? `(${zone})` : "";

  const statuses = new Set(files.map((f) => f.status));
  const verb = statuses.size === 1 && statuses.has("A") ? "ajoute" : statuses.size === 1 && statuses.has("D") ? "supprime" : "met à jour";
  const names = [...new Set(paths.map((p) => p.split("/").pop()))];
  const shown = names.slice(0, 3).join(", ");
  const rest = names.length > 3 ? ` et ${names.length - 3} autre(s)` : "";

  return `${type}${scope}: ${verb} ${shown}${rest}`;
}

export function isConventionalMessage(message) {
  const types = Object.keys(COMMIT_TYPES).concat("revert").join("|");
  return new RegExp(`^(${types})(\\([^)]+\\))?!?: \\S`).test(message);
}
