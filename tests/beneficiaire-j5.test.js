const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function interfaceA(fichier, contexte = {}) {
  const source = fs.readFileSync(path.join(__dirname, "../public/js", fichier + ".js"), "utf8");
  vm.runInNewContext(source, contexte);
  return contexte;
}

test("Seules les offres en attente des demandes ouvertes sont comptées", () => {
  const { propositionsEnAttente } = interfaceA("demandes");
  const resultat = propositionsEnAttente([
    { statut: "OUVERTE", nombre_propositions: "2" },
    { statut: "OUVERTE", nombre_propositions: 1 },
    { statut: "OUVERTE", nombre_propositions: 0 },
    { statut: "ATTRIBUEE", nombre_propositions: 1 },
    { statut: "CLOTUREE", nombre_propositions: 1 }
  ]);
  assert.equal(resultat.total, 3);
  assert.equal(resultat.ouvertes.length, 2);
  assert.equal(propositionsEnAttente([]).total, 0);
});

test("Le suivi regroupe les demandes attribuées et en cours", () => {
  const { correspond } = interfaceA("demandes");
  for (const statut of ["ATTRIBUEE", "EN_COURS"]) assert.ok(correspond({ statut }, "suivi"));
  for (const statut of ["OUVERTE", "CLOTUREE", "ANNULEE"]) assert.ok(!correspond({ statut }, "suivi"));
});

test("Le prochain rendez-vous exclut les annulations et les dates passées", () => {
  const { prochainRendezVous } = interfaceA("demandes");
  const maintenant = Date.parse("2027-01-02T12:00:00Z");
  const rdv = (statut, jour) => ({ statut, date_debut: "2027-01-0" + jour + "T10:00:00Z" });
  const prochain = rdv("EN_ATTENTE", 4);
  const liste = [rdv("CONFIRME", 5), rdv("ANNULE", 3), rdv("CONFIRME", 1), prochain, rdv("REFUSE", 3)];
  assert.equal(prochainRendezVous(liste, maintenant), prochain);
  assert.equal(prochainRendezVous([], maintenant), undefined);
});

test("La panne de l’agenda laisse les propositions consultables", async () => {
  const elements = { attente: {}, examiner: {}, prochain: {} };
  const { afficherPriorites } = interfaceA("demandes", {
    element: id => elements[id],
    api: async () => { throw new Error("Hors ligne"); }
  });
  await afficherPriorites([{ id_demande: 13, statut: "OUVERTE", nombre_propositions: 2 }]);
  assert.equal(elements.examiner.href, "/beneficiaire/propositions.html?id=13");
  assert.match(elements.prochain.textContent, /indisponible/);
});

test("Une réponse serveur illisible conserve le statut HTTP", async () => {
  const { api } = interfaceA("api", {
    fetch: async () => ({ ok: false, status: 503, json: async () => { throw new SyntaxError(); } })
  });
  await assert.rejects(api("/api/demandes"), { status: 503, message: /serveur/ });
});

test("Un refus métier conserve le message du serveur", async () => {
  const { api } = interfaceA("api", {
    fetch: async () => ({ ok: false, status: 409, json: async () => ({ success: false, message: "Créneau pris" }) })
  });
  await assert.rejects(api("/api/rendez-vous", "POST", { id_creneau: 4, id_proposition: 9 }),
    { status: 409, message: "Créneau pris" });
});

test("Les liens du tableau de bord ciblent des pages existantes", () => {
  const racine = path.join(__dirname, "../public");
  const html = fs.readFileSync(path.join(racine, "beneficiaire/dashboard.html"), "utf8");
  const liens = [...html.matchAll(/(?:href|src)="(\/[^"]+)"/g)];
  assert.ok(liens.length > 0);
  for (const [, url] of liens) {
    assert.ok(fs.statSync(path.join(racine, url.split("?")[0])).size > 0, url);
  }
});
