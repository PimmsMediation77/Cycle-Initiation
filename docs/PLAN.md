# App Cycle Initiation : plan de travail

Document de travail du 9 décembre 2026. Il s'appuie sur les présentations du
dossier `sources/ppt/` et sur les applications PIMMS existantes (vocabulaire,
Outil Stats, Ateliers Bureautique).

## Principe

- **Un usager = un parcours** de 4 niveaux, suivi du début à la fin.
- **Accès usager**, à tous les niveaux : l'usager clique sur son prénom dans
  la liste du groupe, rien d'autre. Pas de code propre à chaque usager
  (décidé le 10 décembre 2026, à la place du « code de parcours » prévu
  d'abord). Le poste est ouvert par un fichier lanceur posé sur le bureau,
  qui contient le code du mois et que le CoNum remplace une fois par mois ;
  les postes sont en session privée. Voir `docs/LIAISON-OUTIL-STATS.md`,
  « Code du mois et fichier lanceur », et la piste du futur réseau privé. Pas d'e-mail, pas de mot de passe, pas de nom
  complet (prénom ou pseudo).
- **Accès CoNum** : liste de ses usagers, avancement, résultats des exercices,
  évolution entre le questionnaire de début et celui de fin.
- **Questionnaire de début et de fin** : les mêmes questions aux deux moments,
  pour mesurer l'évolution de chaque personne.
- **Exercices** : surtout des simulations dans le navigateur (aucun risque
  d'abîmer un vrai dossier ou une vraie boîte mail), plus des liens vers
  Pix. L'app vocabulaire reste un accès séparé : pas de lien depuis le cycle.

## Sites d'exercices déjà utilisés

Source : catalogue du portail (`Pimms77Portal/App/portal/src/data/resources.json`,
catégories « Ateliers - Exercices », « Ateliers - Diagnostic » et « Ateliers -
Outils ») et liens présents dans les PPT.

| Niveau | Site | Lien |
|---|---|---|
| 1 | Limbo, annuaire du web (lié dans les PPT Souris et Initiation PC) | https://mon-annuaire-du-web.fr/limbo/ |
| 1 | Pix, Utiliser une souris 1 et 2 (le 2 est lié dans le PPT Souris) | https://app.pix.fr/modules/utiliser-souris-ordinateur-1/details |
| 1 | Pix, Bases du clavier 1 et 2 | https://app.pix.fr/modules/bases-clavier-1/details |
| 1 | Agile Fingers (saisie au clavier) | https://agilefingers.com/fr/textes |
| 1-2 | AtelierNum, Clic Formation, TIC Bellouguet | voir le catalogue du portail |
| 4 | Quiz hameçonnage Google | https://phishingquiz.withgoogle.com/?hl=fr |
| 4 | Quiz hameçonnage Permis Internet | https://permisinternet.com/permiz/index.html |
| 4 | Fiche réflexe Cybermalveillance, conseils CNIL | voir le catalogue du portail |
| Début | Pix ABC Diag (diagnostic) | https://pix.fr/abc-diag |

Conséquence : l'app ne refait pas ces exercices. Elle les propose comme
étapes du parcours, et ne crée des exercices maison que là où rien n'existe
(boîte mail et explorateur simulés, petits contrôles de fin de niveau).

Affichage à l'intérieur de l'app (vérifié le 9 décembre 2026) :
- **Limbo** (https://mon-annuaire-du-web.fr/limbo/) ne l'interdit pas : il
  est intégré dans l'app. Reste à confirmer en atelier qu'il fonctionne bien
  ainsi.
- **Pix** (`X-Frame-Options: SAMEORIGIN`) et **Agile Fingers** (`DENY`)
  l'interdisent : ils s'ouvrent dans un nouvel onglet, avec un bouton bien
  visible pour revenir.

Ces sites ne renvoient aucun résultat à l'app. Une étape externe est
donc validée par l'usager (« J'ai terminé ») ou par le CoNum, et le niveau se
termine par un court contrôle intégré qui, lui, est noté.

## Les 4 niveaux

Pour chaque niveau : sources, notions, exercices proposés, vocabulaire.

### Niveau 1 : Clavier et souris

Sources : `FS - Initiation PC - Clavier_Souris - YR.pptx`, `2 - Souris.pptx`,
`2 - Clavier-v2.pptx`.

Notions :
- l'ordinateur et ses éléments (écran, clavier, souris), les connectiques ;
- la souris : clic gauche, double-clic, maintenir et glisser, clic droit,
  molette (défiler, clic molette), formes du pointeur ;
- les éléments d'une page : lien, bouton, case à cocher, case ronde, menu
  déroulant, champ ;
- le clavier : lettres, majuscule (appui et maintien), Alt Gr et les 3
  symboles par touche, @, accents ^ et ¨, symbole €, zone de texte et barre
  clignotante, effacer avant et après la barre.

Écrans du niveau 1 (demande du 9 décembre 2026) :
1. **Bienvenue** : le cycle en 4 étapes, ce qu'on fait aujourd'hui, bouton
   « Commencer ». Le CoNum clique à la place de l'usager. Aucune saisie.
2. **La souris** : version simplifiée du support « Souris v2 » (bouton gauche
   en bleu = j'agis : 1 clic, 2 clics, maintenir ; bouton droit en rose = les
   options ; molette en orange = faire défiler). Sur l'image de la souris,
   la zone correspondante s'allume quand l'usager utilise sa vraie souris :
   clic gauche, clic droit, molette (rotation ou clic). Bouton « Lancer les
   exercices ».
3. **Limbo, partie souris** : affiché à l'intérieur de l'app (Limbo n'interdit
   pas l'affichage intégré, vérifié le 9 décembre 2026).
4. **Le clavier** : écran de transition par-dessus Limbo, que le CoNum ouvre
   par un bouton de la barre de l'app. Limbo reste chargé derrière, en pause,
   et reprend exactement où il était. Version simplifiée du schéma du clavier
   (lettres, majuscule et cadenas, espace, entrée, retour arrière et suppr,
   Alt Gr et caractères spéciaux, flèches). Écran de présentation statique :
   pas de touche qui s'allume, Limbo le fait déjà dans ses exercices.
5. **Limbo, partie clavier** : retour dans Limbo.
6. **Questionnaire de début et mini-test réunis** : un seul formulaire dont
   les éléments sont ceux des diapos 8 à 13 de `2 - Souris.pptx`. L'usager
   écrit son prénom dans un champ, répond au « je me sens capable de… » avec
   des cases rondes, coche des cases, choisit dans un menu déroulant, puis
   clique sur « Valider ». Les réponses servent de point de départ, et la
   bonne utilisation de chaque élément est notée comme contrôle de fin de
   niveau.

Limite : l'app ne voit pas ce qui se passe dans Limbo (site d'un autre
domaine). Elle ne sait pas quand l'usager passe de la souris au clavier :
c'est le CoNum qui ouvre l'écran clavier au bon moment.

Règle : aucune saisie au clavier avant les exercices de clavier de base.
L'usager est donc identifié par un clic sur son prénom dans la liste du groupe
préparée par le CoNum ; le prénom tapé dans le mini-test est comparé à cette
liste.

Formulaire final « Mon point de départ » (proposition du 9 décembre 2026, à
valider) :

| Partie | Élément | Contenu | Réussi si |
|---|---|---|---|
| A. Mon prénom | Champ | « Écrivez votre prénom » | Le prénom tapé correspond à celui sur lequel le CoNum a cliqué au démarrage, dans la liste du groupe qu'il a préparée (majuscules et accents tolérés) |
| B. Je me sens capable de… | Cases rondes (Non / Un peu / Oui, avec visages) | 8 phrases, 2 par niveau, voir ci-dessous | Une réponse sur chaque ligne |
| C. Chez moi, j'ai… | Cases à cocher (plusieurs choix) | Un ordinateur, une tablette, un smartphone, aucun appareil | Au moins une case cochée |
| D. Ce que je veux apprendre en priorité | Menu déroulant | Faire mes démarches en ligne, garder le contact avec mes proches, chercher un emploi, être plus autonome au quotidien, autre | Un choix fait |
| E. Valider | Bouton | « Valider » | Clic sur le bouton |

Phrases de la partie B (point de départ de tout le cycle, reposées à la fin) :
1. Utiliser la souris : cliquer, double-cliquer.
2. Écrire avec le clavier : majuscules, accents.
3. Faire une recherche sur internet.
4. Ranger un fichier dans un dossier.
5. Envoyer un mail.
6. Ajouter une pièce jointe à un mail.
7. Reconnaître un message d'arnaque.
8. Savoir quoi faire en cas de doute sur un message.

Notation (contrôle de fin de niveau) : 5 gestes (champ, cases rondes, cases
à cocher, menu déroulant, bouton). Le CoNum voit pour chacun s'il est réussi
du premier coup, réussi après une aide, ou non réussi. Si un élément manque
au moment de valider, un message simple montre lequel, sans bloquer.

Vocabulaire : app vocabulaire, niveau numérique, catégorie Matériel, plus le
lexique de la diapo 21 de `2 - Souris.pptx` (survoler, double-cliquer, lien,
bouton, case à cocher, menu déroulant, champ, sélectionner).

### Niveau 2 : Navigateur web et explorateur Windows

Sources : `FS - Initiation - Cycle 2.pptx`, `FS - Explorateur de fichier.pptx`,
`explorateur de fichiers.pptx`.

Notions :
- le bureau : fichiers, applications, barre des tâches, menu Démarrer,
  corbeille ; une fenêtre (réduire, plein écran, fermer) ;
- internet : la comparaison avec la bibliothèque (site, page, navigateur,
  moteur de recherche), Wi-Fi, Ethernet, données mobiles, les navigateurs ;
- la fenêtre du navigateur : retour, avance, actualiser, barre d'adresse,
  onglets, favoris, options (historique, téléchargements) ;
- faire une recherche, lire un résultat (logo, nom du site, adresse) ;
- l'explorateur : fichier et dossier, volet de navigation, barre d'adresse,
  recherche, accès rapide, affichage des icônes, créer, renommer, copier,
  couper, coller, déplacer, sélection multiple et Ctrl + clic, épingler,
  corbeille, périphériques externes.

Format : **une seule séance d'1 h** (décidé le 10 décembre 2026). Les
présentations donnent des idées et le contexte ; elles ne sont pas à suivre
en entier (environ 2 h de navigateur et 2 h d'explorateur). À voir plus tard :
une séance plus longue, ou deux séances séparées (navigateur, puis
explorateur), chacune avec son petit contrôle.

Aucun site d'exercices externe propre à ce niveau dans le catalogue du
portail : tout se fait dans des fausses fenêtres simulées dans l'app (aucun
risque d'abîmer un vrai dossier). L'usager sait maintenant taper.

Écrans du niveau 2 (10 décembre 2026, temps indicatifs ; **maquette
construite** dans `app/niveau2.js`, à tester en atelier) :

Partie A, le bureau et internet (environ 25 min)
1. **Bienvenue niveau 2** (2 min) : rappel du cycle, niveau 1 coché,
   programme du jour.
2. **Le bureau** (5 min) : fausse capture de Windows, consignes à cliquer
   (corbeille, barre des tâches, menu Démarrer, une application, un
   fichier), puis une fenêtre à réduire, mettre en plein écran et fermer.
3. **Glisser-déposer** (5 min, ajouté le 16 décembre 2026) : le geste expliqué
   en 4 temps (pointer, appuyer et garder, glisser, relâcher) avec une petite
   animation, puis 3 fichiers à glisser sur le faux bureau : dossier
   « Factures », dossier « Photos », corbeille. Un fichier mal déposé revient
   à sa place. Cet écran reste **avant** le premier jeu d'association : les
   trois jeux (ateliers 2, 3 et 4) se font en glissant le mot sur sa case.
4. **Internet, c'est une bibliothèque** (5 min) : écran de présentation
   (site = livre, page web = page, navigateur = libraire, moteur de
   recherche = catalogue, internet = l'accès), puis jeu d'association
   (Google, Edge, ameli.fr à ranger dans la bonne case).
5. **La fenêtre du navigateur** (5 min) : fausse fenêtre, consignes à cliquer
   (retour, avance, actualiser, barre d'adresse, onglets, favoris, options).
6. **Faire une recherche** (8 min) : taper « pimms77 » dans la fausse barre,
   trouver le vrai site parmi des résultats trompeurs (logo, nom, adresse),
   l'ajouter aux favoris (étoile).

Partie B, l'explorateur (environ 30 min)
7. **Fichier, dossier, application** (5 min) : écran de présentation, puis
   quiz sur des icônes (fichier ou dossier ? image, document, vidéo ou
   musique ?).
8. **Se repérer dans l'explorateur** (5 min) : faux explorateur, consignes à
   cliquer (volet de navigation, barre d'adresse, recherche, barre d'outils,
   accès rapide).
9. **Missions dans l'explorateur simulé** (15 min), guidées une par une :
   créer un dossier « Mes papiers » dans Documents, y déplacer
   `facture.pdf` (glisser, ou couper / coller), renommer un fichier,
   supprimer un fichier puis le restaurer depuis la corbeille. Si le temps le
   permet : sélectionner plusieurs photos (Ctrl + clic ou zone) et les
   déplacer, passer en grandes icônes, épingler un dossier dans l'accès
   rapide.
10. **Contrôle de fin de niveau** (5 min) : 3 ou 4 missions courtes sans
   guidage, mêlant navigateur et explorateur, notées comme au niveau 1
   (réussi du premier coup, réussi après une aide, non réussi).

11. **Fin** : bravo et annonce de l'atelier suivant.

Laissé de côté (à l'oral si besoin, sans exercice) : l'ordinateur comparé au
corps humain, les connectiques, le comparatif des navigateurs, les types de
connexion, les options avancées (extensions, effacer l'historique), les
tailles de fichiers, les périphériques externes, désinstaller un programme.

Vocabulaire : niveau numérique, catégories Réseau et Usages.

### Niveau 3 : Mails

Sources : `FS - Créer une adresse GMAIL.pptx` (séance 1),
`FS - Gérer sa boîte GMAIL.pptx` (séance 2), `mail.pptx` (2 h, diapos en
images : se connecter, la boîte de réception, lire / rédiger / répondre /
transférer, envoyer et pièces jointes, rechercher, classer dans des dossiers,
mails frauduleux).

Notions :
- à quoi sert un mail : communication rapide, envoi de documents et de
  fichiers, organisation et archivage, communication « asynchrone » (on lit
  quand on veut) ;
- l'adresse mail : identifiant @ fournisseur ; lettres, chiffres et points
  seulement ; créer une adresse Gmail (prénom, date de naissance, choix de
  l'adresse, mot de passe de 8 caractères au moins, numéro de téléphone et
  code reçu par SMS, adresse de récupération) ;
- se connecter (mail.google.com, adresse, mot de passe) et se déconnecter
  (initiale en haut à droite, important sur un ordinateur partagé) ;
- la boîte de réception : nouveau message, barre de recherche, volet de
  navigation (reçus, suivis, envoyés, brouillons, indésirables, corbeille),
  liste des messages (les plus récents en haut, non lus en gras), volet de
  lecture (expéditeur, objet, date et heure, pièce jointe) ;
- rédiger : À, CC, CCI, objet, corps du message, Envoyer ; le trombone pour
  joindre un fichier ; répondre (à l'expéditeur seulement) et transférer (à
  une autre personne, objet « Fwd : ») ;
- rechercher par mot-clé, expéditeur ou objet ; classer dans des dossiers
  (libellés), déplacer un mail, supprimer.

Format : **une seule séance d'1 h**, comme le niveau 2. Tout se fait dans
une **fausse messagerie** simulée dans l'app, aux couleurs Pimms (inspirée
de Gmail sans en copier le logo) : rien n'est vraiment envoyé, aucune vraie
adresse n'est créée. Créer une vraie adresse se fait à part, avec le CoNum,
pour les personnes qui n'en ont pas (téléphone nécessaire).

Écrans du niveau 3 (10 décembre 2026, temps indicatifs ; **maquette
construite** dans `app/niveau3.js`, à tester en atelier) :

Partie A, l'adresse mail (environ 15 min)
1. **Bienvenue niveau 3** (2 min) : écran commun, niveaux 1 et 2 cochés.
2. **À quoi sert un mail** (4 min) : comparaison avec le courrier papier
   (adresse = adresse postale, objet = ce qu'on écrit sur l'enveloppe, pièce
   jointe = document glissé dans l'enveloppe, boîte de réception = boîte aux
   lettres), puis jeu d'association comme « Internet, une bibliothèque ».
3. **L'adresse mail** (4 min) : les parties d'une adresse
   (`prenom.nom` @ `gmail.com`), puis quiz « valide ou pas ? » sur des
   propositions (espace, accent, deux @, pas de @, point final…).
4. **Créer une adresse** (5 min) : remettre dans l'ordre les étapes de
   création d'un compte (aller sur Gmail, prénom et nom, date de naissance,
   choisir l'adresse, mot de passe, téléphone et code, adresse de
   récupération), puis rappel du bon mot de passe (8 caractères au moins).

Partie B, la messagerie simulée (environ 40 min)
5. **Se connecter et découvrir la boîte** (6 min) : saisir l'adresse et le
   mot de passe donnés à l'écran, puis consignes à cliquer (nouveau message,
   recherche, boîte de réception et son chiffre, envoyés, brouillons,
   indésirables, corbeille, un message de la liste, l'expéditeur, l'objet,
   l'heure).
6. **Lire et écrire un message** (8 min) : ouvrir le mail de La Poste, puis
   écrire un mail guidé (À : l'adresse de l'atelier, un objet, le texte),
   Envoyer, le retrouver dans « Messages envoyés ». CC et CCI expliqués en
   une phrase.
7. **La pièce jointe** (6 min) : ouvrir le mail qui contient une facture et
   la télécharger ; puis joindre `CV.pdf` à un nouveau message (trombone,
   fenêtre « Ouvrir » comme l'explorateur du niveau 2) et l'envoyer.
8. **Répondre et transférer** (6 min) : répondre au mail de Marie, puis
   transférer le mail de La Poste à une adresse donnée ; ce qui change
   (destinataire, « Re : » et « Fwd : »).
9. **Missions** (10 min), une par une, avec aide et « Passer » comme au
   niveau 2 : retrouver la facture de la mutuelle avec la recherche, créer
   un dossier « Santé », y ranger ce mail, supprimer une publicité, se
   déconnecter. Bonus : marquer un mail comme suivi (étoile), vider la
   corbeille.
10. **Petit contrôle** (5 min) : 4 tâches sans guidage (écrire un mail avec
    un objet donné, répondre à un message, retrouver un mail par la
    recherche, le ranger dans un dossier), notées comme aux niveaux 1 et 2.

11. **Fin** : bravo et annonce de l'atelier suivant (la sécurité).

Laissé de côté : la mise en forme du texte, les émojis et les images dans
le message, les onglets Promotions et Réseaux sociaux, les filtres avancés
de recherche, la personnalisation du compte. **Les mails frauduleux** sont
juste annoncés (« on en parle au prochain atelier ») : ils sont au cœur du
niveau 4.

Étapes envoyées à Outil Stats : `n3-<écran>`, `n3-<écran>-resultat`,
`n3-missions-resultat`, `n3-bilan`, comme au niveau 2.

### Niveau 4 : Sécurité

Source : `FS - Arnaques en ligne.pptx`.

Notions :
- fake news : définition, signes qui doivent faire douter, vérifier (Qui ?
  Quand ? Où ? Ailleurs ?), images et vidéos détournées ou créées par IA ;
- arnaques : ce que cherche l'arnaqueur (argent, mot de passe, coordonnées
  bancaires, codes), les leviers (urgence, peur, récompense, fausse autorité) ;
- la règle « urgence + lien + demande d'information = je m'arrête et je
  vérifie » ; faux cadeau, fausse banque, faux proche ;
- que faire après une erreur ; le réflexe Stop, je regarde, je vérifie, je
  ne clique pas, je contacte.

Exercices externes (déjà utilisés) : quiz hameçonnage Google, quiz Permis
Internet ; ressources : fiche réflexe Cybermalveillance, conseils CNIL. Ils
sont proposés sur l'écran de fin (« Pour aller plus loin », avec le CoNum),
pas dans le parcours noté.

Format : **une seule séance d'1 h**, comme les niveaux 2 et 3. Les exemples
reprennent ceux des diapos (publications, SMS La Poste, mail « compte
suspendu », fausse page de banque, iPhone à gagner, faux proche), redessinés
dans l'app. Dernier atelier du cycle : il se termine par le questionnaire de
fin.

Écrans du niveau 4 (10 décembre 2026, temps indicatifs ; **maquette
construite** dans `app/niveau4.js`, à tester en atelier) :

Partie A, les fake news (environ 12 min)
1. **Bienvenue niveau 4** (2 min) : écran commun, niveaux 1 à 3 cochés.
2. **Fake news : les signes qui doivent faire douter** (5 min) : définition
   (une info populaire n'est pas forcément vraie) et les 6 signes (diapo 4),
   puis 6 fausses publications redessinées (diapos 5 et 6) : « Quel signe
   doit vous faire douter ? », 3 choix.
3. **Je vérifie une information** (5 min) : Qui ? Quand ? Où ? Ailleurs ?
   (diapo 7) et les images détournées ou créées par IA (diapo 8), puis une
   publication « aide de 500 € pour tous » à passer aux 4 questions, et la
   décision finale « je partage ou pas ? ».

Partie B, les arnaques (environ 38 min)
4. **Que cherche l'arnaqueur ?** (4 min) : ce qu'il veut (argent, mot de
   passe, coordonnées bancaires, codes, informations personnelles) et ses
   leviers (diapo 9), puis jeu d'association : 5 phrases d'arnaque à ranger
   sous urgence, peur, récompense, fausse autorité, demande inhabituelle.
5. **Repérer les signaux d'alerte** (8 min) : la règle « urgence + lien +
   demande d'information = je m'arrête et je vérifie » (diapo 10), puis
   3 faux messages (SMS du colis, mail « compte suspendu », fausse page de
   banque, diapos 10 et 11) où l'usager clique sur chaque signal. Cliquer
   sur une partie normale explique pourquoi elle ne l'est pas.
6. **Vrai message ou arnaque ?** (10 min) : la messagerie du niveau 3, avec
   une boîte où se mêlent vrais messages et arnaques (fausse Assurance
   maladie, faux frais de livraison, fausse banque, faux gain). L'usager
   ouvre chaque message et signale les arnaques (« ⚠️ Signaler »). Cliquer
   sur le lien d'une arnaque ouvre un avertissement (« dans la vraie vie, ce
   lien était un piège ») ; signaler un vrai message explique pourquoi il
   est fiable.
7. **Que feriez-vous ?** (6 min) : les 4 situations de la présentation
   (WhatsApp à partager, SMS iPhone, photo sans source, banque qui demande
   le code) plus le faux proche (diapo 11) : choisir le premier réflexe.
8. **J'ai un doute ou j'ai cliqué : que faire ?** (5 min) : ce qu'une banque
   ou une administration ne demande jamais (diapo 12), puis tri « je le fais
   / je ne le fais pas » sur les gestes après une arnaque (diapo 13 et des
   pièges : rappeler le numéro du message, tout effacer, attendre). Le tri
   remplace la remise dans l'ordre prévue d'abord : la diapo 13 est une
   liste, pas une suite d'étapes.
9. **Petit contrôle** (4 min) : le vrai ou faux de la diapo 18 (5 phrases)
   et un SMS à juger, **une seule réponse par question** (réussi ou non
   réussi), puisque ce sont des questions à choix.
10. **Mon point d'arrivée** (3 min) : questionnaire de fin, les 8 phrases
    « Je me sens capable de… » du point de départ, avec les mêmes visages.
11. **Fin du cycle** : bravo, le réflexe à retenir (Stop, je regarde, je
    vérifie, je ne clique pas, je contacte, diapo 19) et « Pour aller plus
    loin ».

Laissé de côté : les appels frauduleux autrement qu'en situation (pas de
simulation d'appel), la protection des appareils (antivirus, mises à jour),
les réglages de confidentialité des réseaux sociaux.

Étapes envoyées à Outil Stats : `n4-<écran>`, `n4-<écran>-resultat`,
`n4-tri-resultat`, `n4-point-d-arrivee` (les 8 réponses, à comparer avec
`n1-point-de-depart`), puis `n4-bilan`.

Vocabulaire : à créer (arnaque, lien, code, mot de passe, source, vérifier).
Le mot de passe est déjà dans la catégorie Usages.

## Questionnaire de début et de fin

Mêmes questions aux deux moments, en deux parties :
- **Je me sens capable de…** : les 8 phrases du formulaire final du niveau 1
  (2 par niveau), avec 3 visages (non, un peu, oui).
- **Petit test** : une question pratique par niveau, notée automatiquement,
  sauf pour le niveau 1 où le mini-test « formulaire » en tient lieu.

Le questionnaire de début est passé à la fin de la première séance, réuni
avec le mini-test du niveau 1 en un seul formulaire (voir le niveau 1).
Le questionnaire de fin est l'écran « Mon point d'arrivée » du niveau 4 : les
8 phrases seulement, le petit test de chaque niveau étant déjà son petit
contrôle (décidé le 10 décembre 2026).

Le CoNum voit, par usager et par groupe, les réponses du début à côté de
celles de la fin.

La satisfaction peut rester dans Microsoft Forms, déjà importé dans
Outil Stats.

## Côté technique

- Modifier l'app vocabulaire pour qu'un lien ouvre directement un niveau et
  une catégorie (par exemple `?niveau=numerique&cat=Messagerie`). Adresse de
  l'app depuis le 9 décembre 2026 :
  https://pimmsmediation77.github.io/Ateliers-Vocabulaire/ (dépôt
  `PimmsMediation77/Ateliers-Vocabulaire`). L'ancienne adresse sur
  `karma-yrb` ne doit plus être utilisée.
- Exercices en simulation dans le navigateur, sur le modèle des diapos.
- Hébergement et base de données : à décider (voir ci-dessous).

## Points à décider

1. ~~Les diapos de `mail.pptx` sont surtout des images~~ : lues le 10 décembre
   2026, leur contenu est repris dans le plan du niveau 3.

Décidé le 9 décembre 2026 :
- gestion reliée à **Outil Stats** : connexion CoNum avec les comptes Outil
  Stats, données dans sa base Supabase (nouvelles tables), rubrique « Cycle
  d'initiation » côté CoNum. L'app du cycle reste une app à part pour les
  usagers. À prévoir : ajouter l'adresse GitHub Pages de l'app aux origines
  autorisées (CORS) de l'API Outil Stats ;
- **copie locale du suivi** : l'usager revient sur la même machine, donc
  chaque usager a un dossier local (étapes faites, étape la plus avancée,
  résultats), qui permet de reprendre où il s'était arrêté. Il est marqué
  « à synchroniser » et sera envoyé à Outil Stats quand la liaison existera.
  Revu le 10 décembre 2026 : les postes sont en session privée, cette copie
  disparaît à la fermeture du navigateur ; la reprise viendra d'Outil Stats
  (voir `docs/LIAISON-OUTIL-STATS.md`) ;
- **réveil du serveur** : à l'ouverture, l'app appelle
  `https://pimms-stats-api.onrender.com/api/health` pour que le serveur
  Render soit réveillé avant d'en avoir besoin ;
- dépôt GitHub `PimmsMediation77/Cycle-Initiation`, public, publié sur
  GitHub Pages (seul le dossier `app/` est publié, les PPT restent hors du
  dépôt) ;
- formulaire final du niveau 1 validé ;
- ordre du cycle : 1 Clavier / Souris, 2 Navigateur web / Explorateur
  Windows, 3 Mails, 4 Sécurité ;
- on commence par le niveau 1, d'abord sous forme de maquette sans serveur
  testée en atelier.
- niveau 2 construit en maquette le 10 décembre 2026 (`app/niveau2.js`,
  chargé avant `app/app.js`) : l'atelier du jour se déduit des étapes déjà
  faites (niveau 1 terminé → niveau 2) ; le CoNum peut changer d'atelier
  depuis son menu. Étapes envoyées : `n2-<écran>` à chaque écran,
  `n2-<écran>-resultat` à la fin d'un exercice, `n2-missions-resultat`, puis
  `n2-bilan` (petit contrôle, missions, exercices). L'écran Résultats du
  CoNum a un tableau « Atelier 2 ».
- niveau 3 construit en maquette le 10 décembre 2026 (`app/niveau3.js`, chargé
  après `app/niveau2.js` dont il reprend les outils : consignes, boutons
  précédent / suivant, missions, petit contrôle). Fausse messagerie « Ma
  messagerie » : connexion, dossiers, lecture, rédaction, pièce jointe,
  répondre, transférer, recherche, dossiers personnels, déconnexion. Adresse
  d'exercice : prénom + `.atelier@exemple.fr`, mot de passe `Atelier77`.
  Étapes envoyées : `n3-<écran>`, `n3-<écran>-resultat`, `n3-missions-resultat`,
  `n3-bilan`. Outil Stats n'a rien à changer (niveaux 1 à 4 déjà prévus).
- niveau 4 construit en maquette le 10 décembre 2026 (`app/niveau4.js`, chargé
  après `app/niveau3.js` : il reprend son quiz et sa messagerie, qui accepte
  maintenant d'autres messages, des liens et un bouton « Signaler »). Étapes
  envoyées : `n4-<écran>`, `n4-<écran>-resultat`, `n4-point-d-arrivee`,
  `n4-bilan`. L'écran Résultats du CoNum a un tableau « Atelier 4 », avec le
  point d'arrivée. Une fois le niveau 4 terminé, l'accueil annonce la fin du
  cycle. Reste à faire côté Outil Stats : afficher l'écart entre
  `n1-point-de-depart` et `n4-point-d-arrivee`.
