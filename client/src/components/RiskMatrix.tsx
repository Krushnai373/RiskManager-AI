import "./RiskMatrix.css";

interface Risk {
  _id: string;
  title: string;
  probability: number;
  impact: number;
  score: number;
  severity: string;
}

interface RiskMatrixProps {
  risks: Risk[];
  onRiskClick?: (risk: Risk) => void;
}

function RiskMatrix({
  risks,
  onRiskClick,
}: RiskMatrixProps) {
  const levels = [5, 4, 3, 2, 1];

  const getSeverity = (score: number) => {
    if (score >= 20) return "Critical";
    if (score >= 12) return "High";
    if (score >= 6) return "Medium";
    return "Low";
  };

  const getCellClass = (score: number) => {
    const severity = getSeverity(score);

    return severity.toLowerCase();
  };

  const getRisksForCell = (
    probability: number,
    impact: number
  ) => {
    return risks.filter(
      (risk) =>
        risk.probability === probability &&
        risk.impact === impact
    );
  };


  const highestRisk =
    risks.length > 0
      ? [...risks].sort((a, b) => b.score - a.score)[0]
      : null;
  return (
    <section className="risk-matrix-section">

      <div className="matrix-header">
        <div>
          <span className="matrix-label">
            RISK VISUALIZATION
          </span>

          <h2>Risk Matrix</h2>

          <p>
            Identify high-priority risks based on
            probability and business impact.
          </p>

          {highestRisk && (
            <div className="highest-risk">
              <span>HIGHEST PRIORITY</span>

              <strong>
                {highestRisk.title}
              </strong>

              <small>
                Score {highestRisk.score}/25
              </small>
            </div>
          )}
        </div>

        <div className="matrix-legend">
          <div>
            <span className="legend-dot low-dot"></span>
            Low
          </div>

          <div>
            <span className="legend-dot medium-dot"></span>
            Medium
          </div>

          <div>
            <span className="legend-dot high-dot"></span>
            High
          </div>

          <div>
            <span className="legend-dot critical-dot"></span>
            Critical
          </div>
        </div>
      </div>

      <div className="matrix-wrapper">

        <div className="y-axis-title">
          PROBABILITY
        </div>

        <div className="matrix-content">

          <div className="matrix-impact-label">
            IMPACT
          </div>

          <div className="matrix-grid">

            <div className="matrix-corner"></div>

            {[1, 2, 3, 4, 5].map((impact) => (
              <div
                className="matrix-axis"
                key={impact}
              >
                {impact}
              </div>
            ))}

            {levels.map((probability) => (
              <div
                className="matrix-row"
                key={probability}
              >

                <div className="matrix-axis">
                  {probability}
                </div>

                {[1, 2, 3, 4, 5].map(
                  (impact) => {
                    const score =
                      probability * impact;

                    const cellRisks =
                      getRisksForCell(
                        probability,
                        impact
                      );

                    return (
                      <div
                        key={`${probability}-${impact}`}
                        className={`matrix-cell ${getCellClass(
                          score
                        )}`}
                      >

                        <span className="cell-score">
                          {score}
                        </span>

                        {cellRisks.length > 0 ? (
                          <div className="cell-content">
                            <div className="risk-count">
                              {cellRisks.length}
                              {cellRisks.length === 1
                                ? " Risk"
                                : " Risks"}
                            </div>

                            <div className="cell-risks">
                              {cellRisks.map((risk) => (
                                <button
                                  key={risk._id}
                                  className="matrix-risk"
                                  onClick={() =>
                                    onRiskClick?.(risk)
                                  }
                                  title={`${risk.title} — ${risk.score}/25`}
                                >
                                  <span className="matrix-risk-dot">
                                    ●
                                  </span>

                                  {risk.title}
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <span className="empty-cell">
                            No risks
                          </span>
                        )}

                      </div>
                    );
                  }
                )}

              </div>
            ))}

          </div>

        </div>

      </div>

      <div className="matrix-summary">

        <div>
          <strong>{risks.length}</strong>
          <span>Total Risks</span>
        </div>

        <div>
          <strong>
            {
              risks.filter(
                (risk) =>
                  risk.severity === "Critical"
              ).length
            }
          </strong>
          <span>Critical</span>
        </div>

        <div>
          <strong>
            {
              risks.filter(
                (risk) =>
                  risk.severity === "High"
              ).length
            }
          </strong>
          <span>High</span>
        </div>

        <div>
          <strong>
            {
              risks.filter(
                (risk) =>
                  risk.severity === "Medium"
              ).length
            }
          </strong>
          <span>Medium</span>
        </div>

        <div>
          <strong>
            {
              risks.filter(
                (risk) =>
                  risk.severity === "Low"
              ).length
            }
          </strong>
          <span>Low</span>
        </div>

      </div>

    </section>
  );
}

export default RiskMatrix;