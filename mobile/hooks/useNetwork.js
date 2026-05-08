import { useState, useEffect, useRef } from 'react';
import NetInfo from '@react-native-community/netinfo';

/**
 * Monitors network connectivity and provides online/offline state.
 * Falls back gracefully if NetInfo is unavailable (web, older Expo).
 */
export function useNetwork() {
  const [isConnected, setIsConnected] = useState(true);
  const [connectionType, setConnectionType] = useState('unknown');
  const prevConnected = useRef(true);
  const [justReconnected, setJustReconnected] = useState(false);

  useEffect(() => {
    let unsubscribe;

    try {
      unsubscribe = NetInfo.addEventListener((state) => {
        const connected = state.isConnected ?? true;
        setIsConnected(connected);
        setConnectionType(state.type || 'unknown');

        // Detect reconnection
        if (connected && !prevConnected.current) {
          setJustReconnected(true);
          setTimeout(() => setJustReconnected(false), 5000);
        }
        prevConnected.current = connected;
      });
    } catch {
      // NetInfo not available, assume online
      setIsConnected(true);
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  return { isConnected, connectionType, justReconnected };
}
