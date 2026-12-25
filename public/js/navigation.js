(() => {
  const header = document.querySelector("#site-header");
  const footer = document.querySelector("#site-footer");
  const brand = `
    <a class="brand" href="/" aria-label="Repair Café, accueil">
      <svg viewBox="0 0 40 44" aria-hidden="true">
        <path fill="currentColor" fill-rule="evenodd"
          d="M17 2Q20 0 23 2L37 10Q40 12 40 15V29Q40 32 37 34L23 42Q20 44 17 42L3 34Q0 32 0 29V15Q0 12 3 10ZM29 22A9 9 0 1 0 11 22A9 9 0 1 0 29 22Z"/>
      </svg>
      Repair Café
    </a>`;

  if (footer) {
    footer.classList.add("site-footer");
    footer.innerHTML = `
      <div class="container footer-line">
        ${brand}
        <a href="#site-header">Haut de page ↑</a>
      </div>`;
  }
  if (!header) return;

  header.classList.add("site-header");
  header.innerHTML = `
    <div class="container nav-shell">
      ${brand}
      <button type="button" class="btn btn-secondary nav-toggle"
        aria-controls="site-nav" aria-expanded="false">Menu</button>
      <nav class="site-nav" id="site-nav" aria-label="Navigation principale"></nav>
    </div>
    <p class="container" id="nav-error" role="alert" hidden></p>`;

  const nav = header.querySelector("#site-nav");
  const toggle = header.querySelector(".nav-toggle");
  const alert = header.querySelector("#nav-error");
  const isAuth = document.body.classList.contains("auth");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Fermer" : "Menu";
  }
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  header.addEventListener("keydown", event => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });

  function visiteur() {
    if (isAuth) {
      nav.innerHTML = '<a href="/">Voir les demandes</a>';
      return;
    }
    nav.innerHTML = `
      <a href="/connexion.html">Connexion</a>
      <a href="/inscription.html">Inscription</a>
      <a class="btn btn-primary" href="/connexion.html?depot=1">Déposer une demande</a>`;
  }

  function connecter(user) {
    const beneficiaire = user.role === "BENEFICIAIRE";
    const identite = document.createElement("span");
    identite.textContent = user.prenom + " · " + (beneficiaire ? "Bénéficiaire" : "Réparateur");
    nav.replaceChildren(identite);
    if (beneficiaire && document.querySelector("#results")) {
      const publier = document.createElement("button");
      publier.className = "btn btn-primary";
      publier.textContent = "Déposer une demande";
      publier.addEventListener("click", () => document.dispatchEvent(new Event("depot-indisponible")));
      nav.append(publier);
    }
    const logout = document.createElement("button");
    logout.className = "btn btn-secondary";
    logout.textContent = "Déconnexion";
    logout.addEventListener("click", async () => {
      logout.disabled = true;
      alert.hidden = true;
      try {
        await api("/api/auth/logout", "POST");
        location.replace("/");
      } catch (error) {
        if (error.status === 401) return location.replace("/");
        alert.textContent = error.message;
        alert.hidden = false;
        logout.disabled = false;
      }
    });
    nav.append(logout);
  }

  async function actualiser() {
    visiteur();
    if (typeof utilisateurActuel !== "function") return;
    try {
      const user = await utilisateurActuel();
      alert.hidden = true;
      if (!user) return;
      if (isAuth) return location.replace("/");
      connecter(user);
    } catch (error) {
      alert.textContent = error.message;
      alert.hidden = false;
    }
  }
  actualiser();
  window.addEventListener("pageshow", event => {
    if (event.persisted) actualiser();
  });
})();
