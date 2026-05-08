import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageKeys, Config } from '../constants/config';

// ── Services Cache ────────────────────────────

export async function cacheServices(services) {
  try {
    await AsyncStorage.setItem(StorageKeys.SERVICES_CACHE, JSON.stringify({
      data: services,
      timestamp: Date.now(),
    }));
  } catch (e) {
    console.warn('Cache write (services) failed:', e.message);
  }
}

export async function getCachedServices() {
  try {
    const raw = await AsyncStorage.getItem(StorageKeys.SERVICES_CACHE);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.timestamp > Config.CACHE_TTL) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

// ── Profile Cache ─────────────────────────────

export async function cacheProfile(profile) {
  try {
    await AsyncStorage.setItem(StorageKeys.PROFILE_CACHE, JSON.stringify(profile));
  } catch (e) {
    console.warn('Cache write (profile) failed:', e.message);
  }
}

export async function getCachedProfile() {
  try {
    const raw = await AsyncStorage.getItem(StorageKeys.PROFILE_CACHE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// ── Active Incident Cache ─────────────────────

export async function cacheActiveIncident(incident) {
  try {
    await AsyncStorage.setItem(StorageKeys.ACTIVE_INCIDENT, JSON.stringify(incident));
  } catch (e) {
    console.warn('Cache write (incident) failed:', e.message);
  }
}

export async function getCachedActiveIncident() {
  try {
    const raw = await AsyncStorage.getItem(StorageKeys.ACTIVE_INCIDENT);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function clearActiveIncident() {
  try {
    await AsyncStorage.removeItem(StorageKeys.ACTIVE_INCIDENT);
  } catch (e) {
    console.warn('Cache clear (incident) failed:', e.message);
  }
}

// ── Settings ──────────────────────────────────

export async function saveSettings(settings) {
  try {
    await AsyncStorage.setItem(StorageKeys.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.warn('Settings save failed:', e.message);
  }
}

export async function getSettings() {
  try {
    const raw = await AsyncStorage.getItem(StorageKeys.SETTINGS);
    return raw ? JSON.parse(raw) : getDefaultSettings();
  } catch {
    return getDefaultSettings();
  }
}

function getDefaultSettings() {
  return {
    searchRadius: Config.DEFAULT_RADIUS,
    autoShareLocation: true,
    notificationsEnabled: true,
    hapticFeedback: true,
    darkMode: true, // always dark
  };
}

// ── Onboarding ────────────────────────────────

export async function hasOnboarded() {
  const val = await AsyncStorage.getItem(StorageKeys.ONBOARDED);
  return val === 'true';
}

export async function markOnboarded() {
  await AsyncStorage.setItem(StorageKeys.ONBOARDED, 'true');
}

// ── Clear All ─────────────────────────────────

export async function clearAllCache() {
  const keys = Object.values(StorageKeys);
  await AsyncStorage.multiRemove(keys);
}
