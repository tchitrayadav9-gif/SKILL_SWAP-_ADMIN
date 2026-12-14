import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

function getSavedAdmin() {
  try {
    const saved = JSON.parse(localStorage.getItem("skillswap-admin-user") || "null");
    return saved?.role === "admin" ? saved : null;
  } catch {
    localStorage.removeItem("skillswap-admin-user");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedAdmin);
  const [toast, setToast] = useState({ type: "", text: "" });

  function showSuccess(text) {
    setToast({ type: "success", text });
  }

  function showError(text) {
    setToast({ type: "error", text });
  }

  function clearToast() {
    setToast({ type: "", text: "" });
  }

  function saveSession({ token, user: nextUser }) {
    localStorage.setItem("skillswap-admin-token", token);
    localStorage.setItem("skillswap-admin-user", JSON.stringify(nextUser));
    setUser(nextUser);
  }

  function logout() {
    localStorage.removeItem("skillswap-admin-token");
    localStorage.removeItem("skillswap-admin-user");
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, toast, showSuccess, showError, clearToast, saveSession, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}
