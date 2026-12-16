window.RELEASES_DATA = {
  "version": "0.1.6",
  "updatedAt": "2026-12-16T10:46:33.217Z",
  "releases": [
    {
      "version": "0.1.6",
      "tag": "v0.1.6",
      "date": "2026-12-16",
      "releaseType": "patch",
      "nature": "nouveautes",
      "resume": "L'atelier 2 explique le glisser-déposer, et les jeux où il faut associer des mots se font maintenant avec ce geste.",
      "points": [
        "Atelier 2 : nouvel écran « Glisser-déposer », juste après « Le bureau ». Le geste est expliqué en 4 temps, puis l'usager range 3 fichiers sur un faux bureau. Comptez environ 5 minutes de plus.",
        "Ateliers 2, 3 et 4 : dans « Internet, une bibliothèque », « À quoi sert un mail » et « Que cherche l'arnaqueur ? », l'usager glisse chaque mot sur sa case au lieu de cliquer deux fois.",
        "Un message aide l'usager s'il fait un simple clic, relâche trop tôt ou se trompe de case."
      ],
      "elements": [
        {
          "type": "feat",
          "typeLabel": "Ajouté",
          "scope": "exercices",
          "description": "jeux d'association en glisser-déposer",
          "breaking": false,
          "hash": "3f390ba"
        },
        {
          "type": "feat",
          "typeLabel": "Ajouté",
          "scope": "niveau2",
          "description": "explication et exercice du glisser-déposer",
          "breaking": false,
          "hash": "b7596c9"
        }
      ]
    },
    {
      "version": "0.1.5",
      "tag": "v0.1.5",
      "date": "2026-12-10",
      "releaseType": "patch",
      "nature": "corrections",
      "resume": "Quand un atelier est terminé, l'accueil propose maintenant de commencer le suivant.",
      "points": [
        "Après l'atelier 3, le grand bouton de l'accueil devient « Commencer l'atelier 4 : la sécurité » ; l'atelier suivant est marqué « Prochain » au lieu de « Bientôt ».",
        "« Refaire l'atelier » reste possible, avec le bouton à côté.",
        "Plus besoin de passer par le menu CoNum ou de choisir de nouveau la personne pour changer d'atelier."
      ],
      "elements": [
        {
          "type": "fix",
          "typeLabel": "Corrigé",
          "scope": "accueil",
          "description": "proposer l'atelier suivant quand celui du jour est terminé",
          "breaking": false,
          "hash": "3bcf91d"
        }
      ]
    },
    {
      "version": "0.1.4",
      "tag": "v0.1.4",
      "date": "2026-12-10",
      "releaseType": "patch",
      "nature": "nouveautes",
      "resume": "Le cycle est complet : les ateliers 3 (les mails) et 4 (la sécurité) sont disponibles, et le cycle se termine par le questionnaire de fin.",
      "points": [
        "Atelier 3, les mails : une fausse messagerie pour s'entraîner à se connecter, lire, écrire, joindre un fichier, répondre, transférer et ranger. Rien n'est vraiment envoyé.",
        "Atelier 4, la sécurité : fake news, signaux d'alerte, tri entre vrais messages et arnaques dans la messagerie, situations « Que feriez-vous ? » et gestes après une arnaque. Aucun lien ne s'ouvre vraiment.",
        "Fin du cycle : « Mon point d'arrivée » reprend les 8 phrases « Je me sens capable de… » du premier atelier, pour comparer le début et la fin.",
        "Dans les ateliers 2 à 4, des boutons permettent de revenir à l'écran ou à la consigne précédents, ou de passer au suivant.",
        "Menu CoNum : l'atelier du jour se choisit maintenant de 1 à 4. L'écran Résultats a un tableau par atelier."
      ],
      "elements": [
        {
          "type": "feat",
          "typeLabel": "Ajouté",
          "scope": "niveau4",
          "description": "atelier 4, la sécurité, et fin du cycle",
          "breaking": false,
          "hash": "0fddd35"
        },
        {
          "type": "docs",
          "typeLabel": "Documentation",
          "scope": "plan",
          "description": "plan détaillé du niveau 4 (sécurité)",
          "breaking": false,
          "hash": "20b81ad"
        },
        {
          "type": "fix",
          "typeLabel": "Corrigé",
          "scope": "niveau3",
          "description": "mission recherche validée quel que soit le mot tapé",
          "breaking": false,
          "hash": "3365300"
        },
        {
          "type": "other",
          "typeLabel": "Autre",
          "scope": "",
          "description": "Revert \"fix(niveau3): mission recherche validée quel que soit le mot tapé\"",
          "breaking": false,
          "hash": "c51fc23"
        },
        {
          "type": "fix",
          "typeLabel": "Corrigé",
          "scope": "niveau3",
          "description": "mission recherche validée quel que soit le mot tapé",
          "breaking": false,
          "hash": "d8970ee"
        },
        {
          "type": "feat",
          "typeLabel": "Ajouté",
          "scope": "niveau3",
          "description": "atelier 3, les mails, dans une fausse messagerie",
          "breaking": false,
          "hash": "7d72ac6"
        },
        {
          "type": "docs",
          "typeLabel": "Documentation",
          "scope": "plan",
          "description": "plan détaillé du niveau 3 (mails)",
          "breaking": false,
          "hash": "c4e91dc"
        },
        {
          "type": "fix",
          "typeLabel": "Corrigé",
          "scope": "niveau2",
          "description": "retire le lien vers l'app vocabulaire en fin d'atelier",
          "breaking": false,
          "hash": "1eae5e2"
        },
        {
          "type": "feat",
          "typeLabel": "Ajouté",
          "scope": "niveau2",
          "description": "écran et consigne précédents ou suivants",
          "breaking": false,
          "hash": "06bd5e2"
        }
      ]
    },
    {
      "version": "0.1.3",
      "tag": "v0.1.3",
      "date": "2026-12-10",
      "releaseType": "patch",
      "nature": "nouveautes",
      "resume": "L'app porte maintenant l'identité Pimms sur tous les écrans : on sait toujours où l'on est.",
      "points": [
        "Un bandeau en haut de chaque écran : logo Pimms Médiation 77 Melun, « Cycle d'initiation » et l'atelier en cours.",
        "Sur les écrans CoNum, le bandeau indique « Espace CoNum » et porte le bouton « Retour à l'atelier ».",
        "Le bandeau reste visible quand on fait défiler la page ; il s'efface pendant les exercices Limbo, qui ont leur propre barre."
      ],
      "elements": [
        {
          "type": "chore",
          "typeLabel": "Maintenance",
          "scope": "scripts",
          "description": "ajoute v0.1.3.json",
          "breaking": false,
          "hash": "48b4f64"
        },
        {
          "type": "feat",
          "typeLabel": "Ajouté",
          "scope": "charte",
          "description": "bandeau Pimms sur tous les écrans",
          "breaking": false,
          "hash": "bdcb019"
        },
        {
          "type": "fix",
          "typeLabel": "Corrigé",
          "scope": "release",
          "description": "étiquette « Nouveautés » ou « Corrections » selon le contenu",
          "breaking": false,
          "hash": "be51f2c"
        }
      ]
    },
    {
      "version": "0.1.2",
      "tag": "v0.1.2",
      "date": "2026-12-10",
      "releaseType": "patch",
      "nature": "nouveautes",
      "resume": "L'atelier 2 « Internet et les dossiers » est prêt, et les postes s'ouvrent avec le fichier lanceur du mois.",
      "points": [
        "Atelier 2 : le bureau, internet, le navigateur, faire une recherche, fichiers et dossiers, l'explorateur, des missions et un petit contrôle.",
        "Les postes s'ouvrent avec le fichier lanceur et le code du mois préparés dans Outil Stats : l'usager choisit son groupe, puis son prénom.",
        "Chaque personne reprend là où elle s'était arrêtée, même sur un autre poste.",
        "Menu CoNum : choix de l'atelier du jour, résultats de l'atelier 2, et cette page « Nouveautés » (cliquez sur le numéro de version).",
        "Après le test à blanc : réponses du quiz dans le désordre, nouveau dossier visible, sélection de plusieurs fichiers à la souris (cadre, Ctrl + clic, Maj + clic), double-clic pour ouvrir un dossier, bureau aux couleurs Pimms."
      ],
      "elements": [
        {
          "type": "feat",
          "typeLabel": "Ajouté",
          "scope": "release",
          "description": "notes de version et page « Nouveautés »",
          "breaking": false,
          "hash": "3d7fa86"
        },
        {
          "type": "fix",
          "typeLabel": "Corrigé",
          "scope": "niveau2",
          "description": "retours du test à blanc",
          "breaking": false,
          "hash": "92af078"
        },
        {
          "type": "other",
          "typeLabel": "Autre",
          "scope": "",
          "description": "Merge pull request #1 from PimmsMediation77/feat/code-du-mois",
          "breaking": false,
          "hash": "3b8b466"
        },
        {
          "type": "feat",
          "typeLabel": "Ajouté",
          "scope": "app",
          "description": "niveau 2, navigateur web et explorateur Windows",
          "breaking": false,
          "hash": "70cd0be"
        },
        {
          "type": "feat",
          "typeLabel": "Ajouté",
          "scope": "app",
          "description": "code du mois, choix du groupe et reprise depuis Outil Stats",
          "breaking": false,
          "hash": "80d3e26"
        },
        {
          "type": "docs",
          "typeLabel": "Documentation",
          "scope": "plan",
          "description": "déroulé du niveau 2 et accès par code du mois",
          "breaking": false,
          "hash": "2c954c4"
        },
        {
          "type": "ci",
          "typeLabel": "CI",
          "scope": "",
          "description": "actions GitHub Pages passées sous Node 24",
          "breaking": false,
          "hash": "b5d05f9"
        }
      ]
    },
    {
      "version": "0.1.0",
      "tag": "v0.1.0",
      "date": "2026-12-09",
      "releaseType": "initial",
      "resume": "Première maquette du cycle : l'atelier 1 (souris et clavier) et la liaison avec Outil Stats.",
      "points": [
        "Atelier 1 : la souris, le clavier et le formulaire final.",
        "Espace CoNum : code du poste, qui est au poste, résultats.",
        "Envoi des étapes faites à Outil Stats."
      ],
      "elements": []
    }
  ]
};
