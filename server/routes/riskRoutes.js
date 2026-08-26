const express = require("express");
const requireAuth = require("../middleware/auth");
const {
  createRisk,
  getRisks,
  getRiskById,
  updateRisk,
  deleteRisk,
  seedRisks,
} = require("../controllers/riskController");

const router = express.Router();

router.use(requireAuth);

router.post("/seed", seedRisks);
router.post("/", createRisk);
router.get("/", getRisks);
router.get("/:id", getRiskById);
router.put("/:id", updateRisk);
router.delete("/:id", deleteRisk);

module.exports = router;
