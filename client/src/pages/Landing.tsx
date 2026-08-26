import { Link } from "react-router-dom";
import "./Landing.css";

function Landing() {
  return (
    <div className="landing">

      <nav className="landing-navbar">

        <Link to="/" className="brand">
          <span className="brand-icon">R</span>
          RiskLens AI
        </Link>

        <div className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>

          <Link to="/login" className="nav-login">
            Login
          </Link>

          <Link to="/register" className="nav-start">
            Get Started
          </Link>
        </div>

      </nav>


      <main>

        <section className="landing-hero">

          <div className="landing-content">

            <div className="landing-badge">
              ✦ AI-POWERED RISK INTELLIGENCE
            </div>

            <h1>
              See the Risk.
              <br />
              <span>Act Before It Escalates.</span>
            </h1>

            <p>
              RiskLens AI helps teams detect, analyze,
              prioritize and monitor business risks using
              artificial intelligence and intelligent automation.
            </p>

            <div className="landing-actions">

              <Link
                to="/register"
                className="landing-primary"
              >
                Start Risk Assessment →
              </Link>

              <a
                href="#features"
                className="landing-secondary"
              >
                Explore Platform
              </a>

            </div>

          </div>


          <div className="landing-dashboard-preview">

            <div className="preview-top">

              <div>
                <small>CURRENT RISK</small>
                <h3>Payment Gateway Failure</h3>
              </div>

              <span>CRITICAL</span>

            </div>


            <div className="preview-score">

              <div>
                <small>Risk Score</small>
                <strong>20/25</strong>
              </div>

              <div className="score-ring">
                80%
              </div>

            </div>


            <div className="preview-stats">

              <div>
                <small>Probability</small>
                <strong>4/5</strong>
              </div>

              <div>
                <small>Impact</small>
                <strong>5/5</strong>
              </div>

              <div>
                <small>Urgency</small>
                <strong>High</strong>
              </div>

            </div>


            <div className="preview-ai">

              <div className="preview-ai-icon">
                ✦
              </div>

              <div>
                <strong>AI Insight</strong>

                <p>
                  A backup payment gateway is recommended
                  to reduce service disruption risk.
                </p>
              </div>

            </div>

          </div>

        </section>


        <section
          id="features"
          className="landing-features"
        >

          <div className="landing-section-heading">

            <span>POWERFUL FEATURES</span>

            <h2>
              Risk management, reimagined.
            </h2>

            <p>
              Everything you need to understand,
              prioritize and manage risk.
            </p>

          </div>


          <div className="landing-feature-grid">

            <Feature
              icon="✦"
              title="AI Risk Analysis"
              description="Analyze risk causes, impacts, warning signals and mitigation strategies."
            />

            <Feature
              icon="◈"
              title="Smart Risk Scoring"
              description="Calculate probability, impact and severity with transparent scoring."
            />

            <Feature
              icon="↗"
              title="Automated Monitoring"
              description="Automatically monitor risks and trigger alerts when risk increases."
            />

            <Feature
              icon="◎"
              title="Risk Simulator"
              description="Test scenarios and understand how mitigation can reduce risk."
            />

          </div>

        </section>

      </main>

    </div>
  );
}


interface FeatureProps {
  icon: string;
  title: string;
  description: string;
}


function Feature({
  icon,
  title,
  description
}: FeatureProps) {

  return (
    <div className="landing-feature-card">

      <div className="landing-feature-icon">
        {icon}
      </div>

      <h3>{title}</h3>

      <p>{description}</p>

    </div>
  );
}


export default Landing;