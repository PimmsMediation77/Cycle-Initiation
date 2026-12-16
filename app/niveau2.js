/* Cycle Initiation : niveau 2, navigateur web et explorateur Windows (séance d'1 h).
   Tout se passe dans de fausses fenêtres : aucun risque d'abîmer un vrai dossier.
   app.js gère le parcours (routes, suivi, envoi à Outil Stats) et appelle
   CycleN2.afficher(écran) ; ce fichier construit les écrans et leurs exercices. */
(function () {
  "use strict";

  /* Fourni par app.js : aller(écran), envoyer(étape, données), terminer(bilan, niveau). */
  var api = null;

  function $(sel, racine) { return (racine || document).querySelector(sel); }
  function $$(sel, racine) { return Array.prototype.slice.call((racine || document).querySelectorAll(sel)); }

  /* el("div", { class: "x", text: "…" }, [enfants]) */
  function el(tag, attrs, enfants) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "text") n.textContent = v;
      else if (k === "class") n.className = v;
      else n.setAttribute(k, v === true ? "" : v);
    });
    (enfants || []).forEach(function (c) {
      if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return n;
  }

  /* Copie mélangée d'une liste (ordre aléatoire). */
  function melanger(liste) {
    var copie = liste.slice();
    for (var k = copie.length - 1; k > 0; k--) {
      var j = Math.floor(Math.random() * (k + 1));
      var t = copie[k]; copie[k] = copie[j]; copie[j] = t;
    }
    return copie;
  }

  function normaliser(texte) {
    return (texte || "").trim().toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/\s+/g, " ");
  }

  /* Ordre des écrans du niveau 2. */
  var SUITE = {
    "n2-bureau": "n2-glisser",
    "n2-glisser": "n2-internet",
    "n2-internet": "n2-navigateur",
    "n2-navigateur": "n2-recherche",
    "n2-recherche": "n2-fichiers",
    "n2-fichiers": "n2-explorateur",
    "n2-explorateur": "n2-missions",
    "n2-missions": "n2-controle"
  };

  /* Titres des écrans, pour les boutons « écran précédent / suivant ». */
  var TITRES = {
    "n2-bureau": "Le bureau",
    "n2-glisser": "Glisser-déposer",
    "n2-internet": "Internet",
    "n2-navigateur": "Le navigateur",
    "n2-recherche": "La recherche",
    "n2-fichiers": "Fichier, dossier, application",
    "n2-explorateur": "L'explorateur",
    "n2-missions": "Ranger ses fichiers",
    "n2-controle": "Petit contrôle"
  };

  /* Retour à une consigne précédente : { ecran, depart, statuts }, lu par consignes(). */
  var reprise = null;

  /* Résultats des exercices de la séance, repris dans le bilan final. */
  var resultats = {};

  /* Sous chaque exercice : aller à l'écran d'avant ou d'après, même sans avoir fini. */
  function navigationEcrans(ecran) {
    var section = $('[data-ecran="' + ecran + '"]');
    var nav = $(".n2-nav", section);
    if (!nav) {
      nav = el("nav", { class: "n2-nav", "aria-label": "Changer d'écran" });
      $(".n2-exercice", section).insertAdjacentElement("afterend", nav);
    }
    nav.innerHTML = "";
    var avant = Object.keys(SUITE).filter(function (k) { return SUITE[k] === ecran; })[0];
    var apres = SUITE[ecran];
    if (avant) {
      var p = el("button", { type: "button", class: "bouton bouton-secondaire bouton-petit n2-nav-avant", text: "← " + TITRES[avant] });
      p.addEventListener("click", function () { api.aller(avant); });
      nav.appendChild(p);
    }
    if (apres) {
      var s = el("button", { type: "button", class: "bouton bouton-secondaire bouton-petit n2-nav-apres", text: TITRES[apres] + " →" });
      s.addEventListener("click", function () { api.aller(apres); });
      nav.appendChild(s);
    }
  }

  function bilanExercice(statuts) {
    return {
      reussis: statuts.filter(function (s) { return s === "premier"; }).length,
      total: statuts.length,
      statuts: statuts
    };
  }

  /* Fin d'un exercice : résultat envoyé, message et bouton pour continuer. */
  function finExercice(ecran, panneau, bilan, texte) {
    resultats[ecran] = bilan;
    api.envoyer(ecran + "-resultat", {
      statut: "fait", reussis: bilan.reussis, total: bilan.total, statuts: bilan.statuts
    });
    panneau.innerHTML = "";
    panneau.classList.add("fini");
    panneau.appendChild(el("p", { class: "n2-texte", text: "✓ " + (texte || "Exercice terminé, bravo !") }));
    if (bilan.total) {
      panneau.appendChild(el("p", {
        class: "n2-compteur",
        text: bilan.reussis + " sur " + bilan.total + " du premier coup."
      }));
    }
    var b = el("button", { type: "button", class: "bouton bouton-grand", text: "Continuer" });
    b.addEventListener("click", function () { api.aller(SUITE[ecran]); });
    panneau.appendChild(b);
    b.focus();
  }

  /* Prépare un écran d'exercice : vide la zone de consigne et la scène (les anciens écouteurs
     partent avec l'ancienne scène). */
  function preparer(ecran) {
    var section = $('[data-ecran="' + ecran + '"]');
    var panneau = $(".n2-consigne", section);
    var cadre = $(".n2-cadre", section);
    panneau.innerHTML = "";
    panneau.classList.remove("fini");
    cadre.innerHTML = "";
    var scene = el("div", { class: "n2-scene" });
    cadre.appendChild(scene);
    return { section: section, panneau: panneau, scene: scene };
  }

  /* ------------------------------------------------------------------ */
  /* Consignes à cliquer                                                  */
  /* ------------------------------------------------------------------ */

  /* Une consigne à la fois ; un clic au bon endroit passe à la suivante. Après deux erreurs, la
     bonne zone clignote (l'étape compte « réussie après une aide »). Les clics sur la scène ne
     déclenchent rien d'autre : seules les actions prévues (apres) changent la scène. */
  function consignes(o) {
    var ecran = o.panneau.closest("[data-ecran]").getAttribute("data-ecran");
    var i = 0;
    var erreurs = 0;
    var statuts = [];
    var attente = false;

    // Retour à une consigne précédente : l'écran vient d'être reconstruit, on rejoue sans bruit
    // les actions des consignes d'avant pour remettre la scène dans le bon état.
    if (reprise && reprise.ecran === ecran) {
      for (; i < reprise.depart; i++) { if (o.etapes[i].apres) o.etapes[i].apres(null); }
      statuts = reprise.statuts.slice(0, reprise.depart);
    }
    reprise = null;

    function etape() { return o.etapes[i]; }

    function boutonPas(texte, action) {
      var b = el("button", { type: "button", class: "bouton bouton-secondaire bouton-petit", text: texte });
      b.addEventListener("click", action);
      return b;
    }

    /* Passer la consigne : elle compte comme non réussie, la scène avance comme si c'était fait. */
    function passer() {
      if (attente) return;
      indice(false);
      statuts.push("passe");
      if (etape().apres) etape().apres(null);
      i += 1;
      erreurs = 0;
      if (i >= o.etapes.length) { o.fin(bilanExercice(statuts)); return; }
      afficher("Consigne passée.");
    }

    function precedente() {
      if (attente || i === 0) return;
      reprise = { ecran: ecran, depart: i - 1, statuts: statuts };
      CONSTRUCTEURS[ecran]();
    }

    function cibleDe(t) {
      var e = etape();
      if (typeof e.cible === "function") return e.cible(t) ? t : null;
      var c = t.closest(e.cible);
      return c && o.scene.contains(c) ? c : null;
    }

    function afficher(message, classe) {
      o.panneau.innerHTML = "";
      o.panneau.appendChild(el("p", { class: "n2-compteur", text: "Étape " + (i + 1) + " sur " + o.etapes.length }));
      o.panneau.appendChild(el("p", { class: "n2-texte", text: etape().texte }));
      o.panneau.appendChild(el("p", { class: "n2-message " + (classe || ""), role: "status", text: message || "" }));
      if (attente) return;
      var pas = el("div", { class: "n2-pas" });
      if (i > 0) pas.appendChild(boutonPas("← Consigne précédente", precedente));
      pas.appendChild(boutonPas("Passer cette consigne →", passer));
      o.panneau.appendChild(pas);
    }

    function indice(actif) {
      $$(".n2-indice", o.scene).forEach(function (x) { x.classList.remove("n2-indice"); });
      var e = etape();
      if (!actif) return;
      var sel = e.indice || (typeof e.cible === "string" ? e.cible : null);
      var c = sel ? $(sel, o.scene) : null;
      if (c) c.classList.add("n2-indice");
    }

    function reussite(cible) {
      attente = true;
      indice(false);
      statuts.push(erreurs === 0 ? "premier" : "aide");
      var e = etape();
      if (e.apres) e.apres(cible);
      afficher("✓ " + (e.explication || "Bravo !"), "ok");
      setTimeout(function () {
        if (!o.scene.isConnected) return; // écran reconstruit entre-temps
        i += 1;
        erreurs = 0;
        attente = false;
        if (i >= o.etapes.length) { o.fin(bilanExercice(statuts)); return; }
        afficher();
      }, e.explication ? 2600 : 1200);
    }

    function erreur() {
      erreurs += 1;
      afficher(erreurs >= 2 ? "Ce n'est pas ça. Regardez ce qui clignote." : "Ce n'est pas ça. Essayez encore.", "erreur");
      if (erreurs >= 2) indice(true);
    }

    function surEvenement(ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (attente || i >= o.etapes.length) return;
      var e = etape();
      var cible = cibleDe(ev.target);
      if (ev.type === "dblclick") {
        if (e.double && cible) reussite(cible);
        return;
      }
      if (cible) {
        if (!e.double) reussite(cible);
        else afficher("Presque : il faut cliquer deux fois, rapidement.", "erreur");
        return;
      }
      erreur();
    }

    o.scene.addEventListener("click", surEvenement, true);
    o.scene.addEventListener("dblclick", surEvenement, true);
    o.scene.addEventListener("contextmenu", function (ev) { ev.preventDefault(); }, true);
    afficher();
  }

  /* ------------------------------------------------------------------ */
  /* Fausse fenêtre de navigateur                                         */
  /* ------------------------------------------------------------------ */

  function boutonsFenetre(classes) {
    return el("span", { class: "fen-boutons" }, [
      el("span", { class: "fen-reduire " + (classes || ""), title: "Réduire", text: "–" }),
      el("span", { class: "fen-agrandir", title: "Agrandir", text: "☐" }),
      el("span", { class: "fen-fermer", title: "Fermer", text: "✕" })
    ]);
  }

  function onglet(titre, icone, actif, numero) {
    return el("div", { class: "nav-onglet" + (actif ? " actif" : ""), "data-onglet": String(numero) }, [
      el("span", { class: "nav-onglet-icone", text: icone || "🌐" }),
      el("span", { class: "nav-onglet-titre", text: titre }),
      el("span", { class: "nav-onglet-fermer", text: "×" })
    ]);
  }

  /* o : { onglets: [{ titre, icone }], adresse, page (élément), favoris: [texte], saisie } */
  function navigateur(o) {
    var barreOnglets = el("div", { class: "nav-onglets" });
    o.onglets.forEach(function (t, k) { barreOnglets.appendChild(onglet(t.titre, t.icone, k === 0, k + 1)); });
    barreOnglets.appendChild(el("button", { type: "button", class: "nav-nouvel-onglet", title: "Nouvel onglet", text: "+" }));
    barreOnglets.appendChild(boutonsFenetre());

    var champ = el("input", {
      type: "text", class: "nav-adresse-champ", "aria-label": "Barre d'adresse",
      autocomplete: "off", spellcheck: "false", readonly: o.saisie ? null : true
    });
    champ.value = o.adresse || "";
    var barre = el("div", { class: "nav-barre" }, [
      el("button", { type: "button", class: "nav-bouton nav-retour", title: "Page précédente", text: "←" }),
      el("button", { type: "button", class: "nav-bouton nav-avance", title: "Page suivante", text: "→" }),
      el("button", { type: "button", class: "nav-bouton nav-actualiser", title: "Actualiser", text: "⟳" }),
      el("div", { class: "nav-adresse" }, [el("span", { class: "nav-cadenas", text: "🔒" }), champ]),
      el("button", { type: "button", class: "nav-bouton nav-etoile", title: "Ajouter aux favoris", text: "☆" }),
      el("button", { type: "button", class: "nav-bouton nav-options", title: "Options", text: "⋯" })
    ]);
    var favoris = el("div", { class: "nav-favoris" });
    (o.favoris || []).forEach(function (f) { favoris.appendChild(el("span", { class: "nav-favori", text: "⭐ " + f })); });
    var page = el("div", { class: "nav-page" });
    if (o.page) page.appendChild(o.page);
    return el("div", { class: "nav-fenetre" }, [barreOnglets, barre, favoris, page]);
  }

  function ajouterFavori(fenetre, texte) {
    var etoile = $(".nav-etoile", fenetre);
    etoile.textContent = "★";
    etoile.classList.add("actif");
    $(".nav-favoris", fenetre).appendChild(el("span", { class: "nav-favori nouveau", text: "⭐ " + texte }));
  }

  function changerPage(fenetre, page, adresse, titre) {
    var zone = $(".nav-page", fenetre);
    zone.innerHTML = "";
    zone.appendChild(page);
    if (adresse !== undefined) $(".nav-adresse-champ", fenetre).value = adresse;
    if (titre) $(".nav-onglet.actif .nav-onglet-titre", fenetre).textContent = titre;
  }

  function pagePimms() {
    return el("div", { class: "site" }, [
      el("header", { class: "site-haut" }, [
        el("img", { src: "assets/symbole-pimms.png", alt: "", class: "site-logo" }),
        el("strong", { text: "Pimms Médiation 77" }),
        el("nav", {}, ["Accueil", "Nos services", "Ateliers numériques", "Contact"].map(function (t) {
          return el("span", { text: t });
        }))
      ]),
      el("div", { class: "site-milieu" }, [
        el("h2", { text: "Un lieu d'accueil près de chez vous" }),
        el("p", { text: "Aide aux démarches administratives, ateliers numériques, médiation." })
      ]),
      el("footer", { class: "site-bas", text: "Adresse · Horaires · Contact · Réseaux sociaux" })
    ]);
  }

  function pageSimple(titre, texte, couleur) {
    return el("div", { class: "page-simple " + (couleur || "") }, [
      el("h2", { text: titre }),
      el("p", { text: texte })
    ]);
  }

  function pageMoteur() {
    return el("div", { class: "moteur" }, [
      el("div", { class: "moteur-logo", text: "🔎 Recherche" }),
      el("form", { class: "moteur-form" }, [
        el("input", { type: "text", class: "moteur-champ", "aria-label": "Rechercher", autocomplete: "off", spellcheck: "false", placeholder: "Écrivez ici ce que vous cherchez" }),
        el("button", { type: "submit", class: "bouton", text: "Rechercher" })
      ])
    ]);
  }

  /* ------------------------------------------------------------------ */
  /* 2. Le bureau                                                         */
  /* ------------------------------------------------------------------ */

  function icone(classe, symbole, nom) {
    return el("div", { class: "b-icone " + classe }, [
      el("span", { class: "b-symbole", text: symbole }),
      el("span", { class: "b-nom", text: nom })
    ]);
  }

  function ecranBureau() {
    var x = preparer("n2-bureau");
    var fenetre = el("div", { class: "b-fenetre", hidden: true }, [
      el("div", { class: "b-fenetre-titre" }, [el("span", { text: "📝 Lettre - Bloc-notes" }), boutonsFenetre()]),
      el("div", { class: "b-fenetre-corps", text: "Bonjour,\n\nJe vous écris pour…" })
    ]);
    var menu = el("div", { class: "b-menu-demarrer", hidden: true }, [
      el("p", { class: "b-menu-titre", text: "Applications" }),
      el("div", { class: "b-menu-applis" }, [
        el("span", { text: "🌐 Edge" }), el("span", { text: "📁 Explorateur" }), el("span", { text: "📝 Bloc-notes" }),
        el("span", { text: "⚙️ Paramètres" }), el("span", { text: "📷 Photos" }), el("span", { text: "🧮 Calculatrice" })
      ]),
      el("p", { class: "b-menu-arret", text: "⏻ Arrêter" })
    ]);
    var tache = el("span", { class: "b-tache b-tache-lettre", hidden: true, text: "📝 Lettre" });
    var ecran = el("div", { class: "bureau-fond" }, [
      el("div", { class: "b-icones" }, [
        icone("b-corbeille", "🗑️", "Corbeille"),
        icone("b-appli", "🌐", "Microsoft Edge"),
        icone("b-dossier", "📁", "Photos"),
        icone("b-fichier", "📝", "Lettre")
      ]),
      fenetre,
      menu,
      el("div", { class: "b-barre" }, [
        el("span", { class: "b-demarrer", title: "Démarrer", text: "⊞" }),
        el("span", { class: "b-recherche-barre", text: "🔍 Rechercher" }),
        el("span", { class: "b-tache", text: "🌐" }),
        el("span", { class: "b-tache", text: "📁" }),
        tache,
        el("span", { class: "b-horloge", text: "10:30" })
      ])
    ]);
    x.scene.appendChild(ecran);

    consignes({
      scene: x.scene,
      panneau: x.panneau,
      etapes: [
        { texte: "Voici le bureau de l'ordinateur. Cliquez sur la corbeille.", cible: ".b-corbeille",
          explication: "La corbeille garde les fichiers supprimés." },
        { texte: "En bas à gauche, cliquez sur le bouton du menu Démarrer (⊞).", cible: ".b-demarrer",
          apres: function () { menu.hidden = false; },
          explication: "Le menu Démarrer : toutes les applications, et le bouton pour éteindre l'ordinateur." },
        { texte: "Fermez le menu : cliquez sur un espace vide du bureau.",
          cible: function (t) { return t === ecran || t.classList.contains("b-icones"); },
          indice: ".b-icones",
          apres: function () { menu.hidden = true; } },
        { texte: "Cliquez sur la barre des tâches : la bande tout en bas de l'écran.", cible: ".b-barre",
          explication: "La barre des tâches : les applications ouvertes et les plus utilisées." },
        { texte: "Cliquez sur une application : Microsoft Edge.", cible: ".b-appli",
          explication: "Une application, c'est un outil de travail. Edge sert à aller sur internet." },
        { texte: "Ouvrez le fichier « Lettre » : double-cliquez dessus (deux clics rapides).", cible: ".b-fichier", double: true,
          apres: function () { fenetre.hidden = false; tache.hidden = false; },
          explication: "Un fichier s'ouvre dans une fenêtre." },
        { texte: "Réduisez la fenêtre : bouton – en haut à droite.", cible: ".b-fenetre .fen-reduire",
          apres: function () { fenetre.hidden = true; },
          explication: "La fenêtre n'est pas fermée : elle attend dans la barre des tâches." },
        { texte: "Faites revenir la fenêtre : cliquez sur « Lettre » dans la barre des tâches.", cible: ".b-tache-lettre",
          apres: function () { fenetre.hidden = false; } },
        { texte: "Mettez la fenêtre en plein écran : bouton ☐.", cible: ".b-fenetre .fen-agrandir",
          apres: function () { fenetre.classList.add("plein"); } },
        { texte: "Fermez la fenêtre : bouton ✕.", cible: ".b-fenetre .fen-fermer",
          apres: function () { fenetre.hidden = true; tache.hidden = true; fenetre.classList.remove("plein"); } }
      ],
      fin: function (bilan) { finExercice("n2-bureau", x.panneau, bilan, "Vous savez vous repérer sur le bureau."); }
    });
  }

  /* ------------------------------------------------------------------ */
  /* 3. Glisser-déposer                                                   */
  /* ------------------------------------------------------------------ */

  /* Sur le faux bureau : l'explorateur n'est présenté que plus tard. Cet écran passe avant le
     premier jeu d'association, qui se fait en glissant.
     cible : nom d'un dossier du bureau, ou « corbeille ». */
  var GLISSERS = [
    { fichier: "facture.pdf", cible: "Factures", texte: "Glissez « facture.pdf » sur le dossier « Factures ».",
      explication: "La facture est rangée dans le dossier « Factures »." },
    { fichier: "plage.jpg", cible: "Photos", texte: "Glissez la photo « plage.jpg » sur le dossier « Photos ».",
      explication: "La photo est rangée avec les autres, dans le dossier « Photos »." },
    { fichier: "vieux-brouillon.txt", cible: "corbeille", texte: "Glissez « vieux-brouillon.txt » sur la « Corbeille », à gauche.",
      explication: "Déposer un fichier sur la corbeille, c'est le supprimer." }
  ];

  function ecranGlisser() {
    var x = preparer("n2-glisser");
    var i = 0;
    var erreurs = 0;
    var statuts = [];
    var attente = false;
    var depose = false;
    var ex = new Explorateur({
      depart: "bureau",
      contenu: { bureau: ["Factures/", "Photos/", "facture.pdf", "plage.jpg", "vieux-brouillon.txt"] }
    });
    // L'explorateur simulé sert de bureau : grandes icônes, et seule la corbeille reste du volet (CSS).
    ex.etat.affichage = "icones";
    ex.ouvrir("bureau");
    x.scene.classList.add("n2-glisser");
    x.scene.appendChild(el("div", { class: "bureau-fond" }, [
      ex.element,
      el("div", { class: "b-barre", "aria-hidden": "true" }, [
        el("span", { class: "b-demarrer", text: "⊞" }),
        el("span", { class: "b-recherche-barre", text: "🔍 Rechercher" }),
        el("span", { class: "b-tache", text: "🌐" }),
        el("span", { class: "b-tache", text: "📁" }),
        el("span", { class: "b-horloge", text: "10:30" })
      ])
    ]));

    function fichier() { return ex.chercher(GLISSERS[i].fichier); }
    function idCible() {
      var d = dossierNomme(ex, GLISSERS[i].cible);
      return d ? d.id : GLISSERS[i].cible;
    }

    /* Remet sur le bureau les dossiers et les fichiers des étapes à partir de `debut`. */
    function remettre(debut) {
      ["Factures", "Photos"].concat(GLISSERS.slice(debut).map(function (g) { return g.fichier; }))
        .forEach(function (nom) { ex.chercher(nom).parent = "bureau"; });
      ex.ouvrir("bureau");
    }

    function panneau(message, classe) {
      x.panneau.innerHTML = "";
      x.panneau.appendChild(el("p", { class: "n2-compteur", text: "Étape " + (i + 1) + " sur " + GLISSERS.length }));
      x.panneau.appendChild(el("p", { class: "n2-texte", text: GLISSERS[i].texte }));
      x.panneau.appendChild(el("p", { class: "n2-message " + (classe || ""), role: "status", text: message || "" }));
      if (attente) return;
      var passer = el("button", { type: "button", class: "bouton bouton-secondaire bouton-petit", text: "Passer cette consigne →" });
      passer.addEventListener("click", function () {
        statuts.push("passe");
        fichier().parent = idCible(); // la suite s'affiche comme si c'était fait
        ex.ouvrir("bureau");
        suivant("Consigne passée.");
      });
      x.panneau.appendChild(el("div", { class: "n2-pas" }, [passer]));
    }

    function suivant(message) {
      i += 1;
      erreurs = 0;
      attente = false;
      if (i >= GLISSERS.length) {
        finExercice("n2-glisser", x.panneau, bilanExercice(statuts), "Vous savez glisser-déposer un fichier.");
        return;
      }
      panneau(message);
    }

    /* Après deux erreurs, le fichier à prendre et l'endroit où le déposer clignotent. */
    function erreur(message) {
      erreurs += 1;
      if (erreurs >= 2) {
        [fichier().id, idCible()].forEach(function (id) {
          var c = $('[data-id="' + id + '"].ex-element, [data-id="' + id + '"].ex-lien', x.scene);
          if (c) c.classList.add("n2-indice");
        });
        message += " Regardez ce qui clignote.";
      }
      panneau(message, "erreur");
    }

    x.scene.addEventListener("dragstart", function (ev) {
      depose = false;
      if (attente || i >= GLISSERS.length) { ev.preventDefault(); ev.stopPropagation(); }
    }, true);

    /* L'explorateur a déjà déplacé ce qui a été déposé : on vérifie, et on remet en place si besoin. */
    x.scene.addEventListener("drop", function (ev) {
      if (!ev.defaultPrevented || attente || i >= GLISSERS.length) return;
      depose = true;
      if (fichier().parent === idCible()) {
        // Plusieurs fichiers glissés ensemble : les autres reviennent, ils servent à la suite.
        remettre(i + 1);
        statuts.push(erreurs ? "aide" : "premier");
        attente = true;
        panneau("✓ " + GLISSERS[i].explication, "ok");
        setTimeout(function () { if (x.scene.isConnected) suivant(); }, 2600);
        return;
      }
      var bonFichier = fichier().parent !== "bureau";
      remettre(i);
      erreur(bonFichier ? "Ce n'est pas le bon endroit : le fichier est revenu à sa place."
        : "Ce n'est pas le bon fichier. Relisez la consigne.");
    });

    /* Relâché en dehors d'un dossier. */
    x.scene.addEventListener("dragend", function () {
      if (depose || attente || i >= GLISSERS.length) return;
      $$(".survol", x.scene).forEach(function (s) { s.classList.remove("survol"); });
      erreur("Relâché trop tôt : gardez le bouton appuyé jusqu'à ce que le dossier devienne vert.");
    });

    /* Ni clic, ni menu, ni clavier : seul le glisser-déposer range les fichiers. */
    ["click", "dblclick", "contextmenu", "keydown"].forEach(function (type) {
      x.scene.addEventListener(type, function (ev) {
        if (type === "keydown" && ev.key === "Tab") return;
        ev.preventDefault();
        ev.stopPropagation();
        if (type === "click" && !attente && i < GLISSERS.length && ev.target.closest(".ex-element")) {
          panneau("Un clic ne suffit pas : gardez le bouton gauche appuyé, puis avancez la souris.", "aide");
        }
      }, true);
    });

    panneau();
  }

  /* ------------------------------------------------------------------ */
  /* Jeu d'association : glisser chaque mot sur sa case                   */
  /* ------------------------------------------------------------------ */

  /* Le geste est expliqué à l'écran « Glisser-déposer » (n2-glisser), avant le premier jeu ; la
     consigne le rappelle pour les personnes qui n'ont pas fait cet écran.
     o : { ecran, paires: [{ mot, case, explication }], cases: [{ id, titre }], consigne,
     erreur, texteFin, classe } */
  function association(x, o) {
    var pris = null;    // numéro de la paire en cours de déplacement
    var depose = false;
    var statuts = {};
    var erreurs = {};
    var mots = el("div", { class: "asso-mots" });
    melanger(o.paires.map(function (p, i) { return i; })).forEach(function (i) {
      mots.appendChild(el("div", { class: "asso-mot", draggable: "true", "data-i": String(i), text: o.paires[i].mot }));
    });
    var cases = el("div", { class: "asso-cases" });
    o.cases.forEach(function (c) {
      cases.appendChild(el("div", { class: "asso-case", "data-case": c.id }, [
        el("strong", { text: c.titre }), el("span", { class: "asso-pose" })
      ]));
    });
    x.scene.appendChild(el("div", { class: "asso " + (o.classe || "") }, [mots, cases]));

    function message(texte, classe) {
      x.panneau.innerHTML = "";
      x.panneau.appendChild(el("p", { class: "n2-texte", text: o.consigne }));
      x.panneau.appendChild(el("p", { text: "Gardez le bouton gauche appuyé, avancez la souris jusqu'à la case, puis relâchez quand elle devient verte." }));
      x.panneau.appendChild(el("p", { class: "n2-message " + (classe || ""), role: "status", text: texte || "" }));
    }
    message();

    function caseSous(ev) { return pris === null ? null : ev.target.closest(".asso-case"); }
    function survoler(kase) {
      $$(".asso-case", x.scene).forEach(function (c) { c.classList.toggle("survol", c === kase); });
    }

    x.scene.addEventListener("dragstart", function (ev) {
      var mot = ev.target.closest && ev.target.closest(".asso-mot");
      if (!mot || mot.classList.contains("pose")) { ev.preventDefault(); return; }
      pris = Number(mot.getAttribute("data-i"));
      depose = false;
      mot.classList.add("choisi");
      ev.dataTransfer.setData("text/plain", o.paires[pris].mot);
      ev.dataTransfer.effectAllowed = "move";
    });
    x.scene.addEventListener("dragover", function (ev) {
      var kase = caseSous(ev);
      survoler(kase);
      if (kase) ev.preventDefault();
    });
    x.scene.addEventListener("drop", function (ev) {
      var kase = caseSous(ev);
      if (!kase) return;
      ev.preventDefault();
      depose = true;
      var a = o.paires[pris];
      if (kase.classList.contains("ok")) { message("Cette case est déjà prise. Essayez une autre case.", "erreur"); return; }
      if (kase.getAttribute("data-case") !== a.case) {
        erreurs[pris] = (erreurs[pris] || 0) + 1;
        message(o.erreur, "erreur");
        return;
      }
      statuts[pris] = erreurs[pris] ? "aide" : "premier";
      $(".asso-pose", kase).textContent = a.mot;
      kase.classList.add("ok");
      var mot = $('.asso-mot[data-i="' + pris + '"]', x.scene);
      mot.classList.add("pose");
      mot.setAttribute("draggable", "false");
      message("✓ " + a.explication, "ok");
      if (Object.keys(statuts).length === o.paires.length) {
        setTimeout(function () {
          if (!x.scene.isConnected) return;
          finExercice(o.ecran, x.panneau,
            bilanExercice(o.paires.map(function (p, i) { return statuts[i]; })), o.texteFin);
        }, 2200);
      }
    });
    x.scene.addEventListener("dragend", function () {
      survoler(null);
      $$(".asso-mot.choisi", x.scene).forEach(function (m) { m.classList.remove("choisi"); });
      if (pris !== null && !depose) message("Relâché trop tôt : gardez le bouton appuyé jusqu'à ce que la case devienne verte.", "erreur");
      pris = null;
    });
    x.scene.addEventListener("click", function (ev) {
      var mot = ev.target.closest(".asso-mot");
      if (mot && !mot.classList.contains("pose")) {
        message("Un clic ne suffit pas : gardez le bouton gauche appuyé, puis avancez la souris.", "aide");
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* 4. Internet, c'est une bibliothèque                                  */
  /* ------------------------------------------------------------------ */

  var ASSOCIATIONS = [
    { mot: "Google", case: "moteur", explication: "Google est un moteur de recherche : il trouve les sites." },
    { mot: "Microsoft Edge", case: "navigateur", explication: "Edge est un navigateur : il affiche les sites." },
    { mot: "ameli.fr", case: "site", explication: "ameli.fr est un site : un « livre » de la bibliothèque." },
    { mot: "Le Wi-Fi", case: "acces", explication: "Le Wi-Fi donne l'accès à internet, sans câble." }
  ];
  var CASES = [
    { id: "site", titre: "Un site" },
    { id: "navigateur", titre: "Un navigateur" },
    { id: "moteur", titre: "Un moteur de recherche" },
    { id: "acces", titre: "L'accès à internet" }
  ];

  function ecranInternet() {
    association(preparer("n2-internet"), {
      ecran: "n2-internet", paires: ASSOCIATIONS, cases: CASES,
      consigne: "Glissez chaque mot sur la case qui lui correspond.",
      erreur: "Pas tout à fait. Relisez la bibliothèque au-dessus, puis réessayez.",
      texteFin: "Site, navigateur, moteur de recherche, accès à internet : c'est retenu !"
    });
  }

  /* ------------------------------------------------------------------ */
  /* 5. La fenêtre du navigateur                                          */
  /* ------------------------------------------------------------------ */

  function ecranNavigateur() {
    var x = preparer("n2-navigateur");
    var fenetre = navigateur({
      onglets: [{ titre: "Pimms Médiation 77", icone: "🟢" }, { titre: "Météo", icone: "⛅" }],
      adresse: "https://pimms77.org",
      page: pagePimms(),
      favoris: ["ameli.fr", "CAF"]
    });
    var options = el("div", { class: "nav-menu-options", hidden: true }, [
      el("span", { text: "🕘 Historique : les pages visitées" }),
      el("span", { text: "⬇️ Téléchargements : les fichiers reçus" }),
      el("span", { text: "⭐ Favoris : vos sites préférés" }),
      el("span", { text: "🖨️ Imprimer la page" }),
      el("span", { text: "🌍 Traduire la page" })
    ]);
    fenetre.appendChild(options);
    x.scene.appendChild(fenetre);

    consignes({
      scene: x.scene,
      panneau: x.panneau,
      etapes: [
        { texte: "Cliquez dans la barre d'adresse : c'est là qu'on écrit l'adresse d'un site.", cible: ".nav-adresse",
          explication: "Ici, l'adresse du site ouvert : pimms77.org." },
        { texte: "En haut, cliquez sur le deuxième onglet : « Météo ».", cible: '.nav-onglet[data-onglet="2"]',
          apres: function () {
            $$(".nav-onglet", fenetre).forEach(function (o) { o.classList.toggle("actif", o.getAttribute("data-onglet") === "2"); });
            changerPage(fenetre, pageSimple("Météo", "Soleil et nuages : 12 °C.", "bleu"), "https://meteo.exemple.fr");
          },
          explication: "Chaque onglet garde une page ouverte. On passe de l'un à l'autre d'un clic." },
        { texte: "Revenez à la page précédente : flèche ← en haut à gauche.", cible: ".nav-retour",
          apres: function () { changerPage(fenetre, pageSimple("Page précédente", "La flèche ← revient en arrière."), "https://meteo.exemple.fr/hier"); } },
        { texte: "Allez à la page suivante : flèche →.", cible: ".nav-avance",
          apres: function () { changerPage(fenetre, pageSimple("Météo", "Soleil et nuages : 12 °C.", "bleu"), "https://meteo.exemple.fr"); } },
        { texte: "Actualisez la page : bouton ⟳.", cible: ".nav-actualiser",
          apres: function () {
            var page = $(".nav-page", fenetre);
            page.classList.add("recharge");
            setTimeout(function () { page.classList.remove("recharge"); }, 700);
          },
          explication: "Actualiser recharge la page, par exemple si elle s'affiche mal." },
        { texte: "Ouvrez un nouvel onglet : bouton + à côté des onglets.", cible: ".nav-nouvel-onglet",
          apres: function () {
            var nouveau = onglet("Nouvel onglet", "➕", true, 3);
            $$(".nav-onglet", fenetre).forEach(function (o) { o.classList.remove("actif"); });
            $(".nav-onglets", fenetre).insertBefore(nouveau, $(".nav-nouvel-onglet", fenetre));
            changerPage(fenetre, pageSimple("Nouvel onglet", "Une page vide, prête pour une recherche."), "");
          } },
        { texte: "Cliquez sur l'étoile ☆, à droite de la barre d'adresse.", cible: ".nav-etoile",
          apres: function () { ajouterFavori(fenetre, "Nouvel onglet"); },
          explication: "L'étoile ajoute la page aux favoris, dans la barre juste en dessous." },
        { texte: "Ouvrez les options : les trois petits points ⋯ tout à droite.", cible: ".nav-options",
          apres: function () { options.hidden = false; },
          explication: "Les options : historique, téléchargements, favoris, imprimer, traduire." }
      ],
      fin: function (bilan) {
        options.hidden = true;
        finExercice("n2-navigateur", x.panneau, bilan, "Vous connaissez les boutons du navigateur.");
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* 6. Faire une recherche                                               */
  /* ------------------------------------------------------------------ */

  var RESULTATS_RECHERCHE = [
    { id: "annonce", annonce: true, logo: "📢", nom: "Démarches Express", adresse: "www.demarches-pimms77-express.com",
      titre: "Pimms 77 ? Faites vos démarches ici, vite !",
      texte: "Service payant. Nous faisons vos démarches à votre place.",
      reponse: "C'est une annonce (« Sponsorisé ») : un site payant qui se fait passer pour le Pimms. Regardez bien l'adresse." },
    { id: "pimms", logo: "🟢", nom: "Pimms Médiation 77", adresse: "https://pimms77.org",
      titre: "Pimms Médiation 77 : accueil, démarches, ateliers numériques",
      texte: "Un lieu d'accueil pour vos démarches administratives et des ateliers numériques." },
    { id: "facebook", logo: "📘", nom: "Facebook", adresse: "www.facebook.com › pimms77",
      titre: "Pimms Médiation 77 | Facebook",
      texte: "Actualités et photos du Pimms Médiation 77.",
      reponse: "C'est la page Facebook du Pimms, pas son site. L'adresse commence par facebook.com." },
    { id: "boisson", logo: "📖", nom: "Wikipédia", adresse: "fr.wikipedia.org › wiki › Pimm's",
      titre: "Pimm's : boisson anglaise",
      texte: "Le Pimm's est une boisson créée en Angleterre…",
      reponse: "Ce résultat parle d'une boisson : ce n'est pas le bon Pimms !" }
  ];

  function ecranRecherche() {
    var x = preparer("n2-recherche");
    var statuts = [];
    var erreurs = 0;
    var fenetre = navigateur({ onglets: [{ titre: "Nouvel onglet", icone: "➕" }], adresse: "", page: pageMoteur(), saisie: true });
    x.scene.appendChild(fenetre);

    function consigne(texte, message, classe) {
      x.panneau.innerHTML = "";
      x.panneau.appendChild(el("p", { class: "n2-texte", text: texte }));
      x.panneau.appendChild(el("p", { class: "n2-message " + (classe || ""), role: "status", text: message || "" }));
    }

    function noter() { statuts.push(erreurs ? "aide" : "premier"); erreurs = 0; }

    /* Étape 1 : écrire « pimms77 » puis Entrée (dans la page ou dans la barre d'adresse). */
    var CONSIGNE_SAISIE = "Cliquez dans la barre de recherche, écrivez pimms77, puis appuyez sur la touche Entrée.";
    consigne(CONSIGNE_SAISIE);
    function chercher(texte) {
      if (normaliser(texte).replace(/\s/g, "").indexOf("pimms") < 0) {
        erreurs += 1;
        consigne(CONSIGNE_SAISIE, "Vérifiez ce que vous avez écrit : pimms77.", "erreur");
        return;
      }
      noter();
      afficherResultats(texte.trim());
    }
    $(".moteur-form", fenetre).addEventListener("submit", function (ev) {
      ev.preventDefault();
      chercher($(".moteur-champ", fenetre).value);
    });
    $(".nav-adresse-champ", fenetre).addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") chercher(ev.target.value);
    });
    setTimeout(function () { $(".moteur-champ", fenetre).focus(); }, 50);

    /* Étape 2 : trouver le site officiel parmi les résultats. */
    function afficherResultats(texte) {
      var liste = el("div", { class: "resultats" }, [
        el("div", { class: "resultats-champ", text: "🔎 " + texte })
      ]);
      RESULTATS_RECHERCHE.forEach(function (r) {
        liste.appendChild(el("button", { type: "button", class: "resultat" + (r.annonce ? " annonce" : ""), "data-resultat": r.id }, [
          r.annonce ? el("span", { class: "resultat-sponsor", text: "Sponsorisé" }) : null,
          el("span", { class: "resultat-source" }, [
            el("span", { class: "resultat-logo", text: r.logo }),
            el("span", {}, [el("strong", { class: "resultat-nom", text: r.nom }), el("span", { class: "resultat-adresse", text: r.adresse })])
          ]),
          el("span", { class: "resultat-titre", text: r.titre }),
          el("span", { class: "resultat-texte", text: r.texte })
        ]));
      });
      var aide = el("div", { class: "resultat-lecture" }, [
        el("strong", { text: "Lire un résultat" }),
        el("span", { text: "① Le logo" }),
        el("span", { text: "② Le nom du site" }),
        el("span", { text: "③ L'adresse du site" }),
        el("span", { text: "④ Le titre : le lien à cliquer" })
      ]);
      changerPage(fenetre, el("div", { class: "resultats-page" }, [liste, aide]), "recherche.exemple.fr/?q=" + texte, texte);
      var CONSIGNE = "Trouvez le site officiel du Pimms Médiation 77 et cliquez dessus. Regardez bien le nom et l'adresse.";
      consigne(CONSIGNE);
      liste.addEventListener("click", function (ev) {
        var b = ev.target.closest(".resultat");
        if (!b) return;
        var r = RESULTATS_RECHERCHE.filter(function (z) { return z.id === b.getAttribute("data-resultat"); })[0];
        if (r.id !== "pimms") {
          erreurs += 1;
          b.classList.add("faux");
          consigne(CONSIGNE, r.reponse, "erreur");
          return;
        }
        noter();
        ouvrirSite();
      });
    }

    /* Étape 3 : ajouter le site aux favoris. */
    function ouvrirSite() {
      changerPage(fenetre, pagePimms(), "https://pimms77.org", "Pimms Médiation 77");
      var CONSIGNE = "Vous êtes sur le site. Ajoutez-le à vos favoris : cliquez sur l'étoile ☆ à droite de la barre d'adresse.";
      consigne(CONSIGNE, "✓ C'est le bon site : pimms77.org.", "ok");
      fenetre.addEventListener("click", function surClic(ev) {
        if (ev.target.closest(".nav-etoile")) {
          fenetre.removeEventListener("click", surClic, true);
          noter();
          ajouterFavori(fenetre, "Pimms Médiation 77");
          consigne("✓ Le site est dans vos favoris : un clic suffira pour y revenir.", "", "ok");
          setTimeout(function () {
            finExercice("n2-recherche", x.panneau, bilanExercice(statuts), "Vous savez faire une recherche et garder un site en favori.");
          }, 2000);
          return;
        }
        if (ev.target.closest(".nav-barre, .nav-onglets")) {
          erreurs += 1;
          consigne(CONSIGNE, erreurs >= 2 ? "L'étoile clignote, à droite de la barre d'adresse." : "Ce n'est pas ça. Cherchez l'étoile ☆.", "erreur");
          if (erreurs >= 2) $(".nav-etoile", fenetre).classList.add("n2-indice");
        }
      }, true);
    }
  }

  /* ------------------------------------------------------------------ */
  /* 7. Fichier, dossier, application                                     */
  /* ------------------------------------------------------------------ */

  var QUIZ = [
    { symbole: "📁", nom: "Photos de vacances", reponse: "Dossier", explication: "Un dossier range des fichiers." },
    { symbole: "🖼️", nom: "plage.jpg", reponse: "Image", explication: ".jpg : une photo, une image." },
    { symbole: "📄", nom: "CV.docx", reponse: "Document", explication: ".docx : un document Word." },
    { symbole: "🎬", nom: "anniversaire.mp4", reponse: "Vidéo", explication: ".mp4 : une vidéo." },
    { symbole: "📕", nom: "facture.pdf", reponse: "Document", explication: ".pdf : un document à lire ou imprimer." },
    { symbole: "🎵", nom: "chanson.mp3", reponse: "Musique", explication: ".mp3 : de la musique, un son." },
    { symbole: "🌐", nom: "Microsoft Edge", reponse: "Application", explication: "Edge est une application : un outil qui fait une tâche." },
    { symbole: "📁", nom: "Documents", reponse: "Dossier", explication: "Documents est un dossier : on y range ses papiers." }
  ];
  var CHOIX_QUIZ = ["Dossier", "Image", "Document", "Vidéo", "Musique", "Application"];

  function ecranFichiers() {
    var x = preparer("n2-fichiers");
    var i = 0;
    var erreurs = 0;
    var statuts = [];
    var carte = el("div", { class: "quiz-carte" });
    var choix = el("div", { class: "quiz-choix" });
    var questions = melanger(QUIZ);
    x.scene.appendChild(el("div", { class: "quiz" }, [carte, choix]));

    /* Réponses dans un ordre différent à chaque question. */
    function melangerChoix() {
      choix.innerHTML = "";
      melanger(CHOIX_QUIZ).forEach(function (c) { choix.appendChild(el("button", { type: "button", class: "bouton bouton-secondaire", "data-choix": c, text: c })); });
    }
    melangerChoix();

    function montrer(message, classe) {
      var q = questions[i];
      carte.innerHTML = "";
      carte.appendChild(el("span", { class: "quiz-symbole", text: q.symbole }));
      carte.appendChild(el("strong", { class: "quiz-nom", text: q.nom }));
      x.panneau.innerHTML = "";
      x.panneau.appendChild(el("p", { class: "n2-compteur", text: "Question " + (i + 1) + " sur " + questions.length }));
      x.panneau.appendChild(el("p", { class: "n2-texte", text: "Qu'est-ce que c'est ? Choisissez la bonne réponse." }));
      x.panneau.appendChild(el("p", { class: "n2-message " + (classe || ""), role: "status", text: message || "" }));
    }
    montrer();

    var attente = false;
    choix.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-choix]");
      if (!b || attente) return;
      var q = questions[i];
      if (b.getAttribute("data-choix") !== q.reponse) {
        erreurs += 1;
        montrer(erreurs >= 2 ? "Indice : " + q.explication : "Ce n'est pas ça. Regardez le nom et la fin du nom.", "erreur");
        return;
      }
      statuts.push(erreurs ? "aide" : "premier");
      erreurs = 0;
      attente = true;
      montrer("✓ " + q.explication, "ok");
      setTimeout(function () {
        attente = false;
        i += 1;
        if (i < questions.length) { melangerChoix(); montrer(); return; }
        choix.hidden = true;
        finExercice("n2-fichiers", x.panneau, bilanExercice(statuts), "Fichier, dossier, application : vous savez les reconnaître.");
      }, 1700);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Faux explorateur de fichiers                                         */
  /* ------------------------------------------------------------------ */

  var DOSSIERS_DE_BASE = [
    { id: "bureau", nom: "Bureau", symbole: "🖥️" },
    { id: "telechargements", nom: "Téléchargements", symbole: "⬇️" },
    { id: "documents", nom: "Documents", symbole: "📄" },
    { id: "images", nom: "Images", symbole: "🖼️" }
  ];

  function symboleFichier(nom) {
    var ext = (/\.([a-z0-9]+)$/i.exec(nom) || [])[1];
    ext = ext ? ext.toLowerCase() : "";
    if (ext === "pdf") return "📕";
    if (["jpg", "jpeg", "png", "gif"].indexOf(ext) >= 0) return "🖼️";
    if (["mp4", "avi", "mov"].indexOf(ext) >= 0) return "🎬";
    if (["mp3", "wav"].indexOf(ext) >= 0) return "🎵";
    if (ext === "txt") return "📝";
    return "📄";
  }

  function extension(nom) {
    var m = /(\.[a-z0-9]+)$/i.exec(nom);
    return m ? m[1] : "";
  }

  /* o : { depart, contenu: { idDossier: ["nom.ext", "Dossier/"] }, surChangement(type) } */
  function Explorateur(o) {
    var self = this;
    var compteur = 0;
    var noeuds = {};
    var etat = { courant: o.depart || "documents", selection: [], affichage: "liste", presse: null, epingles: [], renommage: null, recherche: "" };
    self.etat = etat;
    self.noeuds = noeuds;

    function creer(nom, dossier, parent) {
      compteur += 1;
      var n = { id: "n" + compteur, nom: nom, dossier: dossier, parent: parent };
      noeuds[n.id] = n;
      return n;
    }
    Object.keys(o.contenu || {}).forEach(function (parent) {
      o.contenu[parent].forEach(function (nom) {
        var dossier = /\/$/.test(nom);
        creer(dossier ? nom.slice(0, -1) : nom, dossier, parent);
      });
    });

    function enfants(parent) {
      return Object.keys(noeuds).map(function (k) { return noeuds[k]; })
        .filter(function (n) { return n.parent === parent; })
        .sort(function (a, b) {
          if (a.dossier !== b.dossier) return a.dossier ? -1 : 1;
          return a.nom.localeCompare(b.nom, "fr");
        });
    }
    self.enfants = enfants;

    function nomDuDossier(id) {
      if (id === "cepc") return "Ce PC";
      if (id === "corbeille") return "Corbeille";
      var base = DOSSIERS_DE_BASE.filter(function (d) { return d.id === id; })[0];
      return base ? base.nom : noeuds[id] ? noeuds[id].nom : id;
    }

    function chemin(id) {
      var c = [];
      var cur = id;
      while (cur && noeuds[cur]) { c.unshift(cur); cur = noeuds[cur].parent; }
      if (cur && cur !== "cepc" && cur !== "corbeille") c.unshift(cur);
      if (cur !== "corbeille") c.unshift("cepc");
      else c.unshift("corbeille");
      return c.filter(function (v, k) { return c.indexOf(v) === k; });
    }

    /* Nom libre dans un dossier : « Nouveau dossier (2) », « facture - Copie.pdf »… */
    function nomLibre(nom, parent, sauf) {
      var pris = enfants(parent).filter(function (n) { return n.id !== sauf; })
        .map(function (n) { return normaliser(n.nom); });
      if (pris.indexOf(normaliser(nom)) < 0) return nom;
      var ext = extension(nom);
      var base = ext ? nom.slice(0, -ext.length) : nom;
      for (var k = 2; k < 100; k++) {
        var essai = base + " (" + k + ")" + ext;
        if (pris.indexOf(normaliser(essai)) < 0) return essai;
      }
      return nom;
    }

    /* Premier élément portant ce nom (sans accents ni majuscules), hors corbeille si demandé. */
    self.chercher = function (nom, horsCorbeille) {
      var cle = normaliser(nom);
      var ids = Object.keys(noeuds);
      for (var k = 0; k < ids.length; k++) {
        var n = noeuds[ids[k]];
        if (normaliser(n.nom) === cle && (!horsCorbeille || n.parent !== "corbeille")) return n;
      }
      return null;
    };
    self.dans = function (nom, parentNom) {
      var p = typeof parentNom === "string" && noeuds[parentNom] === undefined ? self.chercher(parentNom, true) : null;
      var parentId = p ? p.id : parentNom;
      return enfants(parentId).some(function (n) { return normaliser(n.nom) === normaliser(nom); });
    };

    function estDescendant(id, ancetre) {
      var cur = id;
      while (cur) {
        if (cur === ancetre) return true;
        cur = noeuds[cur] ? noeuds[cur].parent : null;
      }
      return false;
    }

    function signaler(type) {
      rendre();
      if (o.surChangement) o.surChangement(type);
    }

    var toastMinuteur = null;
    function toast(texte) {
      var t = $(".ex-toast", racine);
      t.textContent = texte;
      t.hidden = false;
      clearTimeout(toastMinuteur);
      toastMinuteur = setTimeout(function () { t.hidden = true; }, 3200);
    }

    function dossierModifiable() {
      return etat.courant !== "cepc" && etat.courant !== "corbeille";
    }

    /* ---------- Actions ---------- */
    self.ouvrir = function (id) {
      etat.courant = id;
      etat.selection = [];
      etat.recherche = "";
      etat.renommage = null;
      signaler("ouvrir");
    };

    /* sansRenommer : pour une démonstration (étape guidée), le dossier apparaît sans champ de saisie. */
    function nouveauDossier(sansRenommer) {
      if (!dossierModifiable()) { toast("Ouvrez d'abord un dossier, par exemple Documents."); return; }
      var n = creer(nomLibre("Nouveau dossier", etat.courant), true, etat.courant);
      etat.selection = [n.id];
      etat.renommage = sansRenommer ? null : n.id;
      signaler("nouveau");
    }
    self.nouveauDossier = nouveauDossier;

    function renommer() {
      if (etat.selection.length !== 1) { toast("Cliquez d'abord une fois sur l'élément à renommer."); return; }
      etat.renommage = etat.selection[0];
      rendre();
    }

    function validerRenommage(valeur) {
      var n = noeuds[etat.renommage];
      etat.renommage = null;
      if (!n) { rendre(); return; }
      valeur = (valeur || "").trim().replace(/[\\/:*?"<>|]/g, "");
      if (!valeur) { rendre(); return; }
      // Windows garde l'extension : « courrier CAF » devient « courrier CAF.docx ».
      if (!n.dossier && extension(n.nom) && !extension(valeur)) valeur += extension(n.nom);
      n.nom = nomLibre(valeur, n.parent, n.id);
      signaler("renommer");
    }

    function supprimer(ids) {
      ids = ids || etat.selection;
      if (!ids.length) { toast("Cliquez d'abord sur ce que vous voulez supprimer."); return; }
      if (etat.courant === "corbeille") { toast("Ces éléments sont déjà dans la corbeille."); return; }
      ids.forEach(function (id) {
        var n = noeuds[id];
        n.origine = n.parent;
        n.parent = "corbeille";
        n.supprime = true;
      });
      etat.selection = [];
      signaler("supprimer");
    }

    function restaurer() {
      if (!etat.selection.length) { toast("Cliquez d'abord sur l'élément à restaurer."); return; }
      etat.selection.forEach(function (id) {
        var n = noeuds[id];
        n.parent = noeuds[n.origine] || DOSSIERS_DE_BASE.some(function (d) { return d.id === n.origine; }) ? n.origine : "documents";
        n.nom = nomLibre(n.nom, n.parent, n.id);
        delete n.origine;
      });
      etat.selection = [];
      signaler("restaurer");
    }

    function presse(mode) {
      if (!etat.selection.length) { toast("Cliquez d'abord sur un élément."); return; }
      etat.presse = { mode: mode, ids: etat.selection.slice() };
      toast(mode === "couper" ? "Coupé. Ouvrez le dossier où le ranger, puis « Coller »." : "Copié. Ouvrez un dossier, puis « Coller ».");
      rendre();
    }

    function copierNoeud(n, parent) {
      var nom = n.nom;
      if (parent === n.parent) {
        var ext = n.dossier ? "" : extension(nom);
        nom = (ext ? nom.slice(0, -ext.length) : nom) + " - Copie" + ext;
      }
      var copie = creer(nomLibre(nom, parent), n.dossier, parent);
      if (n.dossier) enfants(n.id).forEach(function (e) { copierNoeud(e, copie.id); });
    }

    function coller() {
      if (!etat.presse) { toast("Rien à coller : choisissez d'abord « Couper » ou « Copier »."); return; }
      if (!dossierModifiable()) { toast("Ouvrez d'abord le dossier où coller."); return; }
      if (etat.presse.mode === "couper") deplacer(etat.presse.ids, etat.courant);
      else {
        etat.presse.ids.forEach(function (id) { if (noeuds[id]) copierNoeud(noeuds[id], etat.courant); });
        signaler("copier");
      }
    }

    function deplacer(ids, cible) {
      if (cible === "corbeille") { supprimer(ids); return; }
      if (cible === "cepc") return;
      var bouges = 0;
      ids.forEach(function (id) {
        var n = noeuds[id];
        if (!n || n.parent === cible || estDescendant(cible, id)) return;
        n.parent = cible;
        n.nom = nomLibre(n.nom, cible, n.id);
        delete n.origine;
        bouges += 1;
      });
      etat.presse = null;
      etat.selection = [];
      if (bouges) {
        toast(bouges + (bouges > 1 ? " éléments rangés" : " élément rangé") + " dans « " + nomDuDossier(cible) + " ».");
        signaler("deplacer");
      } else rendre();
    }

    function epingler(id) {
      var n = noeuds[id];
      if (!n || !n.dossier) { toast("On épingle un dossier."); return; }
      if (etat.epingles.indexOf(id) < 0) etat.epingles.push(id);
      toast("« " + n.nom + " » est épinglé dans l'accès rapide.");
      signaler("epingler");
    }

    function afficherEn(mode) {
      etat.affichage = mode;
      fermerMenus();
      signaler("affichage");
    }

    /* ---------- Rendu ---------- */
    var racine = el("div", { class: "ex-fenetre", tabindex: "0" });
    self.element = racine;

    function bouton(action, texte, classe) {
      return el("button", { type: "button", class: "ex-outil ex-outil-" + action + (classe ? " " + classe : ""), "data-action": action, text: texte });
    }

    function lienVolet(id, symbole, nom) {
      return el("button", { type: "button", class: "ex-lien" + (etat.courant === id ? " actif" : ""), "data-id": id, "data-dossier": id }, [
        el("span", { text: symbole }), " ", el("span", { text: nom })
      ]);
    }

    function rendre() {
      var focusRecherche = document.activeElement && document.activeElement.classList.contains("ex-recherche-champ");
      racine.innerHTML = "";
      var titre = el("div", { class: "ex-titre" }, [
        el("span", { text: "📁 " + nomDuDossier(etat.courant) + " - Explorateur de fichiers" }), boutonsFenetre()
      ]);
      var outils = el("div", { class: "ex-outils" }, [
        bouton("nouveau", "📁 Nouveau dossier"),
        bouton("couper", "✂️ Couper"),
        bouton("copier", "⧉ Copier"),
        bouton("coller", "📋 Coller", etat.presse ? "pret" : ""),
        bouton("renommer", "✏️ Renommer"),
        bouton("supprimer", "🗑️ Supprimer"),
        etat.courant === "corbeille" ? bouton("restaurer", "↩️ Restaurer", "pret") : null,
        el("span", { class: "ex-affichage" }, [
          bouton("menu-affichage", "👁️ Affichage ▾"),
          el("span", { class: "ex-menu ex-menu-affichage", hidden: true }, [
            el("button", { type: "button", "data-action": "affichage-icones", text: (etat.affichage === "icones" ? "● " : "") + "Grandes icônes" }),
            el("button", { type: "button", "data-action": "affichage-liste", text: (etat.affichage === "liste" ? "● " : "") + "Liste" })
          ])
        ])
      ]);
      var miettes = el("div", { class: "ex-adresse" });
      chemin(etat.courant).forEach(function (id, k) {
        if (k) miettes.appendChild(el("span", { class: "ex-separateur", text: "›" }));
        miettes.appendChild(el("button", { type: "button", class: "ex-miette", "data-id": id, text: nomDuDossier(id) }));
      });
      var recherche = el("input", { type: "text", class: "ex-recherche-champ", placeholder: "🔍 Rechercher dans " + nomDuDossier(etat.courant), "aria-label": "Rechercher" });
      recherche.value = etat.recherche;
      var navigation = el("div", { class: "ex-navigation" }, [miettes, el("span", { class: "ex-recherche" }, [recherche])]);

      var volet = el("div", { class: "ex-volet" }, [el("p", { class: "ex-titre-acces", text: "★ Accès rapide" })]);
      DOSSIERS_DE_BASE.forEach(function (d) { volet.appendChild(lienVolet(d.id, d.symbole, d.nom)); });
      etat.epingles.forEach(function (id) {
        if (noeuds[id] && noeuds[id].parent !== "corbeille") volet.appendChild(lienVolet(id, "📌", noeuds[id].nom));
      });
      volet.appendChild(el("hr"));
      volet.appendChild(lienVolet("cepc", "💻", "Ce PC"));
      volet.appendChild(lienVolet("corbeille", "🗑️", "Corbeille"));

      var contenu = el("div", { class: "ex-contenu " + etat.affichage });
      var liste = etat.courant === "cepc"
        ? DOSSIERS_DE_BASE.map(function (d) { return { id: d.id, nom: d.nom, dossier: true, base: true }; })
        : enfants(etat.courant);
      if (etat.recherche) {
        liste = liste.filter(function (n) { return normaliser(n.nom).indexOf(normaliser(etat.recherche)) >= 0; });
      }
      if (!liste.length) {
        contenu.appendChild(el("p", { class: "ex-vide", text: etat.recherche ? "Aucun résultat." : etat.courant === "corbeille" ? "La corbeille est vide." : "Ce dossier est vide." }));
      }
      liste.forEach(function (n) {
        var choisi = etat.selection.indexOf(n.id) >= 0;
        var coupe = etat.presse && etat.presse.mode === "couper" && etat.presse.ids.indexOf(n.id) >= 0;
        var elt = el("div", {
          class: "ex-element" + (choisi ? " choisi" : "") + (coupe ? " coupe" : ""),
          "data-id": n.id, "data-dossier": n.dossier ? n.id : null, draggable: n.base ? null : "true"
        }, [el("span", { class: "ex-symbole", text: n.dossier ? "📁" : symboleFichier(n.nom) })]);
        if (etat.renommage === n.id) {
          var champ = el("input", { type: "text", class: "ex-renommage", "aria-label": "Nouveau nom" });
          champ.value = n.nom;
          elt.appendChild(champ);
        } else {
          elt.appendChild(el("span", { class: "ex-nom", text: n.nom }));
        }
        contenu.appendChild(elt);
      });

      var corps = el("div", { class: "ex-corps" }, [volet, contenu]);
      var nb = liste.length;
      var barreEtat = el("div", { class: "ex-etat", text: nb + " élément" + (nb > 1 ? "s" : "") +
        (etat.selection.length ? " · " + etat.selection.length + " sélectionné" + (etat.selection.length > 1 ? "s" : "") : "") });
      racine.appendChild(titre);
      racine.appendChild(outils);
      racine.appendChild(navigation);
      racine.appendChild(corps);
      racine.appendChild(barreEtat);
      racine.appendChild(el("div", { class: "ex-menu ex-menu-contextuel", hidden: true }));
      racine.appendChild(el("div", { class: "ex-toast", role: "status", hidden: true }));

      var champRenommage = $(".ex-renommage", racine);
      if (champRenommage) {
        champRenommage.focus();
        var ext = noeuds[etat.renommage] && !noeuds[etat.renommage].dossier ? extension(champRenommage.value) : "";
        champRenommage.setSelectionRange(0, champRenommage.value.length - ext.length);
      } else if (focusRecherche) {
        var r = $(".ex-recherche-champ", racine);
        r.focus();
        r.setSelectionRange(r.value.length, r.value.length);
      }
    }

    /* Met à jour la sélection affichée sans reconstruire la fenêtre : sinon le
       premier clic remplace l'élément et le double-clic n'arrive jamais. */
    function majSelection() {
      $$(".ex-element", racine).forEach(function (e) {
        e.classList.toggle("choisi", etat.selection.indexOf(e.getAttribute("data-id")) >= 0);
      });
      var barre = $(".ex-etat", racine);
      var nb = $$(".ex-element", racine).length;
      if (barre) barre.textContent = nb + " élément" + (nb > 1 ? "s" : "") +
        (etat.selection.length ? " · " + etat.selection.length + " sélectionné" + (etat.selection.length > 1 ? "s" : "") : "");
    }

    function fermerMenus() {
      $$(".ex-menu", racine).forEach(function (m) { m.hidden = true; });
    }

    function menuContextuel(ev, elements) {
      var menu = $(".ex-menu-contextuel", racine);
      menu.innerHTML = "";
      elements.forEach(function (e) {
        menu.appendChild(el("button", { type: "button", "data-action": e[0], "data-cible": e[2] || null, text: e[1] }));
      });
      var cadre = racine.getBoundingClientRect();
      menu.style.left = Math.min(ev.clientX - cadre.left, cadre.width - 230) + "px";
      menu.style.top = Math.min(ev.clientY - cadre.top, cadre.height - 40 * elements.length - 10) + "px";
      menu.hidden = false;
    }

    function agir(action, cible) {
      fermerMenus();
      switch (action) {
        case "nouveau": nouveauDossier(); break;
        case "couper": presse("couper"); break;
        case "copier": presse("copier"); break;
        case "coller": coller(); break;
        case "renommer": renommer(); break;
        case "supprimer": supprimer(); break;
        case "restaurer": restaurer(); break;
        case "ouvrir": if (cible) self.ouvrir(cible); break;
        case "epingler": epingler(cible); break;
        case "affichage-icones": afficherEn("icones"); break;
        case "affichage-liste": afficherEn("liste"); break;
        case "menu-affichage":
          var m = $(".ex-menu-affichage", racine);
          m.hidden = !m.hidden;
          break;
      }
    }

    racine.addEventListener("click", function (ev) {
      var t = ev.target;
      if (t.closest(".ex-renommage, .ex-recherche-champ")) return;
      var action = t.closest("[data-action]");
      if (action) { agir(action.getAttribute("data-action"), action.getAttribute("data-cible")); return; }
      fermerMenus();
      var lien = t.closest(".ex-lien, .ex-miette");
      if (lien) { self.ouvrir(lien.getAttribute("data-id")); return; }
      if (lassoFini) { lassoFini = false; return; }
      var elt = t.closest(".ex-element");
      if (elt) {
        var id = elt.getAttribute("data-id");
        if (ev.ctrlKey || ev.metaKey) {
          var k = etat.selection.indexOf(id);
          if (k >= 0) etat.selection.splice(k, 1); else etat.selection.push(id);
        } else if (ev.shiftKey && etat.selection.length) {
          // Maj + clic : tout ce qui se trouve entre le dernier élément choisi et celui-ci.
          var ids = $$(".ex-element", racine).map(function (e) { return e.getAttribute("data-id"); });
          var a = ids.indexOf(etat.selection[etat.selection.length - 1]);
          var b = ids.indexOf(id);
          etat.selection = ids.slice(Math.min(a, b), Math.max(a, b) + 1);
        } else etat.selection = [id];
        majSelection();
        return;
      }
      if (t.closest(".ex-contenu") && etat.selection.length) { etat.selection = []; majSelection(); }
    });

    /* Sélection à la souris : maintenir le clic dans un espace vide et tirer un cadre. */
    var lasso = null;
    var lassoFini = false;
    racine.addEventListener("mousedown", function (ev) {
      var contenu = ev.target.closest(".ex-contenu");
      if (ev.button !== 0 || !contenu || ev.target.closest(".ex-element")) return;
      ev.preventDefault();
      fermerMenus();
      var boite = el("div", { class: "ex-lasso" });
      contenu.appendChild(boite);
      lasso = {
        contenu: contenu, boite: boite, x: ev.clientX, y: ev.clientY, bouge: false,
        avant: ev.ctrlKey || ev.metaKey ? etat.selection.slice() : []
      };
      function suivre(e) {
        var x1 = Math.min(lasso.x, e.clientX), x2 = Math.max(lasso.x, e.clientX);
        var y1 = Math.min(lasso.y, e.clientY), y2 = Math.max(lasso.y, e.clientY);
        if (x2 - x1 > 4 || y2 - y1 > 4) lasso.bouge = true;
        var c = lasso.contenu.getBoundingClientRect();
        boite.style.left = (x1 - c.left + lasso.contenu.scrollLeft) + "px";
        boite.style.top = (y1 - c.top + lasso.contenu.scrollTop) + "px";
        boite.style.width = (x2 - x1) + "px";
        boite.style.height = (y2 - y1) + "px";
        var pris = lasso.avant.slice();
        $$(".ex-element", lasso.contenu).forEach(function (elt) {
          var r = elt.getBoundingClientRect();
          var touche = r.left < x2 && r.right > x1 && r.top < y2 && r.bottom > y1;
          var id = elt.getAttribute("data-id");
          if (touche && pris.indexOf(id) < 0) pris.push(id);
        });
        etat.selection = pris;
        majSelection();
      }
      function lacher() {
        document.removeEventListener("mousemove", suivre);
        document.removeEventListener("mouseup", lacher);
        boite.remove();
        // Un vrai cadre a été tiré : le clic qui suit ne doit pas tout désélectionner.
        lassoFini = lasso.bouge;
        setTimeout(function () { lassoFini = false; }, 0);
        if (!lasso.bouge && !lasso.avant.length) { etat.selection = []; majSelection(); }
        lasso = null;
        racine.focus();
      }
      document.addEventListener("mousemove", suivre);
      document.addEventListener("mouseup", lacher);
    });

    racine.addEventListener("dblclick", function (ev) {
      var elt = ev.target.closest(".ex-element");
      if (!elt || ev.target.closest(".ex-renommage")) return;
      var id = elt.getAttribute("data-id");
      if (elt.getAttribute("data-dossier")) self.ouvrir(id);
      else toast("Ici, c'est un exercice : sur un vrai ordinateur, le fichier s'ouvrirait avec son application.");
    });

    racine.addEventListener("contextmenu", function (ev) {
      ev.preventDefault();
      var elt = ev.target.closest(".ex-element");
      if (elt) {
        var id = elt.getAttribute("data-id");
        if (etat.selection.indexOf(id) < 0) { etat.selection = [id]; rendre(); }
        var dossier = !!(noeuds[id] && noeuds[id].dossier);
        var choix = etat.courant === "corbeille"
          ? [["restaurer", "↩️ Restaurer"]]
          : [dossier ? ["ouvrir", "📂 Ouvrir", id] : null, ["couper", "✂️ Couper"], ["copier", "⧉ Copier"], ["renommer", "✏️ Renommer"], ["supprimer", "🗑️ Supprimer"],
            dossier ? ["epingler", "📌 Épingler dans Accès rapide", id] : null].filter(Boolean);
        menuContextuel(ev, choix);
        return;
      }
      if (ev.target.closest(".ex-contenu") && dossierModifiable()) {
        menuContextuel(ev, [["nouveau", "📁 Nouveau dossier"], ["coller", "📋 Coller"],
          ["affichage-icones", "👁️ Grandes icônes"], ["affichage-liste", "👁️ Liste"]]);
      }
    });

    racine.addEventListener("keydown", function (ev) {
      var champ = ev.target.closest(".ex-renommage");
      if (champ) {
        if (ev.key === "Enter") { ev.preventDefault(); champ.setAttribute("data-fait", "1"); validerRenommage(champ.value); }
        if (ev.key === "Escape") { champ.setAttribute("data-fait", "1"); etat.renommage = null; rendre(); }
        return;
      }
      if (ev.target.closest(".ex-recherche-champ")) return;
      if (ev.key === "Delete") { ev.preventDefault(); supprimer(); }
      else if (ev.key === "F2") { ev.preventDefault(); renommer(); }
      else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "x") { ev.preventDefault(); presse("couper"); }
      else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "c") { ev.preventDefault(); presse("copier"); }
      else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "v") { ev.preventDefault(); coller(); }
      else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "a") {
        ev.preventDefault();
        etat.selection = etat.courant === "cepc" ? [] : enfants(etat.courant).map(function (n) { return n.id; });
        rendre();
      }
    });

    racine.addEventListener("focusout", function (ev) {
      var champ = ev.target;
      if (champ.classList && champ.classList.contains("ex-renommage") && !champ.getAttribute("data-fait")) {
        champ.setAttribute("data-fait", "1");
        validerRenommage(champ.value);
      }
    });

    racine.addEventListener("input", function (ev) {
      if (ev.target.classList.contains("ex-recherche-champ")) {
        etat.recherche = ev.target.value;
        rendre();
      }
    });

    /* Glisser-déposer : sur un dossier du contenu ou du volet de navigation. */
    var glisses = [];
    racine.addEventListener("dragstart", function (ev) {
      var elt = ev.target.closest(".ex-element");
      if (!elt) return;
      var id = elt.getAttribute("data-id");
      if (etat.selection.indexOf(id) < 0) { etat.selection = [id]; majSelection(); }
      glisses = etat.selection.slice();
      ev.dataTransfer.setData("text/plain", glisses.join(","));
      ev.dataTransfer.effectAllowed = "move";
    });
    function cibleDepot(ev) {
      var c = ev.target.closest("[data-dossier]");
      return c && racine.contains(c) ? c : null;
    }
    racine.addEventListener("dragover", function (ev) {
      var c = cibleDepot(ev);
      $$(".survol", racine).forEach(function (x) { if (x !== c) x.classList.remove("survol"); });
      if (!c) return;
      ev.preventDefault();
      c.classList.add("survol");
    });
    racine.addEventListener("dragleave", function (ev) {
      var c = cibleDepot(ev);
      if (c) c.classList.remove("survol");
    });
    racine.addEventListener("drop", function (ev) {
      var c = cibleDepot(ev);
      if (!c) return;
      ev.preventDefault();
      var ids = (ev.dataTransfer.getData("text/plain") || glisses.join(",")).split(",").filter(function (id) { return noeuds[id]; });
      glisses = [];
      deplacer(ids, c.getAttribute("data-dossier"));
    });
    racine.addEventListener("dragend", function () { glisses = []; });

    rendre();
  }

  /* ------------------------------------------------------------------ */
  /* 8. Se repérer dans l'explorateur                                     */
  /* ------------------------------------------------------------------ */

  function ecranExplorateur() {
    var x = preparer("n2-explorateur");
    var ex = new Explorateur({
      depart: "documents",
      contenu: {
        documents: ["CV.docx", "facture.pdf", "Impôts/"],
        images: ["plage.jpg", "anniversaire.jpg"],
        corbeille: ["vieux-brouillon.txt"]
      }
    });
    x.scene.appendChild(ex.element);
    consignes({
      scene: x.scene,
      panneau: x.panneau,
      etapes: [
        { texte: "Voici l'explorateur de fichiers. À gauche, le volet de navigation : cliquez sur « Images ».",
          cible: '.ex-volet [data-id="images"]',
          apres: function () { ex.ouvrir("images"); },
          explication: "Le volet de navigation mène aux dossiers de l'ordinateur." },
        { texte: "En haut, la barre d'adresse montre où vous êtes. Cliquez dessus.", cible: ".ex-adresse",
          explication: "Ce PC › Images : vous êtes dans le dossier Images." },
        { texte: "En haut à droite, cliquez dans la barre de recherche.", cible: ".ex-recherche",
          explication: "La recherche retrouve un fichier par son nom." },
        { texte: "La barre d'outils, sous le titre : cliquez sur « Nouveau dossier ».", cible: ".ex-outil-nouveau",
          apres: function () { ex.nouveauDossier(true); },
          explication: "Un nouveau dossier est apparu. Créer, couper, copier, coller, renommer, supprimer : le clic droit propose les mêmes choix." },
        { texte: "Cliquez sur « Accès rapide », en haut du volet de gauche.", cible: ".ex-titre-acces",
          explication: "L'accès rapide garde vos dossiers les plus utilisés." },
        { texte: "Tout en bas du volet, cliquez sur la « Corbeille ».", cible: '.ex-volet [data-id="corbeille"]',
          apres: function () { ex.ouvrir("corbeille"); },
          explication: "La corbeille garde les fichiers supprimés : on peut encore les récupérer." }
      ],
      fin: function (bilan) { finExercice("n2-explorateur", x.panneau, bilan, "Vous savez vous repérer dans l'explorateur."); }
    });
  }

  /* ------------------------------------------------------------------ */
  /* 9. Missions dans l'explorateur                                       */
  /* ------------------------------------------------------------------ */

  function dossierNomme(ex, nom) {
    var n = ex.chercher(nom, true);
    return n && n.dossier ? n : null;
  }

  var MISSIONS = [
    { id: "creer", texte: "Dans « Documents », créez un dossier nommé « Mes papiers ».",
      aide: "Ouvrez « Documents » dans le volet de gauche. Cliquez sur « Nouveau dossier » dans la barre d'outils, écrivez Mes papiers, puis appuyez sur Entrée.",
      verifier: function (ex) { var d = dossierNomme(ex, "Mes papiers"); return !!d && d.parent === "documents"; } },
    { id: "ranger", texte: "Rangez le fichier « facture.pdf » dans le dossier « Mes papiers ».",
      aide: "Maintenez le clic gauche sur « facture.pdf », glissez-le sur le dossier « Mes papiers », puis relâchez. Ou : clic droit sur le fichier › Couper, ouvrez « Mes papiers », clic droit › Coller.",
      verifier: function (ex) { var d = dossierNomme(ex, "Mes papiers"); return !!d && ex.dans("facture.pdf", d.id); } },
    { id: "renommer", texte: "Renommez le fichier « lettre-caf.docx » en « courrier CAF ».",
      aide: "Cliquez une fois sur « lettre-caf.docx », puis sur « Renommer » dans la barre d'outils (ou clic droit › Renommer). Écrivez courrier CAF, puis appuyez sur Entrée.",
      verifier: function (ex) { return !!ex.chercher("courrier CAF.docx", true); } },
    { id: "corbeille", texte: "Supprimez le fichier « brouillon.txt », puis récupérez-le dans la corbeille.",
      aide: "Cliquez sur « brouillon.txt », puis sur « Supprimer ». Ouvrez la « Corbeille » en bas du volet de gauche, cliquez sur le fichier, puis sur « Restaurer ».",
      verifier: function (ex) { var n = ex.chercher("brouillon.txt"); return !!n && n.supprime && n.parent !== "corbeille"; } },
    { id: "selection", bonus: true, texte: "Dans « Images », rangez les 3 photos de vacances dans le dossier « Vacances », en une seule fois.",
      aide: "Ouvrez « Images ». Maintenez la touche Ctrl et cliquez sur chaque photo de vacances. Puis glissez-les ensemble sur le dossier « Vacances ».",
      verifier: function (ex) {
        var d = dossierNomme(ex, "Vacances");
        return !!d && ["vacances-1.jpg", "vacances-2.jpg", "vacances-3.jpg"].every(function (p) { return ex.dans(p, d.id); });
      } },
    { id: "affichage", bonus: true, texte: "Affichez les fichiers en grandes icônes.",
      aide: "Cliquez sur « Affichage » dans la barre d'outils, puis sur « Grandes icônes ».",
      verifier: function (ex) { return ex.etat.affichage === "icones"; } },
    { id: "epingler", bonus: true, texte: "Épinglez le dossier « Mes papiers » dans l'accès rapide.",
      aide: "Faites un clic droit sur le dossier « Mes papiers », puis cliquez sur « Épingler dans Accès rapide ».",
      verifier: function (ex) { var d = dossierNomme(ex, "Mes papiers"); return !!d && ex.etat.epingles.indexOf(d.id) >= 0; } }
  ];

  function ecranMissions() {
    var x = preparer("n2-missions");
    var suivi = {};
    MISSIONS.forEach(function (m) { suivi[m.id] = { fait: false, aide: false, passe: false }; });
    var termine = false;
    var ex = new Explorateur({
      depart: "documents",
      contenu: {
        documents: ["facture.pdf", "lettre-caf.docx", "brouillon.txt", "CV.docx"],
        images: ["vacances-1.jpg", "vacances-2.jpg", "vacances-3.jpg", "anniversaire.jpg", "Vacances/"],
        telechargements: ["attestation.pdf"]
      },
      surChangement: verifier
    });
    x.scene.appendChild(ex.element);

    function courante() {
      for (var k = 0; k < MISSIONS.length; k++) {
        var s = suivi[MISSIONS[k].id];
        if (!s.fait && !s.passe) return MISSIONS[k];
      }
      return null;
    }

    function obligatoiresFinies() {
      return MISSIONS.every(function (m) { return m.bonus || suivi[m.id].fait || suivi[m.id].passe; });
    }

    function statut(m) {
      var s = suivi[m.id];
      if (s.fait) return s.aide ? "aide" : "premier";
      return "non";
    }

    function terminer() {
      if (termine) return;
      termine = true;
      var statuts = MISSIONS.filter(function (m) { return !m.bonus; }).map(statut);
      var bilan = bilanExercice(statuts);
      bilan.missions = {};
      MISSIONS.forEach(function (m) { bilan.missions[m.id] = statut(m); });
      resultats["n2-missions"] = bilan;
      api.envoyer("n2-missions-resultat", { statut: "fait", reussis: bilan.reussis, total: bilan.total, missions: bilan.missions });
      api.aller("n2-controle");
    }

    function rendrePanneau(message, classe) {
      var m = courante();
      x.panneau.innerHTML = "";
      var liste = el("ol", { class: "missions" });
      MISSIONS.forEach(function (mi) {
        var s = suivi[mi.id];
        liste.appendChild(el("li", {
          class: (s.fait ? "fait" : s.passe ? "passe" : mi === m ? "courante" : "") + (mi.bonus ? " bonus" : "")
        }, [
          el("span", { class: "mission-etat", text: s.fait ? "✓" : s.passe ? "–" : mi === m ? "▶" : "" }),
          el("span", { text: (mi.bonus ? "Bonus : " : "") + mi.texte })
        ]));
      });
      x.panneau.appendChild(liste);
      if (m) {
        var actions = el("div", { class: "mission-actions" });
        var aide = el("button", { type: "button", class: "bouton bouton-secondaire bouton-petit", text: "💡 Montrer comment" });
        aide.addEventListener("click", function () {
          suivi[m.id].aide = true;
          rendrePanneau(m.aide, "aide");
        });
        var passer = el("button", { type: "button", class: "bouton bouton-secondaire bouton-petit", text: "Passer cette mission" });
        passer.addEventListener("click", function () {
          suivi[m.id].passe = true;
          rendrePanneau();
        });
        actions.appendChild(aide);
        actions.appendChild(passer);
        x.panneau.appendChild(actions);
      }
      if (message) x.panneau.appendChild(el("p", { class: "n2-message " + (classe || ""), role: "status", text: message }));
      if (obligatoiresFinies()) {
        var b = el("button", { type: "button", class: "bouton" + (m ? "" : " bouton-grand"), text: "Passer au petit contrôle" });
        b.addEventListener("click", terminer);
        x.panneau.appendChild(el("div", { class: "actions" }, [b]));
      }
    }

    function verifier() {
      var reussies = [];
      MISSIONS.forEach(function (m) {
        var s = suivi[m.id];
        if (!s.fait && m.verifier(ex)) { s.fait = true; s.passe = false; reussies.push(m); }
      });
      if (reussies.length) {
        var fin = !courante();
        rendrePanneau(fin ? "✓ Toutes les missions sont faites, bravo !" : "✓ Mission réussie !", "ok");
      }
    }

    rendrePanneau();
  }

  /* ------------------------------------------------------------------ */
  /* 10. Petit contrôle (sans guidage)                                    */
  /* ------------------------------------------------------------------ */

  var TACHES = [
    { id: "retour", scene: "navigateur", texte: "Revenez à la page précédente.", cible: ".nav-retour" },
    { id: "favori", scene: "navigateur", texte: "Ajoutez cette page à vos favoris.", cible: ".nav-etoile" },
    { id: "dossier", scene: "explorateur", texte: "Dans « Documents », créez un dossier nommé « Santé ».",
      aide: "Ouvrez « Documents », cliquez sur « Nouveau dossier », écrivez Santé, puis Entrée.",
      verifier: function (ex) { var d = dossierNomme(ex, "Santé"); return !!d && d.parent === "documents"; } },
    { id: "ranger", scene: "explorateur", texte: "Rangez le fichier « ordonnance.pdf » dans le dossier « Santé ».",
      aide: "Glissez « ordonnance.pdf » sur le dossier « Santé », ou faites Couper puis Coller.",
      verifier: function (ex) { var d = dossierNomme(ex, "Santé"); return !!d && ex.dans("ordonnance.pdf", d.id); } }
  ];

  function ecranControle() {
    var x = preparer("n2-controle");
    var i = 0;
    var statuts = {};
    var ex = null;
    var aideVue = false;
    var erreurs = 0;
    var reussies = {};

    function panneau(message, classe) {
      var t = TACHES[i];
      x.panneau.innerHTML = "";
      x.panneau.appendChild(el("p", { class: "n2-compteur", text: "Petit contrôle : " + (i + 1) + " sur " + TACHES.length }));
      x.panneau.appendChild(el("p", { class: "n2-texte", text: t.texte }));
      x.panneau.appendChild(el("p", { class: "n2-message " + (classe || ""), role: "status", text: message || "" }));
      var actions = el("div", { class: "mission-actions" });
      if (t.aide) {
        var aide = el("button", { type: "button", class: "bouton bouton-secondaire bouton-petit", text: "Je n'y arrive pas" });
        aide.addEventListener("click", function () { aideVue = true; panneau(t.aide, "aide"); });
        actions.appendChild(aide);
      }
      var passer = el("button", { type: "button", class: "bouton bouton-secondaire bouton-petit", text: "Passer" });
      passer.addEventListener("click", function () { suivant("non"); });
      actions.appendChild(passer);
      x.panneau.appendChild(actions);
    }

    function suivant(statut) {
      statuts[TACHES[i].id] = statut;
      i += 1;
      erreurs = 0;
      aideVue = false;
      if (i >= TACHES.length) { terminer(); return; }
      montrer();
    }

    function reussite() {
      var statut = aideVue || erreurs >= 2 ? "aide" : "premier";
      panneau("✓ Bravo !", "ok");
      setTimeout(function () { suivant(statut); }, 1000);
    }

    function montrer() {
      var t = TACHES[i];
      if (t.scene === "navigateur") {
        x.scene.innerHTML = "";
        var fenetre = navigateur({
          onglets: [{ titre: "Ateliers numériques", icone: "🟢" }],
          adresse: "https://pimms77.org/ateliers",
          page: pageSimple("Ateliers numériques", "Initiation à l'ordinateur, internet, mails, sécurité."),
          favoris: ["ameli.fr"]
        });
        x.scene.appendChild(fenetre);
        var fait = false;
        fenetre.addEventListener("click", function (ev) {
          ev.preventDefault();
          if (fait) return;
          if (ev.target.closest(t.cible)) {
            fait = true;
            if (t.id === "favori") ajouterFavori(fenetre, "Ateliers numériques");
            reussite();
            return;
          }
          erreurs += 1;
          if (erreurs >= 2) $(t.cible, fenetre).classList.add("n2-indice");
          panneau(erreurs >= 2 ? "Regardez ce qui clignote." : "Ce n'est pas ça. Essayez encore.", "erreur");
        }, true);
      } else if (!ex) {
        x.scene.innerHTML = "";
        ex = new Explorateur({
          depart: "cepc",
          contenu: { documents: ["CV.docx", "ordonnance.pdf", "Impôts/"], telechargements: ["attestation.pdf"] },
          surChangement: function () {
            var tache = TACHES[i];
            if (tache && tache.verifier && !reussies[tache.id] && tache.verifier(ex)) { reussies[tache.id] = true; reussite(); }
          }
        });
        x.scene.appendChild(ex.element);
      }
      panneau();
    }

    function terminer() {
      var liste = TACHES.map(function (t) { return statuts[t.id]; });
      var bilan = bilanExercice(liste);
      bilan.controle = statuts;
      resultats["n2-controle"] = bilan;
      var exercices = {};
      Object.keys(resultats).filter(function (k) { return /^n2-/.test(k); }).forEach(function (k) {
        exercices[k.replace(/^n2-/, "")] = { reussis: resultats[k].reussis, total: resultats[k].total };
      });
      api.terminer({
        statut: "fait",
        reussis: liste.filter(function (s) { return s !== "non"; }).length,
        total: TACHES.length,
        controle: statuts,
        missions: resultats["n2-missions"] ? resultats["n2-missions"].missions : null,
        exercices: exercices
      }, 2);
    }

    montrer();
  }

  /* ------------------------------------------------------------------ */
  /* Branchement avec app.js                                              */
  /* ------------------------------------------------------------------ */

  var CONSTRUCTEURS = {
    "n2-bureau": ecranBureau,
    "n2-glisser": ecranGlisser,
    "n2-internet": ecranInternet,
    "n2-navigateur": ecranNavigateur,
    "n2-recherche": ecranRecherche,
    "n2-fichiers": ecranFichiers,
    "n2-explorateur": ecranExplorateur,
    "n2-missions": ecranMissions,
    "n2-controle": ecranControle
  };

  window.CycleN2 = {
    init: function (fournisseur) { api = fournisseur; },
    /* Construit l'écran à chaque affichage : on repart de zéro (le suivi des étapes est dans app.js). */
    afficher: function (ecran) {
      reprise = null;
      if (CONSTRUCTEURS[ecran]) { CONSTRUCTEURS[ecran](); navigationEcrans(ecran); }
    },
    /* Nouvelle personne au poste : on oublie les résultats de la précédente. */
    reinitialiser: function () { resultats = {}; },
    Explorateur: Explorateur,
    /* Un autre niveau (niveau3.js) ajoute ses écrans : ordre, titres et constructeurs. */
    ajouter: function (def) {
      ["suite", "titres", "constructeurs"].forEach(function (cle) {
        var cible = { suite: SUITE, titres: TITRES, constructeurs: CONSTRUCTEURS }[cle];
        Object.keys(def[cle] || {}).forEach(function (k) { cible[k] = def[cle][k]; });
      });
    },
    /* Outils partagés avec les autres niveaux. */
    outils: {
      $: $, $$: $$, el: el, melanger: melanger, normaliser: normaliser,
      bilanExercice: bilanExercice, finExercice: finExercice, preparer: preparer, association: association,
      resultats: function () { return resultats; },
      api: function () { return api; },
      reprise: function (valeur) { if (arguments.length) reprise = valeur; return reprise; }
    }
  };
})();
