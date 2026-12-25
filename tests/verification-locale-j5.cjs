// Lecture seule. Lancer ce fichier avec le serveur local déjà démarré.
const assert = require("node:assert/strict");
const origine = "http://localhost:" + (process.env.PORT || 3000);

async function lire(url, statut = 200) {
  const response = await fetch(origine + url, { signal: AbortSignal.timeout(8000) });
  assert.equal(response.status, statut, url + " a renvoyé HTTP " + response.status);
  const resultat = await response.json();
  assert.equal(resultat.success, statut === 200, url);
  console.log("OK", statut, url);
  return resultat.data;
}

async function verifier() {
  assert.equal((await lire("/api/health")).status, "OK");
  assert.equal((await lire("/api/auth/me")).utilisateur, null);
  const { demandes, total } = await lire("/api/demandes?page=1&limit=9");
  assert.ok(Array.isArray(demandes) && demandes.length <= 9 && total >= demandes.length);
  assert.ok(demandes.every(d => d.statut === "OUVERTE"));
  if (demandes.length) {
    const id = demandes[0].id_demande;
    const { demande } = await lire("/api/demandes/" + id);
    assert.equal(demande.id_demande, id);
    assert.equal(demande.statut, "OUVERTE");
  }
  const catalogue = await lire("/api/competences");
  assert.ok(Array.isArray(catalogue.competences || catalogue));
  console.log("Lecture du catalogue terminée. Aucune donnée modifiée.");
}

verifier().catch(e => {
  console.error("Vérifiez le serveur et MySQL.", e.message);
  process.exitCode = 1;
});
