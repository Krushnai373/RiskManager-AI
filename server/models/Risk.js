const mongoose = require("mongoose");

const riskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      default: "Technology",
    },
    probability: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 3,
    },
    impact: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 3,
    },
    score: {
      type: Number,
      required: true,
      default: 9,
    },
    severity: {
      type: String,
      enum: ["Critical", "High", "Moderate", "Low"],
      default: "Moderate",
    },
    owner: {
      type: String,
      default: "",
    },
    mitigation: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["Open", "In Progress", "Mitigated", "Closed"],
      default: "Open",
    },
    aiAnalysis: {
      summary: {
        type: String,
        default: "",
      },
      rootCause: {
        type: String,
        default: "",
      },
      potentialImpact: {
        type: String,
        default: "",
      },
      warningSignals: {
        type: [String],
        default: [],
      },
      recommendedActions: {
        type: [String],
        default: [],
      },
      preventionStrategy: {
        type: String,
        default: "",
      },
      confidenceScore: {
        type: Number,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Risk", riskSchema);