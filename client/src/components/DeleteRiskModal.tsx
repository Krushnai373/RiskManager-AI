import { useState } from "react";
import API from "../services/api";
import "./DeleteRiskModal.css";

interface Risk {
  _id: string;
  title: string;
  severity: string;
  score: number;
}

interface DeleteRiskModalProps {
  risk: Risk;
  onClose: () => void;
  onDeleted: (id: string) => void;
}

export default function DeleteRiskModal({
  risk,
  onClose,
  onDeleted,
}: DeleteRiskModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.delete(`/risks/${risk._id}`);

      if (response.data.success) {
        onDeleted(risk._id);
        onClose();
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to delete risk."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay-global" onClick={onClose}>
      <div className="delete-modal-box animate-fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="delete-badge-icon">🗑️</div>

        <h2>Permanently Delete Risk?</h2>

        <p className="delete-subtext">
          You are about to remove the following risk assessment from your portfolio:
        </p>

        <div className="delete-highlight-card">
          <strong>{risk.title}</strong>
          <span className={`del-severity ${risk.severity.toLowerCase()}`}>
            Score {risk.score}/25 • {risk.severity}
          </span>
        </div>

        <p className="delete-caution-text">
          ⚠️ This action is permanent and cannot be reversed. Associated AI deep-dive analyses will also be purged.
        </p>

        {error && <div className="delete-error-msg">⚠️ {error}</div>}

        <div className="delete-modal-actions">
          <button
            className="delete-cancel-btn"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            className="delete-confirm-btn"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? "Deleting Risk..." : "Yes, Delete Risk"}
          </button>
        </div>
      </div>
    </div>
  );
}