import React, { useCallback, useEffect, useState } from "react";
import { Download, Edit3, ExternalLink, Eye, Plus, Trash2, Upload, X } from "lucide-react";
import AdminLayout from "./AdminLayout";
import { LoadingState } from "../components/StateBoxes";
import { catalogApi, getErrorMessage, resourceApi } from "../services/api";
import { useAuth } from "../context/AuthContext";

const RESOURCE_FORMATS = [
  "Course PDF",
  "YouTube Video",
  "Research Paper",
  "Textbook",
  "GATE & Govt Exam"
];

const EXTRA_CATEGORIES = ["GATE & Govt Exams", "Textbooks", "Research & Journals"];

const emptyForm = {
  title: "",
  description: "",
  category: "",
  subject: "",
  difficultyLevel: "Beginner",
  resourceFormat: "Course PDF",
  externalUrl: "",
  examOrSource: "",
  pageCount: 25,
  language: "English",
  isPublished: true
};

export default function ManageResourcesPage() {
  const { showError, showSuccess } = useAuth();
  const [loading, setLoading] = useState(true);
  const [resources, setResources] = useState([]);
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [search, setSearch] = useState("");

  // Upload new resource form state
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [createForm, setCreateForm] = useState(emptyForm);
  const [createFile, setCreateFile] = useState(null);
  const [creating, setCreating] = useState(false);

  // Edit resource modal state
  const [editingResource, setEditingResource] = useState(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [editFile, setEditFile] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // PDF preview modal state
  const [preview, setPreview] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [resList, catRes, skillRes] = await Promise.all([
        resourceApi.list(search.trim() ? { search: search.trim() } : {}),
        catalogApi.getCategories(),
        catalogApi.getSkills()
      ]);
      setResources(resList.data.data.resources || []);
      const cats = catRes.data.data.categories || [];
      const sks = skillRes.data.data.skills || [];
      setCategories(cats);
      setSkills(sks);
      setCreateForm((prev) => ({
        ...prev,
        category: prev.category || cats[0]?.category_name || "Programming",
        subject: prev.subject || sks[0]?.skill_name || "Python"
      }));
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [search, showError]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    return () => {
      if (preview?.url) window.URL.revokeObjectURL(preview.url);
    };
  }, [preview]);

  function openEditModal(r) {
    setEditingResource(r);
    setEditForm({
      title: r.title,
      description: r.description,
      category: r.category,
      subject: r.subject,
      difficultyLevel: r.difficultyLevel,
      resourceFormat: r.resourceFormat || "Course PDF",
      externalUrl: r.externalUrl || "",
      examOrSource: r.examOrSource || "",
      pageCount: r.pageCount ?? 25,
      language: r.language || "English",
      isPublished: Boolean(r.isPublished)
    });
    setEditFile(null);
  }

  async function handleCreateSubmit(event) {
    event.preventDefault();
    if (!createFile && !createForm.externalUrl.trim()) {
      showError("Please attach a PDF file or enter a Resource URL (YouTube / Paper / Textbook / Exam).");
      return;
    }

    setCreating(true);
    try {
      const fd = new FormData();
      Object.entries(createForm).forEach(([k, v]) => fd.append(k, String(v)));
      if (createFile) {
        fd.append("file", createFile);
      }
      await resourceApi.create(fd);
      showSuccess("New learning resource added.");
      setCreateForm({
        ...emptyForm,
        category: categories[0]?.category_name || "Programming",
        subject: skills[0]?.skill_name || "Python"
      });
      setCreateFile(null);
      setShowUploadForm(false);
      loadAll();
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setCreating(false);
    }
  }

  async function handleEditSubmit(event) {
    event.preventDefault();
    if (!editingResource) return;

    setSavingEdit(true);
    try {
      if (editFile) {
        const fd = new FormData();
        Object.entries(editForm).forEach(([k, v]) => fd.append(k, String(v)));
        fd.append("file", editFile);
        await resourceApi.update(editingResource.id, fd, true);
      } else {
        await resourceApi.update(editingResource.id, editForm, false);
      }
      showSuccess(`Updated "${editForm.subject}" resource.`);
      setEditingResource(null);
      setEditFile(null);
      loadAll();
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleTogglePublish(r) {
    try {
      await resourceApi.update(r.id, { isPublished: !r.isPublished }, false);
      showSuccess(`${r.subject} is now ${!r.isPublished ? "published" : "unpublished"}.`);
      loadAll();
    } catch (error) {
      showError(getErrorMessage(error));
    }
  }

  async function handleDelete(r) {
    if (!window.confirm(`Delete official resource "${r.title}" (${r.originalName})?`)) return;
    try {
      await resourceApi.remove(r.id);
      showSuccess("Resource deleted.");
      loadAll();
    } catch (error) {
      showError(getErrorMessage(error));
    }
  }

  async function handlePreview(r) {
    try {
      const res = await resourceApi.preview(r.id);
      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      setPreview((old) => {
        if (old?.url) window.URL.revokeObjectURL(old.url);
        return { title: r.title, url };
      });
    } catch (error) {
      showError(getErrorMessage(error));
    }
  }

  async function handleDownload(r) {
    try {
      const res = await resourceApi.download(r.id);
      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = r.originalName || `${r.subject}_Course.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      loadAll();
    } catch (error) {
      showError(getErrorMessage(error));
    }
  }

  return (
    <AdminLayout>
      <div className="toolbar" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="section-title" style={{ marginBottom: "0.2rem" }}>Learning Resources Library</h1>
          <p style={{ margin: 0, color: "var(--muted)" }}>
            Manage Course PDFs, YouTube videos, research papers, textbooks, and GATE &amp; Govt Exam study materials.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowUploadForm((prev) => !prev)}
        >
          <Plus size={17} /> {showUploadForm ? "Close Form" : "Add Resource"}
        </button>
      </div>

      {/* Add Learning Resource Card */}
      {showUploadForm && (
        <form onSubmit={handleCreateSubmit} className="card" style={{ marginBottom: "1.25rem" }}>
          <h2 style={{ marginTop: 0, fontSize: "1.08rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <Upload size={18} /> Add Learning Resource (PDF or Video / Paper / Book / Exam Link)
          </h2>

          <div className="grid grid-3">
            <div className="form-group">
              <label htmlFor="new-format">Resource Type</label>
              <select
                id="new-format"
                className="select"
                value={createForm.resourceFormat}
                onChange={(e) => {
                  const fmt = e.target.value;
                  setCreateForm({
                    ...createForm,
                    resourceFormat: fmt,
                    pageCount: fmt === "YouTube Video" || fmt === "GATE & Govt Exam" ? 0 : createForm.pageCount
                  });
                }}
              >
                {RESOURCE_FORMATS.map((fmt) => (
                  <option key={fmt} value={fmt}>{fmt}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="new-title">Title</label>
              <input
                id="new-title"
                className="input"
                required
                value={createForm.title}
                onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                placeholder="e.g. GATE CS Past Papers or Attention Paper"
              />
            </div>
            <div className="form-group">
              <label htmlFor="new-cat">Category</label>
              <input
                id="new-cat"
                list="resource-category-list"
                className="input"
                required
                value={createForm.category}
                onChange={(e) => setCreateForm({ ...createForm, category: e.target.value })}
              />
              <datalist id="resource-category-list">
                {EXTRA_CATEGORIES.map((c) => (
                  <option key={c} value={c} />
                ))}
                {categories.map((c) => (
                  <option key={c.category_id} value={c.category_name} />
                ))}
              </datalist>
            </div>
            <div className="form-group">
              <label htmlFor="new-subj">Subject / Exam Topic</label>
              <input
                id="new-subj"
                list="resource-subject-list"
                className="input"
                required
                value={createForm.subject}
                onChange={(e) => setCreateForm({ ...createForm, subject: e.target.value })}
                placeholder="e.g. Python, GATE CS & IT, DBMS"
              />
              <datalist id="resource-subject-list">
                {skills.map((s) => (
                  <option key={s.skill_id} value={s.skill_name} />
                ))}
              </datalist>
            </div>
            <div className="form-group">
              <label htmlFor="new-diff">Difficulty Level</label>
              <select
                id="new-diff"
                className="select"
                value={createForm.difficultyLevel}
                onChange={(e) => setCreateForm({ ...createForm, difficultyLevel: e.target.value })}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="new-source">Source / Platform Tag</label>
              <input
                id="new-source"
                className="input"
                placeholder="e.g. YouTube · NPTEL, arXiv, GATE IIT"
                value={createForm.examOrSource}
                onChange={(e) => setCreateForm({ ...createForm, examOrSource: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="new-url">External URL (for Video / Paper / Book / Exam)</label>
              <input
                id="new-url"
                type="url"
                className="input"
                placeholder="https://www.youtube.com/watch?v=... or https://arxiv.org/..."
                value={createForm.externalUrl}
                onChange={(e) => setCreateForm({ ...createForm, externalUrl: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="new-pages">Page Count (0 for videos/links)</label>
              <input
                id="new-pages"
                type="number"
                min={0}
                className="input"
                value={createForm.pageCount}
                onChange={(e) => setCreateForm({ ...createForm, pageCount: Number(e.target.value) })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="new-file">PDF File (optional if External URL is set)</label>
              <input
                id="new-file"
                type="file"
                accept="application/pdf,.pdf"
                className="input"
                onChange={(e) => setCreateFile(e.target.files?.[0] || null)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="new-desc">Description</label>
            <textarea
              id="new-desc"
              rows={2}
              className="textarea"
              required
              value={createForm.description}
              onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
            />
          </div>

          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={createForm.isPublished}
                onChange={(e) => setCreateForm({ ...createForm, isPublished: e.target.checked })}
              />
              Published immediately
            </label>
            <button type="submit" className="btn btn-primary btn-sm" disabled={creating}>
              {creating ? "Saving..." : "Save Resource"}
            </button>
          </div>
        </form>
      )}

      {/* Search */}
      <div className="card toolbar">
        <input
          className="input"
          placeholder="Search resources by subject, category, or title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <LoadingState text="Loading official learning resources..." />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Subject &amp; Title</th>
                <th>Type</th>
                <th>Category</th>
                <th>Difficulty</th>
                <th>Pages / Source</th>
                <th>Downloads</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {resources.map((r) => {
                const hasPdf = r.hasPdf !== false && Boolean(r.originalName);
                const fmt = r.resourceFormat || "Course PDF";
                return (
                  <tr key={r.id}>
                    <td>
                      <strong>{r.subject}</strong>
                      <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{r.title}</div>
                    </td>
                    <td><span className="badge badge-teal">{fmt}</span></td>
                    <td>{r.category}</td>
                    <td><span className="badge badge-indigo">{r.difficultyLevel}</span></td>
                    <td>
                      {hasPdf
                        ? `${r.pageCount}p · ${(r.fileSize / 1024).toFixed(0)} KB`
                        : (r.pageCount > 0 ? `${r.pageCount}p` : "Online")}
                      {r.examOrSource && (
                        <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{r.examOrSource}</div>
                      )}
                    </td>
                    <td><strong>{hasPdf ? r.downloadCount : "—"}</strong></td>
                    <td>
                      <span className={`badge ${r.isPublished ? "badge-green" : "badge-amber"}`}>
                        {r.isPublished ? "Published" : "Unpublished"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                        {hasPdf && (
                          <>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => handlePreview(r)} title="Preview PDF">
                              <Eye size={14} /> View
                            </button>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => handleDownload(r)} title="Download PDF">
                              <Download size={14} />
                            </button>
                          </>
                        )}
                        {r.externalUrl && (
                          <a
                            href={r.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-outline btn-sm"
                            title="Open Resource Link"
                          >
                            <ExternalLink size={14} /> Open
                          </a>
                        )}
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => openEditModal(r)}>
                          <Edit3 size={14} /> Edit
                        </button>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleTogglePublish(r)}>
                          {r.isPublished ? "Unpublish" : "Publish"}
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(r)} title="Delete resource">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Centered Edit Resource / Replace PDF Modal */}
      {editingResource && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Edit ${editingResource.title}`}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.72)",
            zIndex: 200,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            overflowY: "auto"
          }}
        >
          <form
            onSubmit={handleEditSubmit}
            className="card"
            style={{ width: "min(760px, 100%)", maxHeight: "92vh", overflowY: "auto" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h2 style={{ margin: 0, fontSize: "1.15rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
                <Edit3 size={18} color="#4F46E5" /> Edit Resource: {editingResource.subject}
              </h2>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setEditingResource(null)}
                aria-label="Close edit modal"
              >
                <X size={16} /> Close
              </button>
            </div>

            <div className="grid grid-2">
              <div className="form-group">
                <label htmlFor="edit-format">Resource Type</label>
                <select
                  id="edit-format"
                  className="select"
                  value={editForm.resourceFormat}
                  onChange={(e) => setEditForm({ ...editForm, resourceFormat: e.target.value })}
                >
                  {RESOURCE_FORMATS.map((fmt) => (
                    <option key={fmt} value={fmt}>{fmt}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="edit-title">Course / Resource Title</label>
                <input
                  id="edit-title"
                  className="input"
                  required
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label htmlFor="edit-cat">Category</label>
                <input
                  id="edit-cat"
                  list="resource-category-list"
                  className="input"
                  required
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label htmlFor="edit-subj">Subject</label>
                <input
                  id="edit-subj"
                  list="resource-subject-list"
                  className="input"
                  required
                  value={editForm.subject}
                  onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label htmlFor="edit-diff">Difficulty Level</label>
                <select
                  id="edit-diff"
                  className="select"
                  value={editForm.difficultyLevel}
                  onChange={(e) => setEditForm({ ...editForm, difficultyLevel: e.target.value })}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="edit-source">Source / Exam Tag</label>
                <input
                  id="edit-source"
                  className="input"
                  value={editForm.examOrSource}
                  onChange={(e) => setEditForm({ ...editForm, examOrSource: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label htmlFor="edit-url">External URL (optional)</label>
                <input
                  id="edit-url"
                  type="url"
                  className="input"
                  value={editForm.externalUrl}
                  onChange={(e) => setEditForm({ ...editForm, externalUrl: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label htmlFor="edit-pages">Page Count</label>
                <input
                  id="edit-pages"
                  type="number"
                  min={0}
                  className="input"
                  value={editForm.pageCount}
                  onChange={(e) => setEditForm({ ...editForm, pageCount: Number(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label htmlFor="edit-lang">Language</label>
                <input
                  id="edit-lang"
                  className="input"
                  required
                  value={editForm.language}
                  onChange={(e) => setEditForm({ ...editForm, language: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="edit-desc">Course Description</label>
              <textarea
                id="edit-desc"
                rows={3}
                className="textarea"
                required
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-file">Replace PDF File (optional — current: {editingResource.originalName})</label>
              <input
                id="edit-file"
                type="file"
                accept="application/pdf,.pdf"
                className="input"
                onChange={(e) => setEditFile(e.target.files?.[0] || null)}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.75rem" }}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={editForm.isPublished}
                  onChange={(e) => setEditForm({ ...editForm, isPublished: e.target.checked })}
                />
                Published (visible to students)
              </label>

              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button type="button" className="btn btn-outline" onClick={() => setEditingResource(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingEdit}>
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* PDF Preview Modal */}
      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.72)",
            zIndex: 200,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem"
          }}
        >
          <div className="card" style={{ width: "min(960px, 100%)", height: "86vh", display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
              <strong>{preview.title}</strong>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  window.URL.revokeObjectURL(preview.url);
                  setPreview(null);
                }}
              >
                <X size={15} /> Close
              </button>
            </div>
            <iframe
              title={preview.title}
              src={preview.url}
              style={{ flex: 1, width: "100%", border: "1px solid var(--border)", borderRadius: "10px" }}
            />
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
