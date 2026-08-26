import "./TopRisks.css";

interface Risk {
  _id: string;
  title: string;
  score: number;
  severity: string;
  owner?: string;
  mitigation?: string;
}

interface TopRisksProps {
  risks: Risk[];
}

function TopRisks({ risks }: TopRisksProps) {

  const topRisks = [...risks]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return (
    <section className="top-risks">

      <div className="top-risks-header">
        <div>
          <span>AI PRIORITY</span>
          <h2>Top Risks to Act On</h2>
          <p>
            Risks requiring the most immediate attention.
          </p>
        </div>

        <div className="priority-badge">
          {topRisks.length} PRIORITIES
        </div>
      </div>

      <div className="top-risk-list">

        {topRisks.map((risk, index) => (

          <div className="top-risk-card" key={risk._id}>

            <div className="risk-rank">
              #{index + 1}
            </div>

            <div className="top-risk-content">

              <div className="top-risk-title">
                <h3>{risk.title}</h3>

                <span
                  className={`severity ${risk.severity.toLowerCase()}`}
                >
                  {risk.severity}
                </span>
              </div>

              <div className="top-risk-details">

                <div>
                  <span>RISK SCORE</span>
                  <strong>{risk.score}/25</strong>
                </div>

                <div>
                  <span>OWNER</span>
                  <strong>
                    {risk.owner || "Unassigned"}
                  </strong>
                </div>

              </div>

              <p className="risk-action">
                {risk.mitigation ||
                  "Immediate risk assessment recommended."}
              </p>

            </div>

            <div className="risk-arrow">
              →
            </div>

          </div>

        ))}

        {topRisks.length === 0 && (
          <div className="no-risks">
            No risks available.
          </div>
        )}

      </div>

    </section>
  );
}

export default TopRisks;