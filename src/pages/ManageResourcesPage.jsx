import React, { useCallback, useEffect, useState } from "react";
import { Download, Eye, Plus, Trash2, Upload, X } from "lucide-react";
import AdminLayout from "./AdminLayout";
import { LoadingState } from "../components/StateBoxes";
import { catalogApi, getErrorMessage, resourceApi } from "../services/api";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
  title: "",
  description: "",
  category: "",
  subject: "",
  difficultyLevel: "Beginner",
  pageCount: 25,
  isPublished: true
};

export default function ManageResourcesPage() {
  const { showError, showSuccess } = useAuth();
  const [loading, setLoading] = useState(true);
  const [resources, setResources] = useState([]);
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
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
      setForm((prev) => ({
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

  function startEdit(r) {
    setEditingId(r.id);
    setForm({
      title: r.title,
      description: r.description,
      category: r.category,
      subject: r.subject,
      difficultyLevel: r.difficultyLevel,
      pageCount: r.pageCount,
      isPublished: r.isPublished
    });
    setFile(null);
  }

  function resetForm() {
    setEditingId(null);
    setForm({
      ...emptyForm,
      category: categories[0]?.category_name || "Programming",
      subject: skills[0]?.skill_name || "Python"
    });
    setFile(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!editingId && !file) {
      showError("Please choose a PDF file to upload.");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        if (file) {
          const fd = new FormData();
          Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
          fd.append("file", file);
          await resourceApi.update(editingId, fd, true);
        } else {
          await resourceApi.update(editingId, form, false);
        }
        showSuccess("Learning resource updated.");
      } else {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
        fd.append("file", file);
        await resourceApi.create(fd);
        showSuccess("New official PDF resource uploaded.");
      }
      resetForm();
      loadAll();
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setSaving(false);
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
      <h1 className="section-title">Learning Resources Library</h1>
      <p className="section-subtitle">
        Manage the 17 official 25-page English course PDFs, upload new materials, replace PDFs, and monitor downloads.
      </p>

      {/* Upload / Edit Form */}
      <form onSubmit={handleSubmit} className="card" style={{ marginBottom: "1.25rem" }}>
        <h2 style={{ marginTop: 0, fontSize: "1.08rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
          {editingId ? <Upload size={18} /> : <Plus size={18} />}
          {editingId ? "Edit Resource / Replace PDF" : "Upload Additional Official PDF"}
        </h2>

        <div className="grid grid-3">
          <div className="form-group">
            <label htmlFor="res-title">Course Title</label>
            <input
              id="res-title"
              className="input"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Python Programming Fundamentals"
            />
          </div>
          <div className="form-group">
            <label htmlFor="res-cat">Category</label>
            <select
              id="res-cat"
              className="select"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.category_id} value={c.category_name}>{c.category_name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="res-subj">Subject</label>
            <select
              id="res-subj"
              className="select"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            >
              {skills.map((s) => (
                <option key={s.skill_id} value={s.skill_name}>{s.skill_name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="res-diff">Difficulty Level</label>
            <select
              id="res-diff"
              className="select"
              value={form.difficultyLevel}
              onChange={(e) => setForm({ ...form, difficultyLevel: e.target.value })}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="res-pages">Page Count</label>
            <input
              id="res-pages"
              type="number"
              min={1}
              className="input"
              value={form.pageCount}
              onChange={(e) => setForm({ ...form, pageCount: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label htmlFor="res-file">
              {editingId ? "Replace PDF (optional)" : "PDF File (.pdf)"}
            </label>
            <input
              id="res-file"
              type="file"
              accept="application/pdf,.pdf"
              className="input"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="res-desc">Course Description</label>
          <textarea
            id="res-desc"
            rows={2}
            className="textarea"
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            Published (visible to students)
          </label>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Save Changes" : "Upload PDF"}
          </button>
          {editingId && (
            <button type="button" className="btn btn-outline btn-sm" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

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
                <th>Category</th>
                <th>Difficulty</th>
                <th>Pages / Size</th>
                <th>Downloads</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {resources.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong>{r.subject}</strong>
                    <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{r.title}</div>
                  </td>
                  <td>{r.category}</td>
                  <td><span className="badge badge-indigo">{r.difficultyLevel}</span></td>
                  <td>{r.pageCount}p · {(r.fileSize / 1024).toFixed(0)} KB</td>
                  <td><strong>{r.downloadCount}</strong></td>
                  <td>
                    <span className={`badge ${r.isPublished ? "badge-green" : "badge-amber"}`}>
                      {r.isPublished ? "Published" : "Unpublished"}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handlePreview(r)} title="Preview PDF">
                        <Eye size={14} />
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleDownload(r)} title="Download PDF">
                        <Download size={14} />
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => startEdit(r)}>
                        Edit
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
              ))}
            </tbody>
          </table>
        </div>
      )}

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
