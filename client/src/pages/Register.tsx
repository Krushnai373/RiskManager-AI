import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Login.css";

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("risk-manager");

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    try {
      const response = await API.post("/auth/register", {
        name,
        email,
        password,
        role,
      });

      if (response.data.success && response.data.token) {
        login(response.data.token, response.data.user);
        // Seed initial enterprise risks for the new user automatically
        try {
          await API.post("/risks/seed");
        } catch {}
        navigate("/dashboard");
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Unable to create account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card animate-fade-in">
        <Link to="/" className="auth-logo">
          <span>🛡️</span>
          <div>
            <strong>RiskLens<span style={{ color: "#38bdf8" }}>AI</span></strong>
          </div>
        </Link>

        <div className="auth-heading">
          <h1>Create Account</h1>
          <p>Get started with next-gen AI risk management and telemetry</p>
        </div>

        <form onSubmit={handleRegister}>
          <label>Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Doe"
            required
            autoFocus
          />

          <label>Enterprise Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="jane.doe@organization.com"
            required
          />

          <label>Password (6+ characters)</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a secure password"
            required
          />

          <label>Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="auth-role-select"
          >
            <option value="risk-manager">Chief Risk Officer / Risk Manager</option>
            <option value="analyst">Risk & Security Analyst</option>
            <option value="admin">IT & Compliance Administrator</option>
            <option value="viewer">Executive Viewer</option>
          </select>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account & Setup Portfolio →"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}