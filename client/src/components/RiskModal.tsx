import "./RiskModal.css";
import AIAnalysis, { type AIAnalysisData } from "./AIAnalysis";

export interface Risk {
  _id: string;
  title: string;
  description?: string;
  category: string;
  probability: number;
  impact: number;
  score: number;
  severity: string;
  owner?: string;
  mitigation?: string;
  status?: string;
  createdAt?: string;
  aiAnalysis?: AIAnalysisData;
}

interface RiskModalProps {
  risk: Risk;
  onClose: () => void;
  onEdit?: () => void;
  onAnalysisComplete?: (analysis: AIAnalysisData) => void;
}

export default function RiskModal({
  risk,
  onClose,
  onEdit,
  onAnalysisComplete,
}: RiskModalProps) {
  return (
    <div className="modal-overlay-global" onClick={onClose}>
      <div
        className="risk-modal animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="risk-modal-header">
          <div>
            <span className="modal-label">✦ RISK PORTFOLIO RECORD</span>
            <h2>{risk.title}</h2>
            <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
              <span className="modal-category">{risk.category || "General"}</span>
              <span className="modal-category" style={{ background: "rgba(99,102,241,0.15)", color: "#a5b4fc" }}>
                Status: {risk.status || "Open"}
              </span>
            </div>
          </div>

          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* SCORE SECTION */}
        <div className="modal-score-section">
          <div>
            <span className="modal-small-label">ENTERPRISE RISK SCORE</span>
            <div className="modal-score">
              {risk.score}
              <span>/25</span>
            </div>
          </div>

          <div className={`modal-severity ${risk.severity.toLowerCase()}`}>
            {risk.severity} Severity
          </div>
        </div>

        {/* METRICS */}
        <div className="modal-metrics">
          <div className="modal-metric">
            <span>Probability Score</span>
            <strong>{risk.probability} / 5</strong>
          </div>

          <div className="modal-metric">
            <span>Impact Score</span>
            <strong>{risk.impact} / 5</strong>
          </div>

          <div className="modal-metric">
            <span>Responsible Owner</span>
            <strong>{risk.owner || "Unassigned"}</strong>
          </div>
        </div>

        {/* DESCRIPTION */}
        <div className="modal-section">
          <span>Vulnerability Description</span>
          <p>{risk.description || "No specific vulnerability details provided."}</p>
        </div>

        {/* MITIGATION */}
        <div className="modal-section">
          <span>Current Mitigation & Defense</span>
          <p>{risk.mitigation || "No mitigation strategy documented yet."}</p>
        </div>

        {/* AI ANALYSIS EMBEDDED */}
        <AIAnalysis
          riskId={risk._id}
          analysis={risk.aiAnalysis}
          onAnalysisComplete={onAnalysisComplete}
        />

        {/* FOOTER */}
        <div className="modal-footer">
          <button className="modal-secondary-btn" onClick={onClose}>
            Close Window
          </button>

          {onEdit && (
            <button className="modal-primary-btn" onClick={onEdit}>
              ✏ Edit Risk Record
            </button>
          )}
        </div>
      </div>
    </div>
  );
}