const express = require("express");

const {
    getCompetences,
    getMesCompetences,
    ajouterCompetence,
    supprimerCompetence
} = require("../controllers/competences.controller");

const { requireRole } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/", getCompetences);

router.get(
    "/mes-competences",
    requireRole("REPARATEUR"),
    getMesCompetences
);

router.post(
    "/",
    requireRole("REPARATEUR"),
    ajouterCompetence
);

router.delete(
    "/:id",
    requireRole("REPARATEUR"),
    supprimerCompetence
);

module.exports = router;