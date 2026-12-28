import React from "react";
import {
  BarChart3,
  BookOpen,
  FileSpreadsheet,
  FileText,
  FolderTree,
  GraduationCap,
  Inbox,
  Repeat,
  Users
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";

const adminLinks = [
  { to: "/", label: "Overview", icon: BarChart3, end: true },
  { to: "/users", label: "Manage Students", icon: Users },
  { to: "/categories", label: "Skill Categories", icon: FolderTree },
  { to: "/skills", label: "Manage Skills", icon: BookOpen },
  { to: "/skill-requests", label: "Skill Requests", icon: Inbox },
  { to: "/resources", label: "Learning Resources", icon: GraduationCap },
  { to: "/swaps", label: "Swap Requests", icon: Repeat },
  { to: "/notes", label: "Notes Management", icon: FileText },
  { to: "/csv-import", label: "CSV Import", icon: FileSpreadsheet }
];

export default function AdminLayout({ children }) {
  return (
    <DashboardLayout title="Admin Control Panel" links={adminLinks}>
      {children}
    </DashboardLayout>
  );
}
