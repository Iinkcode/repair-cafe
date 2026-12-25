const express = require("express");

const controller = require("../controllers/rapports.controller");

const {
    requireAuth,
    requireRole
} = require("../middleware/auth.middleware");

const router = express.Router();

router.post(
    "/",
    requireRole("REPARATEUR"),
    controller.creer
);

router.get(
    "/historique",
    requireAuth,
    controller.historique
);

router.get(
    "/rendez-vous/:id",
    requireAuth,
    controller.consulter
);

module.exports = router;