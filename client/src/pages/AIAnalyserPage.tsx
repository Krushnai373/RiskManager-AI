import { useState, useEffect } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import AIAnalysis, { type AIAnalysisData } from "../components/AIAnalysis";
import CreateRiskModal, { type Risk } from "../components/CreateRiskModal";
import "./AIAnalyserPage.css";

export default function AIAnalyserPage() {
  const [risks, setRisks] = useState<Risk[]>([]);
  const [selectedRiskId, setSelectedRiskId] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [creatingRisk, setCreatingRisk] = useState<boolean>(false);

  useEffect(() => {
    fetchRisks();
  }, []);

  const fetchRisks = async () => {
    try {
      setLoading(true);
      const res = await API.get("/risks");
      const list: Risk[] = res.data.risks || [];
      setRisks(list);
      if (list.length > 0 && !selectedRiskId) {
        setSelectedRiskId(list[0]._id);
      }
    } catch (err) {
      console.error("Failed to load risks:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    try {
      setLoading(true);
      const res = await API.post("/risks/seed");
      if (res.data.success) {
        fetchRisks();
      }
    } catch (err) {
      console.error("Seed error:", err);
    } finally {
      setLoading(false);
    }
  };

  const selectedRisk = risks.find((r) => r._id === selectedRiskId) || null;

  const handleAnalysisComplete = (analysis: AIAnalysisData) => {
    setRisks((prev) =>
      prev.map((r) => (r._id === selectedRiskId ? { ...r, aiAnalysis: analysis } : r))
    );
  };

  return (
    <div className="ai-analyser-page-wrapper">
      <Navbar onAddRisk={() => setCreatingRisk(true)} onSeedData={handleSeed} />

      <main className="ai-analyser-content">
        <div className="analyser-banner">
          <div className="banner-left">
            <span className="analyser-pill">✦ POWERED BY GEMINI 3.6 FLASH</span>
            <h1>AI Risk Analyser Laboratory</h1>
            <p>
              Execute deep-dive multi-vector vulnerability analysis, predict business impacts, discover early warning indicators, and derive actionable mitigation blueprints.
            </p>
          </div>

          <div className="banner-stats-pill">
            <div>
              <strong>{risks.length}</strong>
              <span>Available Risks</span>
            </div>
            <div className="divider"></div>
            <div>
              <strong>{risks.filter((r) => r.aiAnalysis?.summary).length}</strong>
              <span>AI Analysed</span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="analyser-loading">
            <div className="ai-pulse-spinner"></div>
            <p>Loading enterprise risks...</p>
          </div>
        ) : risks.length === 0 ? (
          <div className="analyser-empty-state">
            <div className="empty-icon">🛡️</div>
            <h3>No Risks Found</h3>
            <p>To run AI deep-dive assessments, first add a risk or generate sample enterprise risks.</p>
            <div className="empty-actions">
              <button className="btn-primary" onClick={handleSeed}>
                ⚡ Seed Sample Enterprise Risks
              </button>
              <button className="btn-secondary" onClick={() => setCreatingRisk(true)}>
                + Create New Risk
              </button>
            </div>
          </div>
        ) : (
          <div className="analyser-grid-layout">
            {/* Left sidebar risk selector */}
            <div className="risk-selector-sidebar">
              <div className="sidebar-header">
                <h3>Select Risk to Analyse</h3>
                <span className="count-tag">{risks.length}</span>
              </div>

              <div className="risk-items-scroll">
                {risks.map((risk) => {
                  const isSelected = risk._id === selectedRiskId;
                  const hasAI = Boolean(risk.aiAnalysis?.summary);

                  return (
                    <div
                      key={risk._id}
                      className={`risk-select-card ${isSelected ? "selected" : ""}`}
                      onClick={() => setSelectedRiskId(risk._id)}
                    >
                      <div className="card-top-line">
                        <span className={`sev-tag ${risk.severity?.toLowerCase()}`}>
                          {risk.severity}
                        </span>
                        {hasAI && <span className="ai-ready-tag">✦ Analysed</span>}
                      </div>

                      <strong className="risk-card-title">{risk.title}</strong>

                      <div className="card-bottom-line">
                        <span className="cat-name">{risk.category}</span>
                        <span className="score-val">Score: {risk.score}/25</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right main analysis panel */}
            <div className="risk-analysis-main-panel">
              {selectedRisk ? (
                <>
                  {/* Selected Risk Header Card */}
                  <div className="selected-risk-card">
                    <div className="risk-overview-header">
                      <div>
                        <span className="category-badge">{selectedRisk.category}</span>
                        <h2>{selectedRisk.title}</h2>
                        <p>{selectedRisk.description || "No description provided."}</p>
                      </div>

                      <div className="score-badge-box">
                        <span className="label">RISK SCORE</span>
                        <div className="score-val">
                          <strong>{selectedRisk.score}</strong>
                          <small>/25</small>
                        </div>
                        <span className={`sev-label ${selectedRisk.severity?.toLowerCase()}`}>
                          {selectedRisk.severity} Priority
                        </span>
                      </div>
                    </div>

                    <div className="risk-meta-grid">
                      <div className="meta-item">
                        <span>PROBABILITY</span>
                        <strong>{selectedRisk.probability} / 5</strong>
                      </div>
                      <div className="meta-item">
                        <span>IMPACT LEVEL</span>
                        <strong>{selectedRisk.impact} / 5</strong>
                      </div>
                      <div className="meta-item">
                        <span>ASSIGNED OWNER</span>
                        <strong>{selectedRisk.owner || "Unassigned"}</strong>
                      </div>
                      <div className="meta-item">
                        <span>LIFECYCLE STATUS</span>
                        <strong className="status-highlight">{selectedRisk.status || "Open"}</strong>
                      </div>
                    </div>

                    {selectedRisk.mitigation && (
                      <div className="current-mitigation-box">
                        <span className="label">CURRENT PLANNED MITIGATION</span>
                        <p>{selectedRisk.mitigation}</p>
                      </div>
                    )}
                  </div>

                  {/* AI Analysis Component */}
                  <AIAnalysis
                    riskId={selectedRisk._id}
                    analysis={selectedRisk.aiAnalysis}
                    onAnalysisComplete={handleAnalysisComplete}
                  />
                </>
              ) : (
                <div className="select-prompt">
                  <p>Select a risk from the left panel to begin AI analysis.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {creatingRisk && (
        <CreateRiskModal
          onClose={() => setCreatingRisk(false)}
          onCreated={(newRisk) => {
            setRisks((prev) => [newRisk, ...prev]);
            setSelectedRiskId(newRisk._id);
          }}
        />
      )}
    </div>
  );
}
