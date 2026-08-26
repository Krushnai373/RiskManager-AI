import { useState } from "react";
import API from "../services/api";
import "./AIAnalysis.css";

export interface AIAnalysisData {
  summary: string;
  rootCause: string;
  potentialImpact: string;
  warningSignals: string[];
  recommendedActions: string[];
  preventionStrategy: string;
  confidenceScore: number;
}

interface AIAnalysisProps {
  riskId: string;
  analysis?: AIAnalysisData;
  onAnalysisComplete?: (analysis: AIAnalysisData) => void;
}

export default function AIAnalysis({
  riskId,
  analysis,
  onAnalysisComplete,
}: AIAnalysisProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const runAnalysis = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.post(`/ai/analyze/${riskId}`);

      if (!response.data.success) {
        throw new Error(response.data.message || "AI analysis failed");
      }

      onAnalysisComplete?.(response.data.analysis);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to analyze risk with AI."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="ai-analysis-container">
      <div className="ai-analysis-header">
        <div>
          <div className="ai-badge-pill">
            <span>✦</span> GEMINI 3.6 FLASH INTELLIGENCE
          </div>
          <h3>AI Risk Deep-Dive Assessment</h3>
          <p>
            Generate root cause analysis, projected business impacts, early warning signals, and prioritized mitigation.
          </p>
        </div>

        <button
          className="ai-analyze-action-btn"
          onClick={runAnalysis}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner-icon">↻</span> Analyzing with AI...
            </>
          ) : analysis ? (
            "🔄 Regenerate Analysis"
          ) : (
            "✦ Run AI Deep-Dive"
          )}
        </button>
      </div>

      {error && (
        <div className="ai-error-box">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {!analysis && !loading && !error && (
        <div className="ai-empty-box">
          <div className="ai-sparkle-icon">✨</div>
          <h4>Deep Risk Analysis Ready</h4>
          <p>
            Click <strong>"Run AI Deep-Dive"</strong> to extract multi-vector vulnerability intelligence from Gemini AI.
          </p>
        </div>
      )}

      {loading && (
        <div className="ai-loading-box">
          <div className="ai-pulse-spinner"></div>
          <h4>Gemini AI is analyzing risk factors...</h4>
          <p>Evaluating threat probability, cascading impacts, root causes, and defensive strategies</p>
        </div>
      )}

      {analysis && !loading && (
        <div className="ai-results-wrapper animate-fade-in">
          {/* Confidence bar */}
          <div className="confidence-meter-card">
            <div className="confidence-header">
              <span>AI ASSESSMENT CONFIDENCE</span>
              <strong className="confidence-value">{analysis.confidenceScore}%</strong>
            </div>
            <div className="confidence-track">
              <div
                className="confidence-fill"
                style={{ width: `${analysis.confidenceScore}%` }}
              />
            </div>
          </div>

          {/* Summary */}
          <div className="ai-card-section">
            <div className="section-label">
              <span className="icon">📋</span> EXECUTIVE SUMMARY
            </div>
            <p className="summary-text">{analysis.summary}</p>
          </div>

          {/* Root Cause & Potential Impact */}
          <div className="ai-two-col-grid">
            <div className="ai-card-section highlight-amber">
              <div className="section-label">
                <span className="icon">🔍</span> ROOT CAUSE IDENTIFICATION
              </div>
              <p>{analysis.rootCause}</p>
            </div>

            <div className="ai-card-section highlight-rose">
              <div className="section-label">
                <span className="icon">💥</span> POTENTIAL BUSINESS IMPACT
              </div>
              <p>{analysis.potentialImpact}</p>
            </div>
          </div>

          {/* Early Warning Signals */}
          <div className="ai-card-section">
            <div className="section-label">
              <span className="icon">🚨</span> EARLY WARNING INDICATORS
            </div>
            <ul className="signals-list">
              {analysis.warningSignals.map((signal, idx) => (
                <li key={idx}>
                  <span className="bullet-dot">●</span>
                  <span>{signal}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Recommended Actions */}
          <div className="ai-card-section highlight-indigo">
            <div className="section-label">
              <span className="icon">🎯</span> RECOMMENDED MITIGATION ACTIONS
            </div>
            <ol className="actions-numbered-list">
              {analysis.recommendedActions.map((action, idx) => (
                <li key={idx}>
                  <span className="action-number">{idx + 1}</span>
                  <span className="action-text">{action}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Prevention Strategy */}
          <div className="ai-card-section highlight-emerald">
            <div className="section-label">
              <span className="icon">🛡️</span> SYSTEMIC PREVENTION & GOVERNANCE
            </div>
            <p>{analysis.preventionStrategy}</p>
          </div>
        </div>
      )}
    </section>
  );
}