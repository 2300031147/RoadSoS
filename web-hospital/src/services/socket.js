import { io } from 'socket.io-client';

let socket = null;

// Use environment variable for the socket URL, fallback to current domain
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || '/';

export function connectSocket() {
  if (socket?.connected) return socket;
  const token = localStorage.getItem('roadsos_hosp_token');
  if (!token) return null;

  socket = io(SOCKET_URL, { 
    auth: { token }, 
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 10
  });

  socket.on('connect', () => console.log('🟢 Hospital Terminal Linked to Command Center'));
  socket.on('disconnect', () => console.log('🔴 Link Severed - Reconnecting...'));

  return socket;
}

export function registerService(serviceId) {
  if (socket?.connected) socket.emit('register:service', serviceId);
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

export function onVitalsUpdate(callback) {
  if (!socket) return () => {};
  socket.on('vitals:update', callback);
  return () => socket.off('vitals:update', callback);
}

export function disconnectSocket() {
  if (socket) { socket.disconnect(); socket = null; }
}
