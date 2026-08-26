const express = require("express");
const router = express.Router();

const Risk = require("../models/Risk");
const { analyzeRisk } = require("../services/aiRiskService");
const requireAuth = require("../middleware/auth");

router.use(requireAuth);

router.post("/analyze/:id", async (req, res) => {
  try {
    const risk = await Risk.findOne({ _id: req.params.id, user: req.user.id });

    if (!risk) {
      return res.status(404).json({
        success: false,
        message: "Risk not found",
      });
    }

    const analysis = await analyzeRisk(risk);

    risk.aiAnalysis = analysis;

    await risk.save();

    res.status(200).json({
      success: true,
      message: "AI risk analysis completed",
      analysis,
    });

  } catch (error) {
    console.error("AI analysis failed:", error);

    res.status(500).json({
      success: false,
      message: "AI risk analysis failed",
      error: error.message,
    });
  }
});

module.exports = router;