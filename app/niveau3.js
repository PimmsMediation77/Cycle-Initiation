/* Cycle Initiation : niveau 3, les mails.
   Tout se passe dans une fausse messagerie simulée : rien n'est vraiment envoyé.
   S'appuie sur les outils du niveau 2 (window.CycleN2), chargé juste avant. */
(function () {
  "use strict";

  var N2 = window.CycleN2;
  if (!N2 || !N2.outils) return;
  var O = N2.outils;
  var $ = O.$, $$ = O.$$, el = O.el, melanger = O.melanger, normaliser = O.normaliser;
  var bilanExercice = O.bilanExercice, finExercice = O.finExercice, preparer = O.preparer;
  function api() { return O.api(); }

  /* Ordre et titres des écrans du niveau 3. */
  var SUITE = {
    "n3-courrier": "n3-adresse",
    "n3-adresse": "n3-creation",
    "n3-creation": "n3-boite",
    "n3-boite": "n3-ecrire",
    "n3-ecrire": "n3-pj",
    "n3-pj": "n3-repondre",
    "n3-repondre": "n3-missions",
    "n3-missions": "n3-controle"
  };
  var TITRES = {
    "n3-courrier": "À quoi sert un mail",
    "n3-adresse": "L'adresse mail",
    "n3-creation": "Créer une adresse",
    "n3-boite": "La boîte mail",
    "n3-ecrire": "Lire et écrire",
    "n3-pj": "La pièce jointe",
    "n3-repondre": "Répondre et transférer",
    "n3-missions": "Missions",
    "n3-controle": "Petit contrôle"
  };

  /* Adresses de l'exercice (domaine fictif « exemple.fr »). */
  var ADRESSE_ATELIER = "pimms77@exemple.fr";
  var ADRESSE_AMI = "ami@exemple.fr";
  var MOT_DE_PASSE = "Atelier77";

  /* Adresse de la personne au poste : prénom sans accent ni espace, puis « .atelier@exemple.fr ». */
  function adresseUsager() {
    var p = $(".prenom-courant");
    var prenom = normaliser(p ? p.textContent : "").replace(/[^a-z]/g, "");
    return (prenom || "moi") + ".atelier@exemple.fr";
  }

  function adresseValide(texte) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((texte || "").trim());
  }

  /* Même texte, sans accents, majuscules, tirets ni ponctuation finale. */
  function pareil(a, b) {
    function n(t) { return normaliser(t).replace(/[-'’]/g, " ").replace(/[.!?]+$/, "").replace(/\s+/g, " ").trim(); }
    return n(a) === n(b);
  }

  /* ------------------------------------------------------------------ */
  /* Fausse messagerie                                                    */
  /* ------------------------------------------------------------------ */

  var DOSSIERS = [
    { id: "reception", nom: "Boîte de réception", symbole: "📥" },
    { id: "suivis", nom: "Messages suivis", symbole: "⭐" },
    { id: "envoyes", nom: "Messages envoyés", symbole: "📤" },
    { id: "brouillons", nom: "Brouillons", symbole: "📝" },
    { id: "indesirables", nom: "Indésirables", symbole: "⚠️" },
    { id: "corbeille", nom: "Corbeille", symbole: "🗑️" }
  ];

  var FICHIERS_DU_PC = [
    { nom: "CV.pdf", taille: "84 Ko" },
    { nom: "photo-identite.jpg", taille: "1,2 Mo" },
    { nom: "attestation-caf.pdf", taille: "65 Ko" },
    { nom: "facture-electricite.pdf", taille: "120 Ko" }
  ];

  function messagesDeDepart(moi) {
    var liste = [
      { id: "colis", dossier: "reception", de: "Colis Express", adr: "suivi@colis-express.fr", objet: "Votre colis est en route",
        quand: "10:32", ordre: 100, lu: false,
        texte: "Bonjour,\n\nVotre colis n°123456789 est en route : il sera livré demain.\n\nMerci pour votre confiance.\nL'équipe Colis Express" },
      { id: "marie", dossier: "reception", de: "Marie Dupont", adr: "marie.dupont@exemple.fr", objet: "Photos du week-end",
        quand: "09:15", ordre: 99, lu: false, pj: [{ nom: "montagne.jpg", taille: "2,1 Mo" }],
        texte: "Bonjour !\n\nVoici une photo de notre week-end à la montagne.\n\nÀ bientôt,\nMarie" },
      { id: "promo", dossier: "reception", de: "MegaStore", adr: "promo@megastore-promo.fr", objet: "-50 % sur tout le magasin !",
        quand: "08:02", ordre: 98, lu: false,
        texte: "Prix fous, seulement aujourd'hui !\n\nPour ne plus recevoir nos offres, cliquez ici." },
      { id: "facture", dossier: "reception", de: "Ma Boutique", adr: "contact@maboutique.fr", objet: "Facture n°12345",
        quand: "Hier", ordre: 97, lu: true, pj: [{ nom: "facture_12345.pdf", taille: "150 Ko" }],
        texte: "Bonjour,\n\nVeuillez trouver ci-joint votre facture n°12345.\n\nCordialement,\nMa Boutique" },
      { id: "mutuelle", dossier: "reception", de: "Ma Mutuelle", adr: "contact@ma-mutuelle.fr", objet: "Votre relevé de remboursements",
        quand: "Hier", ordre: 96, lu: true, pj: [{ nom: "releve-decembre.pdf", taille: "98 Ko" }],
        texte: "Bonjour,\n\nVotre relevé de remboursements de décembre est disponible en pièce jointe.\n\nVotre mutuelle" },
      { id: "mairie", dossier: "reception", de: "Mairie", adr: "accueil@mairie.exemple.fr", objet: "Inscription à la médiathèque",
        quand: "8 déc.", ordre: 95, lu: true,
        texte: "Bonjour,\n\nVotre inscription à la médiathèque est validée. Votre carte vous attend à l'accueil.\n\nLe service culture" },
      { id: "pimms", dossier: "reception", de: "Pimms Médiation", adr: "ateliers@exemple.fr", objet: "Les ateliers numériques de décembre",
        quand: "5 déc.", ordre: 94, lu: true,
        texte: "Bonjour,\n\nVoici le programme des ateliers numériques de décembre : les mails, puis la sécurité.\n\nÀ bientôt !" },
      { id: "service", dossier: "reception", de: "Service Client", adr: "service@operateur.fr", objet: "Réponse à votre demande",
        quand: "3 déc.", ordre: 93, lu: true,
        texte: "Bonjour,\n\nNous avons bien reçu votre demande. Nous vous répondrons sous 48 heures.\n\nLe service client" },
      { id: "envoye1", dossier: "envoyes", de: "Moi", adr: moi, a: "accueil@mairie.exemple.fr", objet: "Demande d'acte de naissance",
        quand: "1 déc.", ordre: 50, lu: true,
        texte: "Bonjour,\n\nPourriez-vous m'envoyer une copie de mon acte de naissance ?\n\nMerci d'avance." },
      { id: "brouillon1", dossier: "brouillons", de: "Moi", adr: moi, a: "", objet: "Lettre pour le propriétaire",
        quand: "28 nov.", ordre: 40, lu: true, texte: "Bonjour Monsieur,\n\nJe vous écris au sujet du chauffage…" },
      { id: "spam", dossier: "indesirables", de: "Loterie", adr: "gagnant@gains-faciles.biz", objet: "Vous avez gagné 1 000 € !!!",
        quand: "2 déc.", ordre: 30, lu: false,
        texte: "Félicitations !!! Cliquez vite pour recevoir votre gain.\n\n(Un mail douteux : on en parle au prochain atelier.)" },
      { id: "vieux", dossier: "corbeille", de: "Newsletter", adr: "infos@boutique.fr", objet: "Nos dernières actualités",
        quand: "12 nov.", ordre: 20, lu: true, texte: "Découvrez nos nouveautés du mois." }
    ];
    liste.forEach(function (m) { m.pj = m.pj || []; m.etoile = false; });
    return liste;
  }

  /* Options : connexion (commencer déconnecté), rangement (déplacer, supprimer, dossiers),
     dossiersPerso (noms de dossiers déjà créés), messages (fonction(moi) qui donne d'autres
     messages de départ ; un message peut avoir un « lien », affiché comme un lien cliquable),
     signalement (bouton « ⚠️ Signaler » dans un message : le niveau décide de la suite). */
  function Messagerie(o) {
    o = o || {};
    var self = this;
    var moi = adresseUsager();
    var ecouteurs = [];
    var apresRendu = [];
    var compteur = 0;
    var ordre = 200;
    var etat = self.etat = {
      moi: moi,
      connecte: !o.connexion,
      etapeConnexion: "adresse",
      erreurConnexion: "",
      dossier: "reception",
      ouvert: null,
      recherche: "",
      perso: (o.dossiersPerso || []).map(function (nom) { compteur += 1; return { id: "perso-" + compteur, nom: nom }; }),
      messages: (o.messages || messagesDeDepart)(moi).map(function (m) {
        m.pj = m.pj || []; m.etoile = !!m.etoile; return m;
      }),
      redaction: null,
      menuCompte: false,
      menuDeplacer: false,
      creation: false,
      ouvrir: null,
      telecharges: [],
      corbeilleVidee: false
    };
    var rangement = o.rangement !== false;

    self.ecouter = function (fn) { ecouteurs.push(fn); };
    self.apresRendu = function (fn) { apresRendu.push(fn); };
    function signaler(evt) { ecouteurs.slice().forEach(function (fn) { fn(evt, self); }); }

    /* ---------- Squelette ---------- */
    var champRecherche = el("input", { type: "search", class: "mx-recherche", placeholder: "Rechercher dans les messages", "aria-label": "Rechercher dans les messages", autocomplete: "off" });
    var boutonCompte = el("button", { type: "button", class: "mx-compte", title: "Votre compte", text: moi.charAt(0).toUpperCase() });
    var haut = el("div", { class: "mx-haut" }, [
      el("span", { class: "mx-marque" }, [el("span", { class: "mx-logo", "aria-hidden": "true", text: "✉" }), "Ma messagerie"]),
      el("form", { class: "mx-recherche-form", role: "search" }, [el("span", { "aria-hidden": "true", text: "🔍" }), champRecherche,
        el("button", { type: "button", class: "mx-effacer-recherche", title: "Effacer la recherche", text: "✕" })]),
      el("span", { class: "mx-icones", "aria-hidden": "true" }, [el("span", { text: "?" }), el("span", { text: "⚙" })]),
      boutonCompte
    ]);
    var volet = el("aside", { class: "mx-volet" });
    var principal = el("div", { class: "mx-principal" });
    var redaction = el("div", { class: "mx-redaction", hidden: true });
    var fenetreOuvrir = el("div", { class: "mx-modale", hidden: true });
    var menuCompte = el("div", { class: "mx-menu-compte", hidden: true });
    var connexion = el("div", { class: "mx-connexion", hidden: true });
    var toast = el("div", { class: "mx-toast", role: "status", hidden: true });
    var racine = el("div", { class: "mx" }, [haut, el("div", { class: "mx-corps" }, [volet, principal]),
      redaction, fenetreOuvrir, menuCompte, connexion, toast]);
    self.element = racine;

    var minuteurToast = null;
    function annoncer(texte) {
      toast.textContent = texte;
      toast.hidden = false;
      clearTimeout(minuteurToast);
      minuteurToast = setTimeout(function () { toast.hidden = true; }, 3500);
    }

    /* ---------- Recherche d'informations ---------- */
    self.message = function (id) { return etat.messages.filter(function (m) { return m.id === id; })[0] || null; };
    self.dossierNomme = function (nom) {
      return etat.perso.filter(function (d) { return pareil(d.nom, nom); })[0] || null;
    };
    self.envoyes = function () { return etat.messages.filter(function (m) { return m.dossier === "envoyes"; }); };
    function nomDossier(id) {
      var d = DOSSIERS.concat(etat.perso).filter(function (x) { return x.id === id; })[0];
      return d ? d.nom : id;
    }
    function listeVisible() {
      var r = normaliser(etat.recherche);
      var liste = etat.messages.filter(function (m) {
        if (r) return m.dossier !== "corbeille" && normaliser([m.de, m.adr, m.a, m.objet, m.texte].join(" ")).indexOf(r) >= 0;
        if (etat.dossier === "suivis") return m.etoile && m.dossier !== "corbeille";
        return m.dossier === etat.dossier;
      });
      return liste.sort(function (a, b) { return b.ordre - a.ordre; });
    }

    /* ---------- Affichage ---------- */
    function rendre() {
      rendreVolet();
      rendrePrincipal();
      rendreConnexion();
      menuCompte.hidden = !etat.menuCompte || !etat.connecte;
      if (!menuCompte.hidden) {
        menuCompte.innerHTML = "";
        menuCompte.appendChild(el("span", { class: "mx-avatar grand", text: moi.charAt(0).toUpperCase() }));
        menuCompte.appendChild(el("strong", { text: moi }));
        menuCompte.appendChild(el("button", { type: "button", class: "mx-deconnexion", text: "↪ Déconnexion" }));
      }
      apresRendu.forEach(function (fn) { fn(); });
    }

    function rendreVolet() {
      volet.innerHTML = "";
      volet.appendChild(el("button", { type: "button", class: "mx-nouveau", text: "✏️ Nouveau message" }));
      var nonLus = etat.messages.filter(function (m) { return m.dossier === "reception" && !m.lu; }).length;
      DOSSIERS.forEach(function (d) {
        var actif = !etat.recherche && etat.dossier === d.id;
        volet.appendChild(el("button", { type: "button", class: "mx-dossier" + (actif ? " actif" : ""), "data-id": d.id }, [
          el("span", { "aria-hidden": "true", text: d.symbole }),
          el("span", { class: "mx-dossier-nom", text: d.nom }),
          d.id === "reception" && nonLus ? el("span", { class: "mx-nombre", text: String(nonLus) }) : null
        ]));
      });
      if (rangement || etat.perso.length) {
        volet.appendChild(el("div", { class: "mx-titre-dossiers" }, [
          el("span", { text: "Dossiers" }),
          rangement ? el("button", { type: "button", class: "mx-creer-dossier", title: "Nouveau dossier", text: "+" }) : null
        ]));
        etat.perso.forEach(function (d) {
          var actif = !etat.recherche && etat.dossier === d.id;
          volet.appendChild(el("button", { type: "button", class: "mx-dossier" + (actif ? " actif" : ""), "data-id": d.id }, [
            el("span", { "aria-hidden": "true", text: "📁" }), el("span", { class: "mx-dossier-nom", text: d.nom })
          ]));
        });
        if (etat.creation) {
          var champ = el("input", { type: "text", class: "mx-nom-dossier", placeholder: "Nom du dossier", "aria-label": "Nom du nouveau dossier" });
          volet.appendChild(el("div", { class: "mx-creation" }, [champ,
            el("button", { type: "button", class: "mx-creer-ok", text: "Créer" })]));
          setTimeout(function () { champ.focus(); }, 0);
        }
      }
    }

    function ligneMessage(m) {
      return el("div", { class: "mx-msg" + (m.lu ? "" : " non-lu"), "data-id": m.id, role: "button", tabindex: "0" }, [
        el("button", { type: "button", class: "mx-etoile" + (m.etoile ? " active" : ""), "data-id": m.id, title: "Suivre ce message", text: m.etoile ? "★" : "☆" }),
        el("span", { class: "mx-de", text: m.dossier === "envoyes" || m.dossier === "brouillons" ? "À : " + (m.a || "(personne)") : m.de }),
        el("span", { class: "mx-objet" }, [el("strong", { text: m.objet || "(sans objet)" }),
          el("span", { class: "mx-extrait", text: " – " + m.texte.replace(/\s+/g, " ").slice(0, 60) })]),
        m.pj.length ? el("span", { class: "mx-trombone-liste", title: "Pièce jointe", text: "📎" }) : null,
        el("span", { class: "mx-quand", text: m.quand })
      ]);
    }

    function rendrePrincipal() {
      principal.innerHTML = "";
      var m = etat.ouvert ? self.message(etat.ouvert) : null;
      if (m) { rendreLecture(m); return; }
      var titre = etat.recherche ? "Résultats de recherche : « " + etat.recherche + " »" : nomDossier(etat.dossier);
      var outils = el("div", { class: "mx-outils" }, [el("strong", { text: titre })]);
      if (rangement && !etat.recherche && etat.dossier === "corbeille") {
        outils.appendChild(el("button", { type: "button", class: "mx-bouton mx-vider", text: "Vider la corbeille" }));
      }
      principal.appendChild(outils);
      var liste = listeVisible();
      var bloc = el("div", { class: "mx-liste" });
      if (!liste.length) bloc.appendChild(el("p", { class: "mx-vide", text: etat.recherche ? "Aucun message trouvé." : "Aucun message ici." }));
      liste.forEach(function (x) { bloc.appendChild(ligneMessage(x)); });
      principal.appendChild(bloc);
    }

    function rendreLecture(m) {
      var barre = el("div", { class: "mx-outils" }, [
        el("button", { type: "button", class: "mx-bouton mx-retour", title: "Revenir à la liste", text: "← Retour" })
      ]);
      if (rangement) {
        var deplacer = el("div", { class: "mx-deplacer-zone" }, [
          el("button", { type: "button", class: "mx-bouton mx-deplacer", text: "📁 Déplacer vers ▾" })
        ]);
        if (etat.menuDeplacer) {
          var menu = el("div", { class: "mx-menu-deplacer" }, [el("span", { class: "mx-menu-titre", text: "Déplacer vers :" })]);
          DOSSIERS.filter(function (d) { return d.id !== "suivis" && d.id !== "envoyes" && d.id !== "brouillons" && d.id !== m.dossier; })
            .concat(etat.perso.filter(function (d) { return d.id !== m.dossier; }))
            .forEach(function (d) { menu.appendChild(el("button", { type: "button", class: "mx-vers", "data-id": d.id, text: d.nom })); });
          deplacer.appendChild(menu);
        }
        barre.appendChild(deplacer);
        barre.appendChild(el("button", { type: "button", class: "mx-bouton mx-supprimer", title: "Supprimer", text: "🗑 Supprimer" }));
      }
      if (o.signalement && m.dossier !== "envoyes" && m.dossier !== "brouillons") {
        barre.appendChild(el("button", { type: "button", class: "mx-bouton mx-signaler", "data-id": m.id,
          title: "Signaler ce message comme une arnaque", text: "⚠️ Signaler" }));
      }
      barre.appendChild(el("button", { type: "button", class: "mx-bouton mx-etoile" + (m.etoile ? " active" : ""), "data-id": m.id, text: m.etoile ? "★ Suivi" : "☆ Suivre" }));
      principal.appendChild(barre);
      var envoye = m.dossier === "envoyes" || m.dossier === "brouillons";
      var lecture = el("article", { class: "mx-lecture" }, [
        el("h3", { class: "mx-lecture-objet" }, [m.objet || "(sans objet)", " ", el("span", { class: "mx-etiquette", text: nomDossier(m.dossier) })]),
        el("div", { class: "mx-lecture-de" }, [
          el("span", { class: "mx-avatar", text: m.de.charAt(0).toUpperCase() }),
          el("span", { class: "mx-expediteur" }, [el("strong", { text: m.de }), " ", el("span", { class: "mx-adresse", text: "<" + m.adr + ">" }),
            el("br"), el("span", { class: "mx-a", text: envoye ? "à " + (m.a || "(personne)") : "à moi" })]),
          el("span", { class: "mx-quand", text: m.quand })
        ]),
        el("div", { class: "mx-lecture-texte", text: m.texte })
      ]);
      if (m.lien) {
        lecture.appendChild(el("p", { class: "mx-lecture-lien" }, [
          el("button", { type: "button", class: "mx-lien", "data-id": m.id, text: m.lien })
        ]));
      }
      if (m.pj.length) {
        var pjs = el("div", { class: "mx-pjs" });
        m.pj.forEach(function (p) {
          pjs.appendChild(el("div", { class: "mx-pj" }, [
            el("span", { class: "mx-pj-icone", "aria-hidden": "true", text: /\.(jpg|png)$/i.test(p.nom) ? "🖼️" : "📕" }),
            el("span", {}, [el("strong", { text: p.nom }), el("br"), el("span", { class: "mx-adresse", text: p.taille })]),
            el("button", { type: "button", class: "mx-bouton mx-telecharger", "data-nom": p.nom, title: "Télécharger", text: "⬇ Télécharger" })
          ]));
        });
        lecture.appendChild(pjs);
      }
      if (!envoye) {
        lecture.appendChild(el("div", { class: "mx-reponses" }, [
          el("button", { type: "button", class: "mx-bouton mx-repondre", text: "↩ Répondre" }),
          el("button", { type: "button", class: "mx-bouton mx-transferer", text: "↪ Transférer" })
        ]));
      }
      principal.appendChild(lecture);
    }

    function rendreConnexion() {
      connexion.hidden = etat.connecte;
      if (etat.connecte) return;
      connexion.innerHTML = "";
      var carte = el("div", { class: "mx-carte-connexion" }, [
        el("span", { class: "mx-logo grand", "aria-hidden": "true", text: "✉" }),
        el("h3", { text: etat.etapeConnexion === "adresse" ? "Connexion" : "Bienvenue" }),
        el("p", { text: etat.etapeConnexion === "adresse" ? "Accéder à Ma messagerie" : etat.adresseSaisie })
      ]);
      var champ;
      if (etat.etapeConnexion === "adresse") {
        champ = el("input", { type: "text", class: "mx-champ-connexion", "data-champ": "adresse", placeholder: "Adresse e-mail", "aria-label": "Adresse e-mail", autocomplete: "off" });
        carte.appendChild(champ);
      } else {
        champ = el("input", { type: "password", class: "mx-champ-connexion", "data-champ": "mdp", placeholder: "Saisissez votre mot de passe", "aria-label": "Mot de passe", autocomplete: "off" });
        carte.appendChild(el("div", { class: "mx-mdp" }, [champ,
          el("button", { type: "button", class: "mx-oeil", title: "Afficher le mot de passe", text: "👁" })]));
      }
      carte.appendChild(el("p", { class: "mx-erreur", role: "alert", text: etat.erreurConnexion }));
      carte.appendChild(el("div", { class: "mx-actions-connexion" }, [
        el("span", { class: "mx-oubli", text: etat.etapeConnexion === "adresse" ? "Adresse e-mail oubliée ?" : "Mot de passe oublié ?" }),
        el("button", { type: "button", class: "mx-suivant", text: "Suivant" })
      ]));
      carte.appendChild(el("p", { class: "mx-aide-connexion", text: "Pour l'exercice : adresse " + moi + " · mot de passe " + MOT_DE_PASSE }));
      connexion.appendChild(carte);
      setTimeout(function () { if (champ.isConnected) champ.focus(); }, 0);
    }

    function rendreRedaction() {
      var r = etat.redaction;
      redaction.hidden = !r || r.cachee;
      if (!r) { redaction.innerHTML = ""; return; }
      redaction.innerHTML = "";
      var titres = { nouveau: "Nouveau message", repondre: "Répondre", transferer: "Transférer" };
      function ligne(libelle, champ, extra) {
        var input = el("input", { type: "text", class: "mx-champ", "data-champ": champ, "aria-label": libelle, autocomplete: "off" });
        input.value = r[champ] || "";
        return el("label", { class: "mx-ligne" }, [el("span", { class: "mx-ligne-nom", text: libelle }), input, extra || null]);
      }
      redaction.appendChild(el("div", { class: "mx-redaction-haut" }, [
        el("strong", { text: titres[r.mode] }),
        el("button", { type: "button", class: "mx-fermer", title: "Fermer (le message est gardé)", text: "✕" })
      ]));
      redaction.appendChild(ligne("À", "a", el("button", { type: "button", class: "mx-cc", title: "Ajouter des personnes en copie", text: "Cc Cci" })));
      if (r.voirCc) {
        redaction.appendChild(ligne("Cc", "cc"));
        redaction.appendChild(el("p", { class: "mx-note", text: "Cc : une copie à une autre personne. Cci : une copie cachée, les autres ne voient pas cette personne." }));
      }
      redaction.appendChild(ligne("Objet", "objet"));
      var zone = el("textarea", { class: "mx-champ mx-texte", "data-champ": "texte", "aria-label": "Texte du message", rows: "6" });
      zone.value = r.texte || "";
      redaction.appendChild(zone);
      if (r.citation) redaction.appendChild(el("div", { class: "mx-citation", text: r.citation }));
      var pjs = el("div", { class: "mx-pjs" });
      r.pj.forEach(function (p) {
        pjs.appendChild(el("div", { class: "mx-pj petit" }, [
          el("span", { "aria-hidden": "true", text: /\.(jpg|png)$/i.test(p.nom) ? "🖼️" : "📕" }),
          el("strong", { text: p.nom }), el("span", { class: "mx-adresse", text: p.taille }),
          el("button", { type: "button", class: "mx-retirer", "data-nom": p.nom, title: "Retirer", text: "✕" })
        ]));
      });
      redaction.appendChild(pjs);
      redaction.appendChild(el("div", { class: "mx-redaction-bas" }, [
        el("button", { type: "button", class: "mx-envoyer", text: "Envoyer" }),
        el("button", { type: "button", class: "mx-trombone", title: "Joindre un fichier", text: "📎" }),
        el("span", { class: "mx-espace" }),
        el("button", { type: "button", class: "mx-jeter", title: "Supprimer ce message", text: "🗑" })
      ]));
      apresRendu.forEach(function (fn) { fn(); });
    }

    function rendreOuvrir() {
      fenetreOuvrir.hidden = !etat.ouvrir;
      fenetreOuvrir.innerHTML = "";
      if (!etat.ouvrir) return;
      var liste = el("div", { class: "mx-fichiers" });
      FICHIERS_DU_PC.forEach(function (f) {
        liste.appendChild(el("button", { type: "button", class: "mx-fichier" + (etat.ouvrir.choix === f.nom ? " choisi" : ""), "data-nom": f.nom }, [
          el("span", { "aria-hidden": "true", text: /\.jpg$/.test(f.nom) ? "🖼️" : "📕" }), el("span", { text: f.nom }), el("span", { class: "mx-adresse", text: f.taille })
        ]));
      });
      fenetreOuvrir.appendChild(el("div", { class: "mx-fenetre-ouvrir" }, [
        el("div", { class: "mx-redaction-haut" }, [el("strong", { text: "Ouvrir" }),
          el("button", { type: "button", class: "mx-ouvrir-annuler", title: "Fermer", text: "✕" })]),
        el("div", { class: "mx-chemin", text: "Ce PC › Documents" }),
        liste,
        el("div", { class: "mx-redaction-bas" }, [
          el("span", { class: "mx-adresse", text: "Nom du fichier : " + (etat.ouvrir.choix || "") }),
          el("span", { class: "mx-espace" }),
          el("button", { type: "button", class: "mx-bouton mx-ouvrir-annuler", text: "Annuler" }),
          el("button", { type: "button", class: "mx-envoyer mx-ouvrir-ok", text: "Ouvrir" })
        ])
      ]));
      apresRendu.forEach(function (fn) { fn(); });
    }

    /* ---------- Actions (aussi appelées par les consignes « passées ») ---------- */
    self.ouvrirDossier = function (id) {
      etat.dossier = id; etat.ouvert = null; etat.recherche = ""; champRecherche.value = "";
      etat.menuDeplacer = false;
      rendre();
      signaler({ type: "dossier", id: id });
    };
    self.ouvrirMessage = function (id) {
      var m = self.message(id);
      if (!m) return;
      m.lu = true; etat.ouvert = id; etat.menuDeplacer = false;
      rendre();
      signaler({ type: "ouvrir", id: id });
    };
    self.retour = function () {
      etat.ouvert = null; etat.menuDeplacer = false;
      rendre();
      signaler({ type: "retour" });
    };
    self.rechercher = function (texte) {
      etat.recherche = texte; etat.ouvert = null;
      if (champRecherche.value !== texte) champRecherche.value = texte;
      rendreVolet(); rendrePrincipal(); apresRendu.forEach(function (fn) { fn(); });
      signaler({ type: "recherche", texte: texte });
    };
    self.nouveau = function () {
      if (etat.redaction && etat.redaction.mode === "nouveau") etat.redaction.cachee = false;
      else etat.redaction = { mode: "nouveau", a: "", cc: "", objet: "", texte: "", pj: [] };
      rendreRedaction();
      var a = $('[data-champ="a"]', redaction);
      if (a) a.focus();
      signaler({ type: "nouveau" });
    };
    self.repondre = function () {
      var m = self.message(etat.ouvert);
      if (!m) return;
      etat.redaction = { mode: "repondre", source: m.id, a: m.adr, cc: "", objet: /^re\s?:/i.test(m.objet) ? m.objet : "Re : " + m.objet,
        texte: "", pj: [], citation: "Le " + m.quand + ", " + m.de + " a écrit :\n" + m.texte };
      rendreRedaction();
      var t = $('[data-champ="texte"]', redaction);
      if (t) t.focus();
      signaler({ type: "repondre", id: m.id });
    };
    self.transferer = function () {
      var m = self.message(etat.ouvert);
      if (!m) return;
      etat.redaction = { mode: "transferer", source: m.id, a: "", cc: "", objet: "Fwd : " + m.objet, texte: "",
        pj: m.pj.map(function (p) { return { nom: p.nom, taille: p.taille }; }),
        citation: "---------- Message transféré ----------\nDe : " + m.de + " <" + m.adr + ">\nObjet : " + m.objet + "\n\n" + m.texte };
      rendreRedaction();
      var a = $('[data-champ="a"]', redaction);
      if (a) a.focus();
      signaler({ type: "transferer", id: m.id });
    };
    self.remplir = function (champ, valeur) {
      if (!etat.redaction) self.nouveau();
      etat.redaction[champ] = valeur;
      var input = $('[data-champ="' + champ + '"]', redaction);
      if (input) input.value = valeur;
      signaler({ type: "champ", champ: champ, valeur: valeur });
    };
    self.fermerRedaction = function () {
      if (!etat.redaction) return;
      etat.redaction.cachee = true;
      rendreRedaction();
      signaler({ type: "fermer" });
    };
    self.jeter = function () {
      etat.redaction = null;
      rendreRedaction();
      annoncer("Message supprimé.");
      signaler({ type: "jeter" });
    };
    self.envoyer = function () {
      var r = etat.redaction;
      if (!r) return;
      var adresses = (r.a || "").split(/[,;]/).map(function (x) { return x.trim(); }).filter(Boolean);
      if (!adresses.length || !adresses.every(adresseValide)) {
        annoncer(adresses.length ? "L'adresse du destinataire n'est pas valide : vérifiez-la." : "Ajoutez au moins un destinataire (champ « À »).");
        signaler({ type: "refus" });
        return;
      }
      ordre += 1;
      var m = { id: "envoi-" + ordre, dossier: "envoyes", de: "Moi", adr: moi, a: adresses.join(", "), objet: r.objet || "",
        texte: (r.texte || "") + (r.citation ? "\n\n" + r.citation : ""), quand: "À l'instant", ordre: ordre, lu: true, etoile: false,
        pj: r.pj.slice(), mode: r.mode, source: r.source || null };
      etat.messages.push(m);
      etat.redaction = null;
      rendreRedaction();
      rendre();
      annoncer("✓ Message envoyé.");
      signaler({ type: "envoyer", id: m.id, message: m });
    };
    self.voirCc = function () {
      if (!etat.redaction) return;
      etat.redaction.voirCc = true;
      rendreRedaction();
      signaler({ type: "cc" });
    };
    self.trombone = function () {
      if (!etat.redaction) return;
      etat.ouvrir = { choix: null };
      rendreOuvrir();
      signaler({ type: "trombone" });
    };
    self.choisirFichier = function (nom) {
      if (!etat.ouvrir) return;
      etat.ouvrir.choix = nom;
      rendreOuvrir();
    };
    self.joindre = function (nom) {
      if (!etat.redaction) return;
      var f = FICHIERS_DU_PC.filter(function (x) { return x.nom === nom; })[0];
      if (!f) return;
      if (!etat.redaction.pj.some(function (p) { return p.nom === nom; })) etat.redaction.pj.push({ nom: f.nom, taille: f.taille });
      etat.ouvrir = null;
      rendreOuvrir();
      rendreRedaction();
      signaler({ type: "joindre", nom: nom });
    };
    self.fermerOuvrir = function () { etat.ouvrir = null; rendreOuvrir(); };
    self.retirer = function (nom) {
      if (!etat.redaction) return;
      etat.redaction.pj = etat.redaction.pj.filter(function (p) { return p.nom !== nom; });
      rendreRedaction();
      signaler({ type: "retirer", nom: nom });
    };
    self.telecharger = function (nom) {
      etat.telecharges.push(nom);
      annoncer("⬇ « " + nom + " » est enregistré dans le dossier Téléchargements.");
      signaler({ type: "telecharger", nom: nom });
    };
    self.basculerEtoile = function (id) {
      var m = self.message(id);
      if (!m) return;
      m.etoile = !m.etoile;
      rendre();
      signaler({ type: "etoile", id: id, etoile: m.etoile });
    };
    self.supprimer = function (id) {
      var m = self.message(id);
      if (!m) return;
      if (m.dossier === "corbeille") { annoncer("Ce message est déjà dans la corbeille."); return; }
      m.dossier = "corbeille"; etat.ouvert = null; etat.menuDeplacer = false;
      rendre();
      annoncer("Message mis à la corbeille.");
      signaler({ type: "supprimer", id: id });
    };
    self.annoncer = annoncer;
    self.deplacer = function (id, dossierId) {
      var m = self.message(id);
      if (!m) return;
      m.dossier = dossierId; etat.menuDeplacer = false; etat.ouvert = null;
      rendre();
      annoncer("Message déplacé dans « " + nomDossier(dossierId) + " ».");
      signaler({ type: "deplacer", id: id, dossier: dossierId });
    };
    self.creerDossier = function (nom) {
      nom = (nom || "").trim();
      if (!nom) return;
      if (self.dossierNomme(nom)) { annoncer("Ce dossier existe déjà."); return; }
      compteur += 1;
      var d = { id: "perso-" + compteur, nom: nom };
      etat.perso.push(d);
      etat.creation = false;
      rendre();
      annoncer("Dossier « " + nom + " » créé.");
      signaler({ type: "creerDossier", id: d.id, nom: nom });
    };
    self.viderCorbeille = function () {
      etat.messages = etat.messages.filter(function (m) { return m.dossier !== "corbeille"; });
      etat.corbeilleVidee = true;
      rendre();
      annoncer("La corbeille est vide.");
      signaler({ type: "vider" });
    };
    self.saisirAdresse = function (valeur) {
      if (normaliser(valeur) !== normaliser(moi)) {
        etat.erreurConnexion = "Adresse inconnue : vérifiez l'adresse (sans espace, avec @).";
        rendreConnexion();
        signaler({ type: "refus" });
        return;
      }
      etat.adresseSaisie = moi; etat.etapeConnexion = "mdp"; etat.erreurConnexion = "";
      rendreConnexion();
      signaler({ type: "adresse" });
    };
    self.saisirMotDePasse = function (valeur) {
      if (valeur !== MOT_DE_PASSE) {
        etat.erreurConnexion = "Mot de passe incorrect. Attention aux majuscules.";
        rendreConnexion();
        signaler({ type: "refus" });
        return;
      }
      etat.connecte = true; etat.erreurConnexion = ""; etat.dossier = "reception"; etat.ouvert = null;
      rendre();
      signaler({ type: "connexion" });
    };
    self.deconnecter = function () {
      etat.connecte = false; etat.menuCompte = false; etat.etapeConnexion = "adresse"; etat.redaction = null; etat.ouvrir = null;
      rendreRedaction(); rendreOuvrir(); rendre();
      signaler({ type: "deconnexion" });
    };

    /* ---------- Souris et clavier ---------- */
    // Chaque clic est d'abord signalé tel quel (les consignes « cliquez sur… » s'en servent).
    racine.addEventListener("click", function (ev) { signaler({ type: "clic", el: ev.target }); }, true);
    racine.addEventListener("contextmenu", function (ev) { ev.preventDefault(); });

    racine.addEventListener("click", function (ev) {
      var t = ev.target;
      var b;
      if (t.closest(".mx-recherche-form") && !t.closest(".mx-effacer-recherche")) return;
      if (!t.closest(".mx-compte, .mx-menu-compte") && etat.menuCompte) { etat.menuCompte = false; menuCompte.hidden = true; }
      if ((b = t.closest(".mx-effacer-recherche"))) { self.rechercher(""); return; }
      if ((b = t.closest(".mx-compte"))) { etat.menuCompte = !etat.menuCompte; rendre(); signaler({ type: "compte" }); return; }
      if ((b = t.closest(".mx-deconnexion"))) { self.deconnecter(); return; }
      if ((b = t.closest(".mx-suivant"))) {
        var champ = $(".mx-champ-connexion", connexion);
        if (etat.etapeConnexion === "adresse") self.saisirAdresse(champ.value); else self.saisirMotDePasse(champ.value);
        return;
      }
      if ((b = t.closest(".mx-oeil"))) {
        var mdp = $('[data-champ="mdp"]', connexion);
        mdp.type = mdp.type === "password" ? "text" : "password";
        return;
      }
      if ((b = t.closest(".mx-nouveau"))) { self.nouveau(); return; }
      if ((b = t.closest(".mx-creer-dossier"))) { etat.creation = true; rendreVolet(); apresRendu.forEach(function (fn) { fn(); }); return; }
      if ((b = t.closest(".mx-creer-ok"))) { self.creerDossier($(".mx-nom-dossier", volet).value); return; }
      if ((b = t.closest(".mx-dossier"))) { self.ouvrirDossier(b.getAttribute("data-id")); return; }
      if ((b = t.closest(".mx-etoile"))) { self.basculerEtoile(b.getAttribute("data-id")); return; }
      if ((b = t.closest(".mx-msg"))) { self.ouvrirMessage(b.getAttribute("data-id")); return; }
      if ((b = t.closest(".mx-retour"))) { self.retour(); return; }
      if ((b = t.closest(".mx-deplacer"))) { etat.menuDeplacer = !etat.menuDeplacer; rendrePrincipal(); apresRendu.forEach(function (fn) { fn(); }); return; }
      if ((b = t.closest(".mx-vers"))) { self.deplacer(etat.ouvert, b.getAttribute("data-id")); return; }
      if ((b = t.closest(".mx-supprimer"))) { self.supprimer(etat.ouvert); return; }
      if ((b = t.closest(".mx-signaler"))) { signaler({ type: "signalement", id: b.getAttribute("data-id") }); return; }
      if ((b = t.closest(".mx-lien"))) { signaler({ type: "lien", id: b.getAttribute("data-id") }); return; }
      if ((b = t.closest(".mx-vider"))) { self.viderCorbeille(); return; }
      if ((b = t.closest(".mx-telecharger"))) { self.telecharger(b.getAttribute("data-nom")); return; }
      if ((b = t.closest(".mx-repondre"))) { self.repondre(); return; }
      if ((b = t.closest(".mx-transferer"))) { self.transferer(); return; }
      if ((b = t.closest(".mx-fermer"))) { self.fermerRedaction(); return; }
      if ((b = t.closest(".mx-cc"))) { ev.preventDefault(); self.voirCc(); return; }
      if ((b = t.closest(".mx-envoyer.mx-ouvrir-ok"))) {
        if (etat.ouvrir && etat.ouvrir.choix) self.joindre(etat.ouvrir.choix); else annoncer("Choisissez d'abord un fichier.");
        return;
      }
      if ((b = t.closest(".mx-ouvrir-annuler"))) { self.fermerOuvrir(); return; }
      if ((b = t.closest(".mx-fichier"))) { self.choisirFichier(b.getAttribute("data-nom")); return; }
      if ((b = t.closest(".mx-envoyer"))) { self.envoyer(); return; }
      if ((b = t.closest(".mx-trombone"))) { self.trombone(); return; }
      if ((b = t.closest(".mx-retirer"))) { self.retirer(b.getAttribute("data-nom")); return; }
      if ((b = t.closest(".mx-jeter"))) { self.jeter(); return; }
    });

    racine.addEventListener("dblclick", function (ev) {
      var f = ev.target.closest(".mx-fichier");
      if (f) self.joindre(f.getAttribute("data-nom"));
    });

    racine.addEventListener("input", function (ev) {
      var t = ev.target;
      if (t === champRecherche) { self.rechercher(t.value); return; }
      if (t.closest(".mx-redaction") && t.hasAttribute("data-champ") && etat.redaction) {
        var champ = t.getAttribute("data-champ");
        etat.redaction[champ] = t.value;
        signaler({ type: "champ", champ: champ, valeur: t.value });
      }
    });

    racine.addEventListener("keydown", function (ev) {
      var t = ev.target;
      if (ev.key === "Enter" && t.classList.contains("mx-champ-connexion")) {
        ev.preventDefault();
        if (etat.etapeConnexion === "adresse") self.saisirAdresse(t.value); else self.saisirMotDePasse(t.value);
      } else if (ev.key === "Enter" && t.classList.contains("mx-nom-dossier")) {
        ev.preventDefault();
        self.creerDossier(t.value);
      } else if (ev.key === "Escape" && t.classList.contains("mx-nom-dossier")) {
        etat.creation = false; rendreVolet();
      } else if (ev.key === "Enter" && t === champRecherche) {
        ev.preventDefault();
      } else if (ev.key === "Enter" && t.classList.contains("mx-msg")) {
        self.ouvrirMessage(t.getAttribute("data-id"));
      }
    });
    $(".mx-recherche-form", racine).addEventListener("submit", function (ev) { ev.preventDefault(); });

    rendre();
  }

  /* ------------------------------------------------------------------ */
  /* Consignes dans la messagerie                                         */
  /* ------------------------------------------------------------------ */

  var CONSTRUCTEURS = {};
  /* Retour à une consigne précédente : { ecran, depart, statuts }. */
  var reprise = null;

  /* Fabrique de tests pour les consignes. */
  function clic(sel) { return function (e) { return e.type === "clic" && !!e.el.closest(sel); }; }
  function evenement(type, test) { return function (e, mx) { return e.type === type && (!test || test(e, mx)); }; }

  /* Clics qui ne comptent jamais comme une erreur (saisie, choix d'un fichier, menus). */
  var CLICS_NEUTRES = "input, textarea, label, .mx-fichier, .mx-compte, .mx-deplacer, .mx-cc, .mx-oeil, .mx-recherche-form, .mx-creer-dossier, .mx-menu-compte, .mx-retour";

  /* Une consigne à la fois, dans une messagerie qui fonctionne vraiment. Chaque étape :
     { texte, ok(evenement, mx), faire(mx) pour « passer », indice (sélecteur), explication }. */
  function parcours(o) {
    var ecran = o.ecran;
    var mx = o.mx;
    var i = 0;
    var erreurs = 0;
    var statuts = [];
    var attente = false;
    var rejeu = false;
    var indiceActif = false;

    if (reprise && reprise.ecran === ecran) {
      rejeu = true;
      for (; i < reprise.depart; i++) { if (o.etapes[i].faire) o.etapes[i].faire(mx); }
      rejeu = false;
      statuts = reprise.statuts.slice(0, reprise.depart);
    }
    reprise = null;

    function etape() { return o.etapes[i]; }

    function boutonPas(texte, action) {
      var b = el("button", { type: "button", class: "bouton bouton-secondaire bouton-petit", text: texte });
      b.addEventListener("click", action);
      return b;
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

    function poserIndice() {
      $$(".n2-indice", o.scene).forEach(function (x) { x.classList.remove("n2-indice"); });
      if (!indiceActif || i >= o.etapes.length) return;
      var sel = etape().indice;
      var c = sel ? $(sel, o.scene) : null;
      if (c) c.classList.add("n2-indice");
    }
    mx.apresRendu(poserIndice);

    function suivante() {
      i += 1;
      erreurs = 0;
      indiceActif = false;
      poserIndice();
      if (i >= o.etapes.length) { o.fin(bilanExercice(statuts)); return; }
      afficher();
    }

    function reussite() {
      attente = true;
      indiceActif = false;
      poserIndice();
      statuts.push(erreurs === 0 ? "premier" : "aide");
      var e = etape();
      afficher("✓ " + (e.explication || "Bravo !"), "ok");
      setTimeout(function () {
        if (!o.scene.isConnected) return; // écran reconstruit entre-temps
        attente = false;
        suivante();
      }, e.explication ? 2600 : 1100);
    }

    var derniereErreur = 0;
    function erreur() {
      // Un même geste peut arriver deux fois (clic sur « Suivant » puis refus) : une seule erreur.
      if (Date.now() - derniereErreur < 300) return;
      derniereErreur = Date.now();
      erreurs += 1;
      var e = etape();
      if (erreurs >= 2) {
        indiceActif = true;
        poserIndice();
        afficher(e.aide ? "Aide : " + e.aide : "Ce n'est pas ça. Regardez ce qui clignote.", "erreur");
      } else {
        afficher("Ce n'est pas ça. Essayez encore.", "erreur");
      }
    }

    function passer() {
      if (attente) return;
      statuts.push("passe");
      rejeu = true;
      if (etape().faire) etape().faire(mx);
      rejeu = false;
      suivante();
      if (i < o.etapes.length) afficher("Consigne passée.");
    }

    function precedente() {
      if (attente || i === 0) return;
      reprise = { ecran: ecran, depart: i - 1, statuts: statuts };
      CONSTRUCTEURS[ecran]();
    }

    mx.ecouter(function (e) {
      if (rejeu || attente || i >= o.etapes.length || !o.scene.isConnected) return;
      if (etape().ok(e, mx)) { reussite(); return; }
      if (e.type === "refus") { erreur(); return; }
      if (e.type !== "clic") return;
      var cible = e.el.closest("button, .mx-msg");
      if (!cible || e.el.closest(CLICS_NEUTRES)) return;
      var avant = i;
      // Le clic a peut-être déclenché l'action attendue : on regarde juste après.
      setTimeout(function () { if (i === avant && !attente && o.scene.isConnected) erreur(); }, 0);
    });

    afficher();
  }

  /* Prépare un écran avec une messagerie et ses consignes. */
  function ecranMessagerie(ecran, options, etapes, texteFin) {
    var x = preparer(ecran);
    var mx = new Messagerie(options);
    x.scene.appendChild(mx.element);
    parcours({
      ecran: ecran, scene: x.scene, panneau: x.panneau, mx: mx, etapes: etapes,
      fin: function (bilan) { finExercice(ecran, x.panneau, bilan, texteFin); }
    });
    return mx;
  }

  function ouvrir(id) { return evenement("ouvrir", function (e) { return e.id === id; }); }
  function champ(nom, test) { return evenement("champ", function (e) { return e.champ === nom && test(e.valeur); }); }

  /* ------------------------------------------------------------------ */
  /* 2. À quoi sert un mail (association)                                 */
  /* ------------------------------------------------------------------ */

  var ASSOCIATIONS = [
    { mot: "L'adresse mail", case: "enveloppe", explication: "L'adresse mail, c'est l'adresse écrite sur l'enveloppe : elle dit à qui va le message." },
    { mot: "L'objet", case: "sujet", explication: "L'objet dit en quelques mots de quoi parle le message." },
    { mot: "La pièce jointe", case: "document", explication: "La pièce jointe, c'est le document glissé dans l'enveloppe : photo, facture, CV…" },
    { mot: "La boîte de réception", case: "boite", explication: "La boîte de réception, c'est votre boîte aux lettres : les mails reçus y arrivent." }
  ];
  var CASES = [
    { id: "enveloppe", titre: "L'adresse écrite sur l'enveloppe" },
    { id: "sujet", titre: "« De quoi ça parle », en quelques mots" },
    { id: "document", titre: "Le papier glissé dans l'enveloppe" },
    { id: "boite", titre: "La boîte aux lettres" }
  ];

  function ecranCourrier() {
    var x = preparer("n3-courrier");
    var choisi = null;
    var statuts = {};
    var erreurs = {};
    var mots = el("div", { class: "asso-mots" });
    melanger(ASSOCIATIONS).forEach(function (a) {
      mots.appendChild(el("button", { type: "button", class: "asso-mot", "data-mot": a.mot, text: a.mot }));
    });
    var cases = el("div", { class: "asso-cases" });
    CASES.forEach(function (c) {
      cases.appendChild(el("button", { type: "button", class: "asso-case", "data-case": c.id }, [
        el("strong", { text: c.titre }), el("span", { class: "asso-pose" })
      ]));
    });
    x.scene.appendChild(el("div", { class: "asso" }, [mots, cases]));

    function message(texte, classe) {
      x.panneau.innerHTML = "";
      x.panneau.appendChild(el("p", { class: "n2-texte", text: "Un mail, c'est comme une lettre. Cliquez sur un mot, puis sur ce qui lui correspond dans le courrier papier." }));
      x.panneau.appendChild(el("p", { class: "n2-message " + (classe || ""), role: "status", text: texte || "" }));
    }
    message();

    x.scene.addEventListener("click", function (ev) {
      var mot = ev.target.closest(".asso-mot");
      var kase = ev.target.closest(".asso-case");
      if (mot && !mot.disabled) {
        $$(".asso-mot", x.scene).forEach(function (m) { m.classList.toggle("choisi", m === mot); });
        choisi = mot.getAttribute("data-mot");
        message("« " + choisi + " » : maintenant, cliquez sur sa case.");
        return;
      }
      if (!kase || kase.classList.contains("ok")) return;
      if (!choisi) { message("Cliquez d'abord sur un mot.", "erreur"); return; }
      var a = ASSOCIATIONS.filter(function (z) { return z.mot === choisi; })[0];
      if (kase.getAttribute("data-case") !== a.case) {
        erreurs[a.mot] = (erreurs[a.mot] || 0) + 1;
        message("Pas tout à fait. Pensez à une lettre envoyée par la poste, puis réessayez.", "erreur");
        return;
      }
      statuts[a.mot] = erreurs[a.mot] ? "aide" : "premier";
      $(".asso-pose", kase).textContent = a.mot;
      kase.classList.add("ok");
      var bouton = $('.asso-mot[data-mot="' + a.mot + '"]', x.scene);
      bouton.disabled = true;
      bouton.classList.remove("choisi");
      choisi = null;
      message("✓ " + a.explication, "ok");
      if (Object.keys(statuts).length === ASSOCIATIONS.length) {
        setTimeout(function () {
          finExercice("n3-courrier", x.panneau,
            bilanExercice(ASSOCIATIONS.map(function (z) { return statuts[z.mot]; })),
            "Adresse, objet, pièce jointe, boîte de réception : c'est retenu !");
        }, 2000);
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Quiz à choix (adresse valide, mot de passe)                          */
  /* ------------------------------------------------------------------ */

  /* questions : [{ carte: nœud ou texte, consigne, choix: [..], reponse, explication, indice }] */
  function quiz(x, questions, fin) {
    var i = 0;
    var erreurs = 0;
    var statuts = [];
    var attente = false;
    var carte = el("div", { class: "quiz-carte" });
    var choix = el("div", { class: "quiz-choix" });
    x.scene.appendChild(el("div", { class: "quiz" }, [carte, choix]));

    function montrer(message, classe) {
      var q = questions[i];
      carte.innerHTML = "";
      carte.appendChild(typeof q.carte === "string" ? el("strong", { class: "quiz-nom", text: q.carte }) : q.carte);
      x.panneau.innerHTML = "";
      x.panneau.appendChild(el("p", { class: "n2-compteur", text: "Question " + (i + 1) + " sur " + questions.length }));
      x.panneau.appendChild(el("p", { class: "n2-texte", text: q.consigne }));
      x.panneau.appendChild(el("p", { class: "n2-message " + (classe || ""), role: "status", text: message || "" }));
    }
    function poserChoix() {
      choix.innerHTML = "";
      var q = questions[i];
      (q.melanger === false ? q.choix : melanger(q.choix)).forEach(function (c) {
        choix.appendChild(el("button", { type: "button", class: "bouton bouton-secondaire", "data-choix": c, text: c }));
      });
    }
    poserChoix();
    montrer();

    choix.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-choix]");
      if (!b || attente) return;
      var q = questions[i];
      if (b.getAttribute("data-choix") !== q.reponse) {
        erreurs += 1;
        montrer(erreurs >= 2 ? "Indice : " + (q.indice || q.explication) : "Ce n'est pas ça. Regardez bien, puis réessayez.", "erreur");
        return;
      }
      statuts.push(erreurs ? "aide" : "premier");
      erreurs = 0;
      attente = true;
      montrer("✓ " + q.explication, "ok");
      setTimeout(function () {
        if (!x.scene.isConnected) return;
        attente = false;
        i += 1;
        if (i < questions.length) { poserChoix(); montrer(); return; }
        choix.hidden = true;
        fin(statuts);
      }, 2200);
    });
  }

  /* ------------------------------------------------------------------ */
  /* 3. L'adresse mail                                                    */
  /* ------------------------------------------------------------------ */

  var VALIDE = "✓ Valide";
  var PAS_VALIDE = "✗ Pas valide";
  var ADRESSES = [
    { adresse: "marie.dupont@gmail.com", ok: true, explication: "Tout est bon : un nom, une @, puis le fournisseur." },
    { adresse: "marie dupont@gmail.com", ok: false, explication: "Il y a un espace : jamais d'espace dans une adresse." },
    { adresse: "marie.dupont.gmail.com", ok: false, explication: "Il manque l'arobase @ entre le nom et le fournisseur." },
    { adresse: "jean.martin77@orange.fr", ok: true, explication: "Les chiffres sont permis : l'adresse est valide." },
    { adresse: "hélène.roux@gmail.com", ok: false, explication: "Pas d'accent dans une adresse : helene, pas hélène." },
    { adresse: "paul@@gmail.com", ok: false, explication: "Une seule @ par adresse." },
    { adresse: "sophie.bernard@laposte.net", ok: true, explication: "Valide : le fournisseur peut être gmail.com, orange.fr, laposte.net…" },
    { adresse: "ali!durand@gmail.com", ok: false, explication: "Le point d'exclamation est interdit : seulement des lettres, des chiffres et des points." }
  ];

  function ecranAdresse() {
    var x = preparer("n3-adresse");
    var questions = melanger(ADRESSES).map(function (a) {
      return {
        carte: el("span", { class: "quiz-adresse", text: a.adresse }),
        consigne: "Cette adresse mail est-elle valide ?",
        choix: [VALIDE, PAS_VALIDE], melanger: false,
        reponse: a.ok ? VALIDE : PAS_VALIDE,
        explication: a.explication,
        indice: "Cherchez un espace, un accent, une @ en trop ou en moins, un signe interdit."
      };
    });
    quiz(x, questions, function (statuts) {
      finExercice("n3-adresse", x.panneau, bilanExercice(statuts), "Vous savez reconnaître une adresse mail valide.");
    });
  }

  /* ------------------------------------------------------------------ */
  /* 4. Créer une adresse : remettre les étapes dans l'ordre              */
  /* ------------------------------------------------------------------ */

  var ETAPES_CREATION = [
    { id: "site", texte: "Aller sur le site de Gmail et cliquer sur « Créer un compte »" },
    { id: "nom", texte: "Écrire son prénom (et son nom)" },
    { id: "naissance", texte: "Donner sa date de naissance et son genre" },
    { id: "adresse", texte: "Choisir son adresse" },
    { id: "mdp", texte: "Créer un mot de passe, puis le réécrire" },
    { id: "telephone", texte: "Donner son numéro de téléphone et taper le code reçu par SMS" },
    { id: "recuperation", texte: "Ajouter une adresse de récupération, si on en a une" }
  ];

  var QUESTIONS_MDP = [
    { carte: "🔒", consigne: "Lequel est le meilleur mot de passe ?",
      choix: ["chat", "12345678", "Soleil.Melun77"], reponse: "Soleil.Melun77",
      explication: "Soleil.Melun77 : long, avec des majuscules, des chiffres et un signe. « chat » est trop court, « 12345678 » trop facile à deviner.",
      indice: "Il faut au moins 8 caractères, et pas une suite facile à deviner." },
    { carte: "⌨️", consigne: "Quand on crée son mot de passe, on l'écrit…",
      choix: ["Une fois", "Deux fois", "Trois fois"], reponse: "Deux fois",
      explication: "Deux fois : la deuxième fois vérifie qu'il n'y a pas de faute de frappe." },
    { carte: "📱", consigne: "Pour vérifier que c'est bien vous, Gmail envoie…",
      choix: ["Un code par SMS sur votre téléphone", "Une lettre par la poste", "Un technicien chez vous"],
      reponse: "Un code par SMS sur votre téléphone",
      explication: "Un code par SMS : on le tape à l'écran. Il faut donc avoir son téléphone avec soi." }
  ];

  function ecranCreation() {
    var x = preparer("n3-creation");
    var place = 0;
    var erreurs = 0;
    var statuts = [];
    var liste = el("ol", { class: "ordre-liste" });
    var cartes = el("div", { class: "ordre-cartes" });
    melanger(ETAPES_CREATION).forEach(function (e) {
      cartes.appendChild(el("button", { type: "button", class: "ordre-carte", "data-id": e.id, text: e.texte }));
    });
    x.scene.appendChild(el("div", { class: "ordre" }, [
      el("div", { class: "ordre-zone" }, [el("strong", { class: "ordre-titre", text: "Dans l'ordre" }), liste]),
      el("div", { class: "ordre-zone" }, [el("strong", { class: "ordre-titre", text: "Étapes à placer" }), cartes])
    ]));

    function message(texte, classe) {
      x.panneau.innerHTML = "";
      x.panneau.appendChild(el("p", { class: "n2-compteur", text: "Étape " + Math.min(place + 1, ETAPES_CREATION.length) + " sur " + ETAPES_CREATION.length }));
      x.panneau.appendChild(el("p", { class: "n2-texte", text: "Créer une adresse Gmail : cliquez sur les étapes dans l'ordre, en commençant par la première." }));
      x.panneau.appendChild(el("p", { class: "n2-message " + (classe || ""), role: "status", text: texte || "" }));
    }
    message();

    cartes.addEventListener("click", function (ev) {
      var b = ev.target.closest(".ordre-carte");
      if (!b || place >= ETAPES_CREATION.length) return;
      var attendue = ETAPES_CREATION[place];
      if (b.getAttribute("data-id") !== attendue.id) {
        erreurs += 1;
        if (erreurs >= 2) {
          $$(".ordre-carte", cartes).forEach(function (c) { c.classList.toggle("n2-indice", c.getAttribute("data-id") === attendue.id); });
        }
        message(erreurs >= 2 ? "Ce n'est pas encore celle-là. Regardez ce qui clignote." : "Ce n'est pas encore celle-là. Que fait-on juste avant ?", "erreur");
        return;
      }
      statuts.push(erreurs ? "aide" : "premier");
      erreurs = 0;
      b.remove();
      liste.appendChild(el("li", { text: attendue.texte }));
      place += 1;
      if (place < ETAPES_CREATION.length) { message("✓ Bien.", "ok"); return; }
      message("✓ Les 7 étapes sont dans l'ordre. Maintenant, le mot de passe.", "ok");
      setTimeout(function () {
        if (!x.scene.isConnected) return;
        x.scene.innerHTML = "";
        quiz(x, QUESTIONS_MDP, function (s) {
          finExercice("n3-creation", x.panneau, bilanExercice(statuts.concat(s)),
            "Vous connaissez les étapes pour créer une adresse. Pour en créer une vraie, demandez au CoNum.");
        });
      }, 2200);
    });
  }

  /* ------------------------------------------------------------------ */
  /* 5. Se connecter et découvrir la boîte                                */
  /* ------------------------------------------------------------------ */

  function ecranBoite() {
    var moi = adresseUsager();
    ecranMessagerie("n3-boite", { connexion: true, rangement: false }, [
      { texte: "Pour ouvrir sa boîte mail, il faut se connecter. Écrivez votre adresse : " + moi + " , puis cliquez sur « Suivant ».",
        ok: evenement("adresse"), indice: ".mx-suivant",
        aide: "Écrivez exactement " + moi + " dans le cadre, puis cliquez sur « Suivant ».",
        faire: function (mx) { mx.saisirAdresse(moi); } },
      { texte: "Écrivez le mot de passe : " + MOT_DE_PASSE + " (avec un A majuscule), puis cliquez sur « Suivant ».",
        ok: evenement("connexion"), indice: ".mx-suivant",
        aide: "Le mot de passe est " + MOT_DE_PASSE + ". L'œil 👁 permet de voir ce que vous tapez.",
        faire: function (mx) { mx.saisirMotDePasse(MOT_DE_PASSE); },
        explication: "Vous êtes connecté : voici votre boîte mail." },
      { texte: "À gauche, cliquez sur « Boîte de réception ».", ok: clic('.mx-dossier[data-id="reception"]'),
        indice: '.mx-dossier[data-id="reception"]', faire: function (mx) { mx.ouvrirDossier("reception"); },
        explication: "La boîte de réception reçoit vos mails. Le chiffre indique combien ne sont pas encore lus." },
      { texte: "En haut à gauche, cliquez sur « Nouveau message » : c'est pour écrire un mail.", ok: evenement("nouveau"),
        indice: ".mx-nouveau", faire: function (mx) { mx.nouveau(); },
        explication: "La fenêtre pour écrire s'ouvre. On s'en servira tout à l'heure." },
      { texte: "Fermez cette fenêtre : la croix ✕ en haut de la fenêtre.", ok: evenement("fermer"),
        indice: ".mx-fermer", faire: function (mx) { mx.fermerRedaction(); } },
      { texte: "Tout en haut, cliquez dans la barre « Rechercher dans les messages ».", ok: clic(".mx-recherche-form"),
        indice: ".mx-recherche-form", explication: "La recherche retrouve un mail par un mot, un nom ou une adresse." },
      { texte: "Dans le volet de gauche, cliquez sur « Messages envoyés ».", ok: evenement("dossier", function (e) { return e.id === "envoyes"; }),
        indice: '.mx-dossier[data-id="envoyes"]', faire: function (mx) { mx.ouvrirDossier("envoyes"); },
        explication: "Ici, les mails que vous avez envoyés." },
      { texte: "Cliquez sur « Brouillons ».", ok: evenement("dossier", function (e) { return e.id === "brouillons"; }),
        indice: '.mx-dossier[data-id="brouillons"]', faire: function (mx) { mx.ouvrirDossier("brouillons"); },
        explication: "Les brouillons : des mails commencés, pas encore envoyés." },
      { texte: "Cliquez sur « Indésirables ».", ok: evenement("dossier", function (e) { return e.id === "indesirables"; }),
        indice: '.mx-dossier[data-id="indesirables"]', faire: function (mx) { mx.ouvrirDossier("indesirables"); },
        explication: "Les indésirables (spams) : publicités et mails douteux. On en reparle au prochain atelier." },
      { texte: "Cliquez sur « Corbeille ».", ok: evenement("dossier", function (e) { return e.id === "corbeille"; }),
        indice: '.mx-dossier[data-id="corbeille"]', faire: function (mx) { mx.ouvrirDossier("corbeille"); },
        explication: "La corbeille garde les mails supprimés." },
      { texte: "Revenez dans la « Boîte de réception ».", ok: evenement("dossier", function (e) { return e.id === "reception"; }),
        indice: '.mx-dossier[data-id="reception"]', faire: function (mx) { mx.ouvrirDossier("reception"); },
        explication: "Les mails les plus récents sont en haut. En gras : les mails pas encore lus." },
      { texte: "Ouvrez le mail de « Colis Express » : cliquez dessus.", ok: ouvrir("colis"),
        indice: '.mx-msg[data-id="colis"]', faire: function (mx) { mx.ouvrirMessage("colis"); },
        explication: "En haut : l'objet. Dessous : l'expéditeur, son adresse, et l'heure d'arrivée." },
      { texte: "Revenez à la liste des mails : bouton « ← Retour ».", ok: evenement("retour"),
        indice: ".mx-retour", faire: function (mx) { mx.retour(); } }
    ], "Vous savez vous connecter et vous repérer dans la boîte mail.");
  }

  /* ------------------------------------------------------------------ */
  /* 6. Lire et écrire un message                                         */
  /* ------------------------------------------------------------------ */

  function ecranEcrire() {
    ecranMessagerie("n3-ecrire", { rangement: false }, [
      { texte: "Ouvrez le mail de Marie Dupont, « Photos du week-end ».", ok: ouvrir("marie"),
        indice: '.mx-msg[data-id="marie"]', faire: function (mx) { mx.ouvrirMessage("marie"); },
        explication: "Marie a joint une photo : c'est une pièce jointe, on la verra juste après." },
      { texte: "Revenez à la liste : « ← Retour ».", ok: evenement("retour"), indice: ".mx-retour",
        faire: function (mx) { mx.retour(); } },
      { texte: "Cliquez sur « Nouveau message ».", ok: evenement("nouveau"), indice: ".mx-nouveau",
        faire: function (mx) { mx.nouveau(); } },
      { texte: "Dans « À », écrivez l'adresse de Pimms : " + ADRESSE_ATELIER,
        ok: champ("a", function (v) { return normaliser(v) === ADRESSE_ATELIER; }), indice: '[data-champ="a"]',
        aide: "Cliquez dans la ligne « À », puis écrivez " + ADRESSE_ATELIER + " (l'arobase @ : Alt Gr + à).",
        faire: function (mx) { mx.remplir("a", ADRESSE_ATELIER); },
        explication: "« À » : le destinataire. Le bouton « Cc Cci » ajoute des personnes en copie." },
      { texte: "Dans « Objet », écrivez : Inscription atelier",
        ok: champ("objet", function (v) { return pareil(v, "Inscription atelier"); }), indice: '[data-champ="objet"]',
        aide: "Cliquez dans la ligne « Objet », puis écrivez Inscription atelier.",
        faire: function (mx) { mx.remplir("objet", "Inscription atelier"); },
        explication: "L'objet dit en quelques mots de quoi parle le mail." },
      { texte: "Dans le grand cadre, écrivez votre message. Par exemple : Bonjour, je voudrais m'inscrire à l'atelier.",
        ok: champ("texte", function (v) { return v.trim().split(/\s+/).length >= 4; }), indice: '[data-champ="texte"]',
        aide: "Cliquez dans le grand cadre blanc, sous l'objet, puis écrivez quelques mots.",
        faire: function (mx) { mx.remplir("texte", "Bonjour, je voudrais m'inscrire à l'atelier."); } },
      { texte: "Relisez, puis cliquez sur « Envoyer ».", ok: evenement("envoyer"), indice: ".mx-envoyer",
        faire: function (mx) { mx.envoyer(); },
        explication: "Le mail est parti dans la boîte de réception de Pimms." },
      { texte: "Vérifiez : ouvrez le dossier « Messages envoyés ».", ok: evenement("dossier", function (e) { return e.id === "envoyes"; }),
        indice: '.mx-dossier[data-id="envoyes"]', faire: function (mx) { mx.ouvrirDossier("envoyes"); },
        explication: "Votre mail est bien là, tout en haut." }
    ], "Vous savez lire et écrire un mail.");
  }

  /* ------------------------------------------------------------------ */
  /* 7. La pièce jointe                                                   */
  /* ------------------------------------------------------------------ */

  function ecranPieceJointe() {
    ecranMessagerie("n3-pj", { rangement: false }, [
      { texte: "Ouvrez le mail de « Ma Boutique » : « Facture n°12345 ».", ok: ouvrir("facture"),
        indice: '.mx-msg[data-id="facture"]', faire: function (mx) { mx.ouvrirMessage("facture"); },
        explication: "En bas du mail : la pièce jointe, le fichier de la facture." },
      { texte: "Sous la pièce jointe, cliquez sur « ⬇ Télécharger ».", ok: evenement("telecharger"),
        indice: ".mx-telecharger", faire: function (mx) { mx.telecharger("facture_12345.pdf"); },
        explication: "La facture est enregistrée dans le dossier Téléchargements de l'ordinateur." },
      { texte: "Maintenant, envoyons un fichier. Cliquez sur « Nouveau message ».", ok: evenement("nouveau"),
        indice: ".mx-nouveau", faire: function (mx) { mx.nouveau(); } },
      { texte: "Dans « À », écrivez : " + ADRESSE_ATELIER,
        ok: champ("a", function (v) { return normaliser(v) === ADRESSE_ATELIER; }), indice: '[data-champ="a"]',
        faire: function (mx) { mx.remplir("a", ADRESSE_ATELIER); } },
      { texte: "Dans « Objet », écrivez : Mon CV",
        ok: champ("objet", function (v) { return pareil(v, "Mon CV"); }), indice: '[data-champ="objet"]',
        faire: function (mx) { mx.remplir("objet", "Mon CV"); } },
      { texte: "En bas, cliquez sur le trombone 📎 : il sert à joindre un fichier.", ok: evenement("trombone"),
        indice: ".mx-trombone", faire: function (mx) { mx.trombone(); },
        explication: "Une fenêtre s'ouvre sur les fichiers de l'ordinateur, comme l'explorateur." },
      { texte: "Cliquez sur « CV.pdf », puis sur « Ouvrir ».",
        ok: evenement("joindre", function (e) { return e.nom === "CV.pdf"; }), indice: '.mx-fichier[data-nom="CV.pdf"]',
        aide: "Cliquez une fois sur CV.pdf, puis sur le bouton « Ouvrir » en bas à droite.",
        faire: function (mx) { if (!mx.etat.ouvrir) mx.trombone(); mx.joindre("CV.pdf"); },
        explication: "Le CV est joint : il apparaît sous le message." },
      { texte: "Cliquez sur « Envoyer ».", ok: evenement("envoyer"), indice: ".mx-envoyer",
        faire: function (mx) { mx.envoyer(); },
        explication: "Le mail part avec votre CV. Attention : les très gros fichiers (plus de 25 Mo) ne passent pas." }
    ], "Vous savez télécharger et joindre un fichier.");
  }

  /* ------------------------------------------------------------------ */
  /* 8. Répondre et transférer                                            */
  /* ------------------------------------------------------------------ */

  function ecranRepondre() {
    ecranMessagerie("n3-repondre", { rangement: false }, [
      { texte: "Ouvrez le mail de Marie Dupont.", ok: ouvrir("marie"), indice: '.mx-msg[data-id="marie"]',
        faire: function (mx) { mx.ouvrirMessage("marie"); } },
      { texte: "En bas du mail, cliquez sur « ↩ Répondre ».", ok: evenement("repondre"), indice: ".mx-repondre",
        faire: function (mx) { mx.repondre(); },
        explication: "Le destinataire et l'objet sont déjà remplis. « Re : » veut dire : c'est une réponse." },
      { texte: "Écrivez votre réponse. Par exemple : Merci Marie, très jolie photo !",
        ok: champ("texte", function (v) { return v.trim().split(/\s+/).length >= 3; }), indice: '[data-champ="texte"]',
        faire: function (mx) { mx.remplir("texte", "Merci Marie, très jolie photo !"); } },
      { texte: "Cliquez sur « Envoyer ».", ok: evenement("envoyer"), indice: ".mx-envoyer",
        faire: function (mx) { mx.envoyer(); },
        explication: "Répondre : le message part seulement à la personne qui vous a écrit." },
      { texte: "Revenez à la liste (← Retour), puis ouvrez le mail de « Colis Express ».", ok: ouvrir("colis"),
        indice: '.mx-msg[data-id="colis"], .mx-retour', faire: function (mx) { mx.ouvrirMessage("colis"); } },
      { texte: "Cliquez sur « ↪ Transférer » : pour envoyer ce mail à une autre personne.", ok: evenement("transferer"),
        indice: ".mx-transferer", faire: function (mx) { mx.transferer(); },
        explication: "« Fwd : » veut dire : transféré. Le mail d'origine est copié dedans." },
      { texte: "Dans « À », écrivez l'adresse d'un proche : " + ADRESSE_AMI,
        ok: champ("a", function (v) { return normaliser(v) === ADRESSE_AMI; }), indice: '[data-champ="a"]',
        faire: function (mx) { mx.remplir("a", ADRESSE_AMI); } },
      { texte: "Cliquez sur « Envoyer ».", ok: evenement("envoyer"), indice: ".mx-envoyer",
        faire: function (mx) { mx.envoyer(); },
        explication: "Transférer : on fait suivre un mail reçu à quelqu'un d'autre." }
    ], "Répondre, transférer : vous connaissez la différence.");
  }

  /* ------------------------------------------------------------------ */
  /* 9. Missions                                                          */
  /* ------------------------------------------------------------------ */

  function dans(mx, idMessage, nomDossier) {
    var d = mx.dossierNomme(nomDossier);
    var m = mx.message(idMessage);
    return !!d && !!m && m.dossier === d.id;
  }

  var MISSIONS = [
    { id: "recherche", texte: "Avec la barre de recherche, retrouvez le mail de « Ma Mutuelle » et ouvrez-le.",
      aide: "Cliquez dans la barre « Rechercher » tout en haut, écrivez mutuelle, puis cliquez sur le mail trouvé.",
      // Ouvert depuis les résultats d'une recherche, quel que soit le mot tapé (mutuelle, mutu, relevé…).
      verifier: function (mx) { return mx.etat.ouvert === "mutuelle" && !!mx.etat.recherche.trim(); },
      presque: function (e, mx) {
        if (e.type === "ouvrir" && e.id === "mutuelle" && !mx.etat.recherche.trim()) {
          return "Le mail est ouvert, mais sans la recherche. Cliquez sur « ← Retour », puis écrivez mutuelle dans la barre « Rechercher » tout en haut.";
        }
        return null;
      } },
    { id: "dossier", texte: "Créez un dossier nommé « Santé ».",
      aide: "Dans le volet de gauche, à côté de « Dossiers », cliquez sur « + ». Écrivez Santé, puis appuyez sur Entrée.",
      verifier: function (mx) { return !!mx.dossierNomme("Santé"); } },
    { id: "ranger", texte: "Rangez le mail de « Ma Mutuelle » dans le dossier « Santé ».",
      aide: "Ouvrez le mail de Ma Mutuelle. En haut, cliquez sur « 📁 Déplacer vers », puis sur « Santé ».",
      verifier: function (mx) { return dans(mx, "mutuelle", "Santé"); } },
    { id: "supprimer", texte: "Supprimez la publicité de « MegaStore ».",
      aide: "Ouvrez le mail de MegaStore, puis cliquez sur « 🗑 Supprimer » en haut.",
      verifier: function (mx) { var m = mx.message("promo"); return !m || m.dossier === "corbeille"; } },
    { id: "deconnexion", texte: "Déconnectez-vous de la messagerie.",
      aide: "Cliquez sur votre initiale, dans le rond en haut à droite, puis sur « Déconnexion ». Toujours le faire sur un ordinateur partagé !",
      verifier: function (mx) { return !mx.etat.connecte; } },
    { id: "etoile", bonus: true, texte: "Reconnectez-vous, puis marquez le mail de Marie Dupont d'une étoile.",
      aide: "Dans la liste, cliquez sur l'étoile ☆ à gauche du mail de Marie : il apparaît dans « Messages suivis ».",
      verifier: function (mx) { var m = mx.message("marie"); return !!m && m.etoile; } },
    { id: "vider", bonus: true, texte: "Videz la corbeille.",
      aide: "Ouvrez la « Corbeille » dans le volet de gauche, puis cliquez sur « Vider la corbeille ».",
      verifier: function (mx) { return mx.etat.corbeilleVidee; } }
  ];

  function ecranMissions() {
    var x = preparer("n3-missions");
    var suivi = {};
    MISSIONS.forEach(function (m) { suivi[m.id] = { fait: false, aide: false, passe: false }; });
    var termine = false;
    var mx = new Messagerie({ rangement: true });
    x.scene.appendChild(mx.element);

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
      O.resultats()["n3-missions"] = bilan;
      api().envoyer("n3-missions-resultat", { statut: "fait", reussis: bilan.reussis, total: bilan.total, missions: bilan.missions });
      api().aller("n3-controle");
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
        aide.addEventListener("click", function () { suivi[m.id].aide = true; rendrePanneau(m.aide, "aide"); });
        var passer = el("button", { type: "button", class: "bouton bouton-secondaire bouton-petit", text: "Passer cette mission" });
        passer.addEventListener("click", function () { suivi[m.id].passe = true; rendrePanneau(); });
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

    mx.ecouter(function (e) {
      if (e.type === "clic" || termine) return;
      var reussies = [];
      MISSIONS.forEach(function (m) {
        var s = suivi[m.id];
        if (!s.fait && m.verifier(mx)) { s.fait = true; s.passe = false; reussies.push(m); }
      });
      if (reussies.length) { rendrePanneau(!courante() ? "✓ Toutes les missions sont faites, bravo !" : "✓ Mission réussie !", "ok"); return; }
      // Presque : on dit ce qui manque.
      var m = courante();
      var conseil = m && m.presque ? m.presque(e, mx) : null;
      if (conseil) rendrePanneau(conseil, "aide");
    });

    rendrePanneau();
  }

  /* ------------------------------------------------------------------ */
  /* 10. Petit contrôle (sans guidage)                                    */
  /* ------------------------------------------------------------------ */

  var TACHES = [
    { id: "ecrire", texte: "Écrivez un mail à " + ADRESSE_ATELIER + " avec l'objet « Rendez-vous », puis envoyez-le.",
      aide: "« Nouveau message », écrivez l'adresse dans « À », Rendez-vous dans « Objet », puis « Envoyer ».",
      verifier: function (mx) {
        return mx.envoyes().some(function (m) { return normaliser(m.a).indexOf(ADRESSE_ATELIER) >= 0 && pareil(m.objet, "Rendez-vous"); });
      } },
    { id: "repondre", texte: "Répondez au mail de Marie Dupont.",
      aide: "Ouvrez le mail de Marie, cliquez sur « Répondre », écrivez quelques mots, puis « Envoyer ».",
      verifier: function (mx) { return mx.envoyes().some(function (m) { return m.mode === "repondre" && m.source === "marie"; }); } },
    { id: "rechercher", texte: "Avec la recherche, retrouvez le mail « Facture n°12345 » et ouvrez-le.",
      aide: "Écrivez facture dans la barre « Rechercher » tout en haut, puis cliquez sur le mail.",
      verifier: function (mx) { return mx.etat.ouvert === "facture"; } },
    { id: "ranger", texte: "Rangez le mail « Facture n°12345 » dans le dossier « Factures ».",
      aide: "Ouvrez le mail, cliquez sur « 📁 Déplacer vers », puis sur « Factures ».",
      verifier: function (mx) { return dans(mx, "facture", "Factures"); } }
  ];

  function ecranControle() {
    var x = preparer("n3-controle");
    var i = 0;
    var statuts = {};
    var aideVue = false;
    var attente = false;
    var mx = new Messagerie({ rangement: true, dossiersPerso: ["Factures", "Famille"] });
    x.scene.appendChild(mx.element);

    function panneau(message, classe) {
      var t = TACHES[i];
      x.panneau.innerHTML = "";
      x.panneau.appendChild(el("p", { class: "n2-compteur", text: "Petit contrôle : " + (i + 1) + " sur " + TACHES.length }));
      x.panneau.appendChild(el("p", { class: "n2-texte", text: t.texte }));
      x.panneau.appendChild(el("p", { class: "n2-message " + (classe || ""), role: "status", text: message || "" }));
      var actions = el("div", { class: "mission-actions" });
      var aide = el("button", { type: "button", class: "bouton bouton-secondaire bouton-petit", text: "Je n'y arrive pas" });
      aide.addEventListener("click", function () { aideVue = true; panneau(t.aide, "aide"); });
      var passer = el("button", { type: "button", class: "bouton bouton-secondaire bouton-petit", text: "Passer" });
      passer.addEventListener("click", function () { if (!attente) suivant("non"); });
      actions.appendChild(aide);
      actions.appendChild(passer);
      x.panneau.appendChild(actions);
    }

    function suivant(statut) {
      statuts[TACHES[i].id] = statut;
      i += 1;
      aideVue = false;
      if (i >= TACHES.length) { terminer(); return; }
      panneau();
    }

    mx.ecouter(function (e) {
      if (e.type === "clic" || attente || i >= TACHES.length) return;
      if (!TACHES[i].verifier(mx)) return;
      attente = true;
      var statut = aideVue ? "aide" : "premier";
      panneau("✓ Bravo !", "ok");
      setTimeout(function () { attente = false; if (x.scene.isConnected) suivant(statut); }, 1100);
    });

    function terminer() {
      var liste = TACHES.map(function (t) { return statuts[t.id]; });
      var bilan = bilanExercice(liste);
      bilan.controle = statuts;
      var resultats = O.resultats();
      resultats["n3-controle"] = bilan;
      var exercices = {};
      Object.keys(resultats).filter(function (k) { return /^n3-/.test(k); }).forEach(function (k) {
        exercices[k.replace(/^n3-/, "")] = { reussis: resultats[k].reussis, total: resultats[k].total };
      });
      api().terminer({
        statut: "fait",
        reussis: liste.filter(function (s) { return s !== "non"; }).length,
        total: TACHES.length,
        controle: statuts,
        missions: resultats["n3-missions"] ? resultats["n3-missions"].missions : null,
        exercices: exercices
      }, 3);
    }

    panneau();
  }

  /* ------------------------------------------------------------------ */
  /* Branchement                                                          */
  /* ------------------------------------------------------------------ */

  CONSTRUCTEURS["n3-courrier"] = ecranCourrier;
  CONSTRUCTEURS["n3-adresse"] = ecranAdresse;
  CONSTRUCTEURS["n3-creation"] = ecranCreation;
  CONSTRUCTEURS["n3-boite"] = ecranBoite;
  CONSTRUCTEURS["n3-ecrire"] = ecranEcrire;
  CONSTRUCTEURS["n3-pj"] = ecranPieceJointe;
  CONSTRUCTEURS["n3-repondre"] = ecranRepondre;
  CONSTRUCTEURS["n3-missions"] = ecranMissions;
  CONSTRUCTEURS["n3-controle"] = ecranControle;

  N2.ajouter({ suite: SUITE, titres: TITRES, constructeurs: CONSTRUCTEURS });

  window.CycleN3 = { Messagerie: Messagerie, adresseUsager: adresseUsager, quiz: quiz, pareil: pareil };
})();
