/* Cycle Initiation : niveau 4, la sécurité (fake news et arnaques en ligne).
   Dernier atelier du cycle : il se termine par le questionnaire de fin (« Mon point d'arrivée »).
   Les messages et les pages sont faux et redessinés : aucun lien ne s'ouvre vraiment.
   S'appuie sur les outils du niveau 2 (window.CycleN2) et sur la messagerie du niveau 3
   (window.CycleN3), chargés juste avant. */
(function () {
  "use strict";

  var N2 = window.CycleN2;
  var N3 = window.CycleN3;
  if (!N2 || !N2.outils || !N3) return;
  var O = N2.outils;
  var $ = O.$, $$ = O.$$, el = O.el, melanger = O.melanger;
  var bilanExercice = O.bilanExercice, finExercice = O.finExercice, preparer = O.preparer;
  var quiz = N3.quiz;
  function api() { return O.api(); }

  /* Ordre et titres des écrans du niveau 4. */
  var SUITE = {
    "n4-fakenews": "n4-verifier",
    "n4-verifier": "n4-arnaqueur",
    "n4-arnaqueur": "n4-signaux",
    "n4-signaux": "n4-tri",
    "n4-tri": "n4-situations",
    "n4-situations": "n4-erreur",
    "n4-erreur": "n4-controle",
    "n4-controle": "n4-arrivee"
  };
  var TITRES = {
    "n4-fakenews": "Les fake news",
    "n4-verifier": "Je vérifie",
    "n4-arnaqueur": "Que cherche l'arnaqueur ?",
    "n4-signaux": "Les signaux d'alerte",
    "n4-tri": "Vrai ou arnaque ?",
    "n4-situations": "Que feriez-vous ?",
    "n4-erreur": "Que faire après ?",
    "n4-controle": "Petit contrôle",
    "n4-arrivee": "Mon point d'arrivée"
  };

  /* ------------------------------------------------------------------ */
  /* Faux messages et fausses pages (dessinés, rien n'est cliquable)       */
  /* ------------------------------------------------------------------ */

  /* Publication de réseau social : { auteur, quand, texte, image: { symbole, legende }, stats }. */
  function publication(o) {
    var enfants = [
      el("div", { class: "fx-post-haut" }, [
        el("span", { class: "fx-avatar", "aria-hidden": "true", text: o.avatar || "👤" }),
        el("span", {}, [el("strong", { text: o.auteur || "Publication partagée" }), el("br"),
          el("span", { class: "fx-doux", text: o.quand || "" })])
      ]),
      o.texte ? el("p", { class: "fx-post-texte", text: o.texte }) : null
    ];
    if (o.image) {
      enfants.push(el("div", { class: "fx-image" }, [
        el("span", { class: "fx-image-symbole", "aria-hidden": "true", text: o.image.symbole }),
        o.image.legende ? el("span", { class: "fx-image-legende", text: o.image.legende }) : null
      ]));
    }
    if (o.stats) enfants.push(el("p", { class: "fx-post-stats", text: o.stats }));
    return el("div", { class: "fx-post" }, enfants);
  }

  /* Bulle de messagerie (SMS ou WhatsApp) : { appli, contact, texte, lien, heure }. */
  function bulle(o) {
    return el("div", { class: "fx-conv fx-" + (o.appli || "sms") }, [
      el("div", { class: "fx-conv-haut" }, [
        el("span", { class: "fx-avatar", "aria-hidden": "true", text: o.avatar || "👤" }),
        el("strong", { text: o.contact })
      ]),
      el("div", { class: "fx-bulle" }, [
        el("span", { text: o.texte }),
        o.lien ? el("span", { class: "fx-lien-faux", text: o.lien }) : null,
        el("span", { class: "fx-heure", text: o.heure || "" })
      ])
    ]);
  }

  /* Page de site : { adresse, titre, date, texte }. */
  function pageWeb(o) {
    return el("div", { class: "fx-page" }, [
      el("div", { class: "fx-page-barre" }, [el("span", { "aria-hidden": "true", text: "←  →  ⟳" }),
        el("span", { class: "fx-page-adresse", text: o.adresse })]),
      el("div", { class: "fx-page-corps" }, [
        el("strong", { class: "fx-page-titre", text: o.titre }),
        o.date ? el("span", { class: "fx-doux", text: o.date }) : null,
        el("p", { text: o.texte })
      ])
    ]);
  }

  /* Mail affiché : { de, objet, texte }. */
  function mail(o) {
    return el("div", { class: "fx-mail" }, [
      el("p", {}, [el("strong", { text: "De : " }), o.de]),
      el("p", {}, [el("strong", { text: "Objet : " }), o.objet]),
      el("p", { class: "fx-mail-texte", text: o.texte })
    ]);
  }

  /* Appel entrant : { numero, nom, texte }. */
  function appel(o) {
    return el("div", { class: "fx-appel" }, [
      el("span", { class: "fx-doux", text: "Appel entrant" }),
      el("strong", { class: "fx-appel-numero", text: o.numero }),
      el("span", { text: o.nom }),
      el("p", { class: "fx-bulle", text: o.texte })
    ]);
  }

  /* ------------------------------------------------------------------ */
  /* Jeu d'association (comme « À quoi sert un mail »)                    */
  /* ------------------------------------------------------------------ */

  /* o : { ecran, paires: [{ mot, case, explication }], cases: [{ id, titre }], consigne,
     erreur, texteFin } */
  function association(x, o) {
    var choisi = null;
    var statuts = {};
    var erreurs = {};
    var mots = el("div", { class: "asso-mots" });
    melanger(o.paires.map(function (p, i) { return i; })).forEach(function (i) {
      mots.appendChild(el("button", { type: "button", class: "asso-mot", "data-i": String(i), text: o.paires[i].mot }));
    });
    var cases = el("div", { class: "asso-cases" });
    o.cases.forEach(function (c) {
      cases.appendChild(el("button", { type: "button", class: "asso-case", "data-case": c.id }, [
        el("strong", { text: c.titre }), el("span", { class: "asso-pose" })
      ]));
    });
    x.scene.appendChild(el("div", { class: "asso n4-asso" }, [mots, cases]));

    function message(texte, classe) {
      x.panneau.innerHTML = "";
      x.panneau.appendChild(el("p", { class: "n2-texte", text: o.consigne }));
      x.panneau.appendChild(el("p", { class: "n2-message " + (classe || ""), role: "status", text: texte || "" }));
    }
    message();

    x.scene.addEventListener("click", function (ev) {
      var mot = ev.target.closest(".asso-mot");
      var kase = ev.target.closest(".asso-case");
      if (mot && !mot.disabled) {
        $$(".asso-mot", x.scene).forEach(function (m) { m.classList.toggle("choisi", m === mot); });
        choisi = Number(mot.getAttribute("data-i"));
        message("Maintenant, cliquez sur sa case.");
        return;
      }
      if (!kase || kase.classList.contains("ok")) return;
      if (choisi === null) { message("Cliquez d'abord sur une phrase.", "erreur"); return; }
      var a = o.paires[choisi];
      if (kase.getAttribute("data-case") !== a.case) {
        erreurs[choisi] = (erreurs[choisi] || 0) + 1;
        message(o.erreur, "erreur");
        return;
      }
      statuts[choisi] = erreurs[choisi] ? "aide" : "premier";
      $(".asso-pose", kase).textContent = a.mot;
      kase.classList.add("ok");
      var bouton = $('.asso-mot[data-i="' + choisi + '"]', x.scene);
      bouton.disabled = true;
      bouton.classList.remove("choisi");
      choisi = null;
      message("✓ " + a.explication, "ok");
      if (Object.keys(statuts).length === o.paires.length) {
        setTimeout(function () {
          if (!x.scene.isConnected) return;
          finExercice(o.ecran, x.panneau,
            bilanExercice(o.paires.map(function (p, i) { return statuts[i]; })), o.texteFin);
        }, 2200);
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* 2. Fake news : les signes qui doivent faire douter                   */
  /* ------------------------------------------------------------------ */

  var SIGNES = [
    { carte: function () {
        return publication({ auteur: "Infos Dernières", quand: "Hier à 18:30",
          texte: "Vous n'allez pas croire ce qu'ils veulent vous cacher ! 😱 Regardez avant que la vidéo soit supprimée…",
          image: { symbole: "🌍", legende: "C'EST TRÈS GRAVE !" }, stats: "😮 😡 2,1 k · 1,4 k partages" });
      },
      choix: ["Le titre cherche à faire peur", "Beaucoup de gens l'ont partagé, donc c'est vrai", "Rien : ça a l'air sérieux"],
      explication: "Un titre qui fait peur ou qui choque veut vous faire réagir sans réfléchir. Et 1 400 partages ne prouvent rien." },
    { carte: function () {
        return bulle({ appli: "whatsapp", contact: "Info Importante", heure: "11:24",
          texte: "⚠️ URGENT !! À PARTAGER AU PLUS VITE !! ATTENTION !! Si vous recevez ce message, votre compte sera supprimé. Transférez à tous vos contacts MAINTENANT !!!" });
      },
      choix: ["On me pousse à partager vite", "Il arrive par WhatsApp", "Il est écrit en majuscules, donc c'est important"],
      explication: "« URGENT », « À PARTAGER » : on vous met la pression pour que vous partagiez sans réfléchir." },
    { carte: function () {
        return pageWeb({ adresse: "www.actu-du-jour.com/article/1234", titre: "Des milliers de personnes vont recevoir une aide exceptionnelle de l'État !",
          date: "Publié le 12/05", texte: "L'État a décidé d'aider tous les citoyens avec une somme importante. Cliquez ici pour faire votre demande avant le 15 mai." });
      },
      choix: ["On ne sait pas qui l'a écrit : pas de source", "Le site a une adresse", "L'article a une date"],
      explication: "Ni auteur ni source officielle : on ne sait pas d'où vient l'information." },
    { carte: function () {
        return publication({ auteur: "Monde & Vérité", quand: "Il y a 2 h",
          texte: "Les scientifiques ont découvert un remède miracle contre toutes les maladies ! Personne n'en parle… Partagez avant que ce soit supprimé.",
          image: { symbole: "🧪" }, stats: "👍 😡 132 · 120 partages" });
      },
      choix: ["Une nouvelle étonnante, sans aucune preuve", "Il y a une photo de laboratoire", "Elle a 132 réactions"],
      explication: "L'information est étonnante, mais aucune preuve, aucun nom, aucun détail ne permet de la vérifier." },
    { carte: function () {
        return publication({ auteur: "Partagé par un ami", quand: "Ce matin",
          image: { symbole: "🔥🏚️", legende: "Incendie à Paris ce matin !" }, stats: "😮 5,3 k · 3 k partages" });
      },
      choix: ["La photo peut venir d'ailleurs ou d'avant", "Une photo est toujours une preuve", "Il y a beaucoup de fumée"],
      explication: "Une vraie photo peut raconter une fausse histoire : celle de la présentation montrait un incendie en Roumanie, en 2018." },
    { carte: function () {
        return mail({ de: "support@amzone-livraison.com", objet: "Problème avec votre compte",
          texte: "Bonjour cher client,\n\nNous avons detecter un problème avec votre comptee. Veuillez confirmer vos information personnel sur le lien si dessous pour eviter la suspension." });
      },
      choix: ["Des fautes d'orthographe et un nom bizarre", "Il commence par « Bonjour »", "Il parle d'un compte"],
      explication: "« detecter », « comptee », « amzone » : les fautes et les noms mal copiés sont souvent signe d'arnaque." }
  ];

  function ecranFakenews() {
    var x = preparer("n4-fakenews");
    var questions = melanger(SIGNES).map(function (s) {
      return {
        carte: s.carte(),
        consigne: "Quel signe doit vous faire douter ?",
        choix: s.choix, reponse: s.choix[0],
        explication: s.explication,
        indice: "Relisez les 6 signes au-dessus : lequel voyez-vous dans ce message ?"
      };
    });
    quiz(x, questions, function (statuts) {
      finExercice("n4-fakenews", x.panneau, bilanExercice(statuts),
        "Plus il y a de signaux d'alerte, plus je prends le temps de vérifier.");
    });
  }

  /* ------------------------------------------------------------------ */
  /* 3. Je vérifie une information : Qui ? Quand ? Où ? Ailleurs ?        */
  /* ------------------------------------------------------------------ */

  function publicationAide() {
    return publication({ auteur: "Gégé du 77", quand: "Il y a 3 ans", avatar: "🧔",
      texte: "AIDE DE 500 € POUR TOUS !!! L'État verse 500 € à chaque famille. Il suffit de remplir le formulaire sur aide-pour-tous.net avant la fin du mois. Partagez !",
      stats: "👍 8,4 k · 12 k partages" });
  }

  function rechercheAilleurs() {
    return el("div", { class: "fx-page" }, [
      el("div", { class: "fx-page-barre" }, [el("span", { "aria-hidden": "true", text: "🔍" }),
        el("span", { class: "fx-page-adresse", text: "aide 500 euros pour tous" })]),
      el("div", { class: "fx-page-corps" }, [
        el("p", { class: "fx-resultat" }, [el("strong", { text: "Publication de Gégé du 77" }), el("br"), "Partagée 12 000 fois…"]),
        el("p", { class: "fx-resultat" }, [el("strong", { text: "Publication de Sandra B." }), el("br"), "« Quelqu'un sait si c'est vrai ? »"]),
        el("p", { class: "fx-doux", text: "Aucun journal ni site officiel ne parle de cette aide." })
      ])
    ]);
  }

  var QUESTIONS_VERIFIER = [
    { carte: publicationAide, consigne: "Qui ? Qui publie cette information ?",
      choix: ["Une personne inconnue, « Gégé du 77 »", "Le gouvernement", "Un journal connu"],
      explication: "On ne sait pas qui est Gégé du 77 : ce n'est pas une source officielle." },
    { carte: publicationAide, consigne: "Quand ? L'information est-elle récente ?",
      choix: ["Non : elle date d'il y a 3 ans", "Oui : elle date d'aujourd'hui"],
      explication: "Publiée il y a 3 ans : même si elle avait été vraie, elle ne l'est sûrement plus." },
    { carte: publicationAide, consigne: "Où ? Le site « aide-pour-tous.net » est-il une source fiable ?",
      choix: ["Non : c'est un site inconnu, pas un site officiel", "Oui : il parle d'une aide de l'État"],
      explication: "Pour les aides, on passe par les sites officiels, comme service-public.fr. Un site inconnu n'est pas fiable." },
    { carte: rechercheAilleurs, consigne: "Ailleurs ? D'autres sources sérieuses en parlent-elles ?",
      choix: ["Non, aucune", "Oui : beaucoup de gens la partagent"],
      explication: "Beaucoup de partages ne font pas une source sérieuse : aucun journal ni site officiel n'en parle." },
    { carte: publicationAide, consigne: "Alors, je partage cette information ?",
      choix: ["Non, je ne la partage pas", "Oui, pour prévenir ma famille"],
      explication: "Qui ? un inconnu. Quand ? il y a 3 ans. Où ? un site inconnu. Ailleurs ? personne. Je ne partage pas." }
  ];

  function ecranVerifier() {
    var x = preparer("n4-verifier");
    var questions = QUESTIONS_VERIFIER.map(function (q) {
      return { carte: q.carte(), consigne: q.consigne, choix: q.choix, reponse: q.choix[0],
        explication: q.explication, indice: "Regardez bien la publication : le nom, la date, le site." };
    });
    quiz(x, questions, function (statuts) {
      finExercice("n4-verifier", x.panneau, bilanExercice(statuts),
        "Qui ? Quand ? Où ? Ailleurs ? Je ne me contente pas d'un seul message.");
    });
  }

  /* ------------------------------------------------------------------ */
  /* 4. Que cherche l'arnaqueur ? (association levier / phrase)           */
  /* ------------------------------------------------------------------ */

  var LEVIERS = [
    { mot: "« Vous avez 24 h pour agir, après il sera trop tard. »", case: "urgence",
      explication: "L'urgence : on vous presse pour que vous n'ayez pas le temps de réfléchir." },
    { mot: "« Votre compte va être bloqué et vos économies perdues. »", case: "peur",
      explication: "La peur : on vous inquiète pour que vous agissiez tout de suite." },
    { mot: "« Félicitations, vous avez gagné un iPhone 15 ! »", case: "recompense",
      explication: "La récompense : un cadeau trop beau, qu'on n'a jamais demandé." },
    { mot: "« Ici le service sécurité de votre banque. »", case: "autorite",
      explication: "La fausse autorité : on se fait passer pour la banque, la police, la CAF, les impôts…" },
    { mot: "« Maman, j'ai changé de numéro, envoie-moi 300 € vite. »", case: "inhabituel",
      explication: "La demande inhabituelle : un proche qui demande de l'argent d'un nouveau numéro, on vérifie toujours." }
  ];
  var CASES_LEVIERS = [
    { id: "urgence", titre: "⏰ L'urgence" },
    { id: "peur", titre: "😨 La peur" },
    { id: "recompense", titre: "🎁 La récompense" },
    { id: "autorite", titre: "👮 La fausse autorité" },
    { id: "inhabituel", titre: "❓ La demande inhabituelle" }
  ];

  function ecranArnaqueur() {
    var x = preparer("n4-arnaqueur");
    association(x, {
      ecran: "n4-arnaqueur", paires: LEVIERS, cases: CASES_LEVIERS,
      consigne: "Comment l'arnaqueur vous met-il sous pression ? Cliquez sur une phrase, puis sur sa case.",
      erreur: "Pas tout à fait. Que ressent-on en lisant cette phrase ? Réessayez.",
      texteFin: "L'urgence, la peur, la récompense, la fausse autorité, la demande inhabituelle : vous les reconnaissez."
    });
  }

  /* ------------------------------------------------------------------ */
  /* 5. Repérer les signaux d'alerte dans 3 faux messages                 */
  /* ------------------------------------------------------------------ */

  /* Chaque message : des zones à cliquer. alerte = vrai signal ; sinon, partie normale. */
  var SIGNAUX = [
    { id: "sms", titre: "Un SMS",
      zones: {
        heure: { texte: "09:41", expl: "L'heure du message : rien d'anormal." },
        numero: { texte: "+33 6 12 34 56 78", alerte: true, expl: "Un numéro de portable inconnu : rien ne prouve que c'est La Poste." },
        poste: { texte: "La Poste : votre colis n'a pas pu être livré.", expl: "Parler d'un colis n'est pas suspect en soi : c'est la suite qui l'est." },
        demande: { texte: "Merci de mettre à jour vos informations de livraison", alerte: true, expl: "Une demande d'informations : c'est ce que cherche l'arnaqueur." },
        delai: { texte: "sous 24 h, sinon votre colis sera retourné à l'expéditeur.", alerte: true, expl: "L'urgence : 24 h pour vous presser." },
        lien: { texte: "https://laposte-suivi-colis.com", alerte: true, lien: true, expl: "Un lien qui n'est pas le site de La Poste (laposte.fr)." }
      },
      construire: function (z) {
        return el("div", { class: "fx-tel" }, [
          el("div", { class: "fx-tel-haut" }, [z("heure")]),
          el("div", { class: "fx-conv-haut" }, [el("span", { class: "fx-avatar", "aria-hidden": "true", text: "👤" }), z("numero")]),
          el("div", { class: "fx-bulle" }, [z("poste"), " ", z("demande"), " ", z("delai"), z("lien")])
        ]);
      } },
    { id: "mail", titre: "Un mail",
      zones: {
        de: { texte: "service-client@securite-compte.info", alerte: true, expl: "Une adresse bizarre : quel service ? quelle entreprise ?" },
        a: { texte: "moi", expl: "Le destinataire, c'est vous : normal." },
        objet: { texte: "URGENT : votre compte sera suspendu", alerte: true, expl: "Un objet qui fait peur et qui presse." },
        bonjour: { texte: "Bonjour,", expl: "Une formule de politesse : rien d'anormal." },
        texte: { texte: "Nous avons détecté une activité suspecte sur votre compte. Pour éviter sa suspension définitive, vérifiez vos informations dès maintenant.", alerte: true, expl: "Un message pour inquiéter, qui demande vos informations." },
        bouton: { texte: "VÉRIFIER MON COMPTE", alerte: true, lien: true, expl: "Ce bouton est un lien : il mène vers un faux site." },
        delai: { texte: "Vous avez 24 h pour agir.", alerte: true, expl: "L'urgence, encore." },
        signature: { texte: "Cordialement, le service sécurité", expl: "Une signature : pas un signal à elle seule." }
      },
      construire: function (z) {
        return el("div", { class: "fx-mail" }, [
          el("p", {}, [el("strong", { text: "De : " }), z("de")]),
          el("p", {}, [el("strong", { text: "À : " }), z("a")]),
          el("p", {}, [el("strong", { text: "Objet : " }), z("objet")]),
          el("p", { class: "fx-mail-alerte", text: "⚠️ ACTION REQUISE IMMÉDIATEMENT" }),
          el("p", {}, [z("bonjour")]),
          el("p", {}, [z("texte")]),
          el("p", { class: "centre" }, [z("bouton", "fx-zone-bouton")]),
          el("p", {}, [z("delai")]),
          el("p", {}, [z("signature")])
        ]);
      } },
    { id: "page", titre: "Une page de connexion, ouverte depuis un lien reçu par SMS",
      zones: {
        adresse: { texte: "https://securite-paie.com/connexion", alerte: true, expl: "L'adresse n'est pas celle de votre banque : regardez-la toujours, c'est souvent le seul indice." },
        logo: { texte: "🏛️ Ma Banque", expl: "Le logo est copié sur le vrai site : il ne prouve rien." },
        champs: { texte: "Identifiant · Mot de passe", alerte: true, expl: "On vous demande identifiant et mot de passe après un lien reçu par message : c'est le but de l'arnaque." },
        bouton: { texte: "Se connecter", expl: "Un bouton ordinaire : le piège est dans l'adresse de la page." }
      },
      construire: function (z) {
        return el("div", { class: "fx-page" }, [
          el("div", { class: "fx-page-barre" }, [el("span", { "aria-hidden": "true", text: "←  →  ⟳" }), z("adresse")]),
          el("div", { class: "fx-page-corps centre" }, [
            z("logo", "fx-zone-logo"),
            el("p", { text: "Connexion à votre espace" }),
            z("champs", "fx-zone-champs"),
            z("bouton", "fx-zone-bouton")
          ])
        ]);
      } }
  ];

  function ecranSignaux() {
    var x = preparer("n4-signaux");
    var k = 0;
    var statuts = [];
    var erreurs = 0;
    var fini = false;
    var zone = el("div", { class: "fx-signaux" });
    x.scene.appendChild(zone);

    function courant() { return SIGNAUX[k]; }
    function alertes() {
      var z = courant().zones;
      return Object.keys(z).filter(function (id) { return z[id].alerte; });
    }
    function trouves() { return $$(".fx-zone.trouve", zone).length; }

    function panneau(message, classe) {
      x.panneau.innerHTML = "";
      x.panneau.appendChild(el("p", { class: "n2-compteur", text: "Message " + (k + 1) + " sur " + SIGNAUX.length +
        " · signaux trouvés : " + trouves() + " sur " + alertes().length }));
      x.panneau.appendChild(el("p", { class: "n2-texte", text: "Cliquez sur chaque signal d'alerte de ce message." }));
      x.panneau.appendChild(el("p", { class: "n2-message " + (classe || ""), role: "status", text: message || "" }));
      if (fini) {
        var dernier = k === SIGNAUX.length - 1;
        var b = el("button", { type: "button", class: "bouton", text: dernier ? "Terminer" : "Message suivant" });
        b.addEventListener("click", suivant);
        x.panneau.appendChild(el("div", { class: "actions" }, [b]));
        b.focus();
      } else {
        var aide = el("button", { type: "button", class: "bouton bouton-secondaire bouton-petit", text: "💡 Montrer un signal" });
        aide.addEventListener("click", function () { erreurs += 1; montrer(); panneau("Regardez ce qui clignote.", "aide"); });
        x.panneau.appendChild(el("div", { class: "mission-actions" }, [aide]));
      }
    }

    function montrer() {
      var reste = $$(".fx-zone", zone).filter(function (b) {
        var z = courant().zones[b.getAttribute("data-zone")];
        return z.alerte && !b.classList.contains("trouve");
      });
      if (reste[0]) reste[0].classList.add("n2-indice");
    }

    function poser() {
      zone.innerHTML = "";
      erreurs = 0;
      fini = false;
      var m = courant();
      zone.appendChild(el("p", { class: "fx-type", text: m.titre }));
      zone.appendChild(m.construire(function (id, classe) {
        var z = m.zones[id];
        return el("button", { type: "button", class: "fx-zone" + (z.lien ? " fx-zone-lien" : "") + (classe ? " " + classe : ""),
          "data-zone": id, text: z.texte });
      }));
      panneau();
    }

    function suivant() {
      k += 1;
      if (k < SIGNAUX.length) { poser(); return; }
      zone.innerHTML = "";
      finExercice("n4-signaux", x.panneau, bilanExercice(statuts),
        "Urgence + lien + demande d'information = je m'arrête et je vérifie.");
    }

    zone.addEventListener("click", function (ev) {
      var b = ev.target.closest(".fx-zone");
      if (!b) return;
      var z = courant().zones[b.getAttribute("data-zone")];
      if (b.classList.contains("trouve") || b.classList.contains("neutre")) { panneau(z.expl, z.alerte ? "ok" : "aide"); return; }
      if (fini) return;
      if (!z.alerte) {
        erreurs += 1;
        b.classList.add("neutre");
        if (erreurs >= 2) montrer();
        panneau("Ce n'est pas un signal d'alerte. " + z.expl + (erreurs >= 2 ? " Regardez ce qui clignote." : ""), "aide");
        return;
      }
      b.classList.remove("n2-indice");
      b.classList.add("trouve");
      if (trouves() === alertes().length) {
        fini = true;
        statuts.push(erreurs ? "aide" : "premier");
        panneau("✓ " + z.expl + " Tous les signaux sont trouvés !", "ok");
        return;
      }
      panneau("✓ " + z.expl, "ok");
    });

    poser();
  }

  /* ------------------------------------------------------------------ */
  /* 6. Vrai message ou arnaque ? (dans la messagerie du niveau 3)         */
  /* ------------------------------------------------------------------ */

  /* Arnaques de la boîte : pourquoi on les reconnaît. */
  var ARNAQUES = {
    ameli: "Adresse bizarre (pas ameli.fr), urgence (48 h) et demande de coordonnées bancaires.",
    livraison: "Un colis qu'on n'attend pas, une adresse inconnue, de petits frais à payer avant ce soir.",
    banque: "Une banque ne demande jamais votre mot de passe par mail. Et l'adresse n'est pas celle de votre banque.",
    cadeau: "Un cadeau qu'on n'a pas demandé, un lien et « offre limitée » : c'est une arnaque."
  };
  /* Vrais messages : pourquoi ils sont fiables. */
  var FIABLES = {
    colis: "Ce message ne demande rien : ni information, ni argent, ni clic. Il est fiable.",
    marie: "Marie est une amie, elle écrit de son adresse habituelle et ne demande rien.",
    mutuelle: "Votre mutuelle vous envoie votre relevé, sans rien vous demander.",
    mairie: "La mairie vous informe, sans lien ni demande d'informations.",
    pimms: "Le message des ateliers Pimms, attendu, qui ne demande rien de personnel."
  };

  function messagesTri() {
    var liste = [
      { id: "ameli", de: "Assurance Maladie", adr: "remboursement@ameli-dossier-securise.com", objet: "Remboursement en attente : 147,50 €",
        quand: "11:02", ordre: 110, lu: false, lien: "👉 Recevoir mon remboursement",
        texte: "Bonjour,\n\nVous avez droit à un remboursement de 147,50 €. Pour le recevoir, confirmez vos coordonnées bancaires sous 48 h. Passé ce délai, il sera annulé.\n\nLe service remboursement" },
      { id: "colis", de: "Colis Express", adr: "suivi@colis-express.fr", objet: "Votre colis est en route",
        quand: "10:32", ordre: 109, lu: false,
        texte: "Bonjour,\n\nVotre colis n°123456789 est en route : il sera livré demain.\n\nMerci pour votre confiance.\nL'équipe Colis Express" },
      { id: "livraison", de: "Service Livraison", adr: "info@suivi-livraison-fr.info", objet: "Frais de livraison impayés",
        quand: "09:48", ordre: 108, lu: false, lien: "Payer 1,99 € maintenant",
        texte: "Votre colis est bloqué au centre de tri.\n\nRéglez 1,99 € de frais de livraison avant ce soir, sinon il sera détruit." },
      { id: "marie", de: "Marie Dupont", adr: "marie.dupont@exemple.fr", objet: "Photos du week-end",
        quand: "09:15", ordre: 107, lu: false, pj: [{ nom: "montagne.jpg", taille: "2,1 Mo" }],
        texte: "Bonjour !\n\nVoici une photo de notre week-end à la montagne.\n\nÀ bientôt,\nMarie" },
      { id: "banque", de: "Ma Banque", adr: "alerte@banque-securite.net", objet: "⚠️ Votre compte sera bloqué",
        quand: "08:20", ordre: 106, lu: false, lien: "Débloquer mon compte",
        texte: "Activité inhabituelle détectée sur votre compte.\n\nConfirmez immédiatement votre identifiant et votre mot de passe, sinon votre compte sera bloqué." },
      { id: "mutuelle", de: "Ma Mutuelle", adr: "contact@ma-mutuelle.fr", objet: "Votre relevé de remboursements",
        quand: "Hier", ordre: 105, lu: true, pj: [{ nom: "releve-decembre.pdf", taille: "98 Ko" }],
        texte: "Bonjour,\n\nVotre relevé de remboursements de décembre est disponible en pièce jointe.\n\nVotre mutuelle" },
      { id: "cadeau", de: "Jeu Concours", adr: "gagnant@super-cadeaux.biz", objet: "Félicitations, vous avez gagné !",
        quand: "Hier", ordre: 104, lu: false, lien: "🎁 Recevoir mon cadeau",
        texte: "Vous avez été tiré au sort pour gagner un iPhone 15 !\n\nRépondez vite à 3 questions pour le recevoir. Dépêchez-vous, offre limitée !" },
      { id: "mairie", de: "Mairie", adr: "accueil@mairie.exemple.fr", objet: "Inscription à la médiathèque",
        quand: "8 déc.", ordre: 103, lu: true,
        texte: "Bonjour,\n\nVotre inscription à la médiathèque est validée. Votre carte vous attend à l'accueil.\n\nLe service culture" },
      { id: "pimms", de: "Pimms Médiation", adr: "ateliers@exemple.fr", objet: "Dernier atelier : la sécurité",
        quand: "5 déc.", ordre: 102, lu: true, lien: "Voir le programme des ateliers",
        texte: "Bonjour,\n\nLe dernier atelier du cycle parle de sécurité : fake news et arnaques.\n\nÀ bientôt !" }
    ];
    liste.forEach(function (m) { m.dossier = "reception"; });
    return liste;
  }

  function ecranTri() {
    var x = preparer("n4-tri");
    var ids = Object.keys(ARNAQUES);
    var suivi = {};
    ids.forEach(function (id) { suivi[id] = { trouve: false, lien: false, aide: false }; });
    var termine = false;
    var indice = null;
    var mx = new N3.Messagerie({ rangement: false, signalement: true, messages: messagesTri });
    var piege = el("div", { class: "fx-piege", hidden: true, role: "alertdialog", "aria-modal": "true" });
    x.scene.appendChild(el("div", { class: "fx-tri" }, [mx.element, piege]));

    function restants() { return ids.filter(function (id) { return !suivi[id].trouve; }); }
    function statut(id) {
      var s = suivi[id];
      if (!s.trouve) return "non";
      return s.lien || s.aide ? "aide" : "premier";
    }

    mx.apresRendu(function () {
      $$(".mx-msg.n2-indice", mx.element).forEach(function (r) { r.classList.remove("n2-indice"); });
      if (indice && !suivi[indice].trouve) {
        var ligne = $('.mx-msg[data-id="' + indice + '"]', mx.element);
        if (ligne) ligne.classList.add("n2-indice");
      }
    });

    function panneau(message, classe) {
      x.panneau.innerHTML = "";
      var n = ids.length - restants().length;
      x.panneau.appendChild(el("p", { class: "n2-compteur", text: "Arnaques signalées : " + n + " sur " + ids.length }));
      x.panneau.appendChild(el("p", { class: "n2-texte", text: "Ouvrez chaque message de la boîte de réception. Si c'est une arnaque, cliquez sur « ⚠️ Signaler »." }));
      if (message) x.panneau.appendChild(el("p", { class: "n2-message " + (classe || ""), role: "status", text: message }));
      var actions = el("div", { class: "mission-actions" });
      if (restants().length) {
        var aide = el("button", { type: "button", class: "bouton bouton-secondaire bouton-petit", text: "💡 Un indice" });
        aide.addEventListener("click", function () {
          indice = restants()[0];
          suivi[indice].aide = true;
          if (mx.etat.ouvert || mx.etat.dossier !== "reception") mx.ouvrirDossier("reception"); else mx.retour();
          panneau("Regardez le message qui clignote. " + ARNAQUES[indice], "aide");
        });
        actions.appendChild(aide);
      }
      var fin = el("button", { type: "button", class: "bouton" + (restants().length ? " bouton-secondaire bouton-petit" : ""),
        text: restants().length ? "Terminer l'exercice" : "Continuer" });
      fin.addEventListener("click", terminer);
      actions.appendChild(fin);
      x.panneau.appendChild(actions);
    }

    function montrerPiege(id) {
      piege.innerHTML = "";
      var ok = el("button", { type: "button", class: "bouton", text: "J'ai compris" });
      ok.addEventListener("click", function () { piege.hidden = true; });
      piege.appendChild(el("div", { class: "fx-piege-boite" }, [
        el("p", { class: "grand-emoji", "aria-hidden": "true", text: "🎣" }),
        el("strong", { text: "Ce lien était un piège !" }),
        el("p", { text: "Dans la vraie vie, il ouvrirait un faux site qui vole vos informations ou votre argent. Ici, rien ne s'est passé." }),
        el("p", { text: ARNAQUES[id] }),
        el("p", { text: "Le bon réflexe : je ne clique pas, je signale le message." }),
        ok
      ]));
      piege.hidden = false;
      ok.focus();
    }

    mx.ecouter(function (e) {
      if (termine) return;
      if (e.type === "lien") {
        if (ARNAQUES[e.id]) { suivi[e.id].lien = true; montrerPiege(e.id); return; }
        mx.annoncer("Ce lien est sûr : le message vient bien des ateliers Pimms. (Ici, rien ne s'ouvre.)");
        return;
      }
      if (e.type !== "signalement") return;
      if (!ARNAQUES[e.id]) {
        panneau("Ce message n'est pas une arnaque. " + FIABLES[e.id], "aide");
        return;
      }
      if (suivi[e.id].trouve) { mx.annoncer("Ce message est déjà signalé."); return; }
      suivi[e.id].trouve = true;
      if (indice === e.id) indice = null;
      mx.deplacer(e.id, "indesirables");
      if (!restants().length) { panneau("✓ Les 4 arnaques sont signalées, bravo ! " + ARNAQUES[e.id], "ok"); return; }
      panneau("✓ Bien vu, c'est une arnaque. " + ARNAQUES[e.id], "ok");
    });

    function terminer() {
      if (termine) return;
      termine = true;
      piege.hidden = true;
      var bilan = bilanExercice(ids.map(statut));
      bilan.missions = {};
      ids.forEach(function (id) { bilan.missions[id] = statut(id); });
      finExercice("n4-tri", x.panneau, bilan, "Une demande inhabituelle mérite toujours une vérification.");
    }

    panneau();
  }

  /* ------------------------------------------------------------------ */
  /* 7. Que feriez-vous ? (les situations de la présentation)             */
  /* ------------------------------------------------------------------ */

  var SITUATIONS = [
    { carte: function () {
        return bulle({ appli: "whatsapp", contact: "Groupe Famille", heure: "18:02", lien: "https://www.informations.com/cestenorme",
          texte: "Un ami de mon cousin travaille à l'hôpital. Il m'a dit en secret que le gouvernement cache une grande information… Partages la avec tout le monde avant quelle ne soit supprimée !" });
      },
      consigne: "Un message WhatsApp vous demande de partager une information « avant qu'elle soit supprimée ». Votre premier réflexe ?",
      choix: ["Je ne partage pas : je vérifie d'abord", "Je la partage vite à tous mes contacts", "Je clique sur le lien pour en savoir plus"],
      explication: "Un secret, pas de source, « avant qu'elle soit supprimée » : je ne partage pas, je vérifie ailleurs." },
    { carte: function () {
        return bulle({ contact: "+33 7 45 18 22 90", heure: "14:10", lien: "https://gagner-iphone-15.com",
          texte: "Félicitations ! Vous avez été tiré au sort pour gagner un iPhone 15 ! Pour recevoir le cadeau, cliquez vite sur le lien et réponde à 3 questions. Dépêchez-vous, offre limitée !" });
      },
      consigne: "Un SMS vous annonce un cadeau, mais demande de cliquer sur un lien. Votre premier réflexe ?",
      choix: ["Je ne clique pas et je supprime le message", "Je clique vite : l'offre est limitée", "Je réponds aux 3 questions"],
      explication: "Un cadeau qu'on n'a pas demandé + un lien + l'urgence : c'est une arnaque." },
    { carte: function () {
        return publication({ auteur: "Partagé 3 000 fois", quand: "Ce matin", image: { symbole: "🔥🏚️", legende: "Incendie à Paris ce matin !" } });
      },
      consigne: "Une publication montre une photo impressionnante, sans aucune source. Votre premier réflexe ?",
      choix: ["Je cherche si des sources sérieuses en parlent", "Je la partage : une photo, c'est une preuve", "Je la commente pour prévenir tout le monde"],
      explication: "Une photo peut être ancienne, venir d'un autre pays ou être créée par l'intelligence artificielle. Je vérifie : qui, quand, où, ailleurs." },
    { carte: function () {
        return appel({ numero: "09 70 12 34 56", nom: "« Votre banque »",
          texte: "Bonjour, ici votre banque. Pour bloquer une opération suspecte, donnez-moi le code que vous venez de recevoir par SMS." });
      },
      consigne: "Votre banque vous appelle et demande le code reçu par SMS. Votre premier réflexe ?",
      choix: ["Je ne donne pas le code : je raccroche et j'appelle ma banque au numéro de ma carte", "Je donne le code : c'est ma banque", "Je donne le code s'il connaît mon nom"],
      explication: "Personne ne doit vous demander un code reçu par SMS, pas même votre banque. Je raccroche et j'appelle moi-même ma banque." },
    { carte: function () {
        return bulle({ contact: "+33 6 98 76 54 32", heure: "20:47",
          texte: "Coucou c'est moi, j'ai changé de numéro. Peux-tu m'envoyer de l'argent rapidement ? Je t'expliquerai." });
      },
      consigne: "Un proche vous écrit d'un nouveau numéro et demande de l'argent. Votre premier réflexe ?",
      choix: ["J'appelle mon proche à son numéro habituel pour vérifier", "J'envoie l'argent : c'est urgent", "Je réponds pour demander combien"],
      explication: "Une demande inhabituelle mérite toujours une vérification : j'appelle la personne au numéro que je connais." }
  ];

  function ecranSituations() {
    var x = preparer("n4-situations");
    var questions = SITUATIONS.map(function (s) {
      return { carte: s.carte(), consigne: s.consigne, choix: s.choix, reponse: s.choix[0],
        explication: s.explication, indice: "Stop, je regarde, je vérifie, je ne clique pas, je contacte." };
    });
    quiz(x, questions, function (statuts) {
      finExercice("n4-situations", x.panneau, bilanExercice(statuts),
        "Avant de croire, cliquer ou partager : je vérifie.");
    });
  }

  /* ------------------------------------------------------------------ */
  /* 8. Après une arnaque : je le fais / je ne le fais pas                */
  /* ------------------------------------------------------------------ */

  var FAIRE = "✓ Je le fais";
  var PAS = "✗ Je ne le fais pas";
  var GESTES_APRES = [
    { texte: "Je ferme la page.", faire: true, explication: "Je ferme tout de suite le faux site." },
    { texte: "Je remplis les autres informations demandées.", faire: false, explication: "Surtout pas : je ne donne rien de plus." },
    { texte: "Je change mon mot de passe, si je l'ai donné.", faire: true, explication: "Un nouveau mot de passe : l'arnaqueur ne peut plus entrer." },
    { texte: "J'appelle le numéro écrit dans le message.", faire: false, explication: "Ce numéro est peut-être celui de l'arnaqueur. Je prends le numéro officiel : site, carte bancaire, courrier." },
    { texte: "J'ai donné ma carte bancaire : j'appelle vite ma banque.", faire: true, explication: "Votre banque peut faire opposition et bloquer les paiements." },
    { texte: "J'efface le message pour l'oublier.", faire: false, explication: "Je garde le message : c'est une preuve." },
    { texte: "Je contacte l'organisme par son site ou son numéro officiel.", faire: true, explication: "C'est moi qui contacte, par un moyen officiel." },
    { texte: "J'attends quelques jours pour voir ce qui se passe.", faire: false, explication: "Pas de panique, mais il faut agir vite." },
    { texte: "Je garde le message ou une capture d'écran.", faire: true, explication: "Une preuve utile pour la banque ou pour porter plainte." }
  ];

  function ecranErreur() {
    var x = preparer("n4-erreur");
    var questions = melanger(GESTES_APRES).map(function (g) {
      return {
        carte: el("strong", { class: "fx-geste", text: g.texte }),
        consigne: "Vous avez cliqué sur une arnaque et donné des informations. Ce geste, vous le faites ?",
        choix: [FAIRE, PAS], melanger: false, reponse: g.faire ? FAIRE : PAS,
        explication: g.explication,
        indice: "Ce geste vous protège-t-il, ou aide-t-il l'arnaqueur ?"
      };
    });
    quiz(x, questions, function (statuts) {
      finExercice("n4-erreur", x.panneau, bilanExercice(statuts),
        "Pas de panique : le plus important est d'agir rapidement.");
    });
  }

  /* ------------------------------------------------------------------ */
  /* 9. Petit contrôle : une seule réponse par question                   */
  /* ------------------------------------------------------------------ */

  var VRAI = "Vrai";
  var FAUX = "Faux";
  var ARNAQUE = "C'est une arnaque";
  var FIABLE = "C'est un vrai message";
  var CONTROLE = [
    { id: "partage", texte: "Une information très partagée est forcément vraie.", reponse: FAUX,
      explication: "Faux : le nombre de partages ne prouve rien." },
    { id: "code", texte: "Je peux donner le code reçu par SMS à ma banque si elle me le demande.", reponse: FAUX,
      explication: "Faux : on ne donne jamais un code reçu par SMS, même à sa banque." },
    { id: "sources", texte: "Je peux vérifier une information sur plusieurs sources.", reponse: VRAI,
      explication: "Vrai : je ne me contente pas d'un seul message." },
    { id: "photo", texte: "Une photo est forcément une preuve.", reponse: FAUX,
      explication: "Faux : une photo peut être ancienne, modifiée ou créée par l'intelligence artificielle." },
    { id: "officiel", texte: "En cas de doute, je peux passer directement par le site officiel.", reponse: VRAI,
      explication: "Vrai : je tape moi-même l'adresse du site officiel, sans cliquer sur le lien du message." },
    { id: "sms", choix: [ARNAQUE, FIABLE], reponse: ARNAQUE, consigne: "Ce SMS est-il un vrai message ou une arnaque ?",
      carte: function () {
        return bulle({ contact: "+33 6 51 20 77 14", heure: "16:30", lien: "https://impots-rembourse.info",
          texte: "Impôts : vous avez droit à un remboursement de 89 €. Confirmez vos coordonnées bancaires avant ce soir :" });
      },
      explication: "Une arnaque : urgence (avant ce soir) + lien + demande d'informations bancaires. Je m'arrête et je vérifie." }
  ];

  function ecranControle() {
    var x = preparer("n4-controle");
    var i = 0;
    var statuts = {};
    var carte = el("div", { class: "quiz-carte" });
    var choix = el("div", { class: "quiz-choix" });
    x.scene.appendChild(el("div", { class: "quiz" }, [carte, choix]));

    function poser() {
      var q = CONTROLE[i];
      carte.innerHTML = "";
      carte.appendChild(q.carte ? q.carte() : el("strong", { class: "fx-geste", text: "« " + q.texte + " »" }));
      choix.innerHTML = "";
      (q.choix || [VRAI, FAUX]).forEach(function (c) {
        choix.appendChild(el("button", { type: "button", class: "bouton bouton-secondaire", "data-choix": c, text: c }));
      });
      choix.hidden = false;
      x.panneau.innerHTML = "";
      x.panneau.appendChild(el("p", { class: "n2-compteur", text: "Petit contrôle : " + (i + 1) + " sur " + CONTROLE.length }));
      x.panneau.appendChild(el("p", { class: "n2-texte", text: q.consigne || "Vrai ou faux ?" }));
    }

    choix.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-choix]");
      if (!b || choix.hidden) return;
      var q = CONTROLE[i];
      var bon = b.getAttribute("data-choix") === q.reponse;
      statuts[q.id] = bon ? "premier" : "non";
      choix.hidden = true;
      x.panneau.appendChild(el("p", { class: "n2-message " + (bon ? "ok" : "erreur"), role: "status",
        text: (bon ? "✓ " : "Ce n'est pas ça. ") + q.explication }));
      var dernier = i === CONTROLE.length - 1;
      var suite = el("button", { type: "button", class: "bouton", text: dernier ? "Terminer" : "Question suivante" });
      suite.addEventListener("click", function () {
        i += 1;
        if (i < CONTROLE.length) { poser(); return; }
        carte.remove();
        var liste = CONTROLE.map(function (c) { return statuts[c.id]; });
        var bilan = bilanExercice(liste);
        bilan.controle = statuts;
        finExercice("n4-controle", x.panneau, bilan, "Petit contrôle terminé. Dernière étape : votre point d'arrivée.");
      });
      x.panneau.appendChild(el("div", { class: "actions" }, [suite]));
      suite.focus();
    });

    poser();
  }

  /* ------------------------------------------------------------------ */
  /* 10. Mon point d'arrivée (questionnaire de fin) et fin du cycle       */
  /* ------------------------------------------------------------------ */

  var REPONSES = ["Non", "Un peu", "Oui"];
  var VISAGES = ["🙁", "😐", "🙂"];

  function ecranArrivee() {
    var x = preparer("n4-arrivee");
    var capacites = api().capacites || [];
    var essais = 0;
    var envoye = false;
    var corps = el("tbody");
    capacites.forEach(function (texte, i) {
      var tr = el("tr", { "data-ligne": String(i) }, [el("td", { text: texte })]);
      REPONSES.forEach(function (r) {
        tr.appendChild(el("td", {}, [el("input", { type: "radio", name: "arrivee-" + i, value: r, "aria-label": texte + " : " + r })]));
      });
      corps.appendChild(tr);
    });
    var entete = el("tr", {}, [el("th")].concat(REPONSES.map(function (r, k) {
      return el("th", {}, [el("span", { class: "visage", "aria-hidden": "true", text: VISAGES[k] }), el("br"), r]);
    })));
    x.scene.appendChild(el("div", { class: "bloc n4-arrivee" }, [
      el("p", { class: "n2-texte", text: "Aujourd'hui, je me sens capable de…" }),
      el("table", { class: "grille-capacites" }, [el("thead", {}, [entete]), corps])
    ]));

    var message = el("p", { class: "n2-message", role: "status" });
    var valider = el("button", { type: "button", class: "bouton bouton-grand", text: "Valider" });
    x.panneau.appendChild(el("p", { class: "n2-texte", text: "Les mêmes questions qu'au premier atelier : une réponse par ligne, puis « Valider »." }));
    x.panneau.appendChild(message);
    x.panneau.appendChild(valider);

    corps.addEventListener("change", function (ev) {
      var tr = ev.target.closest("tr");
      if (tr) tr.classList.remove("manque");
    });

    valider.addEventListener("click", function () {
      if (envoye) return;
      var reponses = capacites.map(function (_, i) {
        var c = $('input[name="arrivee-' + i + '"]:checked', corps);
        return c ? c.value : null;
      });
      var manquent = reponses.filter(function (r) { return !r; }).length;
      $$("tr[data-ligne]", corps).forEach(function (tr, i) { tr.classList.toggle("manque", !reponses[i]); });
      if (manquent && essais === 0) {
        essais += 1;
        message.className = "n2-message erreur";
        message.textContent = "Il manque " + manquent + " réponse" + (manquent > 1 ? "s" : "") + " (en rouge). Cliquez encore sur « Valider » pour terminer quand même.";
        return;
      }
      envoye = true;
      terminerCycle(reponses);
    });
  }

  function terminerCycle(capacites) {
    api().envoyer("n4-point-d-arrivee", { statut: "fait", capacites: capacites });
    var resultats = O.resultats();
    var controle = resultats["n4-controle"];
    var exercices = {};
    Object.keys(resultats).filter(function (k) { return /^n4-/.test(k) && k !== "n4-controle"; }).forEach(function (k) {
      exercices[k.replace(/^n4-/, "")] = { reussis: resultats[k].reussis, total: resultats[k].total };
    });
    api().terminer({
      statut: "fait",
      reussis: controle ? controle.reussis : 0,
      total: CONTROLE.length,
      controle: controle ? controle.controle : null,
      missions: resultats["n4-tri"] ? resultats["n4-tri"].missions : null,
      exercices: exercices,
      capacites: capacites
    }, 4);
  }

  /* ------------------------------------------------------------------ */
  /* Branchement                                                          */
  /* ------------------------------------------------------------------ */

  N2.ajouter({
    suite: SUITE,
    titres: TITRES,
    constructeurs: {
      "n4-fakenews": ecranFakenews,
      "n4-verifier": ecranVerifier,
      "n4-arnaqueur": ecranArnaqueur,
      "n4-signaux": ecranSignaux,
      "n4-tri": ecranTri,
      "n4-situations": ecranSituations,
      "n4-erreur": ecranErreur,
      "n4-controle": ecranControle,
      "n4-arrivee": ecranArrivee
    }
  });
})();
