const express = require("express");
const creneaux = require("../controllers/creneaux.controller");

const {
    requireAuth,
    requireRole
} = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/", requireAuth, creneaux.lister);

router.get(
    "/mes-creneaux",
    requireRole("REPARATEUR"),
    creneaux.mesCreneaux
);

router.post(
    "/",
    requireRole("REPARATEUR"),
    creneaux.creer
);

router.delete(
    "/:id",
    requireRole("REPARATEUR"),
    creneaux.supprimer
);

module.exports = router;