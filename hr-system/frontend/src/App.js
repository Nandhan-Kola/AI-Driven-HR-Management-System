import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ResumeShortlister from "./pages/ResumeShortlister";
import HRChatbot from "./pages/HRChatbot";
import TaskManager from "./pages/TaskManager";
import BlockchainVerifier from "./pages/BlockchainVerifier";
import Candidates from "./pages/Candidates";
import Navbar from "./components/Navbar";

function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch {}
    }
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-100">
        {user && <Navbar user={user} onLogout={handleLogout} />}
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" /> : <Login onLogin={handleLogin} />} />
          <Route path="/" element={<PrivateRoute><Dashboard user={user} /></PrivateRoute>} />
          <Route path="/resume" element={<PrivateRoute><ResumeShortlister user={user} /></PrivateRoute>} />
          <Route path="/candidates" element={<PrivateRoute><Candidates user={user} /></PrivateRoute>} />
          <Route path="/chatbot" element={<PrivateRoute><HRChatbot user={user} /></PrivateRoute>} />
          <Route path="/tasks" element={<PrivateRoute><TaskManager user={user} /></PrivateRoute>} />
          <Route path="/blockchain" element={<PrivateRoute><BlockchainVerifier user={user} /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
