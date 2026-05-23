import React, { useState, useRef, useEffect } from "react";
import api from "../utils/api";

const QUICK_QUESTIONS = [
  "What is the leave policy?",
  "How does the performance review process work?",
  "What are the onboarding steps for new employees?",
  "How do I report a workplace issue?",
  "What is the notice period policy?",
  "What benefits does the company offer?",
];

export default function HRChatbot({ user }) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! I'm HRBot 🤖 I'm here to help with HR policies, procedures, and queries. What would you like to know?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();
  const sessionId = useRef(`session-${Date.now()}`);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput("");

    const newMessages = [...messages, { role: "user", content: msg }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const history = newMessages.slice(-12).slice(0, -1); // exclude the one just added
      const data = await api.post("/chatbot/message", {
        message: msg,
        history,
        sessionId: sessionId.current,
      });
      setMessages([...newMessages, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setMessages([...newMessages, { role: "assistant", content: "Sorry, I'm having trouble right now. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "32px 20px" }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", marginBottom: 4 }}>🤖 HR Chatbot</h1>
      <p style={{ color: "#64748b", fontSize: 14, marginBottom: 20 }}>Powered by Gemini AI — ask anything about HR policies and procedures.</p>

      {/* Quick questions */}
      <div style={{ marginBottom: 16, display: "flex", flexWrap: "wrap", gap: 8 }}>
        {QUICK_QUESTIONS.map((q) => (
          <button key={q} onClick={() => send(q)}
            style={{
              background: "#f0f7ff", border: "1px solid #bfdbfe", borderRadius: 999,
              color: "#1d4ed8", fontSize: 12, fontWeight: 600, padding: "5px 12px",
              cursor: "pointer", transition: "background 0.15s"
            }}
            onMouseEnter={e => e.currentTarget.style.background = "#dbeafe"}
            onMouseLeave={e => e.currentTarget.style.background = "#f0f7ff"}>
            {q}
          </button>
        ))}
      </div>

      {/* Chat window */}
      <div className="card" style={{ height: 460, display: "flex", flexDirection: "column", padding: 0, overflow: "hidden" }}>
        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
          {messages.map((m, i) => (
            <div key={i} className="animate-fade-in" style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", gap: 8, alignItems: "flex-end" }}>
              {m.role === "assistant" && (
                <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>🤖</div>
              )}
              <div className={m.role === "user" ? "chat-bubble-user" : "chat-bubble-bot"} style={{ whiteSpace: "pre-wrap" }}>
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🤖</div>
              <div className="chat-bubble-bot" style={{ color: "#94a3b8" }}>
                <span>Thinking</span>
                <span style={{ animation: "pulse 1s infinite" }}>...</span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ borderTop: "1px solid #e2e8f0", padding: 14, display: "flex", gap: 10 }}>
          <input
            className="input"
            placeholder="Type your HR question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
            disabled={loading}
          />
          <button className="btn-primary" onClick={() => send()} disabled={loading || !input.trim()} style={{ flexShrink: 0, padding: "10px 18px" }}>
            Send
          </button>
        </div>
      </div>

      <p style={{ color: "#94a3b8", fontSize: 12, textAlign: "center", marginTop: 10 }}>
        Responses are AI-generated. For official decisions, consult your HR manager.
      </p>
    </div>
  );
}
