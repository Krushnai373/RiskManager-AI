import { useState } from "react";
import API from "../services/api";
import "./EditRiskModal.css";

export interface Risk {
  _id: string;
  title: string;
  description?: string;
  category: string;
  probability: number;
  impact: number;
  score: number;
  severity: "Critical" | "High" | "Moderate" | "Low" | string;
  owner?: string;
  mitigation?: string;
  status?: "Open" | "In Progress" | "Mitigated" | "Closed" | string;
  createdAt?: string;
  aiAnalysis?: any;
}

interface CreateRiskModalProps {
  onClose: () => void;
  onCreated: (risk: Risk) => void;
}

export default function CreateRiskModal({
  onClose,
  onCreated,
}: CreateRiskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Technology");
  const [probability, setProbability] = useState(3);
  const [impact, setImpact] = useState(3);
  const [owner, setOwner] = useState("");
  const [mitigation, setMitigation] = useState("");
  const [status, setStatus] = useState("Open");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const score = probability * impact;
  const severity =
    score >= 17 ? "Critical" : score >= 10 ? "High" : score >= 5 ? "Moderate" : "Low";

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Risk title is required.");
      return;
    }

    try {
      setLoading(true);
      const response = await API.post("/risks", {
        title: title.trim(),
        description: description.trim(),
        category,
        probability,
        impact,
        owner: owner.trim(),
        mitigation: mitigation.trim(),
        status,
      });

      if (response.data.success && response.data.risk) {
        onCreated(response.data.risk);
        onClose();
      }
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        "Failed to create risk."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay-global" onClick={onClose}>
      <div className="edit-modal-card animate-fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="edit-modal-header">
          <div>
            <span className="modal-top-label">✦ NEW RISK ENTRY</span>
            <h2>Register New Risk</h2>
          </div>
          <button className="edit-close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Risk Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Core Payment Gateway Downtime"
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail the circumstances, vulnerability, or failure mode..."
              rows={3}
            />
          </div>

          <div className="form-row-two">
            <div className="form-group">
              <label>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Technology">Technology</option>
                <option value="Security">Security</option>
                <option value="Financial">Financial</option>
                <option value="Operational">Operational</option>
                <option value="Compliance">Compliance</option>
                <option value="Strategic">Strategic</option>
              </select>
            </div>

            <div className="form-group">
              <label>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Mitigated">Mitigated</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="form-row-two">
            <div className="form-group">
              <label>Probability (1-5)</label>
              <select
                value={probability}
                onChange={(e) => setProbability(Number(e.target.value))}
              >
                <option value={1}>1 - Rare (0-20%)</option>
                <option value={2}>2 - Unlikely (20-40%)</option>
                <option value={3}>3 - Moderate (40-60%)</option>
                <option value={4}>4 - Likely (60-80%)</option>
                <option value={5}>5 - Almost Certain (80-100%)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Impact (1-5)</label>
              <select
                value={impact}
                onChange={(e) => setImpact(Number(e.target.value))}
              >
                <option value={1}>1 - Negligible</option>
                <option value={2}>2 - Minor</option>
                <option value={3}>3 - Moderate</option>
                <option value={4}>4 - Major</option>
                <option value={5}>5 - Catastrophic</option>
              </select>
            </div>
          </div>

          {/* Live dynamic preview widget */}
          <div className="live-score-box">
            <div className="score-summary">
              <span className="label">CALCULATED RISK SCORE</span>
              <div className="score-number">
                <strong>{score}</strong>
                <small>/25</small>
              </div>
            </div>
            <div className={`severity-pill ${severity.toLowerCase()}`}>
              {severity} Severity
            </div>
          </div>

          <div className="form-group">
            <label>Risk Owner / Team</label>
            <input
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="e.g. Infrastructure Team / DevOps"
            />
          </div>

          <div className="form-group">
            <label>Planned Mitigation Strategy</label>
            <textarea
              value={mitigation}
              onChange={(e) => setMitigation(e.target.value)}
              placeholder="Describe defensive controls, failover procedures, or safeguards..."
              rows={2}
            />
          </div>

          {error && <div className="form-error-msg">⚠️ {error}</div>}

          <div className="modal-actions-bar">
            <button
              type="button"
              className="btn-cancel"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? "Creating Risk..." : "Create Risk Record →"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
