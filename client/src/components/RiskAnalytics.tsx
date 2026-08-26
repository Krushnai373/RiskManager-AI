import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import "./RiskAnalytics.css";

interface Risk {
  _id: string;
  title: string;
  category?: string;
  probability: number;
  impact: number;
  score: number;
  severity: string;
  createdAt?: string;
}

interface RiskAnalyticsProps {
  risks: Risk[];
}

export default function RiskAnalytics({ risks }: RiskAnalyticsProps) {
  const totalRisks = risks.length;

  const criticalRisks = risks.filter(
    (risk) => risk.severity?.toLowerCase() === "critical"
  ).length;

  const highRisks = risks.filter(
    (risk) => risk.severity?.toLowerCase() === "high"
  ).length;

  const moderateRisks = risks.filter(
    (risk) =>
      risk.severity?.toLowerCase() === "moderate" ||
      risk.severity?.toLowerCase() === "medium"
  ).length;

  const lowRisks = risks.filter(
    (risk) => risk.severity?.toLowerCase() === "low"
  ).length;

  const averageScore =
    totalRisks > 0
      ? (risks.reduce((sum, risk) => sum + risk.score, 0) / totalRisks).toFixed(1)
      : "0";

  const severityData = [
    { name: "Critical", count: criticalRisks, color: "#f43f5e" },
    { name: "High", count: highRisks, color: "#f97316" },
    { name: "Moderate", count: moderateRisks, color: "#eab308" },
    { name: "Low", count: lowRisks, color: "#10b981" },
  ];

  const categoryMap: Record<string, number> = {};
  risks.forEach((risk) => {
    const category = risk.category || "Technology";
    categoryMap[category] = (categoryMap[category] || 0) + 1;
  });

  const categoryData = Object.entries(categoryMap).map(([name, count]) => ({
    name,
    count,
  }));

  const trendData = [...risks]
    .sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateA - dateB;
    })
    .map((risk, index) => ({
      name: `R-${index + 1}`,
      score: risk.score,
      title: risk.title,
    }));

  return (
    <section className="risk-analytics">
      <div className="analytics-header">
        <div>
          <span>✦ EXECUTIVE INTELLIGENCE</span>
          <h2>Risk Trends & Analytics</h2>
          <p>Real-time telemetry and exposure distributions across your enterprise portfolio.</p>
        </div>
      </div>

      <div className="analytics-stats">
        <div className="analytics-stat">
          <span>TOTAL RISKS</span>
          <strong>{totalRisks}</strong>
          <small>Active risk records</small>
        </div>

        <div className="analytics-stat critical-stat">
          <span>CRITICAL EXPOSURE</span>
          <strong>{criticalRisks}</strong>
          <small>Immediate containment required</small>
        </div>

        <div className="analytics-stat high-stat">
          <span>HIGH PRIORITY</span>
          <strong>{highRisks}</strong>
          <small>Needs dedicated owner</small>
        </div>

        <div className="analytics-stat">
          <span>PORTFOLIO AVG SCORE</span>
          <strong>
            {averageScore}
            <small>/25</small>
          </strong>
          <small>Weighted risk index</small>
        </div>
      </div>

      <div className="analytics-grid">
        {/* SCORE TREND */}
        <div className="analytics-card">
          <div className="chart-header">
            <div>
              <span>TIME PROGRESSION</span>
              <h3>Risk Score Progression</h3>
            </div>
          </div>

          <div className="chart-container">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                  <YAxis domain={[0, 25]} stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      background: "#0f1423",
                      border: "1px solid rgba(255,255,255,0.15)",
                      borderRadius: "10px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#818cf8"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#6366f1" }}
                    activeDot={{ r: 7, fill: "#38bdf8" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-chart">No risk trend records available.</div>
            )}
          </div>
        </div>

        {/* SEVERITY BREAKDOWN */}
        <div className="analytics-card">
          <div className="chart-header">
            <div>
              <span>SEVERITY DISTRIBUTION</span>
              <h3>Severity Tier Breakdown</h3>
            </div>
          </div>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis allowDecimals={false} stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    background: "#0f1423",
                    border: "1px solid rgba(255,255,255,0.15)",
                    borderRadius: "10px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* CATEGORY BREAKDOWN */}
      <div className="analytics-card category-card">
        <div className="chart-header">
          <div>
            <span>CATEGORICAL EXPOSURE</span>
            <h3>Risks by Business Domain</h3>
          </div>
        </div>

        {categoryData.length > 0 ? (
          <div className="category-list">
            {categoryData.map((category) => (
              <div className="category-row" key={category.name}>
                <div className="category-name">
                  <span>{category.name}</span>
                  <strong>{category.count} risk(s)</strong>
                </div>
                <div className="category-bar">
                  <div
                    className="category-fill"
                    style={{
                      width: `${totalRisks ? (category.count / totalRisks) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-chart">No categorical data available.</div>
        )}
      </div>
    </section>
  );
}