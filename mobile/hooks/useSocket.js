import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { Config } from '../constants/config';
import { getToken } from '../services/cache';

export function useSocket() {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    async function init() {
      const token = await getToken();
      if (!token) return;

      const socket = io(Config.API_URL, {
        auth: { token },
        transports: ['websocket'],
      });

      socket.on('connect', () => {
        setConnected(true);
        console.log('🔌 Socket connected');
      });

      socket.on('disconnect', () => {
        setConnected(false);
        console.log('🔌 Socket disconnected');
      });

      socket.on('connect_error', (err) => {
        console.error('🔌 Socket error:', err.message);
      });

      socketRef.current = socket;
    }

    init();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const emit = (event, data) => {
    if (socketRef.current && connected) {
      socketRef.current.emit(event, data);
    }
  };

  const on = (event, callback) => {
    if (socketRef.current) {
      socketRef.current.on(event, callback);
    }
    return () => {
      if (socketRef.current) {
        socketRef.current.off(event, callback);
      }
    };
  };

  return { socket: socketRef.current, connected, emit, on };
}
