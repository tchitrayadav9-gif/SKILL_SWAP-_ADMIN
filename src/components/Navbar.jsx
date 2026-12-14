import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, ShieldCheck, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <ShieldCheck size={22} />
          <span>SkillSwap Admin</span>
        </Link>

        <nav className="nav-links" aria-label="Admin navigation">
          {user && (
            <>
              <span className="nav-link" style={{ opacity: 0.92, display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <User size={15} /> {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="nav-cta"
                style={{ border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
              >
                <LogOut size={15} /> Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
