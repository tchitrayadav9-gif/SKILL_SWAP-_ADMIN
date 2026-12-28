import React, { useEffect, useState } from "react";
import { CheckCircle2, Sparkles, XCircle } from "lucide-react";
import AdminLayout from "./AdminLayout";
import { adminApi, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function ManageSkillRequestsPage() {
  const { showError, showSuccess } = useAuth();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [adminNotes, setAdminNotes] = useState({});
  const [busyId, setBusyId] = useState("");

  async function loadRequests() {
    setLoading(true);
    try {
      const res = await adminApi.listSkillRequests(statusFilter ? { status: statusFilter } : undefined);
      setRequests(res.data.data.requests || []);
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, [statusFilter]);

  async function handleApprove(item) {
    setBusyId(item.id);
    try {
      const res = await adminApi.approveSkillRequest(item.id, {
        adminNote: adminNotes[item.id] || ""
      });
      showSuccess(res.data.message || "Skill approved and added to catalog!");
      await loadRequests();
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setBusyId("");
    }
  }

  async function handleReject(item) {
    setBusyId(item.id);
    try {
      const res = await adminApi.rejectSkillRequest(item.id, {
        adminNote: adminNotes[item.id] || "Reviewed by admin."
      });
      showSuccess(res.data.message || "Skill request rejected.");
      await loadRequests();
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setBusyId("");
    }
  }

  return (
    <AdminLayout>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        <div>
          <h1 className="section-title" style={{ marginBottom: "0.2rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Sparkles size={24} color="#4F46E5" /> Student Skill &amp; Language Requests
          </h1>
          <p className="section-subtitle" style={{ marginBottom: 0 }}>
            Review requests from students who want new languages or subjects added to SkillSwap. Approving automatically adds them to SQLite.
          </p>
        </div>

        <select
          className="select"
          style={{ maxWidth: "200px" }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending Only</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="card">Loading skill requests...</div>
      ) : requests.length === 0 ? (
        <div className="card">No skill requests found for this filter.</div>
      ) : (
        <div style={{ display: "grid", gap: "0.85rem" }}>
          {requests.map((item) => (
            <div key={item.id} className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
                <div>
                  <h3 style={{ margin: "0 0 0.3rem" }}>
                    {item.skillName}{" "}
                    <span className="badge badge-indigo">{item.categoryName}</span>{" "}
                    <span className="badge badge-teal">{item.difficultyLevel}</span>
                  </h3>
                  <div style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
                    Requested by: <strong>{item.requestedBy?.name || "Student"}</strong>{" "}
                    {item.requestedBy?.email && `(${item.requestedBy.email})`}
                    {item.requestedBy?.department && ` · ${item.requestedBy.department}`}
                  </div>
                  {item.sourceGoal && (
                    <div style={{ fontSize: "0.84rem", marginTop: "0.3rem" }}>
                      <strong>AI Goal:</strong> {item.sourceGoal}
                    </div>
                  )}
                  {item.reason && (
                    <div style={{ fontSize: "0.86rem", marginTop: "0.3rem" }}>
                      <strong>Student note:</strong> {item.reason}
                    </div>
                  )}
                  {item.adminNote && item.status !== "pending" && (
                    <div style={{ fontSize: "0.84rem", color: "var(--muted)", marginTop: "0.3rem" }}>
                      <strong>Admin note:</strong> {item.adminNote}
                    </div>
                  )}
                </div>

                <span
                  className={`badge ${
                    item.status === "approved"
                      ? "badge-green"
                      : item.status === "rejected"
                        ? "badge-red"
                        : "badge-amber"
                  }`}
                >
                  {item.status.toUpperCase()}
                </span>
              </div>

              {item.status === "pending" && (
                <div style={{ marginTop: "0.85rem", paddingTop: "0.75rem", borderTop: "1px solid var(--border)", display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center" }}>
                  <input
                    className="input"
                    style={{ flex: "1 1 240px" }}
                    placeholder="Optional note to student (e.g. Added under DevOps & Cloud)"
                    value={adminNotes[item.id] || ""}
                    onChange={(e) => setAdminNotes({ ...adminNotes, [item.id]: e.target.value })}
                  />
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={busyId === item.id}
                    onClick={() => handleApprove(item)}
                  >
                    <CheckCircle2 size={16} /> Approve &amp; Add Skill
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={busyId === item.id}
                    onClick={() => handleReject(item)}
                  >
                    <XCircle size={16} /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
