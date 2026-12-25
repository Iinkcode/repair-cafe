const liste = document.querySelector("#liste-propositions");
const message = document.querySelector("#proposition-message");
const formulaire = document.querySelector("#form-proposition");
const section = document.querySelector("#section-proposition");

const parametres = new URLSearchParams(window.location.search);

const idDemande = Number(parametres.get("id_demande"));

let traitement = false;

function afficherMessage(texte, erreur = false) {
    message.textContent = texte;

    message.style.color = erreur
        ? "var(--danger)"
        : "var(--success)";
}

async function chargerPropositions() {

    const data = await api("/api/propositions/mes-propositions");

    liste.replaceChildren();

    if (!data.propositions.length) {
        liste.textContent = "Vous n'avez envoyé aucune proposition.";
        return;
    }

    const statuts = {
        EN_ATTENTE: "En attente",
        ACCEPTEE: "Acceptée",
        REFUSEE: "Refusée",
        RETIREE: "Retirée"
    };

    data.propositions.forEach(proposition => {

        const article = document.createElement("article");
        article.className = "proposition-item";

        const entete = document.createElement("div");
        entete.className = "proposition-heading";

        const titre = document.createElement("h3");
        titre.textContent = proposition.titre;

        const statut = document.createElement("span");
        statut.className =
            `repair-status ${proposition.statut}`;

        statut.textContent =
            statuts[proposition.statut] || proposition.statut;

        const description = document.createElement("p");
        description.textContent = proposition.message;

        const date = document.createElement("p");
        date.className = "muted";

        date.textContent = new Date(
            proposition.date_proposition
        ).toLocaleString("fr-MA", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "Africa/Casablanca"
        });

        entete.append(titre, statut);
        article.append(entete, description, date);

        if (proposition.statut === "EN_ATTENTE") {

            const bouton = document.createElement("button");

            bouton.type = "button";
            bouton.className = "btn btn-retirer";
            bouton.textContent = "Retirer la proposition";

            bouton.addEventListener("click", () => {
                retirerProposition(proposition.id_proposition);
            });

            article.appendChild(bouton);
        }

        liste.appendChild(article);
    });
}

async function preparerFormulaire() {

    if (!Number.isSafeInteger(idDemande) || idDemande <= 0) {
        return;
    }

    const data = await api(`/api/demandes/${idDemande}`);

    if (data.demande.statut !== "OUVERTE") {
        afficherMessage("Cette demande n'est plus ouverte.", true);
        return;
    }

    document.querySelector("#titre-demande").textContent =
        data.demande.titre;

    section.hidden = false;
}

formulaire.addEventListener("submit", async event => {

    event.preventDefault();

    if (traitement || idDemande <= 0) {
        return;
    }

    const texte = document.querySelector("#message-proposition")
        .value.trim();

    if (!texte) {
        afficherMessage("Veuillez saisir un message.", true);
        return;
    }

    traitement = true;

    const bouton = formulaire.querySelector("button");
    bouton.disabled = true;

    try {

        await api("/api/propositions", "POST", {
            id_demande: idDemande,
            message: texte
        });

        formulaire.reset();
        section.hidden = true;

        window.history.replaceState(
            null,
            "",
            window.location.pathname
        );

        afficherMessage("Proposition envoyée avec succès.");

        await chargerPropositions();

    } catch (error) {

        afficherMessage(error.message, true);

    } finally {

        traitement = false;
        bouton.disabled = false;
    }
});

async function retirerProposition(id) {

    if (traitement) {
        return;
    }

    if (!confirm("Voulez-vous retirer cette proposition ?")) {
        return;
    }

    traitement = true;

    try {

        await api(
            `/api/propositions/${id}/retirer`,
            "PATCH"
        );

        afficherMessage("Proposition retirée avec succès.");

        await chargerPropositions();

    } catch (error) {

        afficherMessage(error.message, true);

    } finally {

        traitement = false;
    }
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

        await chargerPropositions();

        await preparerFormulaire();

    } catch (error) {

        afficherMessage(error.message, true);
    }
}

initialiser();