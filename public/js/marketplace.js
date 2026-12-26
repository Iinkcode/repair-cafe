const byId = id => document.getElementById(id);

const dessins = {
  Informatique: '<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M4 16 2 20h20l-2-4"/>',
  Vélo: '<circle cx="5" cy="16" r="4"/><circle cx="19" cy="16" r="4"/><path d="m5 16 5-8 4 8H5M8 5h4M9 5l1 3h6M14 4h2l3 12"/>',
  Électroménager: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 8h14M9 11v3h6v-3M8 18h8M9 5h1M14 5h1"/>',
  Téléphonie: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  Électronique: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 9h6v6H9Z"/>',
  Couture: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8 8 13 12M8 16 21 4"/>',
  Plomberie: '<path d="M12 2C10 6 4 11 4 15a8 8 0 0 0 16 0c0-4-6-9-8-13ZM8 15q0 3 3 4"/>',
  Menuiserie: '<path d="M5 12V6q0-3 3-3h8q3 0 3 3v6M4 12h16v4H4ZM6 16v5m12-5v5M9 3v9m6-9v9"/>',
  ville: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  fleche: '<path d="M3 12h17m-6-6 6 6-6 6"/>'
};

function icone(nom) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${dessins[nom] || dessins.fleche}</svg>`;
}

function ouvrir(titre, texte) {
  byId("detail-title").textContent = titre;
  byId("description").textContent = texte;
  if (!byId("preview").open) byId("preview").showModal();
}

function ligne(demande) {
  const bouton = document.createElement("button");
  bouton.className = "result";
  bouton.type = "button";
  bouton.innerHTML = `
    <span class="symbol">${icone(demande.competence)}</span>
    <span class="info"><span class="title"></span><span class="urgent">Urgente</span><span class="meta"></span></span>
    <span class="place">${icone("ville")}</span>
    <span class="offers"></span>
    ${icone("fleche")}`;
  const date = new Date(demande.date_publication).toLocaleDateString("fr-FR", {
    timeZone: "Africa/Casablanca", day: "numeric", month: "short"
  });
  const n = demande.nombre_propositions;
  bouton.querySelector(".title").textContent = demande.titre;
  bouton.querySelector(".urgent").hidden = demande.urgence !== "URGENTE";
  bouton.querySelector(".meta").textContent = demande.competence + " · " + date;
  bouton.querySelector(".place").append(demande.ville);
  bouton.querySelector(".offers").textContent = n + (n > 1 ? " propositions" : " proposition");
  bouton.addEventListener("click", () => afficherDetail(demande.id_demande));
  return bouton;
}

let detailActif = 0;
async function afficherDetail(id) {
  const numero = ++detailActif;
  const lien = byId("proposer-aide");
  lien.hidden = true;
  lien.removeAttribute("href");
  ouvrir("Chargement…", "");
  try {
    const [{ demande }, user] = await Promise.all([
      api("/api/demandes/" + id),
      utilisateurActuel().catch(() => null)
    ]);
    if (numero !== detailActif) return;
    if (user?.role === "REPARATEUR" && demande.statut === "OUVERTE") {
      lien.href = "/reparateur/mes-propositions.html?id_demande=" + encodeURIComponent(demande.id_demande);
      lien.hidden = false;
    }
    ouvrir(demande.titre, demande.nom_objet + " · " + demande.ville + "\n\n" + demande.description_panne);
  } catch (e) {
    if (numero === detailActif) ouvrir("Demande indisponible", e.message);
  }
}
byId("preview").addEventListener("close", () => detailActif++);

async function chargerFiltres() {
  const categorie = byId("categorie");
  const erreur = byId("erreur-catalogue");
  try {
    const data = await api("/api/competences");
    const competences = Array.isArray(data) ? data : data.competences;
    if (!Array.isArray(competences)) throw new Error("Catalogue invalide");
    for (const c of competences) {
      categorie.add(new Option(c.libelle, c.id_competence));
    }
  } catch {
    categorie.disabled = true;
    erreur.textContent = "Catégories indisponibles. Actualisez la page pour réessayer.";
    erreur.hidden = false;
  }
}

function pagination(total, page, limit) {
  const nav = byId("pages");
  nav.replaceChildren();
  const fin = Math.ceil(total / limit);
  nav.hidden = fin <= 1;
  if (nav.hidden) return;
  const numeros = new Set([1, page - 1, page, page + 1, fin]);
  let precedent = 0;
  for (const i of numeros) {
    if (i < 1 || i > fin) continue;
    if (i > precedent + 1) nav.append("…");
    precedent = i;
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.textContent = i;
    bouton.setAttribute("aria-label", "Page " + i);
    if (i === page) bouton.setAttribute("aria-current", "page");
    bouton.addEventListener("click", () => afficher(i, true));
    nav.append(bouton);
  }
}

function parametres(page) {
  const params = new URLSearchParams({ page, limit: 9, tri: byId("tri").value });
  for (const cle of ["recherche", "ville", "urgence", "date"]) {
    const valeur = byId(cle).value.trim();
    if (valeur) params.set(cle, valeur);
  }
  if (byId("categorie").value) params.set("id_competence", byId("categorie").value);
  if (byId("mes-competences").checked) params.set("mes_competences", "true");
  return params;
}

const villes = new Set();
let derniereRequete = 0;
let attente;

async function afficher(page = 1, retourEnHaut = false) {
  clearTimeout(attente);
  const numero = ++derniereRequete;
  const resultats = byId("results");
  const compteur = byId("count");
  compteur.textContent = "Chargement…";
  resultats.setAttribute("aria-busy", "true");
  byId("retry").hidden = true;
  try {
    const data = await api("/api/demandes?" + parametres(page));
    if (numero !== derniereRequete) return;
    resultats.replaceChildren();
    compteur.textContent = data.total + (data.total > 1 ? " demandes" : " demande");
    for (const demande of data.demandes) {
      if (!villes.has(demande.ville)) {
        villes.add(demande.ville);
        byId("villes").append(new Option(demande.ville, demande.ville));
      }
      resultats.append(ligne(demande));
    }
    if (data.demandes.length === 0) {
      const texte = document.createElement("p");
      texte.className = "empty";
      texte.textContent = "Aucune demande trouvée. Modifiez la recherche ou réinitialisez les filtres.";
      resultats.append(texte);
    }
    pagination(data.total, data.page, data.limit);
    byId("retry").onclick = null;
    if (retourEnHaut) resultats.querySelector("button")?.focus();
  } catch (e) {
    if (numero !== derniereRequete) return;
    compteur.textContent = "Chargement impossible";
    resultats.textContent = e.message;
    byId("retry").hidden = false;
    byId("retry").onclick = () => afficher(page);
    pagination(0, 1, 9);
  } finally {
    if (numero === derniereRequete) resultats.setAttribute("aria-busy", "false");
  }
}

const mobile = matchMedia("(max-width: 860px)");
byId("filters").open = !mobile.matches;
mobile.addEventListener("change", () => { byId("filters").open = !mobile.matches; });
byId("search").addEventListener("submit", event => {
  event.preventDefault();
  afficher();
});
for (const id of ["urgence", "categorie", "tri", "date", "mes-competences"]) {
  byId(id).addEventListener("change", () => afficher());
}
for (const id of ["recherche", "ville"]) {
  byId(id).addEventListener("input", () => {
    derniereRequete++;
    clearTimeout(attente);
    attente = setTimeout(() => afficher(), 300);
  });
}
byId("reset").addEventListener("click", () => {
  byId("search").reset();
  for (const id of ["urgence", "categorie", "tri"]) byId(id).selectedIndex = 0;
  byId("date").value = "";
  byId("mes-competences").checked = false;
  afficher();
});
byId("mes-competences").checked = false;
utilisateurActuel().then(user => {
  byId("filtre-perso").hidden = user?.role !== "REPARATEUR";
}).catch(() => {
  byId("filtre-perso").hidden = true;
});
chargerFiltres();
afficher();
