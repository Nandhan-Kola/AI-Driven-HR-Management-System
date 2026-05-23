import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api";

const modules = [
  { path: "/resume", icon: "🧠", label: "Resume AI", desc: "Upload & shortlist candidates with Gemini AI", color: "#2563eb" },
  { path: "/candidates", icon: "👥", label: "Candidates", desc: "View and manage all candidate records", color: "#7c3aed" },
  { path: "/chatbot", icon: "🤖", label: "HR Chatbot", desc: "Ask HR policy questions, get instant answers", color: "#0891b2" },
  { path: "/tasks", icon: "✅", label: "Task Manager", desc: "Create, assign and track HR tasks", color: "#059669" },
  { path: "/blockchain", icon: "🔐", label: "Offer Verify", desc: "Issue and verify offer letters via SHA-256", color: "#d97706" },
];

export default function Dashboard({ user }) {
  const [stats, setStats] = useState(null);
  const [taskStats, setTaskStats] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [cs, ts] = await Promise.all([
          api.get("/candidates/stats/summary"),
          api.get("/tasks/stats/summary"),
        ]);
        setStats(cs);
        setTaskStats(ts);
      } catch {}
    };
    load();
  }, []);

  const statCards = [
    { label: "Total Candidates", value: stats?.total ?? "—", sub: `${stats?.shortlisted ?? 0} shortlisted`, color: "#2563eb" },
    { label: "Avg Match Score", value: stats?.avgScore != null ? `${stats.avgScore}%` : "—", sub: "AI relevance score", color: "#7c3aed" },
    { label: "Open Tasks", value: taskStats?.pending ?? "—", sub: `${taskStats?.inProgress ?? 0} in progress`, color: "#059669" },
    { label: "Interviews Set", value: stats?.interviewScheduled ?? "—", sub: `${stats?.hired ?? 0} hired`, color: "#d97706" },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 20px" }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: "#0f172a", marginBottom: 4 }}>
          Welcome back, {user?.name?.split(" ")[0] || "HR"} 👋
        </h1>
        <p style={{ color: "#64748b", fontSize: 14 }}>
          AI-Driven HR Management System — TKR College of Engineering & Technology
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 16, marginBottom: 32 }}>
        {statCards.map((s) => (
          <div key={s.label} className="card" style={{ borderLeft: `4px solid ${s.color}` }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontWeight: 700, fontSize: 14, color: "#0f172a", margin: "4px 0 2px" }}>{s.label}</div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Modules */}
      <h2 style={{ fontSize: 16, fontWeight: 700, color: "#475569", marginBottom: 14, textTransform: "uppercase", letterSpacing: "0.05em" }}>
        Modules
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        {modules.map((m) => (
          <Link key={m.path} to={m.path} style={{ textDecoration: "none" }}>
            <div className="card" style={{ cursor: "pointer", transition: "transform 0.15s, box-shadow 0.15s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
              <div style={{
                width: 44, height: 44, borderRadius: 10, background: `${m.color}15`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 22, marginBottom: 12
              }}>{m.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 15, color: "#0f172a", marginBottom: 4 }}>{m.label}</div>
              <div style={{ fontSize: 13, color: "#64748b" }}>{m.desc}</div>
              <div style={{ marginTop: 12, color: m.color, fontSize: 13, fontWeight: 600 }}>Open →</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Tech stack */}
      <div className="card" style={{ marginTop: 24, background: "#0f172a" }}>
        <p style={{ color: "#64748b", fontSize: 12, fontWeight: 600, marginBottom: 8 }}>TECH STACK</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {["React.js", "Node.js + Express", "MongoDB", "Gemini AI", "Socket.IO", "JWT Auth", "SHA-256 Blockchain", "Nodemailer"].map(t => (
            <span key={t} className="badge badge-blue" style={{ background: "#1e3a5f", color: "#60a5fa" }}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
