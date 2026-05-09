import { io } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Config, StorageKeys } from '../constants/config';

let socket = null;

export async function connectSocket() {
  if (socket?.connected) return socket;

  const token = await AsyncStorage.getItem(StorageKeys.TOKEN);
  if (!token) return null;

  socket = io(Config.SOCKET_URL, {
    auth: { token },
    transports: ['websocket'],
  });

  socket.on('connect', () => {
    console.log('🔌 Ambulance Socket connected:', socket.id);
  });

  return socket;
}

export function pushLocation(incidentId, serviceId, lat, lng) {
  if (socket?.connected) {
    socket.emit('location:push', { incidentId, serviceId, lat, lng });
  }
}

export function pushVitals(incidentId, vitals) {
  if (socket?.connected) {
    socket.emit('vitals:update', { incidentId, vitals });
  }
}

export function onIncidentNew(callback) {
  if (!socket) return () => {};
  socket.on('incident:new', callback);
  return () => socket.off('incident:new', callback);
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
