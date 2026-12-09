# Liaison du cycle d'initiation avec Outil Stats

Plan validé le 9 décembre 2026 et développé le même jour (branche `feat/cycle-initiation` d'Outil Stats). Usagers : liste propre au cycle, sans lien avec les fiches du suivi des ateliers.

## Principe : le code de séance

Le CoNum ne se connecte jamais sur un poste usager.

1. Sur son propre poste, connecté à Outil Stats, le CoNum ouvre la séance du
   jour pour son groupe (rubrique « Cycle d'initiation »). Outil Stats affiche
   un code court, par exemple `K7P2QX`.
2. Sur chaque poste usager, à l'ouverture de l'app du cycle, le CoNum saisit
   ce code (ou ouvre le lien qui le contient). Ce n'est pas un mot de passe :
   il ne sert qu'à cette séance.
3. Le poste reçoit la liste des prénoms (ou pseudos) du groupe. L'usager
   clique sur le sien, comme dans la maquette du niveau 1.
4. Les résultats sont gardés sur le poste puis envoyés à Outil Stats. Sans
   réseau, ils attendent et partent plus tard.

Ce que permet le code : lire les prénoms du groupe et enregistrer des
résultats pour ce groupe, ce jour-là. Rien d'autre. Il expire en fin de
journée et le CoNum peut le révoquer.

Le Vocabulaire ne parle jamais à Outil Stats : il renvoie son score au cycle,
qui l'enregistre comme les autres étapes.

## Côté Outil Stats

### Base (migration `042_cycle_initiation.sql`, RLS activé)

| Table | Contenu |
|---|---|
| `cycle_groupes` | groupe d'un CoNum : antenne, libellé, dates, archivé |
| `cycle_usagers` | prénom ou pseudo seulement (pas de nom, pas de téléphone), groupe |
| `cycle_seances` | groupe, niveau (1 à 4), date, empreinte du code (jamais le code en clair), expiration, révocation |
| `cycle_resultats` | usager, séance, étape, données (réponses, score), identifiant unique fourni par le poste pour éviter les doublons, date de réception |

### API

- Partie CoNum (connexion Outil Stats, nouveau droit nommé `cycle.gestion`,
  un CoNum ne voit que sa source) : gérer ses groupes et usagers, ouvrir une
  séance (le code n'est montré qu'une fois), la révoquer, lire les résultats.
- Partie poste (sans compte) :
  - `POST /api/cycle/poste/ouvrir` : code de séance, en retour un jeton de
    poste valable jusqu'à la fin de la séance et la liste des prénoms ;
  - `POST /api/cycle/poste/resultats` : envoi des résultats avec ce jeton.
- Protections : code de 6 caractères sans signes ambigus, stocké sous forme
  d'empreinte, nombre d'essais limité, origine autorisée limitée au site
  `https://pimmsmediation77.github.io` pour cette seule partie.

### Interface

Rubrique « Cycle d'initiation » : groupes, bouton « Ouvrir la séance du
jour » (code affiché en grand), usagers, résultats reçus, historique des
séances, archivage. À venir : écart entre questionnaires de début et de fin.

## Côté app du cycle

- Écran « Code de séance » au démarrage, à la place de la liste de prénoms
  saisie sur le poste.
- File d'envoi gardée sur le poste, renvoyée automatiquement (au retour du
  réseau, puis toutes les minutes) ; un renvoi ne crée pas de doublon.
- La liste de prénoms saisie sur le poste disparaît. L'écran « Résultats »
  du poste (et son CSV) reste, comme copie locale.
- Le menu CoNum indique la séance ouverte et le nombre de résultats en attente
  d'envoi. Un lien `?code=K7P2QX` ouvre directement la séance.
- Chaque étape atteinte du niveau 1 (`n1-souris`, `n1-limbo-clavier`…) et le
  formulaire final (`n1-point-de-depart`) sont envoyés.

Attention : ouvrir un nouveau code ferme le précédent. Les postes déjà ouverts
doivent alors saisir le nouveau code, et ce qu'ils n'avaient pas encore envoyé
avec l'ancien est refusé (compté dans le menu CoNum). Outil Stats le rappelle
avant d'ouvrir un nouveau code.

## Mise en production (actions manuelles)

1. Fusion de la branche dans Outil Stats (la CI lance les tests d'intégration
   sur une base jetable), release, puis migration 042 sur la base de
   production.
2. Aucune variable Render à changer : l'origine du cycle est autorisée dans le
   code, pour la seule partie poste.
3. Release de l'app du cycle.
