import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { authApi, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { saveSession, showSuccess, showError } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await authApi.login({ email, password });
      const data = response.data.data;
      if (data.user.role !== "admin") {
        showError("Access denied: Only the authorized administrator account can sign in here.");
        return;
      }
      saveSession(data);
      showSuccess(`Welcome, ${data.user.name}.`);
      navigate("/");
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        <h1 className="section-title" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <ShieldCheck size={24} color="#4F46E5" /> SkillSwap Admin Login
        </h1>
        <p className="section-subtitle">
          Restricted portal. Only the seeded administrator account may access platform controls.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="admin-email">Administrator Email</label>
            <input
              id="admin-email"
              type="email"
              className="input"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@skillswap.local"
            />
          </div>

          <div className="form-group">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              className="input"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter administrator password"
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Verifying..." : "Sign In to Admin Portal"}
          </button>
        </form>
      </div>
    </div>
  );
}
