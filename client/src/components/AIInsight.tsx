import "./AIInsight.css";

interface Risk {
  title: string;
  description?: string;
  category?: string;
  probability: number;
  impact: number;
  score: number;
  severity: string;
  mitigation?: string;
  owner?: string;
}

interface AIInsightProps {
  risk: Risk | null;
}

function AIInsight({ risk }: AIInsightProps) {

  if (!risk) {
    return (
      <section className="ai-insight-card">
        <div className="ai-insight-empty">
          <div className="ai-big-icon">✦</div>

          <h3>Select a risk</h3>

          <p>
            Select a risk to generate an AI-powered
            recommendation.
          </p>
        </div>
      </section>
    );
  }

  let priority = "MONITOR";

  if (risk.score >= 20) {
    priority = "IMMEDIATE";
  } else if (risk.score >= 12) {
    priority = "HIGH";
  } else if (risk.score >= 6) {
    priority = "MEDIUM";
  }

  const generateInsight = () => {

    if (risk.score >= 20) {
      return `This risk requires immediate attention because it has a very high combined probability and business impact. A failure could significantly affect operations.`;
    }

    if (risk.score >= 12) {
      return `This risk should be addressed soon because its probability and impact create a significant level of business exposure.`;
    }

    if (risk.score >= 6) {
      return `This risk should be monitored and controlled through preventive measures before its impact increases.`;
    }

    return `This risk currently has a relatively low exposure level but should continue to be monitored.`;
  };

  const generateAction = () => {

    if (risk.mitigation) {
      return risk.mitigation;
    }

    if (risk.score >= 20) {
      return "Create an immediate mitigation plan, assign an owner, and establish continuous monitoring.";
    }

    if (risk.score >= 12) {
      return "Assign an owner and implement preventive controls to reduce probability or impact.";
    }

    return "Continue monitoring the risk and review the mitigation strategy periodically.";
  };

  return (
    <section className="ai-insight-card">

      <div className="ai-insight-header">

        <div className="ai-title">

          <div className="ai-big-icon">
            ✦
          </div>

          <div>
            <span>AI RISK INTELLIGENCE</span>

            <h2>
              AI Risk Insight
            </h2>
          </div>

        </div>

        <div className={`ai-priority ${priority.toLowerCase()}`}>
          {priority}
        </div>

      </div>


      <div className="ai-risk-name">
        {risk.title}
      </div>


      <div className="ai-insight-grid">

        <div className="ai-section">

          <div className="ai-section-title">
            ⚠️ Why it matters
          </div>

          <p>
            {generateInsight()}
          </p>

        </div>


        <div className="ai-section">

          <div className="ai-section-title">
            🎯 Recommended Action
          </div>

          <p>
            {generateAction()}
          </p>

        </div>

      </div>


      <div className="ai-risk-summary">

        <div>
          <span>PROBABILITY</span>
          <strong>
            {risk.probability}/5
          </strong>
        </div>

        <div>
          <span>IMPACT</span>
          <strong>
            {risk.impact}/5
          </strong>
        </div>

        <div>
          <span>SCORE</span>
          <strong>
            {risk.score}/25
          </strong>
        </div>

        <div>
          <span>SEVERITY</span>
          <strong>
            {risk.severity}
          </strong>
        </div>

      </div>

    </section>
  );
}

export default AIInsight;