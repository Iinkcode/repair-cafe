const byId = id => document.getElementById(id);

const exemples = [
  ["Écran noir", "Ordinateur portable", "Informatique", "Rabat", 3, "NORMALE", "Le ventilateur démarre mais l’écran reste noir."],
  ["Freins de vélo", "Vélo de ville", "Cycles", "Salé", 1, "URGENTE", "Le frein arrière ne serre plus la roue."],
  ["Machine à café", "Cafetière", "Électroménager", "Casablanca", 2, "NORMALE", "La pompe fait du bruit mais le café ne coule plus."],
  ["Batterie à remplacer", "Téléphone", "Téléphonie", "Rabat", 0, "FAIBLE", "Le téléphone se décharge en moins de deux heures."],
  ["Chaîne qui déraille", "VTT", "Cycles", "Kénitra", 4, "NORMALE", "La chaîne saute quand je passe sur le petit pignon."],
  ["Clavier bloqué", "Ordinateur portable", "Informatique", "Fès", 1, "URGENTE", "Plusieurs touches ne répondent plus."],
  ["Four qui ne chauffe plus", "Four électrique", "Électroménager", "Salé", 3, "NORMALE", "Le témoin lumineux s’allume mais le four reste froid."],
  ["Prise de charge abîmée", "Téléphone", "Téléphonie", "Rabat", 2, "NORMALE", "Le câble se débranche au moindre mouvement."],
  ["Crevaison à l’avant", "Vélo de route", "Cycles", "Casablanca", 0, "FAIBLE", "Le pneu se dégonfle pendant la nuit."],
  ["Cafetière qui fuit", "Machine à café", "Électroménager", "Témara", 1, "NORMALE", "Le joint du réservoir laisse passer de l’eau."],
  ["Ventilateur bruyant", "Ordinateur", "Informatique", "Rabat", 0, "FAIBLE", "Le ventilateur fait un bruit inhabituel dès le démarrage."],
  ["Micro défectueux", "Téléphone", "Téléphonie", "Tanger", 2, "URGENTE", "Mes interlocuteurs ne m’entendent plus."]
];

const categories = [...new Set(exemples.map(row => row[2]))];
const villes = [...new Set(exemples.map(row => row[3]))].sort((a, b) => a.localeCompare(b, "fr"));
categories.forEach((name, index) => byId("categorie").add(new Option(name, index + 1)));
villes.forEach(name => byId("ville").add(new Option(name, name)));

const demandes = exemples.map((row, index) => {
  const [titre, nom_objet, competence, ville, nombre_propositions, urgence, description_panne] = row;
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - index);
  date.setUTCHours(12, 0, 0, 0);
  return {
    id_demande: index + 1, titre, nom_objet, competence, ville, nombre_propositions,
    urgence, description_panne, statut: "OUVERTE", id_competence: categories.indexOf(competence) + 1,
    date_publication: date.toISOString()
  };
});

const dessins = {
  Informatique: '<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M4 16 2 20h20l-2-4"/>',
  Cycles: '<circle cx="5" cy="16" r="4"/><circle cx="19" cy="16" r="4"/><path d="m5 16 5-8 4 8H5M8 5h4M9 5l1 3h6M14 4h2l3 12"/>',
  Électroménager: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 8h14M9 11v3h6v-3M8 18h8M9 5h1M14 5h1"/>',
  Téléphonie: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  ville: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  fleche: '<path d="M3 12h17m-6-6 6 6-6 6"/>'
};

function icone(nom) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${dessins[nom] || dessins.fleche}</svg>`;
}

function ouvrir(titre, texte) {
  byId("detail-title").textContent = titre;
  byId("description").textContent = texte;
  byId("preview").showModal();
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
  bouton.addEventListener("click", () => ouvrir(demande.titre,
    demande.nom_objet + " · " + demande.ville + "\n\n" + demande.description_panne));
  return bouton;
}

function normaliser(texte) {
  return texte.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

function afficher(page = 1) {
  const recherche = normaliser(byId("recherche").value);
  const ville = byId("ville").value;
  const categorie = Number(byId("categorie").value);
  const urgence = byId("urgence").value;
  const date = byId("date").value;
  const tri = byId("tri").value;
  const liste = demandes.filter(d => {
    const texte = normaliser([d.titre, d.nom_objet, d.description_panne].join(" "));
    return texte.includes(recherche)
      && (!ville || d.ville === ville)
      && (!categorie || d.id_competence === categorie)
      && (!urgence || d.urgence === urgence)
      && (!date || d.date_publication.slice(0, 10) === date);
  });
  const rang = { URGENTE: 0, NORMALE: 1, FAIBLE: 2 };
  if (tri === "ancien") liste.reverse();
  if (tri === "urgence") liste.sort((a, b) => rang[a.urgence] - rang[b.urgence]);

  const limite = 9;
  const debut = (page - 1) * limite;
  byId("count").textContent = liste.length + (liste.length > 1 ? " demandes" : " demande");
  const resultats = byId("results");
  resultats.replaceChildren();
  if (!liste.length) {
    resultats.innerHTML = '<p class="empty">Aucune demande trouvée. Modifiez la recherche ou réinitialisez les filtres.</p>';
  }
  liste.slice(debut, debut + limite).forEach(d => resultats.append(ligne(d)));
  const pages = byId("pages");
  pages.replaceChildren();
  pages.hidden = liste.length <= limite;
  for (let i = 1; i <= Math.ceil(liste.length / limite); i++) {
    const btn = document.createElement("button");
    btn.textContent = i;
    btn.setAttribute("aria-label", "Page " + i);
    if (i === page) btn.setAttribute("aria-current", "page");
    btn.addEventListener("click", () => {
      afficher(i);
      byId("results").querySelector("button")?.focus();
    });
    pages.append(btn);
  }
}

const mobile = matchMedia("(max-width: 860px)");
byId("filters").open = !mobile.matches;
mobile.addEventListener("change", () => { byId("filters").open = !mobile.matches; });
byId("search").addEventListener("submit", event => {
  event.preventDefault();
  afficher();
});
for (const id of ["ville", "urgence", "categorie", "tri", "date"]) {
  byId(id).addEventListener("change", () => afficher());
}
byId("recherche").addEventListener("input", () => afficher());
byId("reset").addEventListener("click", () => {
  byId("search").reset();
  for (const id of ["urgence", "categorie", "tri"]) byId(id).selectedIndex = 0;
  byId("date").value = "";
  afficher();
});

document.querySelectorAll("#site-nav a").forEach(lien => {
  lien.addEventListener("click", event => {
    event.preventDefault();
    ouvrir(lien.textContent, "Cette page sera disponible dans la prochaine version. Vous pouvez déjà parcourir les demandes de démonstration.");
  });
});
afficher();
