# Cycle Initiation

Application du cycle d'initiation au numérique des PIMMS : parcours en 4 niveaux
(clavier et souris, navigateur et explorateur, mails, sécurité), suivi de chaque
usager et vue CoNum.

- `app/` : maquette du niveau 1, sans serveur. Ouvrir `app/index.html` dans un
  navigateur.
- `docs/PLAN.md` : plan de travail et décisions.
- `sources/ppt/` : supports de formation (non versionnés).

## Commandes

Après un clone : `npm install`.

| Besoin | Commande |
|--------|----------|
| Contrôler l'app (syntaxe, fichiers, version) | `npm test` |
| Commiter toutes les modifications, avec contrôles (fichiers sensibles, secrets) et message proposé | `npm run "do commit"` |
| Idem, sans rien commiter | `npm run "do commit:dry"` |
| Publier une nouvelle version : numéro, CHANGELOG, note de version, tag, push, suivi de GitHub Pages | `npm run "do rel"` |
| Idem, sans rien modifier | `npm run "do rel:dry"` |

Options de `do commit` : `-m "type(zone): description"`, `-y` (accepte sans question).
Options de `do rel` : `--release-as patch|minor|major`, `-y`, `--no-push`, `--skip-tests`, `--notes-file <fichier.json>`.

**Note de version (obligatoire).** `do rel` demande un résumé et des points clés pour les CoNum,
ou les lit dans `--notes-file` (modèle : `scripts/release-notes/exemple.json` ; les notes publiées
sont rangées dans `scripts/release-notes/archive/`). `scripts/update-release-artifacts.mjs` les écrit
dans `app/releases/` avec la liste des commits, sur le modèle des ateliers Bureautique. La page
« Nouveautés » (`app/releases/`) s'ouvre depuis le numéro de version du menu CoNum.
Les deux scripts sont adaptés de ceux d'Outil Stats.
