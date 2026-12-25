const liste = document.querySelector("#liste-rdv");
const historique = document.querySelector("#liste-historique");
const message = document.querySelector("#rdv-message");

let traitement = false;

function afficherMessage(texte, erreur = false) {
    message.textContent = texte;

    message.style.color = erreur
        ? "var(--danger)"
        : "var(--success)";
}

function formaterDate(date) {
    return new Date(date).toLocaleString("fr-MA", {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

function creerBouton(texte, classe, action) {

    const bouton = document.createElement("button");

    bouton.type = "button";
    bouton.className = classe;
    bouton.textContent = texte;

    bouton.addEventListener("click", action);

    return bouton;
}

async function chargerRendezVous() {

    const data = await api("/api/rendez-vous");

    liste.replaceChildren();

    if (!data.rendez_vous.length) {
        liste.textContent = "Aucun rendez-vous enregistré.";
        return;
    }

    const statuts = {
        EN_ATTENTE: "En attente",
        CONFIRME: "Confirmé",
        REFUSE: "Refusé",
        ANNULE: "Annulé",
        TERMINE: "Terminé"
    };

    data.rendez_vous.forEach(rdv => {

        const article = document.createElement("article");
        article.className = "proposition-item";

        const entete = document.createElement("div");
        entete.className = "proposition-heading";

        const titre = document.createElement("h3");
        titre.textContent = rdv.titre;

        const statut = document.createElement("span");

        statut.className = `repair-status ${rdv.statut}`;
        statut.textContent = statuts[rdv.statut] || rdv.statut;

        entete.append(titre, statut);

        const beneficiaire = document.createElement("p");

        beneficiaire.textContent =
            `Bénéficiaire : ${rdv.beneficiaire.prenom} ${rdv.beneficiaire.nom}`;

        const date = document.createElement("p");

        date.textContent =
            `${formaterDate(rdv.date_debut)} — ${formaterDate(rdv.date_fin)}`;

        date.className = "muted";

        const actions = document.createElement("div");
        actions.className = "creneau-actions";

        if (rdv.statut === "EN_ATTENTE") {

            const confirmer = creerBouton(
                "Confirmer",
                "btn btn-primary",
                () => modifierRendezVous(rdv.id_rdv, "confirmer")
            );

            const refuser = creerBouton(
                "Refuser",
                "btn btn-retirer",
                () => modifierRendezVous(rdv.id_rdv, "refuser")
            );

            actions.append(confirmer, refuser);
        }

        if (rdv.statut === "CONFIRME") {

            const lien = document.createElement("a");

            lien.className = "btn btn-primary";

            lien.href =
                `/rendez-vous/compte-rendu.html?id_rdv=${rdv.id_rdv}`;

            lien.textContent = "Rédiger le compte rendu";

            actions.appendChild(lien);
        }

        article.append(entete, beneficiaire, date, actions);

        liste.appendChild(article);
    });
}

async function modifierRendezVous(id, action) {

    if (traitement) {
        return;
    }

    if (!confirm(`Voulez-vous ${action} ce rendez-vous ?`)) {
        return;
    }

    traitement = true;

    try {

        await api(`/api/rendez-vous/${id}/${action}`, "PATCH");

        afficherMessage(
            action === "confirmer"
                ? "Rendez-vous confirmé."
                : "Rendez-vous refusé."
        );

        await chargerRendezVous();

    } catch (error) {

        afficherMessage(error.message, true);

    } finally {

        traitement = false;
    }
}

async function chargerHistorique() {

    const data = await api("/api/rapports/historique");

    historique.replaceChildren();

    if (!data.historique.length) {

        historique.textContent = "Aucune intervention terminée.";
        return;
    }

    const resultats = {
        REPARE: "Réparé",
        IRREPARABLE: "Irréparable",
        A_REVOIR: "À revoir"
    };

    data.historique.forEach(intervention => {

        const rdv = intervention.rendez_vous;
        const rapport = intervention.rapport;

        const article = document.createElement("article");
        article.className = "proposition-item";

        const titre = document.createElement("h3");
        titre.textContent = rdv.titre;

        const resultat = document.createElement("p");

        resultat.textContent =
            `Résultat : ${resultats[rapport.resultat]}`;

        const diagnostic = document.createElement("p");

        diagnostic.textContent =
            `Diagnostic : ${rapport.diagnostic}`;

        const date = document.createElement("p");

        date.textContent =
            `Rédigé le ${formaterDate(rapport.date_redaction)}`;

        date.className = "muted";

        article.append(titre, resultat, diagnostic, date);

        historique.appendChild(article);
    });
}

async function initialiser() {

    try {

        const utilisateur = await utilisateurActuel();

        if (!utilisateur) {
            window.location.href = "/connexion.html";
            return;
        }

        if (utilisateur.role !== "REPARATEUR") {
            window.location.href = "/beneficiaire/dashboard.html";
            return;
        }

        if (new URLSearchParams(location.search).get("rapport") === "cree") {
            afficherMessage("Compte rendu enregistré avec succès.");
        }

        await chargerRendezVous();

        await chargerHistorique();

    } catch (error) {

        afficherMessage(error.message, true);
    }
}

initialiser();