import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("skillswap-admin-token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";
    if (status === 401 && !url.includes("/auth/login")) {
      localStorage.removeItem("skillswap-admin-token");
      localStorage.removeItem("skillswap-admin-user");
      window.dispatchEvent(new Event("skillswap-admin-unauthorized"));
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  return error?.response?.data?.message || error?.message || "Something went wrong. Please try again.";
}

export const authApi = {
  login: (payload) => api.post("/auth/login", payload),
  me: () => api.get("/auth/me")
};

export const catalogApi = {
  getCategories: () => api.get("/categories"),
  createCategory: (payload) => api.post("/categories", payload),
  updateCategory: (id, payload) => api.put(`/categories/${id}`, payload),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
  getSkills: (params) => api.get("/skills", { params }),
  createSkill: (payload) => api.post("/skills", payload),
  updateSkill: (id, payload) => api.put(`/skills/${id}`, payload),
  deleteSkill: (id) => api.delete(`/skills/${id}`)
};

export const adminApi = {
  getStats: () => api.get("/admin/stats"),
  listUsers: (params) => api.get("/admin/users", { params }),
  updateUserStatus: (id, payload) => api.patch(`/admin/users/${id}/status`, payload),
  listSwaps: (params) => api.get("/admin/swaps", { params }),
  moderateSwap: (id, payload) => api.patch(`/admin/swaps/${id}`, payload),
  listNotes: () => api.get("/admin/notes"),
  downloadNote: (id) => api.get(`/notes/${id}/download`, { responseType: "blob" }),
  removeNote: (id) => api.delete(`/admin/notes/${id}`),
  importSkillsCsv: (formData) =>
    api.post("/admin/skills/import", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    }),
  listSkillRequests: (params) => api.get("/admin/skill-requests", { params }),
  approveSkillRequest: (id, payload) => api.patch(`/admin/skill-requests/${id}/approve`, payload),
  rejectSkillRequest: (id, payload) => api.patch(`/admin/skill-requests/${id}/reject`, payload)
};

export const resourceApi = {
  list: (params) => api.get("/resources", { params: { includeUnpublished: "true", limit: 100, ...params } }),
  preview: (id) => api.get(`/resources/${id}/download`, { params: { preview: "true" }, responseType: "blob" }),
  download: (id) => api.get(`/resources/${id}/download`, { responseType: "blob" }),
  create: (formData) =>
    api.post("/resources", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    }),
  update: (id, payload, isMultipart = false) =>
    api.put(`/resources/${id}`, payload, isMultipart ? { headers: { "Content-Type": "multipart/form-data" } } : undefined),
  remove: (id) => api.delete(`/resources/${id}`)
};

export default api;
