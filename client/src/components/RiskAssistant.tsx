import { useState } from "react";
import "./RiskAssistant.css";

interface Message {
  role: "user" | "assistant";
  text: string;
}

function RiskAssistant() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Hi! I'm RiskLens AI. Ask me anything about your risks.",
    },
  ]);

  const [loading, setLoading] = useState(false);

  const askAI = async () => {
    if (!question.trim() || loading) return;

    const userQuestion = question.trim();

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
        "http://localhost:5000/api/assistant/ask",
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

      if (!response.ok || !data.success) {
        throw new Error(data.message || "AI request failed");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.answer,
        },
      ]);
    } catch (error) {
      console.error(error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Unable to connect to RiskLens AI.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Enter") {
      askAI();
    }
  };

  return (
    <section className="risk-assistant">

      <div className="assistant-header">
        <div className="assistant-icon">✦</div>

        <div>
          <span>RISK INTELLIGENCE</span>
          <h2>RiskLens AI Assistant</h2>
          <p>
            Ask questions about your organization's risks.
          </p>
        </div>
      </div>

      <div className="chat-box">

        {messages.map((message, index) => (
          <div
            key={index}
            className={`chat-message ${message.role}`}
          >
            <div className="message-label">
              {message.role === "user"
                ? "You"
                : "RiskLens AI"}
            </div>

            <div className="message-text">
              {message.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="chat-message assistant">
            <div className="message-label">
              RiskLens AI
            </div>

            <div className="typing">
              Analyzing risks...
            </div>
          </div>
        )}

      </div>

      <div className="chat-input">

        <input
          type="text"
          placeholder="Ask about your risks..."
          value={question}
          onChange={(e) =>
            setQuestion(e.target.value)
          }
          onKeyDown={handleKeyDown}
        />

        <button
          onClick={askAI}
          disabled={loading || !question.trim()}
        >
          {loading ? "..." : "Ask ✦"}
        </button>

      </div>

      <div className="suggestions">

        <button
          onClick={() =>
            setQuestion(
              "Which risk should I fix first?"
            )
          }
        >
          Highest priority risk
        </button>

        <button
          onClick={() =>
            setQuestion(
              "What are the biggest risks in my organization?"
            )
          }
        >
          Biggest risks
        </button>

        <button
          onClick={() =>
            setQuestion(
              "How can I reduce my highest risk?"
            )
          }
        >
          Risk reduction
        </button>

      </div>

    </section>
  );
}

export default RiskAssistant;