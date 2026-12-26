(() => {
  const page = document.body.dataset.page;
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const agenda = "/rendez-vous/mes-rendez-vous.html";
  const el = key => document.getElementById(key);
  const liste = el("suivi");
  const statuts = {
    EN_ATTENTE: "En attente", ACCEPTEE: "Acceptée", REFUSEE: "Refusée",
    CONFIRME: "Confirmé", ANNULE: "Annulé", REFUSE: "Refusé", TERMINE: "Terminé",
    REPARE: "Réparé", A_REVOIR: "À revoir", IRREPARABLE: "Irréparable"
  };
  const format = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Africa/Casablanca", day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit"
  });
  const horaire = r => format.formatRange(new Date(r.date_debut), new Date(r.date_fin));
  const nom = p => p.prenom + " " + p.nom;
  const actif = r => ["EN_ATTENTE", "CONFIRME"].includes(r.statut);
  const reservation = numero => "/rendez-vous/reservation.html?id=" + numero;
  let enCours = false;

  function bloc(tag, texte = "", classe = "") {
    const node = document.createElement(tag);
    node.textContent = texte;
    node.className = classe;
    return node;
  }

  function lien(texte, url) {
    const a = bloc("a", texte, "btn btn-secondary");
    a.href = url;
    return a;
  }

  function ligne(titre, statut) {
    const article = bloc("article");
    const entete = bloc("div", "", "ligne");
    entete.append(bloc("h3", titre), bloc("span", statuts[statut], "etat " + statut));
    article.append(entete);
    liste.append(article);
    return article;
  }

  function action(label, question, url, message, body) {
    const bouton = bloc("button", label, "btn " + (body || label === "Accepter" ? "btn-primary" : "btn-secondary"));
    bouton.addEventListener("click", async () => {
      if (enCours || !confirm(question)) return;
      enCours = true;
      bouton.disabled = true;
      el("message").textContent = "";
      el("erreur").textContent = "";
      try {
        await api(url, body ? "POST" : "PATCH", body);
        if (body) return location.replace(agenda + "?ok=reservation");
        el("message").textContent = message;
        await charger();
        if (el("erreur").textContent) el("erreur").focus();
        else el("message").focus();
      } catch (e) {
        if (e.status === 401) return location.replace("/connexion.html");
        await charger();
        el("erreur").textContent = [e.message, el("erreur").textContent].filter(Boolean).join(" ");
        el("erreur").focus();
      } finally {
        enCours = false;
        bouton.disabled = false;
      }
    });
    return bouton;
  }

  function profil(idReparateur) {
    const details = bloc("details");
    const contenu = bloc("div");
    details.append(bloc("summary", "Profil du réparateur"), contenu);
    let charge = false;
    details.addEventListener("toggle", async () => {
      if (!details.open || charge) return;
      charge = true;
      contenu.textContent = "Chargement…";
      try {
        const { reparateur: r } = await api("/api/utilisateurs/reparateurs/" + idReparateur);
        const infos = [r.ville];
        if (r.experience != null) infos.push(r.experience + (r.experience > 1 ? " ans" : " an") + " d’expérience");
        contenu.replaceChildren(bloc("p", infos.filter(Boolean).join(" · "), "muted"),
          bloc("p", r.biographie || "Aucune biographie renseignée.", "texte"),
          bloc("p", r.competences.map(c => c.libelle).join(" · ") || "Aucune compétence renseignée."));
      } catch (e) {
        contenu.textContent = e.message;
        charge = false;
      }
    });
    return details;
  }

  async function demande() {
    if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
      throw new Error("Choisissez une demande depuis Mes demandes.");
    }
    const [{ demande: d }, { propositions }] = await Promise.all([
      api("/api/demandes/" + id), api("/api/propositions/demande/" + id)
    ]);
    const offres = propositions.filter(p => p.statut !== "RETIREE");
    const choix = offres.find(p => p.statut === "ACCEPTEE");
    liste.append(bloc("h2", d.titre));
    let libre = false;
    if (choix && d.statut === "ATTRIBUEE") {
      const { rendez_vous } = await api("/api/rendez-vous");
      libre = !rendez_vous.some(r => r.id_demande === d.id_demande && actif(r));
    }
    if (page === "reservation") {
      if (libre) return creneaux(choix);
      liste.append(bloc("p", "Cette demande ne permet pas de nouvelle réservation."),
        lien("Voir les propositions", "/beneficiaire/propositions.html?id=" + id),
        lien("Mes rendez-vous", agenda));
      return;
    }
    if (!offres.length) liste.append(bloc("p", "Aucune proposition à afficher.", "muted"));
    for (const p of offres.sort((a, b) => Number(b === choix) - Number(a === choix))) {
      const article = ligne(nom(p), p.statut);
      article.append(bloc("p", format.format(new Date(p.date_proposition)), "muted"),
        bloc("p", p.message, "texte"), profil(p.id_reparateur));
      const actions = bloc("div", "", "actions");
      if (p.statut === "EN_ATTENTE" && d.statut === "OUVERTE") {
        const url = "/api/propositions/" + p.id_proposition;
        actions.append(
          action("Accepter", "Accepter la proposition de " + nom(p) + " ? Les autres propositions en attente seront refusées.",
            url + "/accepter", "Proposition acceptée. Vous pouvez choisir un créneau."),
          action("Refuser", "Refuser la proposition de " + nom(p) + " ?", url + "/refuser", "Proposition refusée.")
        );
      } else if (p === choix) {
        actions.append(libre ? lien("Choisir un créneau", reservation(id)) : lien("Mes rendez-vous", agenda));
      }
      if (actions.childElementCount) article.append(actions);
    }
  }

  async function creneaux(p) {
    const { creneaux } = await api("/api/creneaux?id_reparateur=" + p.id_reparateur);
    liste.append(bloc("p", nom(p) + " · Heure du Maroc", "muted"));
    if (!creneaux.length) liste.append(bloc("p", "Aucun créneau disponible. Réessayez plus tard."));
    for (const c of creneaux) {
      const article = bloc("article", "", "creneau");
      const date = horaire(c);
      article.append(bloc("p", date, "horaire"),
        action("Réserver", "Demander un rendez-vous avec " + nom(p) + " le " + date + " ?",
          "/api/rendez-vous", "", { id_proposition: Number(p.id_proposition), id_creneau: Number(c.id_creneau) }));
      liste.append(article);
    }
  }

  function compteRendu(idRdv, rapport) {
    const details = bloc("details");
    const contenu = bloc("div");
    details.append(bloc("summary", "Lire le compte rendu"), contenu);
    let chargement = false;
    details.addEventListener("toggle", async () => {
      if (!details.open || chargement) return;
      chargement = true;
      contenu.textContent = "Chargement…";
      try {
        if (!rapport) {
          const data = await api("/api/rapports/rendez-vous/" + idRdv);
          rapport = data.rapport;
        }
        contenu.replaceChildren(bloc("p", statuts[rapport.resultat] + " · " +
          format.format(new Date(rapport.date_redaction)), "muted"),
          bloc("p", rapport.diagnostic, "texte"));
      } catch (e) {
        contenu.textContent = e.message;
        chargement = false;
      }
    });
    return details;
  }

  async function rendezVous() {
    const historique = params.get("vue") === "historique";
    el(historique ? "historique" : "agenda").setAttribute("aria-current", "page");
    if (historique) el("titre").textContent = document.title = "Historique des interventions";
    const [{ rendez_vous }, { demandes }] = await Promise.all([
      api("/api/rendez-vous"), api("/api/demandes/mes-demandes")
    ]);
    if (!historique && params.get("ok") === "reservation") {
      el("message").textContent = "Réservation envoyée. Le réparateur doit encore confirmer le rendez-vous.";
      history.replaceState(null, "", agenda);
    }
    const disponibles = new Set(demandes.filter(d => d.statut === "ATTRIBUEE").map(d => d.id_demande));
    const actifs = rendez_vous.filter(actif);
    for (const r of actifs) disponibles.delete(r.id_demande);
    if (historique) {
      const { historique: interventions } = await api("/api/rapports/historique");
      if (!interventions.length) liste.append(bloc("p", "Aucune intervention terminée.", "muted"));
      for (const { rendez_vous: r, rapport } of interventions) {
        const article = ligne(r.titre, rapport.resultat);
        article.append(bloc("p", nom(r.reparateur) + " · " + horaire(r), "muted"));
        article.append(compteRendu(r.id_rdv, rapport));
        if (disponibles.delete(r.id_demande) && rapport.resultat === "A_REVOIR") {
          article.append(lien("Réserver une nouvelle visite", reservation(r.id_demande)));
        }
      }
      return;
    }

    liste.append(bloc("h2", "Rendez-vous actifs"), bloc("p", "Heure du Maroc", "muted"));
    if (!actifs.length) liste.append(bloc("p", "Aucun rendez-vous actif."));
    for (const r of actifs.sort((a, b) => new Date(a.date_debut) - new Date(b.date_debut))) {
      const article = ligne(r.titre, r.statut);
      article.append(bloc("p", horaire(r), "horaire"), bloc("p", nom(r.reparateur), "muted"),
        action("Annuler le rendez-vous", "Annuler le rendez-vous du " + horaire(r) + " ?",
          "/api/rendez-vous/" + r.id_rdv + "/annuler", "Rendez-vous annulé. Vous pouvez choisir un autre créneau."));
    }
    if (disponibles.size) {
      liste.append(bloc("h2", "À planifier"));
      for (const d of demandes.filter(d => disponibles.has(d.id_demande))) {
        const article = bloc("article", "", "creneau");
        article.append(bloc("h3", d.titre), lien("Choisir un créneau", reservation(d.id_demande)));
        liste.append(article);
      }
    }
    const autres = rendez_vous.filter(r => !actif(r));
    if (autres.length) liste.append(bloc("h2", "Rendez-vous passés ou annulés"));
    for (const r of autres.sort((a, b) => new Date(b.date_debut) - new Date(a.date_debut))) {
      const article = ligne(r.titre, r.statut);
      article.append(bloc("p", nom(r.reparateur) + " · " + horaire(r), "muted"));
      if (r.statut === "TERMINE") article.append(compteRendu(r.id_rdv));
    }
  }

  async function charger() {
    liste.replaceChildren();
    el("chargement").hidden = false;
    try {
      const user = await utilisateurActuel();
      if (!user) return location.replace("/connexion.html");
      if (user.role !== "BENEFICIAIRE") {
        return location.replace("/reparateur/dashboard.html");
      }
      if (page === "agenda") await rendezVous();
      else await demande();
    } catch (e) {
      if (e.status === 401) return location.replace("/connexion.html");
      el("erreur").textContent = e.message;
      liste.append(lien("Réessayer", location.href));
    } finally {
      el("chargement").hidden = true;
    }
  }

  charger();
  window.addEventListener("pageshow", event => {
    if (event.persisted) location.reload();
  });
})();
