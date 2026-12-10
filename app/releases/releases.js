window.RELEASES_DATA = {
  "version": "0.1.3",
  "updatedAt": "2026-12-10T13:18:06.111Z",
  "releases": [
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
