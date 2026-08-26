import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await API.post("/auth/login", {
        email,
        password,
      });

      if (response.data.success && response.data.token) {
        login(response.data.token, response.data.user);
        navigate("/dashboard");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError("");
    try {
      // Register or login demo user
      const demoEmail = "demo@risklens.ai";
      const demoPassword = "Password123!";

      try {
        const res = await API.post("/auth/login", { email: demoEmail, password: demoPassword });
        login(res.data.token, res.data.user);
        navigate("/dashboard");
        return;
      } catch {
        // If demo user doesn't exist, create it
        const regRes = await API.post("/auth/register", {
          name: "Enterprise Risk Officer",
          email: demoEmail,
          password: demoPassword,
          role: "risk-manager",
        });
        login(regRes.data.token, regRes.data.user);
        // Seed initial risks for demo
        await API.post("/risks/seed");
        navigate("/dashboard");
      }
    } catch (err: any) {
      setError("Demo access failed: " + (err.response?.data?.message || err.message));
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
          <h1>Welcome Back</h1>
          <p>Sign in to access your enterprise AI risk management console</p>
        </div>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="risk.officer@enterprise.com"
            required
            autoFocus
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? "Signing in..." : "Sign In to RiskLens →"}
          </button>

          <button
            type="button"
            className="auth-demo-btn"
            onClick={handleDemoLogin}
            disabled={loading}
          >
            ⚡ Quick Demo Access (1-Click)
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}