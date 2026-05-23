import React, { useState, useRef } from "react";
import api from "../utils/api";

function ScoreBar({ score }) {
  const color = score >= 75 ? "#10b981" : score >= 50 ? "#f59e0b" : "#ef4444";
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: "#64748b" }}>Match Score</span>
        <span style={{ fontSize: 14, fontWeight: 800, color }}>{score}%</span>
      </div>
      <div className="score-bar">
        <div className="score-bar-fill" style={{ width: `${score}%`, background: color }} />
      </div>
    </div>
  );
}

export default function ResumeShortlister({ user }) {
  const [jobDescription, setJobDescription] = useState("");
  const [files, setFiles] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState({});
  const [inviteForm, setInviteForm] = useState({ position: "", date: "", time: "", mode: "Video Call" });
  const fileRef = useRef();

  const handleFiles = (e) => setFiles([...e.target.files]);

  const shortlist = async () => {
    if (!jobDescription.trim()) return setError("Please enter a Job Description first.");
    if (files.length === 0) return setError("Please select at least one resume file.");
    setError("");
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("jobDescription", jobDescription);
      files.forEach((f) => fd.append("resumes", f));
      const data = await api.post("/resume/shortlist", fd, true);
      setResults(data);
    } catch (err) {
      setError(err.message || "Error processing resumes.");
    } finally {
      setLoading(false);
    }
  };

  const sendInvite = async (candidate) => {
    if (!candidate.email) return alert("No email found for this candidate. Add it in the Candidates tab.");
    setSending((s) => ({ ...s, [candidate.candidateName]: true }));
    try {
      await api.post("/email/send-invite", {
        candidateEmail: candidate.email,
        candidateName: candidate.candidateName,
        position: inviteForm.position || "Open Position",
        interviewDate: inviteForm.date,
        interviewTime: inviteForm.time,
        interviewMode: inviteForm.mode,
      });
      alert(`✅ Interview invite sent to ${candidate.candidateName}`);
    } catch (err) {
      alert("❌ " + err.message);
    } finally {
      setSending((s) => ({ ...s, [candidate.candidateName]: false }));
    }
  };

  const statusBadge = (score) => {
    if (score >= 75) return <span className="badge badge-green">Shortlisted</span>;
    if (score >= 50) return <span className="badge badge-yellow">Review</span>;
    return <span className="badge badge-red">Low Match</span>;
  };

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 20px" }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", marginBottom: 4 }}>🧠 AI Resume Shortlister</h1>
      <p style={{ color: "#64748b", fontSize: 14, marginBottom: 24 }}>Upload resumes and let Gemini AI rank candidates against your job description.</p>

      {/* JD Input */}
      <div className="card" style={{ marginBottom: 20 }}>
        <label style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", display: "block", marginBottom: 8 }}>
          Job Description *
        </label>
        <textarea
          className="input"
          rows={5}
          placeholder="Paste the full job description here — skills required, qualifications, responsibilities..."
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          style={{ resize: "vertical" }}
        />
      </div>

      {/* Interview settings */}
      <div className="card" style={{ marginBottom: 20 }}>
        <p style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", marginBottom: 12 }}>Interview Details (for sending invites)</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 }}>Position</label>
            <input className="input" placeholder="e.g. React Developer" value={inviteForm.position}
              onChange={e => setInviteForm({ ...inviteForm, position: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 }}>Date</label>
            <input className="input" type="date" value={inviteForm.date}
              onChange={e => setInviteForm({ ...inviteForm, date: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 }}>Time</label>
            <input className="input" type="time" value={inviteForm.time}
              onChange={e => setInviteForm({ ...inviteForm, time: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 }}>Mode</label>
            <select className="input" value={inviteForm.mode}
              onChange={e => setInviteForm({ ...inviteForm, mode: e.target.value })}>
              <option>Video Call</option>
              <option>In-Person</option>
              <option>Phone Call</option>
            </select>
          </div>
        </div>
      </div>

      {/* File Upload */}
      <div className="card" style={{ marginBottom: 20 }}>
        <label style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", display: "block", marginBottom: 8 }}>
          Upload Resumes (PDF / DOCX / TXT)
        </label>
        <div
          onClick={() => fileRef.current.click()}
          style={{
            border: "2px dashed #cbd5e1", borderRadius: 10, padding: "28px 20px",
            textAlign: "center", cursor: "pointer", background: "#f8fafc",
            transition: "border-color 0.2s",
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = "#2563eb"}
          onMouseLeave={e => e.currentTarget.style.borderColor = "#cbd5e1"}
        >
          <div style={{ fontSize: 28, marginBottom: 8 }}>📁</div>
          <p style={{ color: "#475569", fontWeight: 600, fontSize: 14 }}>
            {files.length > 0 ? `${files.length} file(s) selected` : "Click to upload resumes"}
          </p>
          <p style={{ color: "#94a3b8", fontSize: 12 }}>Supports PDF, DOCX, TXT — max 10MB each</p>
          <input ref={fileRef} type="file" multiple accept=".pdf,.docx,.doc,.txt" onChange={handleFiles} style={{ display: "none" }} />
        </div>

        {files.length > 0 && (
          <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 8 }}>
            {Array.from(files).map((f, i) => (
              <span key={i} className="badge badge-blue">{f.name}</span>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div style={{ background: "#fee2e2", color: "#991b1b", padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
          {error}
        </div>
      )}

      <button className="btn-primary" onClick={shortlist} disabled={loading} style={{ marginBottom: 28, padding: "12px 28px" }}>
        {loading ? "⏳ Analyzing with Gemini AI..." : "🚀 Shortlist Candidates"}
      </button>

      {/* Results */}
      {results.length > 0 && (
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14, color: "#0f172a" }}>
            Results — {results.length} candidates ranked
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {results.map((r, i) => (
              <div key={i} className="card animate-fade-in" style={{ borderLeft: `4px solid ${r.matchScore >= 75 ? "#10b981" : r.matchScore >= 50 ? "#f59e0b" : "#ef4444"}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ background: "#f1f5f9", width: 28, height: 28, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: "#475569" }}>#{i + 1}</span>
                      <span style={{ fontWeight: 800, fontSize: 16, color: "#0f172a" }}>{r.candidateName}</span>
                      {statusBadge(r.matchScore)}
                    </div>
                    {r.email && <p style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>📧 {r.email}</p>}
                  </div>
                  <button
                    className="btn-primary"
                    onClick={() => sendInvite(r)}
                    disabled={sending[r.candidateName]}
                    style={{ fontSize: 12, padding: "6px 14px" }}
                  >
                    {sending[r.candidateName] ? "Sending..." : "📨 Send Invite"}
                  </button>
                </div>
                <ScoreBar score={r.matchScore} />
                <p style={{ color: "#475569", fontSize: 13, marginTop: 10, lineHeight: 1.6 }}>{r.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
