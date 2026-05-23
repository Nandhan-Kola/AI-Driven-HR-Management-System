import React, { useState, useEffect } from "react";
import api from "../utils/api";

export default function BlockchainVerifier({ user }) {
  const [tab, setTab] = useState("issue");
  const [records, setRecords] = useState([]);

  // Issue form
  const [issueForm, setIssueForm] = useState({ candidateName: "", position: "", company: "", content: "" });
  const [issueResult, setIssueResult] = useState(null);
  const [issueLoading, setIssueLoading] = useState(false);
  const [issueError, setIssueError] = useState("");

  // Verify form
  const [verifyContent, setVerifyContent] = useState("");
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifyLoading, setVerifyLoading] = useState(false);

  const loadRecords = async () => {
    try {
      const data = await api.get("/blockchain/records");
      setRecords(data);
    } catch {}
  };

  useEffect(() => {
    if (tab === "records") loadRecords();
  }, [tab]);

  const issue = async () => {
    if (!issueForm.candidateName || !issueForm.position || !issueForm.content) {
      setIssueError("All fields are required.");
      return;
    }
    setIssueLoading(true);
    setIssueError("");
    setIssueResult(null);
    try {
      const data = await api.post("/blockchain/store", issueForm);
      setIssueResult(data);
      setIssueForm({ candidateName: "", position: "", company: "", content: "" });
    } catch (err) {
      setIssueError(err.message);
    } finally {
      setIssueLoading(false);
    }
  };

  const verify = async () => {
    if (!verifyContent.trim()) return;
    setVerifyLoading(true);
    setVerifyResult(null);
    try {
      const data = await api.post("/blockchain/verify", { content: verifyContent });
      setVerifyResult(data);
    } catch (err) {
      setVerifyResult({ verified: false, message: err.message });
    } finally {
      setVerifyLoading(false);
    }
  };

  const revoke = async (id) => {
    if (!window.confirm("Revoke this offer letter? This cannot be undone.")) return;
    try {
      await api.put(`/blockchain/revoke/${id}`);
      await loadRecords();
    } catch {}
  };

  const TabBtn = ({ id, label }) => (
    <button onClick={() => setTab(id)} style={{
      padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 14,
      background: tab === id ? "#2563eb" : "#f1f5f9",
      color: tab === id ? "white" : "#475569"
    }}>{label}</button>
  );

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 20px" }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", marginBottom: 4 }}>🔐 Blockchain Offer Letter Verification</h1>
      <p style={{ color: "#64748b", fontSize: 14, marginBottom: 20 }}>Cryptographic SHA-256 hashing to prevent offer letter fraud and tampering.</p>

      {/* Info box */}
      <div style={{ background: "#f0f7ff", border: "1px solid #bfdbfe", borderRadius: 10, padding: 16, marginBottom: 20 }}>
        <p style={{ fontSize: 13, color: "#1e40af", fontWeight: 600, marginBottom: 4 }}>How it works</p>
        <p style={{ fontSize: 13, color: "#1d4ed8", lineHeight: 1.6 }}>
          1. <strong>Issue:</strong> Paste offer letter content → system hashes it with SHA-256 and stores the hash.<br/>
          2. <strong>Verify:</strong> Paste any offer letter → system re-hashes and compares → instant authenticity result.
        </p>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
        <TabBtn id="issue" label="📝 Issue Offer Letter" />
        <TabBtn id="verify" label="🔍 Verify Document" />
        <TabBtn id="records" label="📋 All Records" />
      </div>

      {/* Issue Tab */}
      {tab === "issue" && (
        <div className="card animate-fade-in">
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Issue New Offer Letter</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 }}>Candidate Name *</label>
              <input className="input" placeholder="Full name" value={issueForm.candidateName}
                onChange={e => setIssueForm({ ...issueForm, candidateName: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 }}>Position *</label>
              <input className="input" placeholder="Job title" value={issueForm.position}
                onChange={e => setIssueForm({ ...issueForm, position: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 }}>Company</label>
              <input className="input" placeholder="Company name" value={issueForm.company}
                onChange={e => setIssueForm({ ...issueForm, company: e.target.value })} />
            </div>
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 }}>Offer Letter Content *</label>
            <textarea className="input" rows={8}
              placeholder="Paste the complete offer letter text here. Every character matters for hash comparison..."
              value={issueForm.content}
              onChange={e => setIssueForm({ ...issueForm, content: e.target.value })}
              style={{ resize: "vertical" }} />
          </div>

          {issueError && <p style={{ color: "#991b1b", fontSize: 13, marginBottom: 12 }}>{issueError}</p>}
          <button className="btn-primary" onClick={issue} disabled={issueLoading}>
            {issueLoading ? "Storing on blockchain..." : "🔗 Store on Blockchain"}
          </button>

          {issueResult && (
            <div style={{ marginTop: 20, background: "#d1fae5", border: "1px solid #6ee7b7", borderRadius: 10, padding: 16 }} className="animate-fade-in">
              <p style={{ fontWeight: 700, color: "#065f46", marginBottom: 8 }}>✅ Offer Letter Registered!</p>
              <p style={{ fontSize: 13, color: "#047857", marginBottom: 6 }}>Candidate: <strong>{issueResult.candidateName}</strong> | Position: <strong>{issueResult.position}</strong></p>
              <p style={{ fontSize: 12, color: "#047857", marginBottom: 4 }}>SHA-256 Hash:</p>
              <div className="hash-text">{issueResult.hash}</div>
              <p style={{ fontSize: 11, color: "#6ee7b7", marginTop: 8 }}>Issued: {new Date(issueResult.issuedAt).toLocaleString()}</p>
            </div>
          )}
        </div>
      )}

      {/* Verify Tab */}
      {tab === "verify" && (
        <div className="card animate-fade-in">
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Verify Offer Letter Authenticity</h3>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 }}>Paste Offer Letter Content to Verify</label>
            <textarea className="input" rows={8}
              placeholder="Paste the offer letter content that needs to be verified..."
              value={verifyContent}
              onChange={e => setVerifyContent(e.target.value)}
              style={{ resize: "vertical" }} />
          </div>
          <button className="btn-primary" onClick={verify} disabled={verifyLoading || !verifyContent.trim()}>
            {verifyLoading ? "Verifying..." : "🔍 Verify Document"}
          </button>

          {verifyResult && (
            <div className="animate-fade-in" style={{
              marginTop: 20,
              background: verifyResult.verified ? "#d1fae5" : "#fee2e2",
              border: `1px solid ${verifyResult.verified ? "#6ee7b7" : "#fca5a5"}`,
              borderRadius: 10, padding: 16
            }}>
              <p style={{ fontWeight: 800, fontSize: 16, color: verifyResult.verified ? "#065f46" : "#991b1b", marginBottom: 10 }}>
                {verifyResult.message}
              </p>
              <p style={{ fontSize: 12, color: verifyResult.verified ? "#047857" : "#b91c1c", marginBottom: 6 }}>Document Hash:</p>
              <div className="hash-text">{verifyResult.hash}</div>
              {verifyResult.record && (
                <div style={{ marginTop: 12, background: "white", borderRadius: 8, padding: 12, fontSize: 13, color: "#0f172a" }}>
                  <p><strong>Candidate:</strong> {verifyResult.record.candidateName}</p>
                  <p><strong>Position:</strong> {verifyResult.record.position}</p>
                  <p><strong>Company:</strong> {verifyResult.record.company}</p>
                  <p><strong>Issued By:</strong> {verifyResult.record.issuedBy}</p>
                  <p><strong>Issue Date:</strong> {new Date(verifyResult.record.issuedAt).toLocaleString()}</p>
                  <p><strong>Verification Count:</strong> {verifyResult.record.verificationCount}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Records Tab */}
      {tab === "records" && (
        <div className="animate-fade-in">
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
            <h3 style={{ fontWeight: 700 }}>Registered Offer Letters ({records.length})</h3>
            <button className="btn-secondary" onClick={loadRecords} style={{ fontSize: 13 }}>↺ Refresh</button>
          </div>
          {records.length === 0 ? (
            <div className="card" style={{ textAlign: "center", padding: 40, color: "#94a3b8" }}>No offer letters registered yet.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {records.map(r => (
                <div key={r._id} className="card">
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                        <span style={{ fontWeight: 700 }}>{r.candidateName}</span>
                        <span style={{ fontSize: 13, color: "#64748b" }}>— {r.position} @ {r.company}</span>
                        {r.isRevoked
                          ? <span className="badge badge-red">Revoked</span>
                          : <span className="badge badge-green">Active</span>}
                      </div>
                      <p style={{ fontSize: 12, color: "#64748b" }}>Issued by {r.issuedBy} · {new Date(r.issuedAt).toLocaleDateString()} · {r.verificationCount} verifications</p>
                      <div className="hash-text" style={{ marginTop: 8, maxWidth: 500 }}>{r.hash}</div>
                    </div>
                    {!r.isRevoked && (
                      <button onClick={() => revoke(r._id)} style={{ background: "#fee2e2", color: "#991b1b", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600, flexShrink: 0 }}>
                        Revoke
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
