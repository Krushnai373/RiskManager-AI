const express = require("express");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const Risk = require("../models/Risk");
const requireAuth = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

const getGeminiModel = () => {
  if (!process.env.GEMINI_API_KEY) return null;
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    return genAI.getGenerativeModel({
      model: "gemini-3.6-flash",
    });
  } catch (err) {
    console.error("Failed to initialize GoogleGenerativeAI:", err.message);
    return null;
  }
};

const queryGeminiAssistant = async (question, risks, history = []) => {
  const model = getGeminiModel();
  if (!model) return null;

  const riskSummary = risks.map((r, i) => {
    return `${i + 1}. [${r.severity?.toUpperCase() || "UNKNOWN"}] "${r.title}" (Score: ${r.score}/25, Prob: ${r.probability}/5, Impact: ${r.impact}/5, Category: ${r.category || "General"}, Owner: ${r.owner || "Unassigned"})\n   Description: ${r.description || "N/A"}\n   Mitigation: ${r.mitigation || "None"}`;
  }).join("\n\n");

  const systemContext = `
You are RiskLens AI, an intelligent Chief Risk Officer and Senior Risk Management Assistant.
You are helping the user manage and optimize their organization's risk portfolio.

The user currently has ${risks.length} recorded risks in their system:

CURRENT RISK PORTFOLIO:
${riskSummary || "No risks are currently registered in the database."}

INSTRUCTIONS:
1. Provide highly specific, actionable, and data-driven answers referencing the user's actual risks whenever relevant.
2. If asking about priorities, identify the top risks by score and severity (e.g. Critical >= 17, High >= 10).
3. If giving mitigation recommendations, provide concrete tactical steps and governance strategies.
4. Format your response beautifully using Markdown with headings, bullet points, bold text, and numbered lists where appropriate.
5. Maintain a professional, encouraging, and highly competent tone.
`;

  const prompt = `${systemContext}\n\nUSER QUESTION: ${question}`;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (err) {
    console.error("Gemini assistant query failed:", err.message);
    return null;
  }
};

const queryN8nAssistant = async (question, risks) => {
  if (!process.env.N8N_ASSISTANT_WEBHOOK_URL) return null;

  const riskContext = risks
    .map((risk, index) => `${index + 1}. ${JSON.stringify(risk)}`)
    .join("\n");

  try {
    const response = await fetch(process.env.N8N_ASSISTANT_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        question: `${question}\n\nUse the following risk records:\n${riskContext}`,
        originalQuestion: question,
        risks,
        riskCount: risks.length,
      }),
    });

    if (!response.ok) return null;
    const data = await response.json();
    let answer = data?.answer || data?.content || data?.text || data?.output || data?.response;
    if (typeof answer === "object" && answer !== null) {
      answer = answer.content || answer.text || answer.output || answer.parts?.[0]?.text;
    }
    return answer ? String(answer) : null;
  } catch (err) {
    console.warn("n8n assistant query failed:", err.message);
    return null;
  }
};

const generateLocalAnswer = (question, risks) => {
  const q = question.toLowerCase();
  const sorted = [...risks].sort((a, b) => b.score - a.score);
  const critical = sorted.filter(r => r.score >= 17);
  const high = sorted.filter(r => r.score >= 10 && r.score < 17);

  if (risks.length === 0) {
    return "You currently have no registered risks in your dashboard. Click **'+ Add New Risk'** or **'Seed Sample Data'** to add risks and get personalized AI insights!";
  }

  if (q.includes("highest") || q.includes("most dangerous") || q.includes("immediate") || q.includes("critical") || q.includes("priority")) {
    if (critical.length > 0) {
      const top = critical[0];
      return `### 🚨 Highest Priority Risk: **${top.title}**\n\n- **Score:** ${top.score}/25 (${top.severity} Severity)\n- **Category:** ${top.category || "General"}\n- **Probability / Impact:** ${top.probability}/5 prob, ${top.impact}/5 impact\n- **Owner:** ${top.owner || "Unassigned"}\n\n**Key Recommendation:**\n${top.mitigation || "Develop an immediate contingency plan and assign dedicated mitigation owners."}\n\nYou currently have **${critical.length} critical risk(s)** and **${high.length} high risk(s)** requiring active tracking.`;
    } else if (sorted.length > 0) {
      const top = sorted[0];
      return `### Top Priority Risk: **${top.title}**\n\n- **Score:** ${top.score}/25 (${top.severity})\n- **Category:** ${top.category || "General"}\n- **Owner:** ${top.owner || "Unassigned"}\n\n**Action Plan:** ${top.mitigation || "Implement preventive controls to keep impact manageable."}`;
    }
  }

  if (q.includes("summary") || q.includes("overview") || q.includes("report")) {
    return `### 📊 Risk Portfolio Summary\n\n- **Total Risks Recorded:** ${risks.length}\n- **Critical Risks (Score 17-25):** ${critical.length}\n- **High Risks (Score 10-16):** ${high.length}\n- **Moderate/Low Risks:** ${risks.length - critical.length - high.length}\n\n**Top 3 Risks to Watch:**\n${sorted.slice(0, 3).map((r, i) => `${i + 1}. **${r.title}** (Score: ${r.score}/25 - ${r.severity})`).join("\n")}\n\nMaintain continuous monitoring on critical items and test your recovery runbooks quarterly.`;
  }

  if (q.includes("mitigat") || q.includes("reduce") || q.includes("action")) {
    return `### 🛡️ Recommended Risk Mitigation Strategies\n\n1. **High Impact Control:** Focus mitigation on risks with Impact >= 4 (e.g. *${sorted[0]?.title || "Top risks"}*).\n2. **Early Detection:** Implement automated health checks and SLA alerts for critical systems.\n3. **Ownership Assignment:** Ensure all risks have a designated owner (currently ${risks.filter(r => !r.owner).length} unassigned).\n4. **Mitigation Reviews:** Review mitigation effectiveness on a monthly cycle.`;
  }

  return `Based on your **${risks.length} recorded risks**, your highest exposure is currently **${sorted[0]?.title || "your top risk"}** (Score ${sorted[0]?.score || 0}/25).\n\nTo manage this exposure:\n- Prioritize critical risks first\n- Assign clear risk owners\n- Implement proactive mitigation steps`;
};

router.post("/ask", async (req, res) => {
  try {
    const { question, history } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Question is required",
      });
    }

    const risks = await Risk.find({ user: req.user.id })
      .sort({ score: -1 })
      .limit(50)
      .lean();

    // 1. Try Gemini AI directly with full live context
    let answer = await queryGeminiAssistant(question.trim(), risks, history);

    // 2. Fallback to n8n if configured and Gemini was unavailable
    if (!answer) {
      answer = await queryN8nAssistant(question.trim(), risks);
    }

    // 3. Fallback to smart local risk engine
    if (!answer) {
      answer = generateLocalAnswer(question.trim(), risks);
    }

    res.json({
      success: true,
      answer,
    });
  } catch (error) {
    console.error("Assistant error:", error);
    res.status(500).json({
      success: false,
      message: "AI assistant service encountered an issue",
      error: error.message,
    });
  }
});

module.exports = router;