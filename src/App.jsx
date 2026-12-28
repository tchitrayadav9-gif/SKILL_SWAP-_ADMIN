import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Toast from "./components/Toast";
import ProtectedRoute from "./components/ProtectedRoute";

import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import ManageUsersPage from "./pages/ManageUsersPage";
import ManageCategoriesPage from "./pages/ManageCategoriesPage";
import ManageSkillsPage from "./pages/ManageSkillsPage";
import ManageSkillRequestsPage from "./pages/ManageSkillRequestsPage";
import ManageSwapsPage from "./pages/ManageSwapsPage";
import ManageNotesPage from "./pages/ManageNotesPage";
import ManageResourcesPage from "./pages/ManageResourcesPage";
import CsvImportPage from "./pages/CsvImportPage";

function AdminRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <AdminLoginPage />} />
      <Route path="/" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute><ManageUsersPage /></ProtectedRoute>} />
      <Route path="/categories" element={<ProtectedRoute><ManageCategoriesPage /></ProtectedRoute>} />
      <Route path="/skills" element={<ProtectedRoute><ManageSkillsPage /></ProtectedRoute>} />
      <Route path="/skill-requests" element={<ProtectedRoute><ManageSkillRequestsPage /></ProtectedRoute>} />
      <Route path="/swaps" element={<ProtectedRoute><ManageSwapsPage /></ProtectedRoute>} />
      <Route path="/notes" element={<ProtectedRoute><ManageNotesPage /></ProtectedRoute>} />
      <Route path="/resources" element={<ProtectedRoute><ManageResourcesPage /></ProtectedRoute>} />
      <Route path="/csv-import" element={<ProtectedRoute><CsvImportPage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <Navbar />
        <Toast />
        <div style={{ flex: 1 }}>
          <AdminRoutes />
        </div>
        <footer className="site-footer">
          SkillSwap Admin Portal · Restricted Platform Management
        </footer>
      </div>
    </AuthProvider>
  );
}
