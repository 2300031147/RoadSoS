import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { StorageKeys } from '../../constants/config';
import { onIncidentNew, pushLocation, disconnectSocket } from '../../services/socket';

export default function Dashboard() {
  const [isOnline, setIsOnline] = useState(false);
  const [user, setUser] = useState(null);
  const [incomingSOS, setIncomingSOS] = useState(null);
  const router = useRouter();

  useEffect(() => {
    AsyncStorage.getItem(StorageKeys.USER).then(u => setUser(JSON.parse(u)));

    const unsub = onIncidentNew((data) => {
      if (isOnline) {
        setIncomingSOS(data);
        // Play loud sound in real life here
      }
    });
    return () => unsub();
  }, [isOnline]);

  // Simulate background tracking while online
  useEffect(() => {
    let watchId;
    if (isOnline && user?.serviceId) {
      Location.requestForegroundPermissionsAsync().then(({ status }) => {
        if (status === 'granted') {
          Location.watchPositionAsync(
            { accuracy: Location.Accuracy.High, distanceInterval: 10, timeInterval: 5000 },
            (loc) => {
              // Send idle location to backend
              pushLocation(null, user.serviceId, loc.coords.latitude, loc.coords.longitude);
            }
          ).then(w => (watchId = w));
        }
      });
    }
    return () => {
      if (watchId) watchId.remove();
    };
  }, [isOnline, user?.serviceId]);

  function acceptSOS() {
    // Navigate to active incident screen
    AsyncStorage.setItem(StorageKeys.ACTIVE_INCIDENT, JSON.stringify(incomingSOS));
    setIncomingSOS(null);
    router.push('/(driver)/incident');
  }

  function handleLogout() {
    AsyncStorage.clear();
    disconnectSocket();
    router.replace('/');
  }

  return (
    <View style={s.container}>
      <View style={s.header}>
        <View>
          <Text style={s.greeting}>Hello, {user?.name}</Text>
          <Text style={s.serviceName}>{user?.service?.name || 'Emergency Responder'}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={s.logoutBtn}>
          <Text style={s.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={s.main}>
        <TouchableOpacity
          style={[s.toggleBtn, isOnline ? s.online : s.offline]}
          onPress={() => setIsOnline(!isOnline)}
        >
          <View style={s.innerCircle}>
            <Text style={s.toggleText}>{isOnline ? 'ONLINE' : 'OFFLINE'}</Text>
            <Text style={s.subToggleText}>{isOnline ? 'TAP TO STOP' : 'TAP TO START'}</Text>
          </View>
        </TouchableOpacity>

        <View style={s.statusCard}>
          <View style={[s.statusDot, { backgroundColor: isOnline ? '#22c55e' : '#64748b' }]} />
          <Text style={s.statusText}>
            {isOnline ? 'Receiving emergency dispatches' : 'Offline - Not visible to dispatchers'}
          </Text>
        </View>
      </View>

      {incomingSOS && (
        <View style={s.alertBox}>
          <View style={s.alertHeader}>
            <Text style={s.alertTitle}>🚨 EMERGENCY SOS</Text>
            <Text style={s.alertDistance}>~2.5 km away</Text>
          </View>
          <Text style={s.alertNotes}>Medical emergency reported at coordinates. Immediate response required.</Text>
          <TouchableOpacity style={s.acceptBtn} onPress={acceptSOS}>
            <Text style={s.acceptText}>ACCEPT & DISPATCH</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#0f172a' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 40, marginBottom: 40 },
  greeting: { fontSize: 24, color: '#fff', fontWeight: 'bold' },
  serviceName: { fontSize: 14, color: '#94a3b8', marginTop: 4 },
  logoutBtn: { padding: 8 },
  logout: { color: '#ef4444', fontSize: 14, fontWeight: 'bold' },
  main: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  toggleBtn: { width: 280, height: 280, borderRadius: 140, justifyContent: 'center', alignItems: 'center', borderWidth: 2 },
  innerCircle: { width: 240, height: 240, borderRadius: 120, justifyContent: 'center', alignItems: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  online: { backgroundColor: 'rgba(34,197,94,0.1)', borderColor: '#22c55e' },
  offline: { backgroundColor: 'rgba(100,116,139,0.1)', borderColor: '#64748b' },
  toggleText: { fontSize: 32, fontWeight: 'bold', color: '#fff', letterSpacing: 2 },
  subToggleText: { fontSize: 12, color: '#94a3b8', marginTop: 8, fontWeight: 'bold' },
  statusCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e293b', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 30, marginTop: 40, borderWidth: 1, borderColor: '#334155' },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
  statusText: { color: '#94a3b8', fontSize: 14, fontWeight: 'medium' },
  alertBox: { position: 'absolute', bottom: 30, left: 20, right: 20, backgroundColor: '#ef4444', padding: 24, borderRadius: 24, shadowColor: '#ef4444', shadowOpacity: 0.5, shadowRadius: 20, elevation: 10 },
  alertHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  alertTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  alertDistance: { color: '#fee2e2', fontSize: 14, fontWeight: 'bold', backgroundColor: 'rgba(0,0,0,0.2)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  alertNotes: { color: '#fee2e2', fontSize: 14, marginBottom: 20, lineHeight: 20 },
  acceptBtn: { backgroundColor: '#fff', padding: 18, borderRadius: 16, alignItems: 'center' },
  acceptText: { color: '#ef4444', fontWeight: 'bold', fontSize: 18 },
});
