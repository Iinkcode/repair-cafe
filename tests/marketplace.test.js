const test = require("node:test");
const assert = require("node:assert/strict");

async function get(chemin, statut = 200) {
    const reponse = await fetch("http://localhost:3000/api/demandes" + chemin, {
        signal: AbortSignal.timeout(10000)
    });
    assert.equal(reponse.status, statut, "GET /api/demandes" + chemin);
    const resultat = await reponse.json();
    assert.equal(resultat.success, statut === 200);
    if (statut !== 200) assert.equal(resultat.data, null);
    return resultat.data;
}

test("Accueil et pagination avec les données initiales de B", async () => {
    const a = await get("");
    const b = await get("?page=2");
    assert.equal(a.total, 14);
    assert.equal(a.limit, 9);
    assert.equal(a.demandes.length, 9);
    assert.equal(b.demandes.length, 5);
    const lignes = [...a.demandes, ...b.demandes];
    assert.ok(lignes.every(d => d.statut === "OUVERTE"));
    assert.equal(new Set(lignes.map(d => d.id_demande)).size, 14);
});

test("Recherche, ville, catégorie et urgence combinées", async () => {
    const data = await get("?recherche=ecran&ville=Rabat&id_competence=1&urgence=URGENTE");
    assert.equal(data.total, 1);
    assert.equal(data.demandes[0].id_demande, 11);
    assert.equal(data.demandes[0].nombre_propositions, 2);
    const autre = await get("?ville=Rabat&urgence=URGENTE");
    assert.equal(autre.total, 4);
});

test("Détails et exclusion des propositions retirées", async () => {
    const data = await get("/14");
    assert.equal(data.demande.nombre_propositions, 0);
    await get("/1", 404);
});

test("Ordre, page vide et date invalide", async () => {
    const data = await get("?tri=ancien&limit=1");
    assert.equal(data.demandes[0].id_demande, 11);
    const pageVide = await get("?page=3");
    assert.equal(pageVide.demandes.length, 0);
    assert.equal(pageVide.total, 14);
    await get("?date=2026-02-30", 400);
});

test("Accès anonyme et validation des paramètres", async () => {
    await get("/mes-demandes", 401);
    await get("?mes_competences=true", 401);
    await get("?limit=51", 400);
    await get("?page=0", 400);
    await get("?tri=inconnu", 400);
});
