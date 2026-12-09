/* Cycle Initiation : maquette du niveau 1 (sans serveur).
   Les prénoms du groupe et les résultats restent dans le navigateur (localStorage). */
(function () {
  "use strict";

  var URL_LIMBO = "https://mon-annuaire-du-web.fr/limbo/";
  /* Serveur Outil Stats (Render) : il s'endort quand personne ne s'en sert.
     On l'appelle dès l'ouverture de l'app pour qu'il soit prêt à la fin de la séance. */
  var URL_REVEIL_SERVEUR = "https://pimms-stats-api.onrender.com/api/health";
  var CLE_PRENOMS = "cycle-initiation.prenoms";
  var CLE_RESULTATS = "cycle-initiation.resultats";
  /* Copie locale du suivi de chaque usager : il revient sur la même machine.
     Elle sera envoyée à Outil Stats quand la liaison existera (champ aSynchroniser). */
  var CLE_DOSSIERS = "cycle-initiation.dossiers";

  /* Étapes du niveau 1, dans l'ordre. */
  var ETAPES_N1 = [
    { id: "bienvenue", libelle: "Bienvenue" },
    { id: "souris", libelle: "La souris" },
    { id: "limbo-souris", libelle: "Exercices de la souris" },
    { id: "clavier", libelle: "Le clavier" },
    { id: "limbo-clavier", libelle: "Exercices du clavier" },
    { id: "formulaire", libelle: "Mon point de départ" }
  ];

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

  function dossierDe(prenom) {
    var d = lireDossiers()[prenom];
    return d || { prenom: prenom, creeLe: new Date().toISOString(), niveaux: { "1": { etapes: {} } } };
  }

  function enregistrerDossier(dossier) {
    var tous = lireDossiers();
    dossier.modifieLe = new Date().toISOString();
    dossier.aSynchroniser = true;
    tous[dossier.prenom] = dossier;
    ecrire(CLE_DOSSIERS, tous);
  }

  function noterEtape(idEtape) {
    if (!etat.prenom) return;
    var d = dossierDe(etat.prenom);
    var n1 = d.niveaux["1"];
    if (!n1.etapes[idEtape]) n1.etapes[idEtape] = new Date().toISOString();
    // Étape la plus avancée atteinte (sert à la reprise).
    ETAPES_N1.forEach(function (e) { if (n1.etapes[e.id]) n1.derniereEtape = e.id; });
    enregistrerDossier(d);
  }

  function avancementN1(prenom) {
    var d = lireDossiers()[prenom];
    if (!d) return { faites: 0, termine: false, derniere: null };
    var n1 = d.niveaux["1"];
    return {
      faites: ETAPES_N1.filter(function (e) { return n1.etapes[e.id]; }).length,
      termine: !!n1.termineLe,
      derniere: n1.derniereEtape || null
    };
  }

  /* ---------- Routes ----------
     Espace CoNum : #/conum/...  ·  Parcours usager : #/niveau-1/...
     La personne au poste est gardée pour l'onglet (sessionStorage) : un rechargement
     reste sur le même écran ; fermer l'onglet oblige à rechoisir la personne. */
  var ROUTES = {
    choix: "#/conum/qui-est-au-poste",
    preparation: "#/conum/liste-du-groupe",
    resultats: "#/conum/resultats",
    bienvenue: "#/niveau-1",
    souris: "#/niveau-1/souris",
    "limbo-souris": "#/niveau-1/exercices-souris",
    clavier: "#/niveau-1/clavier",
    "limbo-clavier": "#/niveau-1/exercices-clavier",
    formulaire: "#/niveau-1/point-de-depart",
    fin: "#/niveau-1/bravo"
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
    return lire(CLE_PRENOMS, []).length ? "choix" : "preparation";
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
      if (nom !== "fin") noterEtape(nom);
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

    if (nom === "choix") construireChoix();
    if (nom === "resultats") construireResultats();
    if (nom === "preparation") $("#liste-prenoms").value = lire(CLE_PRENOMS, []).join("\n");
    if (nom === "bienvenue") construireBienvenue();
    if (nom === "formulaire") $("#champ-prenom").focus();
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
      texte.innerHTML = "Au poste : <strong>" + echapper(etat.prenom) + "</strong> · écran « " +
        echapper(libelleEtape(etat.ecranUsager === "fin" ? "fin" : etat.ecranUsager || "bienvenue")) + " ».";
    } else {
      texte.textContent = "Personne n'est au poste pour l'instant.";
    }
    // Formulaire bloqué : le CoNum peut le terminer avec ce qui est rempli.
    $("#btn-terminer-quand-meme").hidden = !(surFormulaire && etat.essais >= 1);
  }

  /* ---------- Préparation et choix du prénom ---------- */
  $("#btn-enregistrer-liste").addEventListener("click", function () {
    var prenoms = $("#liste-prenoms").value.split("\n")
      .map(function (p) { return p.trim(); })
      .filter(function (p, i, tous) { return p && tous.indexOf(p) === i; });
    ecrire(CLE_PRENOMS, prenoms);
    aller(prenoms.length ? "choix" : "preparation");
  });

  function construireChoix() {
    var grille = $("#grille-prenoms");
    var prenoms = lire(CLE_PRENOMS, []);
    grille.innerHTML = "";
    if (!prenoms.length) {
      grille.innerHTML = "<p>Aucun prénom. Préparez d'abord la liste du groupe.</p>";
      return;
    }
    prenoms.forEach(function (p) {
      var av = avancementN1(p);
      var b = document.createElement("button");
      b.className = "bouton" + (av.termine ? " fait" : "");
      b.appendChild(document.createTextNode(p));
      var info = document.createElement("small");
      info.className = "avancement";
      info.textContent = av.termine ? "✓ Niveau 1 terminé"
        : av.faites ? "Niveau 1 : " + av.faites + " étape" + (av.faites > 1 ? "s" : "") + " sur " + ETAPES_N1.length
        : "Pas encore commencé";
      b.appendChild(info);
      b.addEventListener("click", function () { demarrer(p); });
      grille.appendChild(b);
    });
  }

  function libelleEtape(id) {
    if (id === "fin") return "Bravo";
    for (var i = 0; i < ETAPES_N1.length; i++) if (ETAPES_N1[i].id === id) return ETAPES_N1[i].libelle;
    return id;
  }

  /* Prépare l'app pour une personne (choix du CoNum ou rechargement de l'onglet). */
  function installerPersonne(prenom) {
    etat.prenom = prenom;
    etat.phaseLimbo = "souris";
    etat.ecranUsager = null;
    etat.essais = 0;
    etat.premierOk = {};
    $$(".prenom-courant").forEach(function (el) { el.textContent = prenom; });
    viderLimbo();
    reinitialiserFormulaire();
  }

  function demarrer(prenom) {
    installerPersonne(prenom);
    try { sessionStorage.setItem(CLE_SESSION, prenom); } catch (e) { /* ignoré */ }
    aller("bienvenue");
  }

  /* ---------- Bienvenue : tient compte de l'avancement ---------- */
  function construireBienvenue() {
    var av = avancementN1(etat.prenom);
    var enCours = !av.termine && av.derniere && av.derniere !== "bienvenue";
    etat.reprise = enCours ? av.derniere : null;

    var texte = $("#texte-bienvenue");
    if (av.termine) {
      texte.innerHTML = "Bon retour ! Vous avez terminé l'atelier 1.<br>Prochain atelier : internet et les dossiers.";
    } else if (enCours) {
      texte.innerHTML = "Bon retour ! Vous aviez commencé l'atelier 1.<br>On reprend où vous en étiez ?";
    } else {
      texte.innerHTML = "Bienvenue au cycle d'initiation.<br>En 4 ateliers, vous allez apprendre à utiliser un ordinateur, pas à pas.";
    }

    $$(".cycle-etape").forEach(function (li) {
      var n = li.getAttribute("data-niveau");
      var badge = li.querySelector(".badge");
      li.classList.remove("aujourdhui", "termine");
      badge.classList.remove("bientot");
      badge.hidden = true;
      if (n === "1") {
        if (av.termine) { li.classList.add("termine"); badge.textContent = "✓ Terminé"; }
        else { li.classList.add("aujourdhui"); badge.textContent = enCours ? "En cours" : "Aujourd'hui"; }
        badge.hidden = false;
      } else if (n === "2" && av.termine) {
        badge.textContent = "Bientôt";
        badge.classList.add("bientot");
        badge.hidden = false;
      }
    });

    var reprise = $("#btn-reprendre");
    var commencer = $("#btn-commencer");
    reprise.hidden = !enCours;
    if (enCours) reprise.textContent = "Reprendre où j'en étais : " + libelleEtape(etat.reprise);
    commencer.textContent = av.termine ? "Refaire l'atelier 1" : enCours ? "Recommencer depuis le début" : "Commencer";
    commencer.classList.toggle("bouton-grand", !enCours && !av.termine);
    commencer.classList.toggle("bouton-secondaire", enCours || av.termine);
  }

  function reprendre() { if (etat.reprise) aller(etat.reprise); }

  // « Commencer », « Recommencer depuis le début » ou « Refaire l'atelier 1 » : on repart à zéro
  // (la navigation vers la souris est faite par data-aller).
  $("#btn-commencer").addEventListener("click", function () {
    etat.essais = 0;
    etat.premierOk = {};
    etat.phaseLimbo = "souris";
    viderLimbo();
    reinitialiserFormulaire();
  });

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
    // Copie dans le dossier local de l'usager.
    var d = dossierDe(etat.prenom);
    d.niveaux["1"].resultat = resultat;
    d.niveaux["1"].termineLe = resultat.date;
    enregistrerDossier(d);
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

  function dateLisible(iso) {
    try { return new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }); }
    catch (e) { return iso; }
  }

  function construireResultats() {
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
      construireResultats();
    }
  });

  /* ---------- Démarrage ---------- */
  reveillerServeur();
  construireCapacites();
  // Personne déjà au poste dans cet onglet (rechargement de la page) : on la garde.
  var personne = null;
  try { personne = sessionStorage.getItem(CLE_SESSION); } catch (e) { /* ignoré */ }
  if (personne && lire(CLE_PRENOMS, []).indexOf(personne) >= 0) installerPersonne(personne);
  rendre();
})();
