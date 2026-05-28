const API_BASE = "";

async function request<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const token = localStorage.getItem("token");

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options?.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || data.details || "请求失败");
  }

  return data;
}

export const api = {
  auth: {
    register: (data: { email: string; password: string; name: string; phone?: string }) =>
      request("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    login: (data: { email: string; password: string }) =>
      request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  supplier: {
    getProfile: () => request("/api/supplier/profile", { method: "GET" }),
    updateProfile: (data: Record<string, unknown>) =>
      request("/api/supplier/profile", {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    getQualifications: () => request("/api/supplier/qualifications", { method: "GET" }),
    uploadQualification: (data: { fileName: string; fileType: string; fileSize?: number }) =>
      request("/api/supplier/qualifications", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    deleteQualification: (fileId: string) =>
      request(`/api/supplier/qualifications?id=${fileId}`, { method: "DELETE" }),
    submitApplication: () =>
      request("/api/supplier/submit", { method: "POST" }),
    getApplication: () => request("/api/supplier/application", { method: "GET" }),
  },

  review: {
    getPending: () => request("/api/review/pending", { method: "GET" }),
    approve: (applicationId: string, comment?: string) =>
      request(`/api/review/${applicationId}/approve`, {
        method: "POST",
        body: JSON.stringify({ comment }),
      }),
    reject: (applicationId: string, comment?: string) =>
      request(`/api/review/${applicationId}/reject`, {
        method: "POST",
        body: JSON.stringify({ comment }),
      }),
  },

  rating: {
    submit: (supplierId: string, data: { score: number; comment?: string }) =>
      request(`/api/rating/${supplierId}`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  admin: {
    getBlacklist: () => request("/api/admin/blacklist", { method: "GET" }),
    addToBlacklist: (data: { unifiedSocialCreditCode: string; companyName?: string; reason: string }) =>
      request("/api/admin/blacklist", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    removeFromBlacklist: (recordId: string) =>
      request(`/api/admin/blacklist?id=${recordId}`, { method: "DELETE" }),
  },

  suppliers: {
    getAll: () => request("/api/suppliers", { method: "GET" }),
    getById: (id: string) => request(`/api/suppliers/${id}`, { method: "GET" }),
  },

  blacklist: {
    check: (creditCode: string) =>
      request(`/api/blacklist/check?creditCode=${encodeURIComponent(creditCode)}`, { method: "GET" }),
  },
};
