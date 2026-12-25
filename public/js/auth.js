(() => {
  const form = document.querySelector("#auth-form");
  const submit = form.querySelector('button[type="submit"]');
  const erreur = document.querySelector("#erreur");
  const note = document.querySelector("#note");
  const inscription = form.dataset.action === "register";
  const champs = form.elements;
  const query = new URLSearchParams(location.search);

  if (query.has("depot")) {
    const autrePage = document.querySelector(".switch a");
    autrePage.href += "?depot=1";
  }
  if (!inscription && query.has("inscrit")) {
    note.textContent = "Compte créé. Connectez-vous avec votre adresse e-mail et votre mot de passe.";
  } else if (query.has("depot")) {
    note.textContent = "La publication d’une demande nécessite un compte bénéficiaire.";
  }

  for (const button of form.querySelectorAll("[data-voir]")) {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.voir);
      const montrer = input.type === "password";
      input.type = montrer ? "text" : "password";
      button.textContent = montrer ? "Masquer" : "Afficher";
    });
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submit.disabled) return;
    erreur.textContent = "";
    const data = {
      email: champs.email.value.trim(),
      mot_de_passe: champs.mot_de_passe.value
    };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || data.email.length > 254) {
      erreur.textContent = "Vérifiez votre adresse e-mail.";
      champs.email.focus();
      return;
    }
    if (new TextEncoder().encode(data.mot_de_passe).length > 72) {
      erreur.textContent = "Mot de passe trop long (72 octets maximum). Certains caractères occupent plusieurs octets.";
      champs.mot_de_passe.focus();
      return;
    }
    if (inscription) {
      if (data.mot_de_passe.length < 8) {
        erreur.textContent = "Choisissez un mot de passe de huit caractères minimum.";
        champs.mot_de_passe.focus();
        return;
      }
      data.nom = champs.nom.value.trim();
      data.prenom = champs.prenom.value.trim();
      data.role = champs.role.value;
      if (champs.telephone.value.trim()) data.telephone = champs.telephone.value.trim();
      if (!data.nom || !data.prenom) {
        erreur.textContent = "Indiquez votre nom et votre prénom.";
        return;
      }
      if (data.mot_de_passe !== champs.confirmation.value) {
        erreur.textContent = "Les mots de passe ne correspondent pas.";
        champs.confirmation.focus();
        return;
      }
    }

    submit.disabled = true;
    const label = submit.textContent;
    submit.textContent = inscription ? "Création du compte…" : "Connexion…";
    try {
      if (inscription) {
        await api("/api/auth/register", "POST", data);
        form.reset();
        location.replace("/connexion.html?inscrit=1" + (query.has("depot") ? "&depot=1" : ""));
      } else {
        await api("/api/auth/login", "POST", data);
        const user = await utilisateurActuel();
        if (!user) throw new Error("Session introuvable. Autorisez les cookies et réessayez.");
        form.reset();
        if (user.role === "BENEFICIAIRE") {
          location.replace(query.has("depot") ? "/beneficiaire/nouvelle-demande.html" : "/beneficiaire/dashboard.html");
        } else {
          location.replace("/reparateur/dashboard.html");
        }
      }
    } catch (error) {
      erreur.textContent = error.message;
      erreur.focus();
      submit.disabled = false;
      submit.textContent = label;
    }
  });
  submit.disabled = false;
})();
