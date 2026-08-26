const sendRiskToN8n = async (risk) => {
  if (!process.env.N8N_RISK_WEBHOOK_URL) {
    console.log("N8N webhook URL not configured.");
    return;
  }

  try {
    const response = await fetch(
      process.env.N8N_RISK_WEBHOOK_URL,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          id: risk._id,
          title: risk.title,
          description: risk.description,
          category: risk.category,
          probability: risk.probability,
          impact: risk.impact,
          score: risk.score,
          severity: risk.severity,
          owner: risk.owner,
          mitigation: risk.mitigation,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(
        `n8n returned ${response.status}`
      );
    }

    console.log("Risk successfully sent to n8n.");
  } catch (error) {
    console.error(
      "Failed to send risk to n8n:",
      error.message
    );
  }
};

module.exports = {
  sendRiskToN8n,
};