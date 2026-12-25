document.addEventListener("DOMContentLoaded", async () => {

    if (!document.querySelector("#dashboard-reparateur")) {
        return;
    }

    const message = document.querySelector("#dashboard-message");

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

        document.querySelector("#bienvenue").textContent =
            `Bonjour ${utilisateur.prenom} !`;

        const [statistiques, rendezVous] = await Promise.all([
            api("/api/reparateurs/dashboard"),
            api("/api/rendez-vous")
        ]);

        const dashboard = statistiques.dashboard;

        const compteurs = [
            "nombre_competences",
            "propositions_en_attente",
            "propositions_acceptees",
            "rendez_vous_actifs",
            "interventions_terminees"
        ];

        compteurs.forEach(cle => {
            document.getElementById(cle).textContent =
                dashboard[cle] ?? 0;
        });

        afficherRendezVous(rendezVous.rendez_vous);

        document.querySelector("#statistiques").hidden = false;
        document.querySelector("#section-rendezvous").hidden = false;

        message.hidden = true;

    } catch (error) {
        message.textContent = error.message;
    }
});

function afficherRendezVous(rendezVous) {
    const liste = document.querySelector("#liste-rendezvous");

    liste.replaceChildren();

    if (!rendezVous.length) {
        liste.textContent = "Aucun rendez-vous pour le moment.";
        return;
    }

    const statuts = {
        EN_ATTENTE: "En attente",
        CONFIRME: "Confirmé",
        REFUSE: "Refusé",
        ANNULE: "Annulé",
        TERMINE: "Terminé"
    };

    rendezVous.slice(0, 5).forEach(rdv => {

        const ligne = document.createElement("article");
        ligne.className = "repair-rdv";

        const informations = document.createElement("div");

        const titre = document.createElement("h3");
        titre.textContent = rdv.titre;

        const beneficiaire = document.createElement("p");
        beneficiaire.textContent =
            `${rdv.beneficiaire.prenom} ${rdv.beneficiaire.nom}`;
        beneficiaire.className = "muted";

        const date = document.createElement("p");

        date.textContent = new Date(rdv.date_debut)
            .toLocaleString("fr-MA", {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Africa/Casablanca"
            });

        date.className = "muted";

        const statut = document.createElement("span");
        statut.className = `repair-status ${rdv.statut}`;
        statut.textContent = statuts[rdv.statut] || rdv.statut;

        informations.append(titre, beneficiaire, date);
        ligne.append(informations, statut);

        liste.appendChild(ligne);
    });
}