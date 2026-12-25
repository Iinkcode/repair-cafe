const express = require("express");

const { requireRole } = require("../middleware/auth.middleware");
const { dashboardReparateur } = require("../controllers/dashboard.controller");

const router = express.Router();

router.get(
    "/",
    requireRole("REPARATEUR"),
    dashboardReparateur
);

module.exports = router;