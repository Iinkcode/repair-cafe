const element = id => document.getElementById(id);
const page = document.body.dataset.page;
const parametresPage = new URLSearchParams(location.search);
const mesDemandesUrl = "/beneficiaire/mes-demandes.html";
const nouvelleUrl = "/beneficiaire/nouvelle-demande.html";

function erreurEspace(e) {
  if (e.status === 401) {
    location.replace("/connexion.html");
    return;
  }
  element("erreur").textContent = e.message;
  element("erreur").focus();
}

function afficherMessage(texte) {
  element("message").textContent = texte;
  if (texte) window.scrollTo(0, 0);
}

async function afficherProfil(user) {
  const data = await api("/api/utilisateurs/me");
  const profil = data.utilisateur || data.profil || data;
  if (!profil.email) throw new Error("Impossible de lire le profil.");
  const form = element("profil");
  const reparateur = user.role === "REPARATEUR";
  const champs = ["prenom", "nom", "email", "telephone"];
  element("role").textContent = reparateur ? "Réparateur" : "Bénéficiaire";
  if (reparateur) {
    element("reparateur").hidden = false;
    element("reparateur").disabled = false;
    champs.push("ville", "biographie", "experience");
  } else {
    element("retour").href = "/beneficiaire/dashboard.html";
    element("retour").textContent = "← Mon espace";
  }
  for (const nom of champs) {
    form.elements[nom].value = profil[nom] ?? profil.reparateur?.[nom] ?? "";
  }

  const bouton = form.querySelector('button[type="submit"]');
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (bouton.disabled) return;
    element("erreur").textContent = "";
    afficherMessage("");
    const saisie = {};
    for (const nom of champs) saisie[nom] = form.elements[nom].value.trim();
    if (!saisie.prenom || !saisie.nom) {
      erreurEspace(new Error("Le nom et le prénom sont obligatoires."));
      return;
    }
    if (reparateur) {
      saisie.experience = saisie.experience === "" ? null : Number(saisie.experience);
    }
    bouton.disabled = true;
    try {
      await api("/api/utilisateurs/me", "PUT", saisie);
      location.replace("/profil.html?ok=profil");
    } catch (e) {
      erreurEspace(e);
      bouton.disabled = false;
    }
  });
  bouton.disabled = false;
}

async function initialiserEspace() {
  try {
    const user = await utilisateurActuel();
    if (!user) {
      location.replace(page === "edition" ? "/connexion.html?depot=1" : "/connexion.html");
      return;
    }
    if (page === "profil") {
      await afficherProfil(user);
    } else {
      if (user.role !== "BENEFICIAIRE") {
        location.replace("/");
        return;
      }
      if (page === "edition") await preparerDemande();
      else await chargerDemandes(user);
    }

    element("contenu").hidden = false;
    const confirmations = {
      profil: "Profil enregistré.",
      creation: "Demande publiée. Elle est visible sur la page d’accueil.",
      modification: "Modifications enregistrées.",
      annulation: "Demande annulée. Elle reste dans votre historique."
    };
    const action = parametresPage.get("ok");
    if (Object.hasOwn(confirmations, action)) {
      afficherMessage(confirmations[action]);
      history.replaceState(null, "", location.pathname);
    }
  } catch (e) {
    erreurEspace(e);
    if (e.status !== 401) {
      const retour = document.createElement("a");
      retour.href = page === "profil" ? "/" : mesDemandesUrl;
      retour.textContent = page === "profil" ? "Retour à l’accueil" : "Mes demandes";
      const relancer = document.createElement("button");
      relancer.className = "btn btn-secondary";
      relancer.textContent = "Réessayer";
      relancer.onclick = () => location.reload();
      element("erreur").append(" ", relancer, " ", retour);
    }
  } finally {
    element("chargement").hidden = true;
  }
}

document.addEventListener("DOMContentLoaded", initialiserEspace);
window.addEventListener("pageshow", event => {
  if (event.persisted) location.reload();
});
