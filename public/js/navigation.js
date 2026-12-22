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

  if (header) {
    header.classList.add("site-header");
    header.innerHTML = `
      <div class="container nav-shell">
        ${brand}
        <button type="button" class="btn btn-secondary nav-toggle"
          aria-controls="site-nav" aria-expanded="false">Menu</button>
        <nav class="site-nav" id="site-nav" aria-label="Navigation principale">
          <a href="/connexion.html">Connexion</a>
          <a href="/inscription.html">Inscription</a>
          <a class="btn btn-primary" href="/beneficiaire/nouvelle-demande.html">Déposer une demande</a>
        </nav>
      </div>`;

    const toggle = header.querySelector(".nav-toggle");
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
  }

  if (footer) {
    footer.classList.add("site-footer");
    footer.innerHTML = `
      <div class="container footer-line">
        ${brand}
        <a href="#site-header">Haut de page ↑</a>
      </div>`;
  }
})();
