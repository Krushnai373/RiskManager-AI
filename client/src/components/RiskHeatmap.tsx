import "./RiskHeatmap.css";

interface Risk {
  _id: string;
  title: string;
  probability: number;
  impact: number;
  score: number;
  severity: string;
}

interface RiskHeatmapProps {
  risks: Risk[];
}

function RiskHeatmap({ risks }: RiskHeatmapProps) {
  const getRiskAtPosition = (
    probability: number,
    impact: number
  ) => {
    return risks.filter(
      (risk) =>
        risk.probability === probability &&
        risk.impact === impact
    );
  };

  return (
    <section className="risk-heatmap">

      <div className="heatmap-header">
        <div>
          <span>RISK VISUALIZATION</span>
          <h2>Risk Heatmap</h2>
          <p>
            Identify high-priority risks based on
            probability and business impact.
          </p>
        </div>
      </div>

      <div className="heatmap-wrapper">

        <div className="y-label">
          PROBABILITY
        </div>

        <div className="heatmap">

          <div className="heatmap-corner"></div>

          {[1, 2, 3, 4, 5].map((impact) => (
            <div
              key={impact}
              className="axis-label"
            >
              {impact}
            </div>
          ))}

          {[5, 4, 3, 2, 1].map((probability) => (
            <div key={probability} className="heatmap-row">

              <div className="axis-label">
                {probability}
              </div>

              {[1, 2, 3, 4, 5].map((impact) => {

                const cellRisks =
                  getRiskAtPosition(
                    probability,
                    impact
                  );

                const score =
                  probability * impact;

                let level = "low";

                if (score >= 15) {
                  level = "critical";
                } else if (score >= 8) {
                  level = "high";
                } else if (score >= 4) {
                  level = "medium";
                }

                return (
                  <div
                    key={impact}
                    className={`heat-cell ${level}`}
                    title={`${cellRisks.length} risk(s)`}
                  >

                    {cellRisks.map((risk) => (
                      <div
                        className="risk-dot"
                        key={risk._id}
                        title={`${risk.title} - ${risk.score}`}
                      >
                        {risk.title.charAt(0)}
                      </div>
                    ))}

                    {cellRisks.length === 0 && (
                      <span>{score}</span>
                    )}

                  </div>
                );
              })}

            </div>
          ))}

        </div>

        <div className="x-label">
          IMPACT
        </div>

      </div>

      <div className="heatmap-legend">

        <div>
          <span className="legend-dot low"></span>
          Low
        </div>

        <div>
          <span className="legend-dot medium"></span>
          Medium
        </div>

        <div>
          <span className="legend-dot high"></span>
          High
        </div>

        <div>
          <span className="legend-dot critical"></span>
          Critical
        </div>

      </div>

    </section>
  );
}

export default RiskHeatmap;