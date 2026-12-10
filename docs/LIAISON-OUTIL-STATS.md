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
| `cycle_groupes` | groupe d'un CoNum : libellé, archivé |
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

## Code du mois et fichier lanceur (10 décembre 2026)

Constat : les usagers viennent 4 jours d'affilée et les postes sont en
**session privée** (tout ce que le navigateur garde disparaît à la
fermeture). Avec le code d'un jour, le CoNum devrait se connecter à Outil
Stats chaque matin et ressaisir le code sur chaque poste.

Souhait : chaque jour, l'usager n'a qu'à cliquer sur son prénom ; le CoNum ne
met à jour les postes qu'**une fois par mois**.

Ce qui est en place (Outil Stats, migration 043, et app du cycle) :
- **Code du mois** : propre au CoNum (pas à l'antenne : les groupes sont
  rattachés au CoNum qui les crée). Dans Outil Stats, rubrique « Cycle
  d'initiation », bloc « Postes : code du mois » : préparer le code du mois en
  cours ou du mois suivant, le remplacer, le révoquer. Valable du 1er au
  dernier jour du mois, heure de Paris. Gardé chiffré côté serveur pour que le
  lanceur puisse être retéléchargé à tout moment.
- **Fichier lanceur** : bouton « Télécharger le fichier lanceur »
  (`Cycle d'initiation.html`). Fichier HTML posé sur le bureau de chaque
  poste, remplacé une fois par mois (par exemple avec une clé USB). Il contient
  le code du mois en cours, et celui du mois suivant s'il est déjà prêt : il
  passe seul au nouveau code le 1er du mois. Au double-clic, il ouvre l'app
  avec `?code=` ; périmé, il dit de demander le nouveau fichier. La session
  privée ne le touche pas, puisqu'il est sur le disque.
- **Groupes** : le poste reçoit les groupes **non archivés** du CoNum qui ont
  au moins un usager. Un seul groupe : ses prénoms s'affichent directement ;
  plusieurs : « Quel est votre groupe ? » d'abord, avec un bouton « Changer de
  groupe ». D'où la consigne : archiver un groupe quand son cycle est terminé.
  (Des dates de début et de fin par groupe pourraient trier automatiquement ;
  pas fait, l'archivage suffit pour l'instant.)
- **Reprise depuis Outil Stats** : chaque usager arrive sur le poste avec ses
  étapes déjà reçues. L'avancement affiché, le « Reprendre où j'en étais » et
  « Niveau 1 terminé » en tiennent compte ; une étape déjà reçue n'est pas
  renvoyée. Si des résultats n'ont pas pu partir (pas de réseau), le
  navigateur demande confirmation avant de fermer l'onglet.
- **Niveau** : avec le code du mois, il n'est plus porté par le code. Le poste
  envoie le niveau de chaque étape (`n1-…` → 1). Reste à faire avec le
  niveau 2 : l'app proposera à chaque usager le premier niveau qu'il n'a pas
  terminé, et le CoNum pourra le changer depuis son menu.
- **Code d'un jour** : toujours possible, en dépannage (poste sans lanceur),
  dans la fiche du groupe.

Risque accepté : pendant le mois, quiconque ouvre le lanceur sur un poste voit
les prénoms (ou pseudos) des groupes non archivés du CoNum et pourrait envoyer
de faux résultats. Limité aux prénoms, révocable, expire en fin de mois.

Limite : un code du mois par CoNum. Si deux CoNum se partagent les mêmes
postes, chacun a son lanceur (deux fichiers sur le bureau).

Mise en production : migration 043 sur la base de production après la fusion
dans Outil Stats, puis release de l'app du cycle. L'app reste compatible avec
un serveur qui n'a pas encore le code du mois.

### Plus tard : réseau privé

Tous les postes seront reliés par un réseau privé. Il deviendra alors
possible de se passer du fichier lanceur : par exemple un lanceur unique sur
un dossier partagé, ou une reconnaissance des postes par le réseau, sans
code à mettre à jour. À réétudier quand ce réseau existera.
