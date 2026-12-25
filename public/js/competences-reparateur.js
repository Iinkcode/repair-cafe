const formulaire = document.querySelector("#form-competence");
const select = document.querySelector("#competence-select");
const liste = document.querySelector("#liste-competences");
const message = document.querySelector("#competence-message");
const boutonAjouter = formulaire.querySelector("button");

let traitement = false;

function afficherMessage(texte, erreur = false) {
    message.textContent = texte;

    message.style.color = erreur
        ? "var(--danger)"
        : "var(--success)";
}

async function chargerCompetences() {
    const [toutes, personnelles] = await Promise.all([
        api("/api/competences"),
        api("/api/competences/mes-competences")
    ]);

    const mesCompetences = personnelles.competences;

    const disponibles = toutes.competences.filter(
        competence => !mesCompetences.some(
            c => c.id_competence === competence.id_competence
        )
    );

    select.replaceChildren();

    const option = document.createElement("option");
    option.value = "";

    option.textContent = disponibles.length
        ? "Choisir une compétence"
        : "Toutes les compétences sont acquises";

    select.appendChild(option);

    disponibles.forEach(competence => {
        const option = document.createElement("option");

        option.value = competence.id_competence;
        option.textContent = competence.libelle;

        select.appendChild(option);
    });

    boutonAjouter.disabled = true;

    afficherCompetences(mesCompetences);
}

function afficherCompetences(competences) {
    liste.replaceChildren();

    if (!competences.length) {
        liste.textContent = "Vous n'avez aucune compétence enregistrée.";
        return;
    }

    competences.forEach(competence => {

        const ligne = document.createElement("article");
        ligne.className = "competence-item";

        const informations = document.createElement("div");

        const titre = document.createElement("h3");
        titre.textContent = competence.libelle;

        const description = document.createElement("p");
        description.textContent = competence.description || "";
        description.className = "muted";

        const bouton = document.createElement("button");

        bouton.type = "button";
        bouton.className = "btn btn-retirer";
        bouton.textContent = "Retirer";

        bouton.addEventListener("click", () => {
            retirerCompetence(competence.id_competence);
        });

        informations.append(titre, description);
        ligne.append(informations, bouton);

        liste.appendChild(ligne);
    });
}

select.addEventListener("change", () => {
    boutonAjouter.disabled = !select.value || traitement;
});

formulaire.addEventListener("submit", async event => {
    event.preventDefault();

    if (traitement || !select.value) {
        return;
    }

    traitement = true;
    boutonAjouter.disabled = true;

    try {
        await api("/api/competences", "POST", {
            id_competence: Number(select.value)
        });

        afficherMessage("Compétence ajoutée avec succès.");

        await chargerCompetences();

    } catch (error) {
        afficherMessage(error.message, true);

    } finally {
        traitement = false;
        boutonAjouter.disabled = !select.value;
    }
});

async function retirerCompetence(id) {
    if (traitement) {
        return;
    }

    if (!confirm("Voulez-vous retirer cette compétence ?")) {
        return;
    }

    traitement = true;
    boutonAjouter.disabled = true;

    try {
        await api(`/api/competences/${id}`, "DELETE");

        afficherMessage("Compétence retirée avec succès.");

        await chargerCompetences();

    } catch (error) {
        afficherMessage(error.message, true);

    } finally {
        traitement = false;
        boutonAjouter.disabled = !select.value;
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

        await chargerCompetences();

    } catch (error) {
        afficherMessage(error.message, true);
    }
}

initialiser();