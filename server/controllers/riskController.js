const Risk = require("../models/Risk");
const { sendRiskToN8n } = require("../services/n8nService");

const calculateSeverity = (score) => {
  if (score >= 17) return "Critical";
  if (score >= 10) return "High";
  if (score >= 5) return "Moderate";
  return "Low";
};

const createRisk = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      probability,
      impact,
      owner,
      mitigation,
      status,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Risk title is required",
      });
    }

    const probNum = Math.min(5, Math.max(1, Number(probability) || 3));
    const impNum = Math.min(5, Math.max(1, Number(impact) || 3));
    const score = probNum * impNum;
    const severity = calculateSeverity(score);

    const risk = await Risk.create({
      user: req.user.id,
      title: title.trim(),
      description: description?.trim() || "",
      category: category || "Technology",
      probability: probNum,
      impact: impNum,
      score,
      severity,
      owner: owner?.trim() || "",
      mitigation: mitigation?.trim() || "",
      status: status || "Open",
    });

    if (risk.score >= 20) {
      sendRiskToN8n(risk);
    }

    res.status(201).json({
      success: true,
      message: "Risk created successfully",
      risk,
    });
  } catch (error) {
    console.error("Create risk error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getRisks = async (req, res) => {
  try {
    const risks = await Risk.find({ user: req.user.id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: risks.length,
      risks,
    });
  } catch (error) {
    console.error("Get risks error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getRiskById = async (req, res) => {
  try {
    const risk = await Risk.findOne({ _id: req.params.id, user: req.user.id });

    if (!risk) {
      return res.status(404).json({
        success: false,
        message: "Risk not found",
      });
    }

    res.json({
      success: true,
      risk,
    });
  } catch (error) {
    console.error("Get risk by ID error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateRisk = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      probability,
      impact,
      owner,
      mitigation,
      status,
      aiAnalysis,
    } = req.body;

    const probNum = Math.min(5, Math.max(1, Number(probability) || 3));
    const impNum = Math.min(5, Math.max(1, Number(impact) || 3));
    const score = probNum * impNum;
    const severity = calculateSeverity(score);

    const updateFields = {
      title: title ? title.trim() : undefined,
      description,
      category,
      probability: probNum,
      impact: impNum,
      owner,
      mitigation,
      status,
      score,
      severity,
    };

    if (aiAnalysis) {
      updateFields.aiAnalysis = aiAnalysis;
    }

    // Clean undefined
    Object.keys(updateFields).forEach(
      (key) => updateFields[key] === undefined && delete updateFields[key]
    );

    const risk = await Risk.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      updateFields,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!risk) {
      return res.status(404).json({
        success: false,
        message: "Risk not found",
      });
    }

    res.json({
      success: true,
      message: "Risk updated successfully",
      risk,
    });
  } catch (error) {
    console.error("Update risk error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteRisk = async (req, res) => {
  try {
    const risk = await Risk.findOneAndDelete({ _id: req.params.id, user: req.user.id });

    if (!risk) {
      return res.status(404).json({
        success: false,
        message: "Risk not found",
      });
    }

    res.json({
      success: true,
      message: "Risk deleted successfully",
      id: req.params.id,
    });
  } catch (error) {
    console.error("Delete risk error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const seedRisks = async (req, res) => {
  try {
    const sampleRisks = [
      {
        user: req.user.id,
        title: "Primary Cloud Provider Outage",
        description: "Unplanned downtime or regional failure across primary AWS us-east-1 hosting cluster causing critical service disruption for end users.",
        category: "Technology",
        probability: 4,
        impact: 5,
        score: 20,
        severity: "Critical",
        owner: "Infrastructure DevOps Team",
        mitigation: "Deploy multi-region failover architecture with active-active Kubernetes clusters and automated DNS traffic failover via Cloudflare.",
        status: "Open",
      },
      {
        user: req.user.id,
        title: "Ransomware & Zero-Day Breach Exposure",
        description: "Potential penetration via unpatched third-party dependencies leading to unauthorized data exfiltration and operational lockouts.",
        category: "Security",
        probability: 3,
        impact: 5,
        score: 15,
        severity: "High",
        owner: "Cybersecurity & InfoSec Team",
        mitigation: "Enforce zero-trust architecture, automated vulnerability scanning in CI/CD, immutable off-site backups, and mandatory MFA across all endpoints.",
        status: "In Progress",
      },
      {
        user: req.user.id,
        title: "Payment Gateway API Latency Spikes",
        description: "Upstream third-party payment processing gateway experiences degradation during peak marketing campaigns, causing checkout cart abandonment.",
        category: "Financial",
        probability: 4,
        impact: 4,
        score: 16,
        severity: "High",
        owner: "Billing & Monetization Team",
        mitigation: "Implement automated circuit breakers with dynamic fallback routing to secondary payment providers (Stripe + Adyen dual gateway).",
        status: "Open",
      },
      {
        user: req.user.id,
        title: "GDPR / HIPAA Regulatory Compliance Gap",
        description: "New regional compliance statutes require updated user consent retention, granular data deletion mechanisms, and strict audit trails.",
        category: "Compliance",
        probability: 3,
        impact: 4,
        score: 12,
        severity: "High",
        owner: "Legal & Governance Council",
        mitigation: "Implement automated audit log archiving, data lifecycle retention policies, and annual external privacy compliance audits.",
        status: "Open",
      },
      {
        user: req.user.id,
        title: "Key Personnel Attrition in Core AI Engineering",
        description: "High turnover of specialized senior machine learning and backend engineers impacting sprint velocity and architecture maintenance.",
        category: "Operational",
        probability: 3,
        impact: 3,
        score: 9,
        severity: "Moderate",
        owner: "HR & Engineering Leadership",
        mitigation: "Standardize engineering documentation, cross-train team members, and review competitive compensation packages.",
        status: "In Progress",
      },
      {
        user: req.user.id,
        title: "Legacy Database Performance Bottleneck",
        description: "Heavy reporting analytical queries lock production tables during morning peak traffic, creating brief UI latency.",
        category: "Technology",
        probability: 2,
        impact: 3,
        score: 6,
        severity: "Moderate",
        owner: "Database Administration Team",
        mitigation: "Spin up read-only analytics replica instances and add Redis caching layer for top 20 slow endpoints.",
        status: "Mitigated",
      },
    ];

    const inserted = await Risk.insertMany(sampleRisks);

    res.status(201).json({
      success: true,
      message: `Successfully seeded ${inserted.length} sample enterprise risks`,
      count: inserted.length,
      risks: inserted,
    });
  } catch (error) {
    console.error("Seed risks error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createRisk,
  getRisks,
  getRiskById,
  updateRisk,
  deleteRisk,
  seedRisks,
};