import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

interface NavbarProps {
  onAddRisk?: () => void;
  onSeedData?: () => void;
}

export default function Navbar({ onAddRisk, onSeedData }: NavbarProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="main-navbar">
      <div className="navbar-container">
        {/* Brand */}
        <div className="navbar-left">
          <Link to="/dashboard" className="navbar-brand">
            <div className="brand-shield">🛡️</div>
            <div className="brand-text">
              <span className="brand-title">RiskLens<span className="brand-ai">AI</span></span>
              <span className="brand-tag">Enterprise Risk Intelligence</span>
            </div>
          </Link>

          {/* Navigation links */}
          <nav className="nav-links">
            <Link
              to="/dashboard"
              className={`nav-item ${location.pathname === "/dashboard" ? "active" : ""}`}
            >
              <span className="nav-icon">📊</span>
              <span>Dashboard</span>
            </Link>

            <Link
              to="/ai-analyser"
              className={`nav-item ${location.pathname === "/ai-analyser" ? "active" : ""}`}
            >
              <span className="nav-icon">🔬</span>
              <span>AI Analyser</span>
              <span className="nav-pill-badge">Gemini</span>
            </Link>

            <Link
              to="/ai-assistant"
              className={`nav-item ${location.pathname === "/ai-assistant" ? "active" : ""}`}
            >
              <span className="nav-icon">🤖</span>
              <span>AI Assistant</span>
            </Link>
          </nav>
        </div>

        {/* Right action controls */}
        <div className="navbar-right">
          {onSeedData && (
            <button
              className="navbar-btn seed-btn"
              onClick={onSeedData}
              title="Populate realistic enterprise risk sample data"
            >
              ⚡ Seed Sample Risks
            </button>
          )}

          {onAddRisk && (
            <button
              className="navbar-btn add-btn"
              onClick={onAddRisk}
            >
              <span className="plus-icon">+</span> Add Risk
            </button>
          )}

          {/* User Profile */}
          <div className="user-profile-menu">
            <div className="user-avatar">
              {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="user-info-text">
              <span className="user-name">{user?.name || "Risk Officer"}</span>
              <span className="user-email">{user?.email || "user@risklens.ai"}</span>
            </div>
            <button
              className="logout-icon-btn"
              onClick={handleLogout}
              title="Sign Out"
              aria-label="Sign Out"
            >
              🚪
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
