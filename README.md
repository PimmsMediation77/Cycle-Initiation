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
| Publier une nouvelle version : numéro, CHANGELOG, tag, push, suivi de GitHub Pages | `npm run "do rel"` |
| Idem, sans rien modifier | `npm run "do rel:dry"` |

Options de `do commit` : `-m "type(zone): description"`, `-y` (accepte sans question).
Options de `do rel` : `--release-as patch|minor|major`, `-y`, `--no-push`, `--skip-tests`.
Les deux scripts sont adaptés de ceux d'Outil Stats.
