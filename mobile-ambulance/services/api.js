import AsyncStorage from '@react-native-async-storage/async-storage';
import { Config, StorageKeys } from '../constants/config';

const API_BASE = Config.API_BASE;

export async function request(path, options = {}) {
  const token = await AsyncStorage.getItem(StorageKeys.TOKEN);
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export const authApi = {
  login: (phone, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ phone, password }) }),
};

export const incidentApi = {
  getIncident: (id) => request(`/incidents/${id}`),
  updateResponderStatus: (incidentId, responderId, status) =>
    request(`/incidents/${incidentId}/responder/${responderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  updateVitals: (incidentId, vitals) =>
    request(`/incidents/${incidentId}/vitals`, {
      method: 'POST',
      body: JSON.stringify(vitals),
    }),
};
