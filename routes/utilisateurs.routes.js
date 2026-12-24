const express = require("express");

const {
    getMe,
    updateMe,
    getReparateur
} = require("../controllers/utilisateurs.controller");

const { requireAuth } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/me", requireAuth, getMe);
router.put("/me", requireAuth, updateMe);
router.get("/reparateurs/:id", getReparateur);

module.exports = router;