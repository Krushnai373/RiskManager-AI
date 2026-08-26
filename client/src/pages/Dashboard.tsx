import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import Navbar from "../components/Navbar";
import RiskModal from "../components/RiskModal";
import CreateRiskModal, { type Risk } from "../components/CreateRiskModal";
import EditRiskModal from "../components/EditRiskModal";
import DeleteRiskModal from "../components/DeleteRiskModal";
import RiskMatrix from "../components/RiskMatrix";
import TopRisks from "../components/TopRisks";
import RiskHeatmap from "../components/RiskHeatmap";
import RiskAnalytics from "../components/RiskAnalytics";
import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const [risks, setRisks] = useState<Risk[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [activeTab, setActiveTab] = useState<"overview" | "register" | "matrix">("overview");

  const [selectedRisk, setSelectedRisk] = useState<Risk | null>(null);
  const [editingRisk, setEditingRisk] = useState<Risk | null>(null);
  const [deletingRisk, setDeletingRisk] = useState<Risk | null>(null);
  const [creatingRisk, setCreatingRisk] = useState(false);

  useEffect(() => {
    fetchRisks();
  }, []);

  const fetchRisks = async () => {
    try {
      setLoading(true);
      const response = await API.get("/risks");
      setRisks(response.data.risks || []);
    } catch (error) {
      console.error("Failed to fetch risks:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSeedData = async () => {
    try {
      setLoading(true);
      const res = await API.post("/risks/seed");
      if (res.data.success) {
        fetchRisks();
      }
    } catch (error) {
      console.error("Failed to seed risks:", error);
    } finally {
      setLoading(false);
    }
  };

  const totalRisks = risks.length;
  const criticalRisks = risks.filter((r) => r.severity?.toLowerCase() === "critical").length;
  const highRisks = risks.filter((r) => r.severity?.toLowerCase() === "high").length;
  const moderateRisks = risks.filter(
    (r) => r.severity?.toLowerCase() === "moderate" || r.severity?.toLowerCase() === "medium"
  ).length;
  const lowRisks = risks.filter((r) => r.severity?.toLowerCase() === "low").length;
  const aiAnalysedRisks = risks.filter((r) => r.aiAnalysis?.summary).length;

  const filteredRisks = useMemo(() => {
    let result = [...risks];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.title?.toLowerCase().includes(q) ||
          r.description?.toLowerCase().includes(q) ||
          r.category?.toLowerCase().includes(q) ||
          r.owner?.toLowerCase().includes(q) ||
          r.mitigation?.toLowerCase().includes(q)
      );
    }

    if (severityFilter !== "All") {
      result = result.filter((r) => {
        if (severityFilter === "Moderate") {
          return r.severity === "Moderate" || r.severity === "Medium";
        }
        return r.severity === severityFilter;
      });
    }

    if (categoryFilter !== "All") {
      result = result.filter((r) => r.category === categoryFilter);
    }

    if (statusFilter !== "All") {
      result = result.filter((r) => (r.status || "Open") === statusFilter);
    }

    return result;
  }, [risks, search, severityFilter, categoryFilter, statusFilter]);

  return (
    <div className="dashboard-page-wrapper">
      <Navbar onAddRisk={() => setCreatingRisk(true)} onSeedData={handleSeedData} />

      <main className="dashboard-main-content">
        {/* HERO SECTION */}
        <section className="dashboard-hero-section">
          <div className="hero-left">
            <div className="hero-badge">✦ ENTERPRISE RISK MONITORING</div>
            <h1>
              Risk Intelligence <span>Dashboard</span>
            </h1>
            <p>
              Continuous risk detection, AI-powered vulnerability assessment, and mitigation tracking in a unified command center.
            </p>
          </div>

          <div className="hero-actions">
            <button className="btn-hero secondary" onClick={fetchRisks} title="Refresh data">
              ↻ Refresh
            </button>
            <button
              className="btn-hero ai-assistant-hero"
              onClick={() => navigate("/ai-assistant")}
            >
              🤖 Open AI Assistant
            </button>
            <button
              className="btn-hero primary"
              onClick={() => setCreatingRisk(true)}
            >
              + Add New Risk
            </button>
          </div>
        </section>

        {/* TOP STATS CARDS */}
        <section className="stats-summary-grid">
          <div className="stat-card" onClick={() => { setActiveTab("register"); setSeverityFilter("All"); }}>
            <div className="stat-icon-box purple">◈</div>
            <div className="stat-content">
              <span>TOTAL PORTFOLIO RISKS</span>
              <strong>{totalRisks}</strong>
              <small>All registered items</small>
            </div>
          </div>

          <div className="stat-card critical" onClick={() => { setActiveTab("register"); setSeverityFilter("Critical"); }}>
            <div className="stat-icon-box red">🚨</div>
            <div className="stat-content">
              <span>CRITICAL SEVERITY</span>
              <strong>{criticalRisks}</strong>
              <small>Immediate action needed</small>
            </div>
          </div>

          <div className="stat-card high" onClick={() => { setActiveTab("register"); setSeverityFilter("High"); }}>
            <div className="stat-icon-box orange">⚠️</div>
            <div className="stat-content">
              <span>HIGH PRIORITY</span>
              <strong>{highRisks}</strong>
              <small>Requires close tracking</small>
            </div>
          </div>

          <div className="stat-card moderate" onClick={() => { setActiveTab("register"); setSeverityFilter("Moderate"); }}>
            <div className="stat-icon-box yellow">◎</div>
            <div className="stat-content">
              <span>MODERATE EXPOSURE</span>
              <strong>{moderateRisks}</strong>
              <small>Under observation</small>
            </div>
          </div>

          <div className="stat-card low" onClick={() => { setActiveTab("register"); setSeverityFilter("Low"); }}>
            <div className="stat-icon-box green">🟢</div>
            <div className="stat-content">
              <span>LOW SEVERITY</span>
              <strong>{lowRisks}</strong>
              <small>Acceptable tolerance</small>
            </div>
          </div>

          <div className="stat-card ai-stat" onClick={() => navigate("/ai-analyser")}>
            <div className="stat-icon-box cyan">✦</div>
            <div className="stat-content">
              <span>AI DEEP-DIVES</span>
              <strong>{aiAnalysedRisks}</strong>
              <small>Analyzed by Gemini AI</small>
            </div>
          </div>
        </section>

        {/* TAB CONTROLS */}
        <div className="dashboard-tab-bar">
          <button
            className={`dash-tab ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            📊 Analytics & Priorities
          </button>
          <button
            className={`dash-tab ${activeTab === "register" ? "active" : ""}`}
            onClick={() => setActiveTab("register")}
          >
            📋 Risk Register ({risks.length})
          </button>
          <button
            className={`dash-tab ${activeTab === "matrix" ? "active" : ""}`}
            onClick={() => setActiveTab("matrix")}
          >
            🗺️ 5x5 Heatmap & Matrix
          </button>
        </div>

        {/* TAB 1: OVERVIEW & ANALYTICS */}
        {activeTab === "overview" && (
          <div className="tab-pane animate-fade-in">
            {/* Top Priorities & AI Highlights */}
            <div className="overview-two-col">
              <TopRisks risks={risks} />

              <div className="ai-intelligence-promo-card">
                <div className="promo-badge">✦ GEMINI 3.6 FLASH INSIGHT</div>
                <h2>Next-Gen AI Risk Intelligence</h2>
                <p>
                  RiskLens AI analyzes threat vectors, calculates cascading operational dependencies, and derives customized mitigation roadmaps.
                </p>
                <div className="promo-metrics">
                  <div className="promo-metric">
                    <strong>{totalRisks ? Math.round(((totalRisks - criticalRisks) / totalRisks) * 100) : 100}%</strong>
                    <span>Portfolio Resilience</span>
                  </div>
                  <div className="promo-metric">
                    <strong>{aiAnalysedRisks} / {totalRisks}</strong>
                    <span>Risks AI-Audited</span>
                  </div>
                </div>
                <div className="promo-actions">
                  <button className="promo-btn primary" onClick={() => navigate("/ai-analyser")}>
                    🔬 Open AI Risk Analyser →
                  </button>
                  <button className="promo-btn secondary" onClick={() => navigate("/ai-assistant")}>
                    🤖 Chat with AI Assistant
                  </button>
                </div>
              </div>
            </div>

            {/* Recharts Analytics Trends & Category distributions */}
            <RiskAnalytics risks={risks} />
          </div>
        )}

        {/* TAB 2: COMPLETE RISK REGISTER */}
        {activeTab === "register" && (
          <div className="tab-pane animate-fade-in">
            <section className="risk-register-card">
              <div className="register-header-controls">
                <div>
                  <span className="section-small-tag">PORTFOLIO INVENTORY</span>
                  <h2>Enterprise Risk Register</h2>
                </div>

                <div className="search-and-filters">
                  <div className="search-input-box">
                    <span className="search-icon">🔍</span>
                    <input
                      type="text"
                      placeholder="Search title, description, owner, mitigation..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                      <button className="clear-search" onClick={() => setSearch("")}>✕</button>
                    )}
                  </div>

                  <select
                    className="filter-select"
                    value={severityFilter}
                    onChange={(e) => setSeverityFilter(e.target.value)}
                  >
                    <option value="All">All Severity</option>
                    <option value="Critical">🔴 Critical (17-25)</option>
                    <option value="High">🟠 High (10-16)</option>
                    <option value="Moderate">🟡 Moderate (5-9)</option>
                    <option value="Low">🟢 Low (1-4)</option>
                  </select>

                  <select
                    className="filter-select"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    <option value="All">All Categories</option>
                    <option value="Technology">Technology</option>
                    <option value="Security">Security</option>
                    <option value="Financial">Financial</option>
                    <option value="Operational">Operational</option>
                    <option value="Compliance">Compliance</option>
                    <option value="Strategic">Strategic</option>
                  </select>

                  <select
                    className="filter-select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="All">All Statuses</option>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Mitigated">Mitigated</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className="table-responsive-container">
                {loading ? (
                  <div className="table-empty-message">
                    <div className="ai-pulse-spinner"></div>
                    <p>Loading risk portfolio...</p>
                  </div>
                ) : filteredRisks.length === 0 ? (
                  <div className="table-empty-message">
                    <div className="empty-icon-glyph">🛡️</div>
                    <h3>No risks match your filter</h3>
                    <p>Try resetting the search query or filters to view your records.</p>
                    {risks.length === 0 && (
                      <button className="btn-seed-inline" onClick={handleSeedData}>
                        ⚡ Seed 6 Sample Enterprise Risks
                      </button>
                    )}
                  </div>
                ) : (
                  <table className="risk-data-table">
                    <thead>
                      <tr>
                        <th>Risk Assessment</th>
                        <th>Category</th>
                        <th>Prob × Imp</th>
                        <th>Score</th>
                        <th>Severity</th>
                        <th>Owner</th>
                        <th>Status</th>
                        <th className="actions-header">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRisks.map((risk) => {
                        const hasAI = Boolean(risk.aiAnalysis?.summary);

                        return (
                          <tr key={risk._id} className="risk-row">
                            <td className="risk-title-cell">
                              <div className="risk-name-block">
                                <div className={`risk-mini-badge ${risk.severity?.toLowerCase()}`}>
                                  {risk.severity === "Critical" ? "!" : "◈"}
                                </div>
                                <div className="risk-texts">
                                  <strong>{risk.title}</strong>
                                  <small>
                                    {risk.description
                                      ? risk.description.length > 70
                                        ? risk.description.substring(0, 70) + "..."
                                        : risk.description
                                      : "No description provided."}
                                  </small>
                                </div>
                              </div>
                            </td>

                            <td>
                              <span className="category-pill">{risk.category || "General"}</span>
                            </td>

                            <td>
                              <span className="prob-imp-text">
                                {risk.probability} × {risk.impact}
                              </span>
                            </td>

                            <td>
                              <div className="table-score-display">
                                <strong>{risk.score}</strong>
                                <span>/25</span>
                              </div>
                            </td>

                            <td>
                              <span className={`severity-tag ${risk.severity?.toLowerCase()}`}>
                                {risk.severity}
                              </span>
                            </td>

                            <td className="owner-cell">
                              {risk.owner || <span className="unassigned">Unassigned</span>}
                            </td>

                            <td>
                              <span className={`status-tag ${(risk.status || "Open").toLowerCase().replace(/\s+/g, "-")}`}>
                                ● {risk.status || "Open"}
                              </span>
                            </td>

                            <td className="table-actions-cell">
                              <button
                                className={`btn-ai-analyze-table ${hasAI ? "has-ai" : ""}`}
                                onClick={() => setSelectedRisk(risk)}
                                title="Run Gemini AI Deep-Dive"
                              >
                                ✦ {hasAI ? "AI View" : "Analyze"}
                              </button>

                              <button
                                className="icon-action-btn view"
                                onClick={() => setSelectedRisk(risk)}
                                title="View Details"
                              >
                                👁
                              </button>

                              <button
                                className="icon-action-btn edit"
                                onClick={() => setEditingRisk(risk)}
                                title="Edit Risk"
                              >
                                ✏
                              </button>

                              <button
                                className="icon-action-btn delete"
                                onClick={() => setDeletingRisk(risk)}
                                title="Delete Risk"
                              >
                                🗑
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: HEATMAP & MATRIX */}
        {activeTab === "matrix" && (
          <div className="tab-pane animate-fade-in">
            <div className="matrix-and-heatmap-grid">
              <RiskHeatmap risks={risks} />
              <RiskMatrix
                risks={risks}
                onRiskClick={(r) => {
                  const found = risks.find((x) => x._id === r._id);
                  if (found) setSelectedRisk(found);
                }}
              />
            </div>
          </div>
        )}
      </main>

      {/* MODALS */}
      {selectedRisk && (
        <RiskModal
          risk={selectedRisk}
          onClose={() => setSelectedRisk(null)}
          onAnalysisComplete={(analysis) => {
            setRisks((prev) =>
              prev.map((r) => (r._id === selectedRisk._id ? { ...r, aiAnalysis: analysis } : r))
            );
            setSelectedRisk((prev) => (prev ? { ...prev, aiAnalysis: analysis } : null));
          }}
          onEdit={() => {
            setEditingRisk(selectedRisk);
            setSelectedRisk(null);
          }}
        />
      )}

      {creatingRisk && (
        <CreateRiskModal
          onClose={() => setCreatingRisk(false)}
          onCreated={(newRisk) => {
            setRisks((prev) => [newRisk, ...prev]);
          }}
        />
      )}

      {editingRisk && (
        <EditRiskModal
          risk={editingRisk}
          onClose={() => setEditingRisk(null)}
          onUpdated={(updatedRisk) => {
            setRisks((prev) =>
              prev.map((r) => (r._id === updatedRisk._id ? { ...r, ...updatedRisk } : r))
            );
            setEditingRisk(null);
          }}
        />
      )}

      {deletingRisk && (
        <DeleteRiskModal
          risk={deletingRisk}
          onClose={() => setDeletingRisk(null)}
          onDeleted={(deletedId) => {
            setRisks((prev) => prev.filter((r) => r._id !== deletedId));
            setDeletingRisk(null);
          }}
        />
      )}
    </div>
  );
}