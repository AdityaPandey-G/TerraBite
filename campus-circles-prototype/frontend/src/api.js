const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

export const api = {
  getMenu: () => request("/menu"),
  getGroups: () => request("/groups"),
  createGroup: (body) => request("/groups", { method: "POST", body: JSON.stringify(body) }),
  joinGroup: (body) => request("/groups/join", { method: "POST", body: JSON.stringify(body) }),
  getCart: (groupId) => request(`/groups/${groupId}/cart`),
  updateCart: (groupId, body) => request(`/groups/${groupId}/cart`, { method: "PATCH", body: JSON.stringify(body) }),
  placeOrder: (groupId) => request(`/orders/group/${groupId}`, { method: "POST" }),
  placeBulkOrder: (body) => request("/bulk-orders", { method: "POST", body: JSON.stringify(body) })
};
