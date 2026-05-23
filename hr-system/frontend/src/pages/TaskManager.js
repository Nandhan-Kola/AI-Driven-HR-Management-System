import React, { useState, useEffect } from "react";
import api from "../utils/api";

const PRIORITY_COLORS = { low: "badge-gray", medium: "badge-blue", high: "badge-yellow", urgent: "badge-red" };
const STATUS_COLORS = { pending: "badge-gray", "in-progress": "badge-blue", review: "badge-yellow", completed: "badge-green", cancelled: "badge-red" };

const blankForm = { title: "", description: "", assignedTo: "", priority: "medium", category: "general", dueDate: "", approvalRequired: false };

export default function TaskManager({ user }) {
  const [tasks, setTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(blankForm);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [comment, setComment] = useState({});

  const load = async () => {
    try {
      const data = await api.get("/tasks");
      setTasks(data);
    } catch {}
  };

  useEffect(() => { load(); }, []);

  const submit = async () => {
    if (!form.title || !form.assignedTo) return setError("Title and Assigned To are required.");
    setLoading(true);
    setError("");
    try {
      await api.post("/tasks", form);
      setForm(blankForm);
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/tasks/${id}`, { status });
      await load();
    } catch {}
  };

  const approve = async (id, action) => {
    try {
      await api.put(`/tasks/${id}/approve`, { action });
      await load();
    } catch {}
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      await load();
    } catch {}
  };

  const addComment = async (id) => {
    if (!comment[id]?.trim()) return;
    try {
      await api.post(`/tasks/${id}/comment`, { text: comment[id] });
      setComment({ ...comment, [id]: "" });
      await load();
    } catch {}
  };

  const filtered = filter === "all" ? tasks : tasks.filter(t => t.status === filter);

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", marginBottom: 4 }}>✅ Task Manager</h1>
          <p style={{ color: "#64748b", fontSize: 14 }}>Create, assign, and track HR workflow tasks.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "+ New Task"}
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="card animate-fade-in" style={{ marginBottom: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Create New Task</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div style={{ gridColumn: "1/-1" }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 }}>Title *</label>
              <input className="input" placeholder="Task title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </div>
            <div style={{ gridColumn: "1/-1" }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 }}>Description</label>
              <textarea className="input" rows={2} placeholder="Details..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ resize: "none" }} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 }}>Assign To *</label>
              <input className="input" placeholder="Name or email" value={form.assignedTo} onChange={e => setForm({ ...form, assignedTo: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 }}>Due Date</label>
              <input className="input" type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 }}>Priority</label>
              <select className="input" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 }}>Category</label>
              <select className="input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                <option value="general">General</option>
                <option value="interview">Interview</option>
                <option value="onboarding">Onboarding</option>
                <option value="performance">Performance</option>
                <option value="compliance">Compliance</option>
                <option value="payroll">Payroll</option>
              </select>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" id="approval" checked={form.approvalRequired} onChange={e => setForm({ ...form, approvalRequired: e.target.checked })} />
              <label htmlFor="approval" style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>Requires approval</label>
            </div>
          </div>
          {error && <p style={{ color: "#991b1b", fontSize: 13, marginTop: 10 }}>{error}</p>}
          <button className="btn-primary" onClick={submit} disabled={loading} style={{ marginTop: 16 }}>
            {loading ? "Creating..." : "Create Task"}
          </button>
        </div>
      )}

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {["all", "pending", "in-progress", "review", "completed"].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: "6px 14px", borderRadius: 999, fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer",
            background: filter === s ? "#2563eb" : "#f1f5f9",
            color: filter === s ? "white" : "#475569"
          }}>
            {s.charAt(0).toUpperCase() + s.slice(1)} ({s === "all" ? tasks.length : tasks.filter(t => t.status === s).length})
          </button>
        ))}
      </div>

      {/* Task list */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 40, color: "#94a3b8" }}>No tasks found.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.map(task => (
            <div key={task._id} className="card animate-fade-in">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 6 }}>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>{task.title}</span>
                    <span className={`badge ${PRIORITY_COLORS[task.priority]}`}>{task.priority}</span>
                    <span className={`badge ${STATUS_COLORS[task.status]}`}>{task.status}</span>
                    {task.approvalRequired && <span className="badge badge-purple">Approval Required</span>}
                  </div>
                  {task.description && <p style={{ color: "#475569", fontSize: 13, marginBottom: 6 }}>{task.description}</p>}
                  <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#94a3b8" }}>
                    <span>👤 {task.assignedTo}</span>
                    <span>📋 {task.category}</span>
                    {task.dueDate && <span>📅 {new Date(task.dueDate).toLocaleDateString()}</span>}
                    <span>By: {task.assignedBy}</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexShrink: 0, marginLeft: 12 }}>
                  <select
                    value={task.status}
                    onChange={e => updateStatus(task._id, e.target.value)}
                    style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid #e2e8f0", fontSize: 12, background: "white", cursor: "pointer" }}
                  >
                    {["pending", "in-progress", "review", "completed", "cancelled"].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  {task.approvalRequired && task.approvalStatus === "pending" && (
                    <>
                      <button onClick={() => approve(task._id, "approved")} style={{ background: "#d1fae5", color: "#065f46", border: "none", borderRadius: 6, padding: "4px 10px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>✓ Approve</button>
                      <button onClick={() => approve(task._id, "rejected")} style={{ background: "#fee2e2", color: "#991b1b", border: "none", borderRadius: 6, padding: "4px 10px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>✗ Reject</button>
                    </>
                  )}
                  <button onClick={() => deleteTask(task._id)} style={{ background: "#fee2e2", color: "#991b1b", border: "none", borderRadius: 6, padding: "4px 8px", fontSize: 12, cursor: "pointer" }}>🗑</button>
                </div>
              </div>

              {/* Comments */}
              {task.comments?.length > 0 && (
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #f1f5f9" }}>
                  {task.comments.map((c, i) => (
                    <p key={i} style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>
                      <strong>{c.author}:</strong> {c.text}
                    </p>
                  ))}
                </div>
              )}

              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                <input
                  className="input"
                  style={{ fontSize: 12, padding: "6px 10px" }}
                  placeholder="Add a comment..."
                  value={comment[task._id] || ""}
                  onChange={e => setComment({ ...comment, [task._id]: e.target.value })}
                  onKeyDown={e => e.key === "Enter" && addComment(task._id)}
                />
                <button className="btn-secondary" onClick={() => addComment(task._id)} style={{ fontSize: 12, padding: "6px 12px" }}>Post</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
