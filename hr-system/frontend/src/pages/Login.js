import React, { useState } from "react";
import api from "../utils/api";

export default function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "hr" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const payload = isRegister ? form : { email: form.email, password: form.password };
      const data = await api.post(endpoint, payload);
      onLogin(data.user, data.token);
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
    }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, background: "#2563eb", borderRadius: 16,
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, fontWeight: 800, color: "white", marginBottom: 16,
            boxShadow: "0 0 40px rgba(37,99,235,0.4)"
          }}>HR</div>
          <h1 style={{ color: "white", fontSize: 24, fontWeight: 800, margin: 0 }}>AI HR System</h1>
          <p style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>AI-Powered Human Resource Management</p>
        </div>

        {/* Form Card */}
        <div style={{
          background: "white", borderRadius: 16, padding: 32,
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)"
        }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20, color: "#0f172a" }}>
            {isRegister ? "Create Account" : "Sign In"}
          </h2>

          <form onSubmit={submit}>
            {isRegister && (
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Full Name</label>
                <input name="name" value={form.name} onChange={handle} required placeholder="Your name"
                  className="input" />
              </div>
            )}

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Email</label>
              <input name="email" type="email" value={form.email} onChange={handle} required placeholder="hr@company.com"
                className="input" />
            </div>

            <div style={{ marginBottom: isRegister ? 14 : 20 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Password</label>
              <input name="password" type="password" value={form.password} onChange={handle} required placeholder="••••••••"
                className="input" />
            </div>

            {isRegister && (
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Role</label>
                <select name="role" value={form.role} onChange={handle} className="input">
                  <option value="admin">Admin</option>
                  <option value="hr">HR Manager</option>
                  <option value="manager">Manager</option>
                  <option value="employee">Employee</option>
                </select>
              </div>
            )}

            {error && (
              <div style={{ background: "#fee2e2", color: "#991b1b", padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={loading}
              style={{ width: "100%", padding: "12px", fontSize: 15 }}>
              {loading ? "Please wait..." : isRegister ? "Create Account" : "Sign In"}
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: 16 }}>
            <button onClick={() => { setIsRegister(!isRegister); setError(""); }}
              style={{ background: "none", border: "none", color: "#2563eb", fontSize: 13, cursor: "pointer", fontWeight: 600 }}>
              {isRegister ? "Already have an account? Sign in" : "No account? Register here"}
            </button>
          </div>
        </div>

        <p style={{ color: "#334155", textAlign: "center", fontSize: 11, marginTop: 16 }}>
          TKR College of Engineering & Technology • AI HR Project
        </p>
      </div>
    </div>
  );
}
