import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const navLinks = [
  { path: "/", label: "Dashboard", icon: "🏠" },
  { path: "/resume", label: "Resume AI", icon: "📄" },
  { path: "/candidates", label: "Candidates", icon: "👥" },
  { path: "/chatbot", label: "HR Bot", icon: "🤖" },
  { path: "/tasks", label: "Tasks", icon: "✅" },
  { path: "/blockchain", label: "Verify", icon: "🔐" },
];

export default function Navbar({ user, onLogout }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav style={{
      background: "#0f172a",
      color: "white",
      padding: "0 24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      height: "60px",
      position: "sticky",
      top: 0,
      zIndex: 100,
      boxShadow: "0 1px 3px rgba(0,0,0,0.3)"
    }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          background: "#2563eb",
          width: 32, height: 32, borderRadius: 8,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 16, fontWeight: 800
        }}>HR</div>
        <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.3px" }}>AI HR System</span>
      </div>

      {/* Desktop Nav */}
      <div style={{ display: "flex", gap: 2, alignItems: "center" }} className="nav-links">
        {navLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            style={{
              color: location.pathname === link.path ? "#60a5fa" : "#94a3b8",
              textDecoration: "none",
              padding: "6px 12px",
              borderRadius: 6,
              fontSize: 13,
              fontWeight: 600,
              background: location.pathname === link.path ? "rgba(96,165,250,0.1)" : "transparent",
              display: "flex",
              alignItems: "center",
              gap: 5,
              transition: "all 0.15s",
            }}
          >
            <span>{link.icon}</span>
            <span>{link.label}</span>
          </Link>
        ))}
      </div>

      {/* User */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>{user?.name || "HR User"}</div>
          <div style={{ fontSize: 11, color: "#64748b", textTransform: "capitalize" }}>{user?.role}</div>
        </div>
        <button
          onClick={onLogout}
          style={{
            background: "#1e293b",
            color: "#94a3b8",
            border: "1px solid #334155",
            borderRadius: 6,
            padding: "6px 12px",
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
