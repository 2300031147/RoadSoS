import AsyncStorage from '@react-native-async-storage/async-storage';
import { Config, StorageKeys } from '../constants/config';

const API_BASE = Config.API_BASE;

async function getToken() {
  return await AsyncStorage.getItem(StorageKeys.TOKEN);
}

/**
 * Core fetch wrapper with auth, error handling, and timeout.
 */
export async function request(path, options = {}) {
  const token = await getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    const data = await res.json();

    if (!res.ok) {
      const error = new Error(data.error || `Request failed (${res.status})`);
      error.status = res.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('Request timed out. Check your connection.');
    }
    throw error;
  }
}

// ── Auth ──────────────────────────────────────
export const authApi = {
  register: (data) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (phone, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ phone, password }) }),
};

// ── User ──────────────────────────────────────
export const userApi = {
  getProfile: () => request('/user/profile'),
  updateProfile: (data) =>
    request('/user/profile', { method: 'PUT', body: JSON.stringify(data) }),
};

// ── Services ──────────────────────────────────
export const serviceApi = {
  getNearby: (lat, lng, radius = Config.DEFAULT_RADIUS, type = null) => {
    let url = `/services/nearby?lat=${lat}&lng=${lng}&radius=${radius}`;
    if (type) url += `&type=${type}`;
    return request(url);
  },
  getAll: (page = 1, limit = 50) =>
    request(`/services?page=${page}&limit=${limit}`),
};

// ── Incidents / SOS ───────────────────────────
export const incidentApi = {
  triggerSOS: (lat, lng, notes = '') =>
    request('/incidents/sos', { method: 'POST', body: JSON.stringify({ lat, lng, notes }) }),
  getIncident: (id) =>
    request(`/incidents/${id}`),
  getHistory: (page = 1, limit = 20) =>
    request(`/incidents/history?page=${page}&limit=${limit}`),
  updateStatus: (id, status) =>
    request(`/incidents/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  postLocation: (id, serviceId, lat, lng) =>
    request(`/incidents/${id}/location`, {
      method: 'POST',
      body: JSON.stringify({ serviceId, lat, lng }),
    }),
  updateResponderStatus: (incidentId, responderId, status) =>
    request(`/incidents/${incidentId}/responder/${responderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};

export default request;
