const router = require("express").Router();
const { requireRole } = require("../middleware/auth.middleware");
const demandes = require("../controllers/demandes.controller");

router.get("/", demandes.lister);
router.get("/mes-demandes", requireRole("BENEFICIAIRE"), demandes.mesDemandes);
router.get("/:id", demandes.detail);

module.exports = router;
