import { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi, userApi } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';
import { cacheProfile, clearAllCache } from '../services/cache';
import { StorageKeys } from '../constants/config';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  async function loadStoredAuth() {
    try {
      const [storedToken, storedUser] = await AsyncStorage.multiGet([
        StorageKeys.TOKEN,
        StorageKeys.USER,
      ]);

      if (storedToken[1] && storedUser[1]) {
        setToken(storedToken[1]);
        setUser(JSON.parse(storedUser[1]));
        connectSocket();
      }
    } catch (e) {
      console.warn('Auth load failed:', e.message);
    } finally {
      setLoading(false);
    }
  }

  async function login(phone, password) {
    const data = await authApi.login(phone, password);
    await persistAuth(data.token, data.user);
    connectSocket();
    return data;
  }

  async function register(formData) {
    const data = await authApi.register(formData);
    await persistAuth(data.token, data.user);
    connectSocket();
    return data;
  }

  async function persistAuth(newToken, newUser) {
    await AsyncStorage.multiSet([
      [StorageKeys.TOKEN, newToken],
      [StorageKeys.USER, JSON.stringify(newUser)],
    ]);
    setToken(newToken);
    setUser(newUser);
  }

  async function logout() {
    disconnectSocket();
    await clearAllCache();
    await AsyncStorage.multiRemove([StorageKeys.TOKEN, StorageKeys.USER]);
    setToken(null);
    setUser(null);
  }

  async function refreshProfile() {
    try {
      const data = await userApi.getProfile();
      setUser(data.user);
      await AsyncStorage.setItem(StorageKeys.USER, JSON.stringify(data.user));
      cacheProfile(data.user);
    } catch (e) {
      console.warn('Profile refresh failed:', e.message);
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      register,
      logout,
      refreshProfile,
      isAuthenticated: !!token,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
