import { io } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Config, StorageKeys } from '../constants/config';

let socket = null;
let reconnectTimer = null;

export async function connectSocket() {
  if (socket?.connected) return socket;

  const token = await AsyncStorage.getItem(StorageKeys.TOKEN);
  if (!token) return null;

  socket = io(Config.SOCKET_URL, {
    auth: { token },
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 15,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
    timeout: 10000,
  });

  socket.on('connect', () => {
    console.log('🔌 Socket connected:', socket.id);
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  });

  socket.on('disconnect', (reason) => {
    console.log('🔌 Socket disconnected:', reason);
  });

  socket.on('connect_error', (err) => {
    console.warn('Socket connection error:', err.message);
  });

  return socket;
}

export function getSocket() {
  return socket;
}

export function isConnected() {
  return socket?.connected || false;
}

export function joinIncident(incidentId) {
  if (socket?.connected) {
    socket.emit('join:incident', incidentId);
    console.log(`📡 Joined incident room: ${incidentId}`);
  }
}

export function leaveIncident(incidentId) {
  if (socket?.connected) {
    socket.emit('leave:incident', incidentId);
  }
}

export function pushLocation(data) {
  if (socket?.connected) {
    socket.emit('location:push', data);
  }
}

// ── Event listeners with cleanup ──────────────

export function onIncidentUpdate(callback) {
  if (!socket) return () => {};
  socket.on('incident:update', callback);
  return () => socket.off('incident:update', callback);
}

export function onIncidentNew(callback) {
  if (!socket) return () => {};
  socket.on('incident:new', callback);
  return () => socket.off('incident:new', callback);
}

export function onLocationUpdate(callback) {
  if (!socket) return () => {};
  socket.on('location:update', callback);
  return () => socket.off('location:update', callback);
}

export function onResponderUpdate(callback) {
  if (!socket) return () => {};
  socket.on('responder:update', callback);
  return () => socket.off('responder:update', callback);
}

export function disconnectSocket() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}
