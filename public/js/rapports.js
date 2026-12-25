const formulaire = document.querySelector("#form-rapport");
const message = document.querySelector("#rapport-message");
const section = document.querySelector("#section-rapport");

const parametres = new URLSearchParams(window.location.search);

const idRdv = Number(parametres.get("id_rdv"));

let traitement = false;

function afficherMessage(texte, erreur = false) {

    message.textContent = texte;

    message.style.color = erreur
        ? "var(--danger)"
        : "var(--success)";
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

        if (!Number.isSafeInteger(idRdv) || idRdv <= 0) {

            afficherMessage("Rendez-vous invalide.", true);
            return;
        }

        const data = await api("/api/rendez-vous");

        const rdv = data.rendez_vous.find(
            rendezVous => rendezVous.id_rdv === idRdv
        );

        if (!rdv || rdv.statut !== "CONFIRME") {

            afficherMessage(
                "Ce rendez-vous ne permet pas de rédiger un rapport.",
                true
            );

            return;
        }

        document.querySelector("#rapport-titre").textContent =
            `${rdv.titre} — ${rdv.beneficiaire.prenom} ${rdv.beneficiaire.nom}`;

        section.hidden = false;

    } catch (error) {

        afficherMessage(error.message, true);
    }
}

formulaire.addEventListener("submit", async event => {

    event.preventDefault();

    if (traitement) {
        return;
    }

    const diagnostic =
        document.querySelector("#diagnostic").value.trim();

    const resultat =
        document.querySelector("#resultat").value;

    if (!diagnostic || !resultat) {

        afficherMessage("Veuillez remplir tous les champs.", true);
        return;
    }

    if (!confirm("Voulez-vous enregistrer ce compte rendu ?")) {
        return;
    }

    traitement = true;

    const bouton = formulaire.querySelector("button");
    bouton.disabled = true;

    try {

        await api("/api/rapports", "POST", {

            id_rdv: idRdv,
            diagnostic: diagnostic,
            resultat: resultat

        });

        window.location.href =
            "/reparateur/mes-rendez-vous.html?rapport=cree";

    } catch (error) {

        afficherMessage(error.message, true);

    } finally {

        traitement = false;
        bouton.disabled = false;
    }
});

initialiser();