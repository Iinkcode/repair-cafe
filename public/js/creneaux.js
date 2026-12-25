const formulaire = document.querySelector("#form-creneau");
const debut = document.querySelector("#date-debut");
const fin = document.querySelector("#date-fin");
const liste = document.querySelector("#liste-creneaux");
const message = document.querySelector("#creneau-message");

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

async function chargerCreneaux() {

    const data = await api("/api/creneaux/mes-creneaux");

    liste.replaceChildren();

    if (!data.creneaux.length) {
        liste.textContent = "Aucun créneau enregistré.";
        return;
    }

    data.creneaux.forEach(creneau => {

        const article = document.createElement("article");
        article.className = "creneau-item";

        const informations = document.createElement("div");

        const dateDebut = document.createElement("h3");

        dateDebut.textContent =
            `Du ${formaterDate(creneau.date_debut)}`;

        const dateFin = document.createElement("p");

        dateFin.textContent =
            `Au ${formaterDate(creneau.date_fin)}`;

        dateFin.className = "muted";

        informations.append(dateDebut, dateFin);

        const actions = document.createElement("div");
        actions.className = "creneau-actions";

        const statut = document.createElement("span");

        const passe =
            new Date(creneau.date_debut).getTime() <= Date.now();

        if (passe) {

            statut.className = "repair-status passe";
            statut.textContent = "Passé";

        } else if (creneau.disponible) {

            statut.className = "repair-status disponible";
            statut.textContent = "Disponible";

        } else {

            statut.className = "repair-status indisponible";
            statut.textContent = "Indisponible";
        }

        const bouton = document.createElement("button");

        bouton.type = "button";
        bouton.className = "btn btn-retirer";
        bouton.textContent = "Supprimer";

        bouton.addEventListener("click", () => {
            supprimerCreneau(creneau.id_creneau);
        });

        actions.append(statut, bouton);

        article.append(informations, actions);

        liste.appendChild(article);
    });
}

formulaire.addEventListener("submit", async event => {

    event.preventDefault();

    if (traitement) {
        return;
    }

    const dateDebut = new Date(debut.value);
    const dateFin = new Date(fin.value);

    if (!Number.isFinite(dateDebut.getTime()) ||
        !Number.isFinite(dateFin.getTime())) {

        afficherMessage("Dates invalides.", true);
        return;
    }

    if (dateDebut.getTime() <= Date.now()) {

        afficherMessage("Le créneau doit être dans le futur.", true);
        return;
    }

    if (dateFin <= dateDebut) {

        afficherMessage(
            "La date de fin doit être après la date de début.",
            true
        );

        return;
    }

    traitement = true;

    const bouton = formulaire.querySelector("button");
    bouton.disabled = true;

    try {

        await api("/api/creneaux", "POST", {
            date_debut: dateDebut.toISOString(),
            date_fin: dateFin.toISOString()
        });

        formulaire.reset();

        afficherMessage("Créneau ajouté avec succès.");

        await chargerCreneaux();

    } catch (error) {

        afficherMessage(error.message, true);

    } finally {

        traitement = false;
        bouton.disabled = false;
    }
});

async function supprimerCreneau(id) {

    if (traitement) {
        return;
    }

    if (!confirm("Voulez-vous supprimer ce créneau ?")) {
        return;
    }

    traitement = true;

    try {

        await api(`/api/creneaux/${id}`, "DELETE");

        afficherMessage("Créneau supprimé avec succès.");

        await chargerCreneaux();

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

        await chargerCreneaux();

    } catch (error) {

        afficherMessage(error.message, true);
    }
}

initialiser();