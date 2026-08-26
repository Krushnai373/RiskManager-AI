const { GoogleGenerativeAI } = require("@google/generative-ai");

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

const parseN8nResponse = (data) => {
  let answer = data?.answer;

  if (typeof answer === "object" && answer !== null) {
    answer =
      answer.content ||
      answer.text ||
      answer.output ||
      answer.parts?.[0]?.text;
  }

  return String(
    answer || data?.content || data?.text || data?.output || data?.response || ""
  ).trim();
};

const analyzeWithN8n = async (risk) => {
  if (!process.env.N8N_ASSISTANT_WEBHOOK_URL) {
    throw new Error("N8N_ASSISTANT_WEBHOOK_URL is not configured");
  }

  const riskContext = JSON.stringify({
    title: risk.title,
    description: risk.description,
    category: risk.category,
    probability: risk.probability,
    impact: risk.impact,
    score: risk.score,
    severity: risk.severity,
    owner: risk.owner,
    mitigation: risk.mitigation,
  });

  const response = await fetch(process.env.N8N_ASSISTANT_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      question: `Analyze this risk in detail and return summary, root cause, business impact, early warning signals, recommended actions, prevention strategy, and confidence score.\n\nRISK:\n${riskContext}`,
      originalQuestion: "Analyze selected risk",
      risks: [risk],
      riskContext,
      riskCount: 1,
    }),
  });

  if (!response.ok) {
    throw new Error(`n8n returned ${response.status}`);
  }

  const answer = parseN8nResponse(await response.json());

  if (!answer) {
    throw new Error("n8n returned an empty analysis");
  }

  return {
    summary: answer,
    rootCause: `Potential operational or technical vulnerabilities associated with ${risk.title}.`,
    potentialImpact: `A ${risk.severity.toLowerCase()} severity event could impact project milestones, compliance, or operational continuity.`,
    warningSignals: [
      "Unusual variance in core system or operational performance metrics.",
      "Dependencies or critical controls experiencing unplanned delays.",
      "Key stakeholder feedback indicating friction or control gaps.",
    ],
    recommendedActions: [
      risk.mitigation || "Establish a dedicated mitigation task force.",
      "Implement real-time monitoring and alert thresholds.",
      "Conduct a bi-weekly control evaluation with the risk owner.",
    ],
    preventionStrategy: risk.mitigation || "Implement robust preventive controls, redundant safeguards, and periodic risk reviews.",
    confidenceScore: 85,
  };
};

const analyzeLocally = (risk) => ({
  summary: `${risk.title} is classified as a ${risk.severity} severity risk with a score of ${risk.score}/25 in the ${risk.category || "General"} domain.`,
  rootCause: risk.description || "Inadequate preventive controls or unmonitored environmental dependencies.",
  potentialImpact: `Severity level is ${risk.severity} with probability ${risk.probability}/5 and impact ${risk.impact}/5, which poses direct exposure to operations, security, or financial stability.`,
  warningSignals: [
    "Recurring anomalies or early deviation from expected baselines.",
    "Delays in mitigation milestone execution.",
    "Lack of automated monitoring on risk indicators.",
  ],
  recommendedActions: [
    risk.mitigation || "Assign a dedicated risk owner and document a time-bound action plan.",
    "Establish automated telemetry or KPI alerts to detect escalations.",
    "Perform secondary impact assessments after 30 days of mitigation.",
  ],
  preventionStrategy: risk.mitigation || "Embed preventive architectural guardrails and schedule continuous compliance audits.",
  confidenceScore: 78,
});

const analyzeRisk = async (risk) => {
  const model = getGeminiModel();

  if (model) {
    const prompt = `
You are a senior enterprise risk management AI expert.
Analyze the following business risk thoroughly and return an insightful, actionable assessment.

Risk Title: ${risk.title}
Category: ${risk.category || "General"}
Description: ${risk.description || "None provided"}
Probability: ${risk.probability}/5
Impact: ${risk.impact}/5
Risk Score: ${risk.score}/25
Severity: ${risk.severity}
Risk Owner: ${risk.owner || "Unassigned"}
Current Mitigation: ${risk.mitigation || "None documented"}

Respond ONLY with a valid JSON object without any Markdown fences, comments, or extra text.
The JSON must follow this exact format:
{
  "summary": "Concise 2-3 sentence overview of this risk and why it matters",
  "rootCause": "Clear explanation of the most probable underlying root causes",
  "potentialImpact": "Detailed direct and indirect business, financial, and operational impacts",
  "warningSignals": [
    "Specific early warning signal 1",
    "Specific early warning signal 2",
    "Specific early warning signal 3"
  ],
  "recommendedActions": [
    "Practical, high-impact mitigation step 1",
    "Practical, high-impact mitigation step 2",
    "Practical, high-impact mitigation step 3"
  ],
  "preventionStrategy": "Long-term systemic prevention and governance strategy",
  "confidenceScore": 92
}
`;

    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      const cleaned = text
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      const parsed = JSON.parse(cleaned);
      if (parsed.summary && parsed.rootCause) {
        return {
          summary: parsed.summary,
          rootCause: parsed.rootCause,
          potentialImpact: parsed.potentialImpact || "Significant operational impact.",
          warningSignals: Array.isArray(parsed.warningSignals) ? parsed.warningSignals : ["Monitor key metrics."],
          recommendedActions: Array.isArray(parsed.recommendedActions) ? parsed.recommendedActions : ["Review risk controls."],
          preventionStrategy: parsed.preventionStrategy || "Continuous monitoring.",
          confidenceScore: typeof parsed.confidenceScore === "number" ? parsed.confidenceScore : 90,
        };
      }
    } catch (err) {
      console.error("Gemini risk analysis failed, falling back:", err.message);
    }
  }

  // Fallback 1: n8n webhook
  try {
    return await analyzeWithN8n(risk);
  } catch (n8nErr) {
    console.warn("n8n fallback failed, using local risk engine:", n8nErr.message);
  }

  // Fallback 2: Smart local engine
  return analyzeLocally(risk);
};

module.exports = {
  analyzeRisk,
};