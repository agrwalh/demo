const API_BASE = "http://localhost:8080/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ message: "Something went wrong" }));
    const fieldErrors = error.errors
      ? Object.values(error.errors).filter(Boolean).join(". ")
      : "";
    const message = fieldErrors || error.message || "Request failed";
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json().catch(() => null);
}

const query = (params = {}) =>
  new URLSearchParams(
    Object.entries(params).filter(
      ([, v]) => v !== "" && v !== null && v !== undefined,
    ),
  );

export const api = {
  meta: () => request("/meta"),
  claims: (params = {}) => request(`/claims?${query(params)}`),
  createClaim: (data) =>
    request("/claims", { method: "POST", body: JSON.stringify(data) }),
  approveClaim: (id, reviewRemark) =>
    request(`/claims/${id}/approve`, {
      method: "PUT",
      body: JSON.stringify({ reviewRemark }),
    }),
  rejectClaim: (id, reviewRemark) =>
    request(`/claims/${id}/reject`, {
      method: "PUT",
      body: JSON.stringify({ reviewRemark }),
    }),
  budgets: () => request("/budgets"),
  createBudget: (data) =>
    request("/budgets", { method: "POST", body: JSON.stringify(data) }),
  updateBudget: (id, data) =>
    request(`/budgets/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteBudget: (id) => request(`/budgets/${id}`, { method: "DELETE" }),
  summary: (params) => request(`/summary?${query(params)}`),
};
