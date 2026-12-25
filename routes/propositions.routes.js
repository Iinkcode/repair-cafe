const express = require("express");
const propositions = require("../controllers/propositions.controller");
const { requireRole } = require("../middleware/auth.middleware");

const router = express.Router();

router.post(
    "/",
    requireRole("REPARATEUR"),
    propositions.creer
);

router.get(
    "/mes-propositions",
    requireRole("REPARATEUR"),
    propositions.mesPropositions
);

router.get(
    "/demande/:id",
    requireRole("BENEFICIAIRE"),
    propositions.propositionsDemande
);

router.patch(
    "/:id/accepter",
    requireRole("BENEFICIAIRE"),
    propositions.accepter
);

router.patch(
    "/:id/refuser",
    requireRole("BENEFICIAIRE"),
    propositions.refuser
);

router.patch(
    "/:id/retirer",
    requireRole("REPARATEUR"),
    propositions.retirer
);

module.exports = router;