// Configuration de commit-and-tag-version (npm run "do rel").
// Le numéro de version est aussi écrit dans app/index.html (data-app-version et #app-version)
// et dans les notes de version app/releases/ (page « Nouveautés »), réécrites ensuite
// par scripts/update-release-artifacts.mjs (postchangelog).
const htmlVersionUpdater = {
  readVersion(contents) {
    const match = contents.match(/data-app-version="([^"]+)"/);
    return match ? match[1] : null;
  },
  writeVersion(contents, version) {
    return contents
      .replace(/data-app-version="[^"]+"/, `data-app-version="${version}"`)
      .replace(/(<span id="app-version"[^>]*>)([^<]*)(<\/span>)/, `$1${version}$3`);
  },
};

// Champ "version" de app/releases/releases.js (window.RELEASES_DATA = {…}).
const releasesJsUpdater = {
  readVersion(contents) {
    const match = contents.match(/"version":\s*"([^"]+)"/);
    return match ? match[1] : null;
  },
  writeVersion(contents, version) {
    return contents.replace(/("version":\s*")[^"]+(")/, `$1${version}$2`);
  },
};

module.exports = {
  tagPrefix: "v",
  header:
    "# Journal des versions\n\nFormat basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et [Semantic Versioning](https://semver.org/lang/fr/).\n",
  releaseCommitMessageFormat: "chore(release): {{currentTag}}",
  bumpFiles: [
    { filename: "package.json", type: "json" },
    { filename: "app/index.html", updater: htmlVersionUpdater },
    { filename: "app/releases/releases.json", type: "json" },
    { filename: "app/releases/releases.js", updater: releasesJsUpdater },
  ],
  scripts: {
    postchangelog: "node scripts/update-release-artifacts.mjs",
  },
  types: [
    { type: "feat", section: "Ajouté" },
    { type: "fix", section: "Corrigé" },
    { type: "perf", section: "Performance" },
    { type: "refactor", section: "Refactorisation" },
    { type: "docs", section: "Documentation" },
    { type: "chore", section: "Maintenance" },
  ],
};
