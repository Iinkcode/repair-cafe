const statutTexte = {
  OUVERTE: "Ouverte", ATTRIBUEE: "Attribuée", EN_COURS: "En cours",
  CLOTUREE: "Clôturée", ANNULEE: "Annulée"
};
const urgences = { FAIBLE: "Faible", NORMALE: "Normale", URGENTE: "Urgente" };
const dateCourte = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Africa/Casablanca", day: "numeric", month: "short", year: "numeric"
});

function correspond(demande, statut) {
  if (statut === "suivi") return ["ATTRIBUEE", "EN_COURS"].includes(demande.statut);
  return !statut || demande.statut === statut;
}

function bloc(balise, classe, texte) {
  const noeud = document.createElement(balise);
  noeud.className = classe;
  noeud.textContent = texte;
  return noeud;
}

function propositionsEnAttente(demandes) {
  // Pour une demande ouverte, le compteur exclut les refus et les retraits.
  const ouvertes = demandes.filter(d => d.statut === "OUVERTE" && Number(d.nombre_propositions) > 0);
  const total = ouvertes.reduce((n, d) => n + Number(d.nombre_propositions), 0);
  return { total, ouvertes };
}

function prochainRendezVous(rendezVous, maintenant = Date.now()) {
  return rendezVous.filter(r => ["EN_ATTENTE", "CONFIRME"].includes(r.statut)
    && Date.parse(r.date_debut) >= maintenant)
    .sort((a, b) => Date.parse(a.date_debut) - Date.parse(b.date_debut))[0];
}

async function afficherPriorites(demandes) {
  const { total, ouvertes } = propositionsEnAttente(demandes);
  element("attente").textContent = total
    ? total + (total === 1 ? " proposition à examiner" : " propositions à examiner")
    : "Vous êtes à jour.";
  const lien = element("examiner");
  lien.hidden = !total;
  if (ouvertes.length === 1) {
    lien.href = "/beneficiaire/propositions.html?id=" + ouvertes[0].id_demande;
  } else if (ouvertes.length > 1) {
    lien.href = mesDemandesUrl + "?statut=OUVERTE";
    lien.textContent = "Voir les demandes ouvertes →";
  }

  const zone = element("prochain");
  try {
    const { rendez_vous } = await api("/api/rendez-vous");
    const rdv = prochainRendezVous(rendez_vous);
    if (!rdv) {
      zone.textContent = "Aucun rendez-vous à venir.";
      return;
    }
    const date = new Date(rdv.date_debut).toLocaleString("fr-FR", {
      timeZone: "Africa/Casablanca", dateStyle: "medium", timeStyle: "short"
    });
    zone.textContent = rdv.titre + " · " + date + " (Maroc) · " +
      (rdv.statut === "CONFIRME" ? "Confirmé" : "En attente de confirmation");
  } catch (e) {
    if (e.status === 401) return location.replace("/connexion.html");
    zone.textContent = "Agenda temporairement indisponible.";
  }
}

async function chargerDemandes(user) {
  const { demandes } = await api("/api/demandes/mes-demandes");
  if (page === "tableau") {
    element("prenom").textContent = user.prenom;
    element("ouvertes").textContent = demandes.filter(d => correspond(d, "OUVERTE")).length;
    element("suivi").textContent = demandes.filter(d => correspond(d, "suivi")).length;
    element("cloturees").textContent = demandes.filter(d => correspond(d, "CLOTUREE")).length;
    afficherListe(demandes.slice(0, 4));
    afficherPriorites(demandes);
    return;
  }

  const filtre = element("statut");
  const choix = parametresPage.get("statut");
  if (choix === "suivi" || Object.hasOwn(statutTexte, choix)) filtre.value = choix;
  function filtrer() {
    const lignes = demandes.filter(d => correspond(d, filtre.value));
    element("nombre").textContent = lignes.length + (lignes.length > 1 ? " demandes" : " demande");
    afficherListe(lignes);
  }
  filtre.addEventListener("change", filtrer);
  filtrer();
  preparerAnnulation();
}

function afficherListe(lignes) {
  const liste = element("liste");
  liste.replaceChildren();
  if (!lignes.length) {
    const filtreActif = page === "liste" && element("statut").value;
    const vide = bloc("div", "vide", "");
    if (filtreActif) {
      vide.append(bloc("p", "", "Aucune demande avec ce statut."));
      const bouton = bloc("button", "btn btn-secondary", "Afficher tous les statuts");
      bouton.onclick = () => {
        element("statut").value = "";
        element("statut").dispatchEvent(new Event("change"));
      };
      vide.append(bouton);
    } else {
      vide.append(bloc("h2", "", "Quel objet voulez-vous faire réparer ?"));
      vide.append(bloc("p", "muted", "Publiez une première demande pour recevoir des propositions."));
      const lien = bloc("a", "btn btn-primary", "Déposer ma première demande");
      lien.href = nouvelleUrl;
      vide.append(lien);
    }
    liste.append(vide);
    return;
  }

  for (const d of lignes) {
    const article = bloc("article", "annonce", "");
    const info = bloc("div", "info-demande", "");
    const meta = [d.competence, d.ville, dateCourte.format(new Date(d.date_publication))];
    info.append(bloc("h3", "", d.titre), bloc("p", "muted", meta.join(" · ")));
    const n = Number(d.nombre_propositions);
    const compte = bloc("a", "compte", n + (n > 1 ? " propositions" : " proposition"));
    compte.href = "/beneficiaire/propositions.html?id=" + d.id_demande;
    compte.setAttribute("aria-label", "Voir les propositions pour " + d.titre);
    if (d.statut === "ATTRIBUEE") compte.textContent = "Réservation →";
    const statut = bloc("span", "etat " + d.statut, statutTexte[d.statut]);
    article.append(info, statut, compte);

    if (page === "tableau") {
      const lien = bloc("a", "ouvrir", "Voir →");
      lien.href = mesDemandesUrl + "#demande-" + d.id_demande;
      lien.setAttribute("aria-label", "Voir la demande " + d.titre);
      article.append(lien);
    } else {
      article.id = "demande-" + d.id_demande;
      const details = bloc("details", "detail", "");
      details.append(bloc("summary", "", "Détails"));
      details.append(bloc("p", "muted", d.nom_objet + " · Urgence " + urgences[d.urgence].toLowerCase()));
      details.append(bloc("p", "", d.description_panne));
      if (location.hash === "#" + article.id) details.open = true;
      if (d.statut === "OUVERTE") {
        const actions = bloc("div", "actions", "");
        const modifier = bloc("a", "btn btn-secondary", "Modifier");
        modifier.href = nouvelleUrl + "?id=" + d.id_demande;
        const annuler = bloc("button", "annuler", "Annuler la demande");
        annuler.onclick = () => demanderConfirmation(d);
        actions.append(modifier, annuler);
        article.append(actions);
      }
      article.append(details);
    }
    liste.append(article);
  }
  if (page === "liste" && /^#demande-\d+$/.test(location.hash)) {
    requestAnimationFrame(() => element(location.hash.slice(1))?.scrollIntoView());
  }
}

let selection = null;

function demanderConfirmation(d) {
  selection = d.id_demande;
  element("erreur-annulation").textContent = "";
  element("detail-confirmation").textContent = "« " + d.titre +
    " » quittera la liste publique. Les propositions en attente seront refusées. Cette action est définitive.";
  element("confirmation").showModal();
}

function preparerAnnulation() {
  const popup = element("confirmation");
  const confirmer = element("confirmer");
  const garder = element("garder");
  garder.onclick = () => popup.close();
  popup.addEventListener("cancel", e => {
    if (confirmer.disabled) e.preventDefault();
  });
  confirmer.onclick = async () => {
    if (!selection || confirmer.disabled) return;
    confirmer.disabled = garder.disabled = true;
    try {
      await api("/api/demandes/" + selection + "/annuler", "PATCH", {});
      location.replace(mesDemandesUrl + "?ok=annulation");
    } catch (e) {
      if (e.status === 401) return location.replace("/connexion.html");
      element("erreur-annulation").textContent = e.message;
      confirmer.disabled = garder.disabled = false;
    }
  };
}

async function preparerDemande() {
  const id = parametresPage.get("id");
  const form = element("demande");
  const champs = form.elements;
  const bouton = form.querySelector('button[type="submit"]');
  const catalogue = await api("/api/competences");
  const categories = Array.isArray(catalogue) ? catalogue : catalogue.competences;
  if (!categories?.length) throw new Error("Aucune catégorie disponible pour le moment.");
  for (const c of categories) {
    champs.id_competence.add(new Option(c.libelle, c.id_competence));
  }

  if (id !== null) {
    if (!/^[1-9]\d*$/.test(id)) throw new Error("Identifiant de demande invalide.");
    const { demandes } = await api("/api/demandes/mes-demandes");
    const d = demandes.find(item => String(item.id_demande) === id);
    if (!d || d.statut !== "OUVERTE") throw new Error("Cette demande ne peut pas être modifiée.");
    document.title = "Modifier ma demande · Repair Café";
    element("titre-form").textContent = "Modifier ma demande";
    bouton.textContent = "Enregistrer";
    for (const nom of ["titre", "nom_objet", "description_panne", "ville", "urgence", "id_competence"]) {
      champs[nom].value = d[nom];
    }
    if (d.nombre_propositions > 0) {
      champs.id_competence.disabled = true;
      element("categorie-fixe").hidden = false;
    }
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (bouton.disabled) return;
    element("erreur").textContent = "";
    const data = {
      titre: champs.titre.value.trim(),
      nom_objet: champs.nom_objet.value.trim(),
      description_panne: champs.description_panne.value.trim(),
      ville: champs.ville.value.trim(),
      urgence: champs.urgence.value,
      id_competence: Number(champs.id_competence.value)
    };
    if (Object.values(data).some(valeur => !valeur)) {
      erreurEspace(new Error("Complétez tous les champs avant de continuer."));
      return;
    }
    bouton.disabled = true;
    try {
      const url = id ? "/api/demandes/" + id : "/api/demandes";
      const { demande } = await api(url, id ? "PUT" : "POST", data);
      const action = id ? "modification" : "creation";
      location.replace(mesDemandesUrl + "?ok=" + action + "#demande-" + demande.id_demande);
    } catch (e) {
      erreurEspace(e);
      bouton.disabled = false;
    }
  });
  bouton.disabled = false;
}
