import { useState } from "react";
import "../components/RiskAssistant.css";

type Message = {
  role: "user" | "ai";
  text: string;
};

function RiskAssistant() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      text: "Hello! I'm RiskLens AI. Ask me anything about your business risks.",
    },
  ]);

  const [loading, setLoading] = useState(false);

  const askAI = async () => {
    if (!question.trim() || loading) return;

    const userQuestion = question;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: userQuestion,
      },
    ]);

    setQuestion("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/assistant",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: userQuestion,
          }),
        }
      );

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text:
            data.answer ||
            "Sorry, I couldn't generate an answer.",
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Unable to connect to RiskLens AI.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="assistant-page">
      <div className="assistant-header">
        <div>
          <span className="assistant-badge">
            ✦ AI RISK INTELLIGENCE
          </span>

          <h1>RiskLens AI Assistant</h1>

          <p>
            Ask questions about your risks, severity,
            mitigation strategies, and business impact.
          </p>
        </div>
      </div>

      <div className="assistant-card">

        <div className="chat-area">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`message ${
                message.role === "user"
                  ? "user-message"
                  : "ai-message"
              }`}
            >
              <div className="message-icon">
                {message.role === "user" ? "👤" : "✦"}
              </div>

              <div className="message-content">
                <strong>
                  {message.role === "user"
                    ? "You"
                    : "RiskLens AI"}
                </strong>

                <p>{message.text}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="message ai-message">
              <div className="message-icon">✦</div>

              <div className="message-content">
                <strong>RiskLens AI</strong>
                <p>Analyzing your risks...</p>
              </div>
            </div>
          )}
        </div>

        <div className="suggestions">
          <button
            onClick={() =>
              setQuestion("Which risk is most dangerous?")
            }
          >
            🔥 Highest risk
          </button>

          <button
            onClick={() =>
              setQuestion(
                "What mitigation strategies should we use?"
              )
            }
          >
            🛡️ Mitigation
          </button>

          <button
            onClick={() =>
              setQuestion(
                "Give me a summary of all critical risks."
              )
            }
          >
            📊 Critical risks
          </button>
        </div>

        <div className="chat-input">
          <input
            type="text"
            placeholder="Ask RiskLens AI..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                askAI();
              }
            }}
          />

          <button onClick={askAI} disabled={loading}>
            {loading ? "..." : "Ask AI →"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default RiskAssistant;