import { io } from 'socket.io-client';

let socket = null;
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || '/';

export function connectSocket() {
  if (socket?.connected) return socket;
  const token = localStorage.getItem('roadsos_police_token');
  if (!token) return null;

  socket = io(SOCKET_URL, { 
    auth: { token }, 
    transports: ['websocket'],
    reconnection: true
  });

  socket.on('connect', () => console.log('🟢 Police Command Terminal Online'));
  
  return socket;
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

export function disconnectSocket() {
  if (socket) { socket.disconnect(); socket = null; }
}
