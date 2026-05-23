import React, { useState, useEffect } from "react";
import api from "../utils/api";

const STATUS_OPTIONS = ["pending", "shortlisted", "rejected", "interview_scheduled", "hired"];
const STATUS_COLORS = {
  pending: "badge-gray", shortlisted: "badge-blue",
  rejected: "badge-red", interview_scheduled: "badge-yellow", hired: "badge-green"
};

export default function Candidates() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.get("/candidates");
      setCandidates(data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/candidates/${id}`, { status });
      await load();
    } catch {}
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this candidate?")) return;
    try {
      await api.delete(`/candidates/${id}`);
      await load();
    } catch {}
  };

  const filtered = candidates.filter(c => {
    const matchStatus = filter === "all" || c.status === filter;
    const matchSearch = !search || c.candidateName.toLowerCase().includes(search.toLowerCase()) || (c.email && c.email.includes(search));
    return matchStatus && matchSearch;
  });

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 20px" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", marginBottom: 4 }}>👥 Candidates</h1>
        <p style={{ color: "#64748b", fontSize: 14 }}>All candidates from AI resume shortlisting. Update their status as you progress.</p>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        <input className="input" style={{ maxWidth: 240 }} placeholder="Search by name or email..." value={search}
          onChange={e => setSearch(e.target.value)} />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["all", ...STATUS_OPTIONS].map(s => (
            <button key={s} onClick={() => setFilter(s)} style={{
              padding: "6px 14px", borderRadius: 999, border: "none", cursor: "pointer",
              fontSize: 12, fontWeight: 600,
              background: filter === s ? "#2563eb" : "#f1f5f9",
              color: filter === s ? "white" : "#475569"
            }}>
              {s.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
              {" "}({s === "all" ? candidates.length : candidates.filter(c => c.status === s).length})
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: "center", padding: 40, color: "#94a3b8" }}>Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 40, color: "#94a3b8" }}>
          No candidates found. Upload resumes via the Resume AI module.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.map(c => (
            <div key={c._id} className="card animate-fade-in" style={{
              borderLeft: `4px solid ${c.matchScore >= 75 ? "#10b981" : c.matchScore >= 50 ? "#f59e0b" : "#ef4444"}`
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 800, fontSize: 15, color: "#0f172a" }}>{c.candidateName}</span>
                    <span className={`badge ${STATUS_COLORS[c.status]}`}>{c.status.replace(/_/g, " ")}</span>
                    <span className={`badge ${c.matchScore >= 75 ? "badge-green" : c.matchScore >= 50 ? "badge-yellow" : "badge-red"}`}>
                      {c.matchScore}% match
                    </span>
                    {c.interviewInviteSent && <span className="badge badge-purple">Invite Sent</span>}
                  </div>
                  {c.email && <p style={{ fontSize: 13, color: "#64748b", marginBottom: 4 }}>📧 {c.email}</p>}
                  {c.summary && <p style={{ fontSize: 13, color: "#475569", lineHeight: 1.5 }}>{c.summary}</p>}
                  <div style={{ display: "flex", gap: 12, marginTop: 8, fontSize: 12, color: "#94a3b8" }}>
                    {c.fileName && <span>📄 {c.fileName}</span>}
                    <span>Source: {c.source}</span>
                    <span>Added: {new Date(c.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexShrink: 0, marginLeft: 12 }}>
                  <select value={c.status} onChange={e => updateStatus(c._id, e.target.value)}
                    style={{ padding: "5px 8px", borderRadius: 6, border: "1px solid #e2e8f0", fontSize: 12, background: "white", cursor: "pointer" }}>
                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
                  </select>
                  <button onClick={() => remove(c._id)} style={{ background: "#fee2e2", color: "#991b1b", border: "none", borderRadius: 6, padding: "5px 8px", fontSize: 12, cursor: "pointer" }}>🗑</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
