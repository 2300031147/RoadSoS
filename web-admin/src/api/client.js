const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('roadsos_admin_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// Auth
export const authApi = {
  login: (phone, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ phone, password }) }),
};

// Admin endpoints
export const adminApi = {
  getIncidents: (params = '') => request(`/admin/incidents${params}`),
  getServices: () => request('/admin/services'),
  createService: (data) => request('/admin/services', { method: 'POST', body: JSON.stringify(data) }),
  updateService: (id, data) => request(`/admin/services/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteService: (id) => request(`/admin/services/${id}`, { method: 'DELETE' }),
  getAnalytics: () => request('/admin/analytics'),
  dispatch: (data) => request('/admin/dispatch', { method: 'POST', body: JSON.stringify(data) }),
  updateIncidentStatus: (id, status) => request(`/incidents/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

export default request;
