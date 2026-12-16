/* Cycle Initiation : niveau 1, relié à Outil Stats.
   Le fichier lanceur posé sur le bureau ouvre l'app avec le code du mois (?code=…) ; à défaut,
   le CoNum saisit un code affiché dans Outil Stats. Le poste reçoit les prénoms des groupes et,
   pour chaque usager, les étapes déjà reçues par Outil Stats : les postes sont en session privée,
   la reprise vient donc du serveur. Les résultats attendent dans le navigateur (localStorage)
   puis partent à Outil Stats ; l'app prévient avant de fermer s'il en reste à envoyer. */
(function () {
  "use strict";

  var URL_LIMBO = "https://mon-annuaire-du-web.fr/limbo/";
  /* Serveur Outil Stats (Render) : il s'endort quand personne ne s'en sert.
     On l'appelle dès l'ouverture de l'app pour qu'il soit prêt à la fin de la séance. */
  var URL_API = "https://pimms-stats-api.onrender.com/api";
  var URL_REVEIL_SERVEUR = URL_API + "/health";
  var CLE_RESULTATS = "cycle-initiation.resultats";
  /* Copie locale du suivi de chaque usager, pour la journée : en session privée, elle disparaît
     à la fermeture du navigateur. Les étapes reçues par Outil Stats la complètent (reprise).
     Clé : identifiant de l'usager dans Outil Stats. */
  var CLE_DOSSIERS = "cycle-initiation.dossiers";
  /* Code ouvert sur ce poste : jeton, mode (mois ou séance), expiration, groupes et prénoms. */
  var CLE_SEANCE = "cycle-initiation.seance";
  /* Résultats en attente d'envoi à Outil Stats, chacun avec le jeton de sa séance. */
  var CLE_FILE = "cycle-initiation.a-envoyer";
  /* Résultats qu'Outil Stats a refusés (code fermé, usager retiré) : gardés pour mémoire. */
  var CLE_REFUSES = "cycle-initiation.refuses";

  /* Résultats du niveau 2 (bilan de fin), copie locale comme pour le niveau 1. */
  var CLE_RESULTATS_N2 = "cycle-initiation.resultats-n2";
  var CLE_RESULTATS_N3 = "cycle-initiation.resultats-n3";
  var CLE_RESULTATS_N4 = "cycle-initiation.resultats-n4";
  var CLES_RESULTATS = { 2: CLE_RESULTATS_N2, 3: CLE_RESULTATS_N3, 4: CLE_RESULTATS_N4 };

  /* Étapes de chaque niveau, dans l'ordre. L'identifiant part à Outil Stats sous la forme
     « nN-identifiant » ; l'accueil (« bienvenue ») est commun aux niveaux. `fin` : étape envoyée
     quand le niveau est terminé ; `ecranFin` : écran « Bravo ». */
  var NIVEAUX = {
    1: {
      titre: "la souris et le clavier",
      fin: "point-de-depart",
      ecranFin: "fin",
      etapes: [
        { id: "bienvenue", ecran: "bienvenue", libelle: "Bienvenue" },
        { id: "souris", ecran: "souris", libelle: "La souris" },
        { id: "limbo-souris", ecran: "limbo-souris", libelle: "Exercices de la souris" },
        { id: "clavier", ecran: "clavier", libelle: "Le clavier" },
        { id: "limbo-clavier", ecran: "limbo-clavier", libelle: "Exercices du clavier" },
        { id: "formulaire", ecran: "formulaire", libelle: "Mon point de départ" }
      ]
    },
    2: {
      titre: "internet et les dossiers",
      fin: "bilan",
      ecranFin: "n2-fin",
      etapes: [
        { id: "bienvenue", ecran: "bienvenue", libelle: "Bienvenue" },
        { id: "bureau", ecran: "n2-bureau", libelle: "Le bureau" },
        { id: "internet", ecran: "n2-internet", libelle: "Internet, une bibliothèque" },
        { id: "navigateur", ecran: "n2-navigateur", libelle: "La fenêtre du navigateur" },
        { id: "recherche", ecran: "n2-recherche", libelle: "Faire une recherche" },
        { id: "fichiers", ecran: "n2-fichiers", libelle: "Fichier, dossier, application" },
        { id: "explorateur", ecran: "n2-explorateur", libelle: "L'explorateur" },
        { id: "glisser", ecran: "n2-glisser", libelle: "Glisser-déposer" },
        { id: "missions", ecran: "n2-missions", libelle: "Ranger ses fichiers" },
        { id: "controle", ecran: "n2-controle", libelle: "Petit contrôle" }
      ]
    },
    3: {
      titre: "les mails",
      fin: "bilan",
      ecranFin: "n3-fin",
      etapes: [
        { id: "bienvenue", ecran: "bienvenue", libelle: "Bienvenue" },
        { id: "courrier", ecran: "n3-courrier", libelle: "À quoi sert un mail" },
        { id: "adresse", ecran: "n3-adresse", libelle: "L'adresse mail" },
        { id: "creation", ecran: "n3-creation", libelle: "Créer une adresse" },
        { id: "boite", ecran: "n3-boite", libelle: "La boîte mail" },
        { id: "ecrire", ecran: "n3-ecrire", libelle: "Lire et écrire" },
        { id: "pj", ecran: "n3-pj", libelle: "La pièce jointe" },
        { id: "repondre", ecran: "n3-repondre", libelle: "Répondre et transférer" },
        { id: "missions", ecran: "n3-missions", libelle: "Missions" },
        { id: "controle", ecran: "n3-controle", libelle: "Petit contrôle" }
      ]
    },
    4: {
      titre: "la sécurité",
      fin: "bilan",
      ecranFin: "n4-fin",
      etapes: [
        { id: "bienvenue", ecran: "bienvenue", libelle: "Bienvenue" },
        { id: "fakenews", ecran: "n4-fakenews", libelle: "Les fake news" },
        { id: "verifier", ecran: "n4-verifier", libelle: "Je vérifie une information" },
        { id: "arnaqueur", ecran: "n4-arnaqueur", libelle: "Que cherche l'arnaqueur ?" },
        { id: "signaux", ecran: "n4-signaux", libelle: "Les signaux d'alerte" },
        { id: "tri", ecran: "n4-tri", libelle: "Vrai message ou arnaque ?" },
        { id: "situations", ecran: "n4-situations", libelle: "Que feriez-vous ?" },
        { id: "erreur", ecran: "n4-erreur", libelle: "Que faire après une arnaque ?" },
        { id: "controle", ecran: "n4-controle", libelle: "Petit contrôle" },
        { id: "arrivee", ecran: "n4-arrivee", libelle: "Mon point d'arrivée" }
      ]
    }
  };
  /* Niveaux construits dans l'app. */
  var NIVEAUX_DISPONIBLES = [1, 2, 3, 4];
  var PROCHAINS = { 1: "internet et les dossiers", 2: "les mails", 3: "la sécurité" };

  var CAPACITES = [
    "Utiliser la souris : cliquer, double-cliquer",
    "Écrire avec le clavier : majuscules, accents",
    "Faire une recherche sur internet",
    "Ranger un fichier dans un dossier",
    "Envoyer un mail",
    "Ajouter une pièce jointe à un mail",
    "Reconnaître un message d'arnaque",
    "Savoir quoi faire en cas de doute sur un message"
  ];
  var NIVEAUX_CAPACITE = ["Non", "Un peu", "Oui"];

  var GESTES = [
    { id: "prenom", libelle: "Champ (prénom)" },
    { id: "capacites", libelle: "Cases rondes" },
    { id: "equipement", libelle: "Cases à cocher" },
    { id: "priorite", libelle: "Menu déroulant" },
    { id: "valider", libelle: "Bouton Valider" }
  ];
  var LIBELLES_STATUT = { premier: "Du premier coup", aide: "Après une aide", non: "Non réussi" };

  var etat = {
    prenom: null,
    usager: null,
    ecran: null,
    phaseLimbo: "souris",
    essais: 0,
    premierOk: {}
  };

  /* ---------- Stockage (peut être indisponible) ---------- */
  function lire(cle, defaut) {
    try {
      var v = window.localStorage.getItem(cle);
      return v ? JSON.parse(v) : defaut;
    } catch (e) { return defaut; }
  }
  function ecrire(cle, valeur) {
    try { window.localStorage.setItem(cle, JSON.stringify(valeur)); } catch (e) { /* ignoré */ }
  }

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  function normaliser(texte) {
    return (texte || "").trim().toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/\s+/g, " ");
  }

  /* ---------- Réveil du serveur Outil Stats ---------- */
  function reveillerServeur() {
    try {
      // Mode no-cors : on ne lit pas la réponse, l'appel suffit à réveiller le serveur.
      fetch(URL_REVEIL_SERVEUR, { mode: "no-cors", cache: "no-store" }).catch(function () {});
    } catch (e) { /* navigateur sans fetch : rien à faire */ }
  }

  /* ---------- Copie locale du suivi (un dossier par usager) ---------- */
  function lireDossiers() { return lire(CLE_DOSSIERS, {}); }

  function cleDossier(usager) { return "u" + usager.id; }

  function dossierDe(usager) {
    var d = lireDossiers()[cleDossier(usager)];
    return d || { usagerId: usager.id, prenom: usager.prenom, creeLe: new Date().toISOString(), niveaux: {} };
  }

  /* Partie du dossier propre à un niveau (créée au besoin). */
  function niveauDuDossier(dossier, n) {
    if (!dossier.niveaux[n]) dossier.niveaux[n] = { etapes: {} };
    return dossier.niveaux[n];
  }

  function enregistrerDossier(dossier) {
    var tous = lireDossiers();
    dossier.modifieLe = new Date().toISOString();
    tous["u" + dossier.usagerId] = dossier;
    ecrire(CLE_DOSSIERS, tous);
  }

  /* Étapes déjà reçues par Outil Stats pour cet usager (« n1-souris »…). */
  function etapesServeur(usager) {
    return usager && Array.isArray(usager.etapes) ? usager.etapes : [];
  }

  /* Niveau d'un écran de parcours (hors accueil commun et écrans « Bravo ») ; null sinon. */
  function niveauDeLEcran(ecran) {
    if (ecran === "bienvenue") return null;
    for (var n in NIVEAUX) {
      if (NIVEAUX[n].etapes.some(function (e) { return e.ecran === ecran; })) return Number(n);
    }
    return null;
  }

  /* Étape correspondant à un écran : l'accueil compte pour le niveau du jour. */
  function etapeDeLEcran(ecran) {
    var n = ecran === "bienvenue" ? etat.niveau : niveauDeLEcran(ecran);
    if (!n || !NIVEAUX[n]) return null;
    var e = NIVEAUX[n].etapes.filter(function (x) { return x.ecran === ecran; })[0];
    return e ? { niveau: n, id: e.id } : null;
  }

  function noterEtape(ecran) {
    if (!etat.usager) return;
    var e = etapeDeLEcran(ecran);
    if (!e) return;
    var d = dossierDe(etat.usager);
    var niv = niveauDuDossier(d, e.niveau);
    if (!niv.etapes[e.id]) {
      niv.etapes[e.id] = new Date().toISOString();
      // Première fois que l'usager atteint cette étape : Outil Stats en garde trace
      // (sauf s'il l'a déjà reçue un autre jour).
      var nom = "n" + e.niveau + "-" + e.id;
      if (etapesServeur(etat.usager).indexOf(nom) < 0) mettreEnFile(nom, { statut: "atteinte" });
    }
    enregistrerDossier(d);
  }

  /* Avancement à un niveau : copie locale de la journée et étapes reçues par Outil Stats. */
  function avancement(usager, n) {
    var d = lireDossiers()[cleDossier(usager)];
    var niv = d && d.niveaux && d.niveaux[n] ? d.niveaux[n] : { etapes: {} };
    var serveur = etapesServeur(usager);
    var faites = NIVEAUX[n].etapes.filter(function (e) {
      return niv.etapes[e.id] || serveur.indexOf("n" + n + "-" + e.id) >= 0;
    });
    return {
      faites: faites.length,
      total: NIVEAUX[n].etapes.length,
      termine: !!niv.termineLe || serveur.indexOf("n" + n + "-" + NIVEAUX[n].fin) >= 0,
      // Étape la plus avancée atteinte (sert à la reprise).
      derniere: faites.length ? faites[faites.length - 1] : null
    };
  }

  /* Atelier du jour : celui imposé par un code d'un jour, sinon le premier niveau pas terminé
     (le CoNum peut le changer depuis son menu). */
  function niveauDuJour(usager) {
    var s = seanceDuPoste();
    if (s && s.niveau && NIVEAUX_DISPONIBLES.indexOf(s.niveau) >= 0) return s.niveau;
    for (var i = 0; i < NIVEAUX_DISPONIBLES.length; i++) {
      if (!avancement(usager, NIVEAUX_DISPONIBLES[i]).termine) return NIVEAUX_DISPONIBLES[i];
    }
    return NIVEAUX_DISPONIBLES[NIVEAUX_DISPONIBLES.length - 1];
  }

  /* ---------- Routes ----------
     Espace CoNum : #/conum/...  ·  Parcours usager : #/accueil, #/niveau-1/..., #/niveau-2/...
     La personne au poste est gardée pour l'onglet (sessionStorage) : un rechargement
     reste sur le même écran ; fermer l'onglet oblige à rechoisir la personne. */
  var ROUTES = {
    choix: "#/conum/qui-est-au-poste",
    preparation: "#/conum/liste-du-groupe",
    resultats: "#/conum/resultats",
    bienvenue: "#/accueil",
    souris: "#/niveau-1/souris",
    "limbo-souris": "#/niveau-1/exercices-souris",
    clavier: "#/niveau-1/clavier",
    "limbo-clavier": "#/niveau-1/exercices-clavier",
    formulaire: "#/niveau-1/point-de-depart",
    fin: "#/niveau-1/bravo",
    "n2-bureau": "#/niveau-2/bureau",
    "n2-internet": "#/niveau-2/internet",
    "n2-navigateur": "#/niveau-2/navigateur",
    "n2-recherche": "#/niveau-2/recherche",
    "n2-fichiers": "#/niveau-2/fichiers",
    "n2-explorateur": "#/niveau-2/explorateur",
    "n2-glisser": "#/niveau-2/glisser-deposer",
    "n2-missions": "#/niveau-2/missions",
    "n2-controle": "#/niveau-2/controle",
    "n2-fin": "#/niveau-2/bravo",
    "n3-courrier": "#/niveau-3/a-quoi-sert-un-mail",
    "n3-adresse": "#/niveau-3/adresse",
    "n3-creation": "#/niveau-3/creer-une-adresse",
    "n3-boite": "#/niveau-3/boite-mail",
    "n3-ecrire": "#/niveau-3/ecrire",
    "n3-pj": "#/niveau-3/piece-jointe",
    "n3-repondre": "#/niveau-3/repondre-transferer",
    "n3-missions": "#/niveau-3/missions",
    "n3-controle": "#/niveau-3/controle",
    "n3-fin": "#/niveau-3/bravo",
    "n4-fakenews": "#/niveau-4/fake-news",
    "n4-verifier": "#/niveau-4/verifier",
    "n4-arnaqueur": "#/niveau-4/arnaqueur",
    "n4-signaux": "#/niveau-4/signaux-d-alerte",
    "n4-tri": "#/niveau-4/vrai-ou-arnaque",
    "n4-situations": "#/niveau-4/que-feriez-vous",
    "n4-erreur": "#/niveau-4/apres-une-arnaque",
    "n4-controle": "#/niveau-4/controle",
    "n4-arrivee": "#/niveau-4/point-d-arrivee",
    "n4-fin": "#/niveau-4/bravo"
  };
  var ECRANS_CONUM = ["choix", "preparation", "resultats"];
  var CLE_SESSION = "cycle-initiation.session";

  function ecranDeLaRoute(hash) {
    for (var nom in ROUTES) if (ROUTES[nom] === hash) return nom;
    return null;
  }

  function aller(nom, remplacer) {
    var hash = ROUTES[nom];
    if (!hash) return;
    if (location.hash === hash) { rendre(); return; }
    if (remplacer) location.replace(location.pathname + location.search + hash);
    else location.hash = hash;
  }

  function ecranParDefaut() {
    if (etat.prenom) return "bienvenue";
    return seanceDuPoste() ? "choix" : "preparation";
  }

  function rendre() {
    var nom = ecranDeLaRoute(location.hash);
    if (!nom) { aller(ecranParDefaut(), true); return; }
    // Parcours usager sans personne au poste : retour au choix de la personne.
    if (ECRANS_CONUM.indexOf(nom) < 0 && !etat.prenom) { aller(ecranParDefaut(), true); return; }
    afficher(nom);
  }

  window.addEventListener("hashchange", rendre);

  function afficher(nom) {
    var conum = ECRANS_CONUM.indexOf(nom) >= 0;
    var limbo = nom === "limbo-souris" || nom === "limbo-clavier";
    etat.ecran = nom;
    if (!conum) {
      etat.ecranUsager = nom;
      if (limbo) etat.phaseLimbo = nom === "limbo-clavier" ? "clavier" : "souris";
      if (nom === "clavier") etat.phaseLimbo = "clavier";
      // Un écran de niveau (reprise, retour du CoNum) fixe l'atelier du jour.
      var niveauEcran = niveauDeLEcran(nom);
      if (niveauEcran) etat.niveau = niveauEcran;
      if (nom === "n2-fin") etat.niveau = 2;
      if (nom === "n3-fin") etat.niveau = 3;
      if (nom === "n4-fin") etat.niveau = 4;
      noterEtape(nom);
    }
    $$(".ecran").forEach(function (el) {
      el.classList.toggle("actif", el.getAttribute("data-ecran") === nom);
    });
    $("#ecran-limbo").classList.toggle("visible", limbo);
    $("#ecran-limbo").setAttribute("aria-hidden", limbo ? "false" : "true");
    if (limbo) preparerLimbo();

    // Accès CoNum : un seul bouton (menu) ; sur Limbo, il se place dans la barre du haut.
    fermerMenuConum();
    document.body.classList.toggle("sur-limbo", limbo);
    $$(".conum-item[data-aller]").forEach(function (b) {
      b.classList.toggle("actif", b.getAttribute("data-aller") === nom);
    });
    $("#btn-retour-atelier").hidden = !(conum && etat.prenom);
    var niv = NIVEAUX[etat.niveau];
    $("#entete-atelier").textContent = conum ? "Espace CoNum"
      : (etat.prenom && niv ? "Atelier " + etat.niveau + " · " + niv.titre.charAt(0).toUpperCase() + niv.titre.slice(1) : "");

    if (nom === "choix") construireChoix();
    if (nom === "resultats") construireResultats();
    if (nom === "preparation") construireEcranCode();
    if (nom === "bienvenue") construireBienvenue();
    if (nom === "formulaire") $("#champ-prenom").focus();
    if (/^n[234]-/.test(nom) && window.CycleN2) window.CycleN2.afficher(nom);
    window.scrollTo(0, 0);
  }

  document.addEventListener("click", function (e) {
    var cible = e.target.closest("[data-aller]");
    if (cible) aller(cible.getAttribute("data-aller"));
  });

  /* ---------- Menu CoNum (un seul bouton) ---------- */
  function retourAtelier() { aller(etat.ecranUsager || "bienvenue"); }
  $("#btn-retour-atelier").addEventListener("click", retourAtelier);

  function ouvrirMenuConum() {
    construireMenuConum();
    $("#conum-menu").hidden = false;
    $("#conum-bouton").setAttribute("aria-expanded", "true");
  }
  function fermerMenuConum() {
    $("#conum-menu").hidden = true;
    $("#conum-bouton").setAttribute("aria-expanded", "false");
  }
  $("#conum-bouton").addEventListener("click", function (e) {
    e.stopPropagation();
    if ($("#conum-menu").hidden) ouvrirMenuConum(); else fermerMenuConum();
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest("#conum")) fermerMenuConum();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") fermerMenuConum();
  });

  function construireMenuConum() {
    var texte = $("#texte-seance");
    var surFormulaire = etat.prenom && etat.ecranUsager === "formulaire";
    if (etat.prenom) {
      texte.innerHTML = "Au poste : <strong>" + echapper(etat.prenom) + "</strong> · atelier " + etat.niveau +
        " · écran « " + echapper(libelleEcran(etat.ecranUsager || "bienvenue")) + " ».";
    } else {
      texte.textContent = "Personne n'est au poste pour l'instant.";
    }
    // Atelier du jour : le CoNum peut le changer pour la personne au poste.
    $("#conum-niveaux").hidden = !etat.prenom;
    $$(".conum-niveau").forEach(function (b) {
      b.classList.toggle("actif", Number(b.getAttribute("data-niveau")) === etat.niveau);
    });
    // Formulaire bloqué : le CoNum peut le terminer avec ce qui est rempli.
    $("#btn-terminer-quand-meme").hidden = !(surFormulaire && etat.essais >= 1);
    majTexteEnvoi();
  }

  $$(".conum-niveau").forEach(function (b) {
    b.addEventListener("click", function () {
      etat.niveau = Number(b.getAttribute("data-niveau"));
      fermerMenuConum();
      aller("bienvenue");
    });
  });

  /* ---------- Code de séance et choix du prénom ---------- */
  /* « groupe « Mardi matin », niveau 1, jusqu'à 23:59 » ou « code du mois : 2 groupes, jusqu'au 31/12 ». */
  function descriptionSeance(s) {
    if (s.mode === "mois") {
      var n = s.groupes.length;
      var fin = new Date(new Date(s.expire_at).getTime() - 1);
      return "code du mois : " + (n === 1 ? "groupe « " + s.groupes[0].libelle + " »" : n + " groupes") +
        ", jusqu'au " + fin.toLocaleDateString("fr-FR");
    }
    return "groupe « " + s.groupe + " », niveau " + s.niveau + ", jusqu'à " + heureLisible(s.expire_at);
  }

  function construireEcranCode() {
    var s = seanceDuPoste();
    var texte = $("#texte-seance-poste");
    texte.textContent = s
      ? "Poste ouvert (" + descriptionSeance(s) + "). Pour un autre code, saisissez-le ci-dessous."
      : "Ouvrez le fichier lanceur posé sur le bureau, ou saisissez le code affiché dans Outil Stats, rubrique « Cycle d'initiation ».";
    if (ouvertureEnCours) return; // message « Connexion… » en cours : on le laisse
    var msg = $("#message-code");
    msg.className = "message";
    msg.textContent = "";
    $("#champ-code").value = "";
    $("#champ-code").focus();
  }

  $("#form-code").addEventListener("submit", function (e) {
    e.preventDefault();
    ouvrirSeance($("#champ-code").value);
  });

  var ouvertureEnCours = false;

  function ouvrirSeance(code) {
    var msg = $("#message-code");
    var bouton = $("#btn-ouvrir-seance");
    code = String(code || "").toUpperCase().replace(/[\s-]/g, "");
    if (code.length !== 6) {
      msg.className = "message erreur";
      msg.textContent = "Le code compte 6 caractères (lettres et chiffres).";
      return;
    }
    msg.className = "message";
    msg.textContent = "Connexion à Outil Stats… (jusqu'à une minute si le serveur se réveille)";
    bouton.disabled = true;
    ouvertureEnCours = true;
    appelApi("POST", "/cycle/poste/ouvrir", null, { code: code })
      .then(function (rep) {
        if (!rep.ok) {
          msg.className = "message erreur";
          msg.textContent = rep.corps && rep.corps.error ? rep.corps.error : "Code refusé.";
          return;
        }
        ecrire(CLE_SEANCE, rep.corps);
        // Un autre code (autres groupes) : la personne et le groupe de l'onglet ne sont plus valables.
        oublierPersonne();
        choisirGroupe(null);
        aller("choix");
      })
      .catch(function () {
        msg.className = "message erreur";
        msg.textContent = "Outil Stats ne répond pas. Vérifiez la connexion internet puis réessayez.";
      })
      .then(function () { bouton.disabled = false; ouvertureEnCours = false; });
  }

  /* Groupe choisi dans cet onglet (code du mois avec plusieurs groupes). */
  var CLE_GROUPE = "cycle-initiation.groupe";

  function choisirGroupe(id) {
    try {
      if (id === null) sessionStorage.removeItem(CLE_GROUPE);
      else sessionStorage.setItem(CLE_GROUPE, String(id));
    } catch (e) { /* ignoré */ }
  }

  /* Groupe affiché : le seul, ou celui choisi dans l'onglet ; null s'il faut d'abord choisir. */
  function groupeCourant(s) {
    if (s.groupes.length === 1) return s.groupes[0];
    var id = null;
    try { id = sessionStorage.getItem(CLE_GROUPE); } catch (e) { /* ignoré */ }
    for (var i = 0; i < s.groupes.length; i++) if (String(s.groupes[i].id) === id) return s.groupes[i];
    return null;
  }

  function construireChoix() {
    var grille = $("#grille-prenoms");
    var s = seanceDuPoste();
    grille.innerHTML = "";
    if (!s) { aller("preparation", true); return; }
    var groupe = groupeCourant(s);
    $("#btn-changer-groupe").hidden = !groupe || s.groupes.length < 2;
    if (!s.groupes.length) {
      $("#titre-choix").textContent = "Qui est devant ce poste ?";
      grille.innerHTML = "<p>Aucun groupe avec des usagers. Ajoutez les prénoms dans Outil Stats, puis revenez ici.</p>";
      relireSeance();
      return;
    }
    if (!groupe) {
      $("#titre-choix").textContent = "Quel est votre groupe ?";
      s.groupes.forEach(function (g) {
        var b = document.createElement("button");
        b.className = "bouton";
        b.appendChild(document.createTextNode(g.libelle));
        var info = document.createElement("small");
        info.className = "avancement";
        info.textContent = g.usagers.length + " personne" + (g.usagers.length > 1 ? "s" : "");
        b.appendChild(info);
        b.addEventListener("click", function () { choisirGroupe(g.id); construireChoix(); });
        grille.appendChild(b);
      });
      relireSeance();
      return;
    }
    $("#titre-choix").textContent = "Qui est devant ce poste ?";
    if (!groupe.usagers.length) {
      grille.innerHTML = "<p>Aucun usager dans ce groupe. Ajoutez les prénoms dans Outil Stats, puis revenez ici.</p>";
    }
    groupe.usagers.forEach(function (u) {
      var n = niveauDuJour(u);
      var av = avancement(u, n);
      var b = document.createElement("button");
      b.className = "bouton" + (av.termine ? " fait" : "");
      b.appendChild(document.createTextNode(u.prenom));
      var info = document.createElement("small");
      info.className = "avancement";
      info.textContent = av.termine ? "✓ Atelier " + n + " terminé"
        : av.faites ? "Atelier " + n + " : " + av.faites + " étape" + (av.faites > 1 ? "s" : "") + " sur " + av.total
        : n > 1 ? "Atelier " + n + " à commencer"
        : "Pas encore commencé";
      b.appendChild(info);
      b.addEventListener("click", function () { demarrer(u); });
      grille.appendChild(b);
    });
    relireSeance();
  }

  $("#btn-changer-groupe").addEventListener("click", function () {
    choisirGroupe(null);
    construireChoix();
  });

  /* Empreinte de ce qui s'affiche au choix : groupes, prénoms et avancement reçu. */
  function empreinteChoix(s) {
    return JSON.stringify((s.groupes || []).map(function (g) {
      return [g.id, g.usagers.map(function (u) { return [u.id, (u.etapes || []).length]; })];
    }));
  }

  /* Prénoms à jour (un usager ajouté en cours de séance), sans bloquer l'écran. */
  function relireSeance() {
    var s = seanceDuPoste();
    if (!s) return;
    appelApi("GET", "/cycle/poste/seance", s.jeton).then(function (rep) {
      // Code fermé par le CoNum (ou nouveau code ouvert) : le poste redemande un code.
      if (rep.statut === 401) {
        ecrire(CLE_SEANCE, null);
        if (etat.ecran === "choix") aller("preparation", true);
        return;
      }
      if (!rep.ok) return;
      ecrire(CLE_SEANCE, rep.corps);
      var nouvelle = seanceDuPoste();
      if (nouvelle && empreinteChoix(s) !== empreinteChoix(nouvelle) && etat.ecran === "choix") construireChoix();
    }).catch(function () { /* hors ligne : la liste gardée suffit */ });
  }

  function libelleEcran(ecran) {
    if (ecran === "fin" || /^n[234]-fin$/.test(ecran)) return "Bravo";
    for (var n in NIVEAUX) {
      var e = NIVEAUX[n].etapes.filter(function (x) { return x.ecran === ecran; })[0];
      if (e) return e.libelle;
    }
    return ecran;
  }

  /* Prépare l'app pour une personne (choix du CoNum ou rechargement de l'onglet). */
  function installerPersonne(usager) {
    var prenom = usager.prenom;
    etat.usager = usager;
    etat.prenom = prenom;
    etat.niveau = niveauDuJour(usager);
    if (window.CycleN2) window.CycleN2.reinitialiser();
    etat.phaseLimbo = "souris";
    etat.ecranUsager = null;
    etat.essais = 0;
    etat.premierOk = {};
    $$(".prenom-courant").forEach(function (el) { el.textContent = prenom; });
    viderLimbo();
    reinitialiserFormulaire();
  }

  function demarrer(usager) {
    installerPersonne(usager);
    try { sessionStorage.setItem(CLE_SESSION, String(usager.id)); } catch (e) { /* ignoré */ }
    aller("bienvenue");
  }

  function oublierPersonne() {
    etat.usager = null;
    etat.prenom = null;
    etat.ecranUsager = null;
    try { sessionStorage.removeItem(CLE_SESSION); } catch (e) { /* ignoré */ }
  }

  /* ---------- Bienvenue : tient compte de l'avancement ---------- */
  function construireBienvenue() {
    var niveau = etat.niveau || 1;
    var av = avancement(etat.usager, niveau);
    var enCours = !av.termine && av.derniere && av.derniere.ecran !== "bienvenue";
    etat.reprise = enCours ? av.derniere.ecran : null;
    // Atelier du jour terminé : on peut enchaîner avec le suivant, s'il est construit.
    var suivant = av.termine && NIVEAUX_DISPONIBLES.indexOf(niveau + 1) >= 0 ? niveau + 1 : null;
    etat.suivant = suivant;

    var texte = $("#texte-bienvenue");
    if (av.termine && !PROCHAINS[niveau]) {
      texte.innerHTML = "Bon retour ! Vous avez terminé les 4 ateliers du cycle.<br>Bravo pour tout ce chemin !";
    } else if (av.termine) {
      texte.innerHTML = "Bon retour ! Vous avez terminé l'atelier " + niveau + ".<br>Prochain atelier : " + PROCHAINS[niveau] + ".";
      if (suivant) texte.innerHTML += "<br>Vous pouvez le commencer maintenant.";
    } else if (enCours) {
      texte.innerHTML = "Bon retour ! Vous aviez commencé l'atelier " + niveau + ".<br>On reprend où vous en étiez ?";
    } else if (niveau === 1) {
      texte.innerHTML = "Bienvenue au cycle d'initiation.<br>En 4 ateliers, vous allez apprendre à utiliser un ordinateur, pas à pas.";
    } else {
      texte.innerHTML = "Aujourd'hui, atelier " + niveau + " : " + NIVEAUX[niveau].titre + ".";
    }

    $$(".cycle-etape").forEach(function (li) {
      var n = Number(li.getAttribute("data-niveau"));
      var badge = li.querySelector(".badge");
      li.classList.remove("aujourdhui", "termine");
      badge.classList.remove("bientot");
      badge.hidden = true;
      var termine = NIVEAUX[n] ? avancement(etat.usager, n).termine : false;
      if (n === niveau) {
        if (termine) { li.classList.add("termine"); badge.textContent = "✓ Terminé"; }
        else { li.classList.add("aujourdhui"); badge.textContent = enCours ? "En cours" : "Aujourd'hui"; }
        badge.hidden = false;
      } else if (termine) {
        li.classList.add("termine");
        badge.textContent = "✓ Terminé";
        badge.hidden = false;
      } else if (n === niveau + 1 && av.termine) {
        badge.textContent = suivant ? "Prochain" : "Bientôt";
        badge.classList.toggle("bientot", !suivant);
        badge.hidden = false;
      }
    });

    var reprise = $("#btn-reprendre");
    var commencer = $("#btn-commencer");
    reprise.hidden = !enCours && !suivant;
    if (enCours) reprise.textContent = "Reprendre où j'en étais : " + libelleEcran(etat.reprise);
    if (suivant) reprise.textContent = "Commencer l'atelier " + suivant + " : " + NIVEAUX[suivant].titre;
    commencer.textContent = av.termine ? "Refaire l'atelier " + niveau : enCours ? "Recommencer depuis le début" : "Commencer";
    commencer.classList.toggle("bouton-grand", !enCours && !av.termine);
    commencer.classList.toggle("bouton-secondaire", enCours || av.termine);
  }

  // Bouton principal : reprendre l'atelier commencé, ou passer à l'atelier suivant quand celui du
  // jour est terminé.
  function reprendre() {
    if (etat.suivant) { etat.niveau = etat.suivant; commencerAtelier(); return; }
    if (etat.reprise) aller(etat.reprise);
  }

  // « Commencer », « Recommencer depuis le début » ou « Refaire l'atelier » : on repart à zéro,
  // au premier écran de l'atelier du jour.
  $("#btn-commencer").addEventListener("click", function () { commencerAtelier(); });

  function commencerAtelier() {
    etat.essais = 0;
    etat.premierOk = {};
    etat.phaseLimbo = "souris";
    viderLimbo();
    reinitialiserFormulaire();
    if (window.CycleN2) window.CycleN2.reinitialiser();
    aller(NIVEAUX[etat.niveau || 1].etapes[1].ecran);
  }

  /* ---------- Écran souris : la zone s'allume ---------- */
  var minuteurs = {};
  function allumer(zone, duree) {
    $$(".zone-" + zone + ", .carte-" + zone).forEach(function (el) { el.classList.add("actif"); });
    clearTimeout(minuteurs[zone]);
    if (duree) minuteurs[zone] = setTimeout(function () { eteindre(zone); }, duree);
  }
  function eteindre(zone) {
    $$(".zone-" + zone + ", .carte-" + zone).forEach(function (el) { el.classList.remove("actif"); });
  }
  var ZONE_PAR_BOUTON = { 0: "gauche", 1: "molette", 2: "droit" };

  document.addEventListener("mousedown", function (e) {
    if (etat.ecran !== "souris") return;
    var zone = ZONE_PAR_BOUTON[e.button];
    if (!zone) return;
    if (e.button === 1) e.preventDefault(); // pas de défilement automatique au clic molette
    allumer(zone);
  });
  document.addEventListener("mouseup", function (e) {
    if (etat.ecran !== "souris") return;
    var zone = ZONE_PAR_BOUTON[e.button];
    if (zone) allumer(zone, 450);
  });
  document.addEventListener("contextmenu", function (e) {
    if (etat.ecran === "souris") e.preventDefault();
  });
  document.addEventListener("dblclick", function () {
    if (etat.ecran !== "souris") return;
    var bulle = $(".bulle-double");
    bulle.classList.add("actif");
    clearTimeout(minuteurs.double);
    minuteurs.double = setTimeout(function () { bulle.classList.remove("actif"); }, 1000);
  });
  window.addEventListener("wheel", function () {
    if (etat.ecran === "souris") allumer("molette", 500);
  }, { passive: true });

  /* ---------- Limbo : chargé une fois, gardé en pause pendant l'écran clavier ---------- */
  function viderLimbo() { $("#cadre-limbo").innerHTML = ""; }

  /* Appelée par afficher() sur les routes d'exercices : crée l'iframe une seule fois
     (elle reste chargée, donc en pause, pendant l'écran clavier). */
  function preparerLimbo() {
    var cadre = $("#cadre-limbo");
    if (!cadre.querySelector("iframe")) {
      var iframe = document.createElement("iframe");
      iframe.src = URL_LIMBO;
      iframe.title = "Exercices Limbo";
      iframe.allow = "accelerometer; gyroscope; autoplay; fullscreen";
      cadre.appendChild(iframe);
    }
    var clavier = etat.phaseLimbo === "clavier";
    $("#titre-limbo").textContent = clavier ? "Exercices du clavier" : "Exercices de la souris";
    $("#btn-clavier").hidden = clavier;
    $("#btn-terminer-limbo").hidden = !clavier;
    var iframe2 = cadre.querySelector("iframe");
    if (iframe2) iframe2.focus();
  }

  $("#btn-lancer-exercices").addEventListener("click", function () { aller("limbo-souris"); });
  $("#btn-reprendre").addEventListener("click", reprendre);
  $("#btn-clavier").addEventListener("click", function () { aller("clavier"); });
  $("#btn-reprendre-limbo").addEventListener("click", function () { aller("limbo-clavier"); });
  $("#btn-terminer-limbo").addEventListener("click", function () { aller("formulaire"); });

  /* ---------- Formulaire « Mon point de départ » ---------- */
  function construireCapacites() {
    var corps = $("#lignes-capacites");
    corps.innerHTML = "";
    CAPACITES.forEach(function (texte, i) {
      var tr = document.createElement("tr");
      tr.setAttribute("data-ligne", String(i));
      var th = document.createElement("td");
      th.textContent = texte;
      tr.appendChild(th);
      NIVEAUX_CAPACITE.forEach(function (niveau) {
        var td = document.createElement("td");
        var input = document.createElement("input");
        input.type = "radio";
        input.name = "capacite-" + i;
        input.value = niveau;
        input.setAttribute("aria-label", texte + " : " + niveau);
        td.appendChild(input);
        tr.appendChild(td);
      });
      corps.appendChild(tr);
    });
  }

  function reinitialiserFormulaire() {
    $("#formulaire").reset();
    construireCapacites();
    $$(".bloc").forEach(function (b) { b.classList.remove("erreur"); });
    var msg = $("#message-formulaire");
    msg.className = "message";
    msg.innerHTML = "";
    $("#btn-terminer-quand-meme").hidden = true;
  }

  function lireFormulaire() {
    var capacites = CAPACITES.map(function (_, i) {
      var coche = document.querySelector('input[name="capacite-' + i + '"]:checked');
      return coche ? coche.value : null;
    });
    return {
      prenomTape: $("#champ-prenom").value.trim(),
      capacites: capacites,
      equipement: $$('input[name="equipement"]:checked').map(function (c) { return c.value; }),
      priorite: $("#choix-priorite").value
    };
  }

  function verifier(donnees) {
    var problemes = {};
    if (!donnees.prenomTape) problemes.prenom = "Écrivez votre prénom (A).";
    else if (normaliser(donnees.prenomTape) !== normaliser(etat.prenom)) problemes.prenom = "Vérifiez votre prénom (A).";
    var manquantes = donnees.capacites.filter(function (c) { return !c; }).length;
    if (manquantes) problemes.capacites = "Répondez à chaque ligne (B) : il en reste " + manquantes + ".";
    if (!donnees.equipement.length) problemes.equipement = "Cochez au moins une case (C).";
    if (!donnees.priorite) problemes.priorite = "Faites un choix dans la liste (D).";
    return problemes;
  }

  function marquerErreurs(problemes, donnees) {
    $$(".bloc").forEach(function (b) {
      b.classList.toggle("erreur", !!problemes[b.getAttribute("data-geste")]);
    });
    $$("#lignes-capacites tr").forEach(function (tr) {
      var i = Number(tr.getAttribute("data-ligne"));
      tr.classList.toggle("manque", !!problemes.capacites && !donnees.capacites[i]);
    });
  }

  $("#formulaire").addEventListener("submit", function (e) {
    e.preventDefault();
    etat.essais += 1;
    var donnees = lireFormulaire();
    var problemes = verifier(donnees);
    GESTES.forEach(function (g) {
      if (!problemes[g.id] && etat.premierOk[g.id] === undefined) etat.premierOk[g.id] = etat.essais;
    });
    var liste = Object.keys(problemes).map(function (k) { return problemes[k]; });
    marquerErreurs(problemes, donnees);
    var msg = $("#message-formulaire");
    if (liste.length) {
      msg.className = "message erreur";
      msg.innerHTML = "Il manque encore quelque chose :<ul><li>" + liste.join("</li><li>") + "</li></ul>";
      return;
    }
    terminer(donnees);
  });

  $("#btn-terminer-quand-meme").addEventListener("click", function () {
    terminer(lireFormulaire());
  });

  function statutGeste(id) {
    var essai = etat.premierOk[id];
    if (essai === undefined) return "non";
    return essai === 1 ? "premier" : "aide";
  }

  function terminer(donnees) {
    var gestes = {};
    GESTES.forEach(function (g) { gestes[g.id] = statutGeste(g.id); });
    var resultat = {
      prenom: etat.prenom,
      date: new Date().toISOString(),
      prenomTape: donnees.prenomTape,
      gestes: gestes,
      capacites: donnees.capacites,
      equipement: donnees.equipement,
      priorite: donnees.priorite
    };
    var resultats = lire(CLE_RESULTATS, []);
    resultats.push(resultat);
    ecrire(CLE_RESULTATS, resultats);
    // Copie dans le dossier local de l'usager, et envoi à Outil Stats.
    var d = dossierDe(etat.usager);
    var n1 = niveauDuDossier(d, 1);
    n1.resultat = resultat;
    n1.termineLe = resultat.date;
    enregistrerDossier(d);
    mettreEnFile("n1-point-de-depart", {
      statut: "fait",
      prenomTape: resultat.prenomTape,
      gestes: resultat.gestes,
      capacites: resultat.capacites,
      equipement: resultat.equipement,
      priorite: resultat.priorite
    });
    viderLimbo();
    // Remplace la route du formulaire : « Retour » ne le fait pas renvoyer une 2e fois.
    aller("fin", true);
  }

  /* ---------- Résultats (CoNum) ---------- */
  function echapper(t) {
    return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function heureLisible(iso) {
    try { return new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); }
    catch (e) { return iso; }
  }

  function dateLisible(iso) {
    try { return new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }); }
    catch (e) { return iso; }
  }

  /* ---------- Fin des niveaux 2 à 4 (appelée par niveau2.js, niveau3.js et niveau4.js) ---------- */
  function terminerNiveau(n, bilan) {
    var date = new Date().toISOString();
    var d = dossierDe(etat.usager);
    var niv = niveauDuDossier(d, n);
    niv.resultat = bilan;
    niv.termineLe = date;
    enregistrerDossier(d);
    var liste = lire(CLES_RESULTATS[n], []);
    liste.push({ prenom: etat.prenom, date: date, bilan: bilan });
    ecrire(CLES_RESULTATS[n], liste);
    mettreEnFile("n" + n + "-" + NIVEAUX[n].fin, bilan);
    aller(NIVEAUX[n].ecranFin, true);
  }

  var LIBELLES_CONTROLE_N2 = {
    retour: "Page précédente", favori: "Favori", dossier: "Créer un dossier", ranger: "Ranger un fichier"
  };
  var LIBELLES_MISSIONS_N2 = {
    creer: "Créer", ranger: "Ranger", renommer: "Renommer", corbeille: "Corbeille",
    selection: "Sélection (bonus)", affichage: "Affichage (bonus)", epingler: "Épingler (bonus)"
  };

  function cellulesStatuts(statuts, libelles) {
    return Object.keys(libelles).filter(function (k) { return statuts && statuts[k]; }).map(function (k) {
      return '<span class="statut-' + statuts[k] + '">' + echapper(libelles[k]) + " : " + echapper(LIBELLES_STATUT[statuts[k]]) + "</span>";
    }).join("<br>");
  }

  var LIBELLES_CONTROLE_N3 = {
    ecrire: "Écrire un mail", repondre: "Répondre", rechercher: "Rechercher", ranger: "Ranger un mail"
  };
  var LIBELLES_MISSIONS_N3 = {
    recherche: "Recherche", dossier: "Créer un dossier", ranger: "Ranger", supprimer: "Supprimer",
    deconnexion: "Se déconnecter", etoile: "Étoile (bonus)", vider: "Vider la corbeille (bonus)"
  };

  var LIBELLES_CONTROLE_N4 = {
    partage: "Info très partagée", code: "Code reçu par SMS", sources: "Plusieurs sources",
    photo: "Photo", officiel: "Site officiel", sms: "SMS à juger"
  };
  var LIBELLES_MISSIONS_N4 = {
    ameli: "Faux remboursement", livraison: "Faux frais de livraison", banque: "Fausse banque", cadeau: "Faux cadeau"
  };

  function construireResultatsN2() {
    construireResultatsNiveau(CLE_RESULTATS_N2, "#tableau-resultats-n2", LIBELLES_CONTROLE_N2, LIBELLES_MISSIONS_N2);
    construireResultatsNiveau(CLE_RESULTATS_N3, "#tableau-resultats-n3", LIBELLES_CONTROLE_N3, LIBELLES_MISSIONS_N3);
    construireResultatsNiveau(CLE_RESULTATS_N4, "#tableau-resultats-n4", LIBELLES_CONTROLE_N4, LIBELLES_MISSIONS_N4,
      "Arnaques signalées", true);
  }

  /* titreMissions : en-tête de la colonne des missions ; capacites : colonne « Point d'arrivée »
     (questionnaire de fin, niveau 4). */
  function construireResultatsNiveau(cle, selecteur, libellesControle, libellesMissions, titreMissions, capacites) {
    var liste = lire(cle, []);
    var zone = $(selecteur);
    if (!liste.length) { zone.innerHTML = "<p>Aucun résultat pour l'instant.</p>"; return; }
    var html = '<table class="tableau"><thead><tr><th>Prénom</th><th>Date</th><th>Petit contrôle</th><th>' +
      echapper(titreMissions || "Missions") + "</th><th>Exercices (du premier coup)</th>" +
      (capacites ? "<th>Point d'arrivée : je me sens capable de…</th>" : "") + "</tr></thead><tbody>";
    liste.forEach(function (r) {
      var b = r.bilan || {};
      var exercices = Object.keys(b.exercices || {}).map(function (k) {
        var e = b.exercices[k];
        return echapper(k) + " : " + e.reussis + "/" + e.total;
      }).join("<br>");
      html += "<tr><td>" + echapper(r.prenom) + "</td><td>" + echapper(dateLisible(r.date)) + "</td>" +
        "<td><strong>" + b.reussis + "/" + b.total + "</strong><br>" + cellulesStatuts(b.controle, libellesControle) + "</td>" +
        "<td>" + cellulesStatuts(b.missions, libellesMissions) + "</td><td>" + exercices + "</td>" +
        (capacites ? "<td>" + (b.capacites || []).map(function (c, i) {
          return echapper(CAPACITES[i]) + " : <strong>" + echapper(c || "sans réponse") + "</strong>";
        }).join("<br>") + "</td>" : "") + "</tr>";
    });
    zone.innerHTML = html + "</tbody></table>";
  }

  function construireResultats() {
    construireResultatsN2();
    var resultats = lire(CLE_RESULTATS, []);
    var zone = $("#tableau-resultats");
    if (!resultats.length) { zone.innerHTML = "<p>Aucun résultat pour l'instant.</p>"; return; }
    var html = '<table class="tableau"><thead><tr><th>Prénom</th><th>Date</th>';
    GESTES.forEach(function (g) { html += "<th>" + echapper(g.libelle) + "</th>"; });
    html += "<th>Je me sens capable de…</th><th>Équipement</th><th>Priorité</th></tr></thead><tbody>";
    resultats.forEach(function (r) {
      html += "<tr><td>" + echapper(r.prenom) + "</td><td>" + echapper(dateLisible(r.date)) + "</td>";
      GESTES.forEach(function (g) {
        var s = r.gestes[g.id];
        html += '<td class="statut-' + s + '">' + echapper(LIBELLES_STATUT[s]) + "</td>";
      });
      html += "<td>" + r.capacites.map(function (c, i) {
        return echapper(CAPACITES[i]) + " : <strong>" + echapper(c || "sans réponse") + "</strong>";
      }).join("<br>") + "</td>";
      html += "<td>" + echapper(r.equipement.join(", ")) + "</td><td>" + echapper(r.priorite) + "</td></tr>";
    });
    zone.innerHTML = html + "</tbody></table>";
  }

  function csv(valeur) {
    var t = String(valeur == null ? "" : valeur);
    return /[";\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
  }

  $("#btn-telecharger").addEventListener("click", function () {
    var resultats = lire(CLE_RESULTATS, []);
    var entetes = ["Prénom", "Date", "Prénom tapé"]
      .concat(GESTES.map(function (g) { return g.libelle; }))
      .concat(CAPACITES)
      .concat(["Équipement", "Priorité"]);
    var lignes = [entetes.map(csv).join(";")];
    resultats.forEach(function (r) {
      lignes.push([r.prenom, dateLisible(r.date), r.prenomTape]
        .concat(GESTES.map(function (g) { return LIBELLES_STATUT[r.gestes[g.id]]; }))
        .concat(r.capacites.map(function (c) { return c || ""; }))
        .concat([r.equipement.join(", "), r.priorite])
        .map(csv).join(";"));
    });
    var blob = new Blob(["﻿" + lignes.join("\r\n")], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "cycle-initiation-niveau1-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });

  $("#btn-effacer-resultats").addEventListener("click", function () {
    if (window.confirm("Effacer tous les résultats enregistrés sur ce poste ?")) {
      ecrire(CLE_RESULTATS, []);
      ecrire(CLE_RESULTATS_N2, []);
      ecrire(CLE_RESULTATS_N3, []);
      ecrire(CLE_RESULTATS_N4, []);
      construireResultats();
    }
  });

  /* ---------- Liaison Outil Stats ---------- */

  /* Code ouvert sur ce poste, tant qu'il est valable (minuit pour un code d'un jour, fin du mois
     pour le code du mois). Une réponse d'avant le code du mois n'a pas de groupes : un seul. */
  function seanceDuPoste() {
    var s = lire(CLE_SEANCE, null);
    if (!s || !s.jeton || !Array.isArray(s.usagers)) return null;
    if (new Date(s.expire_at).getTime() <= Date.now()) return null;
    if (!Array.isArray(s.groupes)) s.groupes = [{ id: 0, libelle: s.groupe, usagers: s.usagers }];
    return s;
  }

  /* Niveau d'une étape d'après son nom (« n1-souris » → 1). */
  function niveauEtape(etape) {
    var m = /^n([1-4])-/.exec(etape);
    return m ? Number(m[1]) : undefined;
  }

  /* Appel à l'API ; résout { ok, statut, corps } ou rejette si le réseau ne répond pas. */
  function appelApi(methode, chemin, jeton, corps) {
    var entetes = { "Content-Type": "application/json" };
    if (jeton) entetes.Authorization = "Bearer " + jeton;
    return fetch(URL_API + chemin, {
      method: methode,
      headers: entetes,
      body: corps ? JSON.stringify(corps) : undefined,
      cache: "no-store"
    }).then(function (rep) {
      return rep.json().catch(function () { return null; }).then(function (json) {
        return { ok: rep.ok, statut: rep.status, corps: json };
      });
    });
  }

  function identifiantUnique() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var o = new Uint8Array(16);
    crypto.getRandomValues(o);
    o[6] = (o[6] & 0x0f) | 0x40;
    o[8] = (o[8] & 0x3f) | 0x80;
    var h = Array.prototype.map.call(o, function (b) { return (b + 0x100).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }

  /* Garde un résultat pour Outil Stats ; il part dès que possible. */
  function mettreEnFile(etape, donnees) {
    var s = seanceDuPoste();
    if (!s || !etat.usager) return;
    var file = lire(CLE_FILE, []);
    file.push({
      client_id: identifiantUnique(),
      jeton: s.jeton,
      usager_id: etat.usager.id,
      niveau: niveauEtape(etape),
      etape: etape,
      donnees: donnees,
      fait_at: new Date().toISOString()
    });
    ecrire(CLE_FILE, file);
    planifierEnvoi(1500);
  }

  var envoiEnCours = false;
  var minuteurEnvoi = null;

  function planifierEnvoi(delai) {
    clearTimeout(minuteurEnvoi);
    minuteurEnvoi = setTimeout(envoyer, delai);
  }

  function retirerDeLaFile(ids, refuses) {
    var file = lire(CLE_FILE, []);
    var gardes = [];
    var refusesListe = lire(CLE_REFUSES, []);
    file.forEach(function (r) {
      if (ids.indexOf(r.client_id) < 0) gardes.push(r);
      else if (refuses.indexOf(r.client_id) >= 0) refusesListe.push(r);
    });
    ecrire(CLE_FILE, gardes);
    if (refuses.length) ecrire(CLE_REFUSES, refusesListe);
  }

  /* Envoie la file, par séance et par paquets de 200. En cas d'échec réseau ou de serveur
     indisponible, tout reste en file et repart plus tard. */
  function envoyer() {
    if (envoiEnCours) return;
    var file = lire(CLE_FILE, []);
    if (!file.length) { majTexteEnvoi(); return; }
    envoiEnCours = true;
    var jeton = file[0].jeton;
    var paquet = file.filter(function (r) { return r.jeton === jeton; }).slice(0, 200);
    var corps = paquet.map(function (r) {
      var envoi = { client_id: r.client_id, usager_id: r.usager_id, etape: r.etape, donnees: r.donnees, fait_at: r.fait_at };
      var niveau = r.niveau || niveauEtape(r.etape);
      if (niveau) envoi.niveau = niveau;
      return envoi;
    });
    appelApi("POST", "/cycle/poste/resultats", jeton, { resultats: corps })
      .then(function (rep) {
        var ids = paquet.map(function (r) { return r.client_id; });
        if (rep.ok) {
          var refuses = rep.corps.refuses || [];
          retirerDeLaFile(rep.corps.acceptes.concat(refuses), refuses);
          return true;
        }
        // Code fermé ou trop ancien, ou données refusées : inutile de réessayer ce paquet.
        if (rep.statut === 401 || rep.statut === 400) {
          retirerDeLaFile(ids, ids);
          return true;
        }
        return false; // lecture seule (423), trop d'envois (429), serveur indisponible : plus tard
      })
      .catch(function () { return false; })
      .then(function (continuer) {
        envoiEnCours = false;
        majTexteEnvoi();
        if (continuer && lire(CLE_FILE, []).length) planifierEnvoi(200);
        else if (lire(CLE_FILE, []).length) planifierEnvoi(60000);
      });
  }

  function majTexteEnvoi() {
    var el = $("#texte-envoi");
    var attente = lire(CLE_FILE, []).length;
    var refuses = lire(CLE_REFUSES, []).length;
    var s = seanceDuPoste();
    var morceaux = [];
    morceaux.push(s ? "Poste ouvert : " + descriptionSeance(s) + "." : "Aucun code ouvert sur ce poste.");
    morceaux.push(attente ? attente + " résultat" + (attente > 1 ? "s" : "") + " en attente d'envoi." : "Tout est envoyé à Outil Stats.");
    if (refuses) morceaux.push(refuses + " refusé" + (refuses > 1 ? "s" : "") + " par Outil Stats (code fermé).");
    el.textContent = morceaux.join(" ");
  }

  window.addEventListener("online", function () { planifierEnvoi(500); });

  /* Session privée : fermer le navigateur efface ce qui n'est pas encore parti.
     Le navigateur demande alors confirmation (avec son propre message). */
  window.addEventListener("beforeunload", function (e) {
    if (!lire(CLE_FILE, []).length) return;
    envoyer();
    e.preventDefault();
    e.returnValue = "";
  });

  /* ---------- Démarrage ---------- */
  if (window.CycleN2) window.CycleN2.init({ aller: aller, envoyer: mettreEnFile, capacites: CAPACITES, terminer: function (bilan, niveau) { terminerNiveau(niveau || 2, bilan); } });
  reveillerServeur();
  construireCapacites();
  // Personne déjà au poste dans cet onglet (rechargement de la page) : on la garde.
  var personne = null;
  try { personne = sessionStorage.getItem(CLE_SESSION); } catch (e) { /* ignoré */ }
  var seanceOuverte = seanceDuPoste();
  if (personne && seanceOuverte) {
    seanceOuverte.usagers.forEach(function (u) { if (String(u.id) === personne) installerPersonne(u); });
  }
  // Lien avec le code (?code=K7P2QX) : ouverture directe, puis le code quitte l'adresse.
  var codeDansLien = new URLSearchParams(location.search).get("code");
  if (codeDansLien) {
    history.replaceState(null, "", location.pathname + location.hash);
    aller("preparation", true);
    ouvrirSeance(codeDansLien);
  } else {
    rendre();
  }
  planifierEnvoi(3000);
})();
