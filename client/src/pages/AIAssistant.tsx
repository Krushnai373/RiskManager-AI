import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import API from "../services/api";
import Navbar from "../components/Navbar";
import CreateRiskModal from "../components/CreateRiskModal";
import "./AIAssistant.css";

interface Message {
  role: "user" | "ai";
  text: string;
  timestamp: string;
}

export default function AIAssistant() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      text: "👋 Welcome to **RiskLens AI Assistant**!\n\nI have direct real-time access to your MongoDB risk portfolio. Ask me anything about:\n- 🚨 High-priority and critical risks\n- 🛡️ Recommended mitigation action plans\n- 📊 Enterprise exposure breakdowns\n- 📈 Scenario modeling & governance recommendations",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [creatingRisk, setCreatingRisk] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (customPrompt?: string) => {
    const textToSend = (customPrompt || message).trim();
    if (!textToSend || loading) return;

    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    // Add user message
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: textToSend,
        timestamp: time,
      },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await API.post("/assistant/ask", {
        question: textToSend,
      });

      const aiAnswer = response.data.answer || "I processed your request, but could not produce a response.";

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: aiAnswer,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch (err: any) {
      console.error("AI Assistant error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: `⚠️ **Error communicating with RiskLens AI:** ${
            err.response?.data?.message || "Please check your network or try again."
          }`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: "ai",
        text: "✨ Conversation cleared. What risk or governance question would you like to explore?",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  const suggestions = [
    { label: "🚨 Critical Priorities", prompt: "Which risks in my portfolio need immediate executive attention and why?" },
    { label: "🛡️ Mitigation Strategy", prompt: "What are the most effective mitigation strategies for our top 3 highest scoring risks?" },
    { label: "📊 Portfolio Summary", prompt: "Generate an executive briefing summarizing all registered risks, scores, and categorical distributions." },
    { label: "🔐 Security & Compliance", prompt: "Analyze all security and compliance related risks and identify potential governance gaps." },
  ];

  return (
    <div className="ai-assistant-page-wrapper">
      <Navbar onAddRisk={() => setCreatingRisk(true)} />

      <main className="ai-chat-main-container">
        {/* Header Title */}
        <div className="chat-top-banner">
          <div>
            <div className="assistant-pill">✦ GEMINI 3.6 CONVERSATIONAL INTELLIGENCE</div>
            <h1>AI Risk Intelligence Assistant</h1>
            <p>Direct conversational query interface with live MongoDB portfolio awareness</p>
          </div>

          <button className="clear-chat-btn" onClick={handleClearChat} title="Clear conversation">
            🔄 Clear History
          </button>
        </div>

        {/* Chat Window */}
        <div className="chat-window-card">
          <div className="messages-flow">
            {messages.map((msg, index) => (
              <div key={index} className={`chat-bubble-row ${msg.role}`}>
                <div className="bubble-avatar">
                  {msg.role === "user" ? "👤" : "✦"}
                </div>

                <div className="bubble-content-wrapper">
                  <div className="bubble-header-info">
                    <span className="sender-name">
                      {msg.role === "user" ? "You" : "RiskLens AI"}
                    </span>
                    <span className="timestamp">{msg.timestamp}</span>
                  </div>

                  <div className="bubble-body">
                    {msg.role === "ai" ? (
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                    ) : (
                      <p>{msg.text}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="chat-bubble-row ai">
                <div className="bubble-avatar ai-avatar-thinking">✦</div>
                <div className="bubble-content-wrapper">
                  <div className="bubble-header-info">
                    <span className="sender-name">RiskLens AI</span>
                    <span className="timestamp">Thinking...</span>
                  </div>
                  <div className="bubble-body thinking-state">
                    <div className="typing-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                    <span>Consulting MongoDB risk records and Gemini AI...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Quick suggestions */}
          <div className="suggestions-bar">
            <span className="suggestions-label">💡 Suggested Queries:</span>
            <div className="suggestions-chips-scroll">
              {suggestions.map((sug, i) => (
                <button
                  key={i}
                  className="suggestion-chip"
                  onClick={() => handleSend(sug.prompt)}
                  disabled={loading}
                >
                  {sug.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input Bar */}
          <div className="chat-input-container">
            <input
              type="text"
              className="chat-text-input"
              placeholder="Ask anything about your risks, mitigations, severity scores..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={loading}
              autoFocus
            />

            <button
              className="chat-send-btn"
              onClick={() => handleSend()}
              disabled={loading || !message.trim()}
            >
              {loading ? "..." : "Send ✦"}
            </button>
          </div>
        </div>
      </main>

      {creatingRisk && (
        <CreateRiskModal
          onClose={() => setCreatingRisk(false)}
          onCreated={() => {}}
        />
      )}
    </div>
  );
}