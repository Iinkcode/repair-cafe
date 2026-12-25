const express = require("express");
const controller = require("../controllers/rendezvous.controller");

const {
    requireAuth,
    requireRole
} = require("../middleware/auth.middleware");

const router = express.Router();

router.get(
    "/",
    requireAuth,
    controller.lister
);

router.post(
    "/",
    requireRole("BENEFICIAIRE"),
    controller.reserver
);

router.patch(
    "/:id/confirmer",
    requireRole("REPARATEUR"),
    controller.confirmer
);

router.patch(
    "/:id/refuser",
    requireRole("REPARATEUR"),
    controller.refuser
);

router.patch(
    "/:id/annuler",
    requireRole("BENEFICIAIRE"),
    controller.annuler
);

module.exports = router;