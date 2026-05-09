import { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Dimensions } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { StorageKeys } from '../../constants/config';
import { incidentApi } from '../../services/api';
import { pushLocation, pushVitals } from '../../services/socket';

const { height } = Dimensions.get('window');

export default function ActiveIncidentScreen() {
  const [incident, setIncident] = useState(null);
  const [user, setUser] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [vitals, setVitals] = useState({ heartRate: '', bloodPressureSys: '', bloodPressureDia: '', oxygenLevel: '', consciousness: 'Alert', traumaDetails: '' });
  const [status, setStatus] = useState('en_route'); // en_route -> arrived
  const [responderId, setResponderId] = useState(null);
  const router = useRouter();
  const mapRef = useRef(null);

  useEffect(() => {
    async function loadData() {
      const incData = await AsyncStorage.getItem(StorageKeys.ACTIVE_INCIDENT);
      const userData = await AsyncStorage.getItem(StorageKeys.USER);
      
      if (incData && userData) {
        const inc = JSON.parse(incData);
        const u = JSON.parse(userData);
        setIncident(inc);
        setUser(u);

        // Find our responder ID
        const ourResponder = inc.responders?.find(r => r.serviceId === u.serviceId);
        if (ourResponder) {
          setResponderId(ourResponder.id);
          setStatus(ourResponder.status || 'en_route');
        }
      }
    }
    loadData();
  }, []);

  // Real-time tracking
  useEffect(() => {
    let watchId;
    if (incident && user?.serviceId && status !== 'hospital') {
      Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 5, timeInterval: 3000 },
        (loc) => {
          setDriverLocation(loc.coords);
          pushLocation(incident.id, user.serviceId, loc.coords.latitude, loc.coords.longitude);
        }
      ).then(w => (watchId = w));
    }
    return () => {
      if (watchId) watchId.remove();
    };
  }, [incident, user?.serviceId, status]);

  async function updateStatus(newStatus) {
    try {
      if (responderId) {
        await incidentApi.updateResponderStatus(incident.id, responderId, newStatus);
      }
      setStatus(newStatus);
    } catch (e) {
      Alert.alert('Status Error', e.message);
    }
  }

  async function syncVitals() {
    if (!vitals.heartRate && !vitals.oxygenLevel) {
      Alert.alert('Missing Data', 'Please enter at least some vital signs.');
      return;
    }
    try {
      const payload = {
        heartRate: parseInt(vitals.heartRate) || null,
        bloodPressureSys: parseInt(vitals.bloodPressureSys) || null,
        bloodPressureDia: parseInt(vitals.bloodPressureDia) || null,
        oxygenLevel: parseInt(vitals.oxygenLevel) || null,
        consciousness: vitals.consciousness,
        traumaDetails: vitals.traumaDetails,
      };
      await incidentApi.updateVitals(incident.id, payload);
      pushVitals(incident.id, payload);
      Alert.alert('✅ Success', 'Patient data synced to hospital terminal.');
    } catch (err) {
      Alert.alert('Sync Failed', err.message);
    }
  }

  function finishIncident() {
    Alert.alert('Finish Dispatch', 'Are you sure the patient has been safely handed over?', [
      { text: 'No' },
      { text: 'Yes, Handed Over', style: 'destructive', onPress: () => {
        AsyncStorage.removeItem(StorageKeys.ACTIVE_INCIDENT);
        router.back();
      }}
    ]);
  }

  if (!incident) return null;

  return (
    <View style={s.container}>
      {/* Mini Map */}
      <View style={s.mapContainer}>
        <MapView
          ref={mapRef}
          style={s.map}
          initialRegion={{
            latitude: Number(incident.lat),
            longitude: Number(incident.lng),
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          }}
          userInterfaceStyle="dark"
        >
          <Marker 
            coordinate={{ latitude: Number(incident.lat), longitude: Number(incident.lng) }} 
            title="Victim" 
            pinColor="#ef4444" 
          />
          {driverLocation && (
            <Marker 
              coordinate={{ latitude: driverLocation.latitude, longitude: driverLocation.longitude }} 
              title="You" 
              pinColor="#3b82f6" 
            />
          )}
        </MapView>
      </View>

      <ScrollView style={s.content} contentContainerStyle={{ paddingBottom: 60 }}>
        <View style={s.headerRow}>
          <Text style={s.header}>Dispatch #{incident.id}</Text>
          <View style={[s.badge, { backgroundColor: status === 'arrived' ? '#065f46' : '#1e3a8a' }]}>
            <Text style={s.badgeText}>{status.toUpperCase().replace('_', ' ')}</Text>
          </View>
        </View>
        
        <View style={s.card}>
          <Text style={s.label}>Destination (Victim Coordinates)</Text>
          <Text style={s.value}>{Number(incident.lat).toFixed(6)}, {Number(incident.lng).toFixed(6)}</Text>
          {incident.notes && <Text style={s.notes}>📝 {incident.notes}</Text>}
        </View>

        <View style={s.statusRow}>
          <TouchableOpacity 
            style={[s.btn, status === 'en_route' && s.btnActive]} 
            onPress={() => updateStatus('en_route')}
          >
            <Text style={s.btnText}>🚗 EN ROUTE</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[s.btn, status === 'arrived' && s.btnActive]} 
            onPress={() => updateStatus('arrived')}
          >
            <Text style={s.btnText}>📍 AT SCENE</Text>
          </TouchableOpacity>
        </View>

        {status === 'arrived' && (
          <View style={s.vitalsBox}>
            <Text style={s.vitalsTitle}>📋 Paramedic Vitals Form</Text>
            
            <View style={s.row}>
              <View style={s.inputWrap}>
                <Text style={s.inputLabel}>Heart Rate</Text>
                <TextInput style={s.input} placeholder="BPM" placeholderTextColor="#64748b" keyboardType="numeric" value={vitals.heartRate} onChangeText={(t) => setVitals({...vitals, heartRate: t})} />
              </View>
              <View style={s.inputWrap}>
                <Text style={s.inputLabel}>SpO2</Text>
                <TextInput style={s.input} placeholder="%" placeholderTextColor="#64748b" keyboardType="numeric" value={vitals.oxygenLevel} onChangeText={(t) => setVitals({...vitals, oxygenLevel: t})} />
              </View>
            </View>
            
            <View style={s.row}>
              <View style={s.inputWrap}>
                <Text style={s.inputLabel}>Systolic BP</Text>
                <TextInput style={s.input} placeholder="120" placeholderTextColor="#64748b" keyboardType="numeric" value={vitals.bloodPressureSys} onChangeText={(t) => setVitals({...vitals, bloodPressureSys: t})} />
              </View>
              <View style={s.inputWrap}>
                <Text style={s.inputLabel}>Diastolic BP</Text>
                <TextInput style={s.input} placeholder="80" placeholderTextColor="#64748b" keyboardType="numeric" value={vitals.bloodPressureDia} onChangeText={(t) => setVitals({...vitals, bloodPressureDia: t})} />
              </View>
            </View>

            <Text style={s.inputLabel}>Consciousness</Text>
            <TextInput style={s.input} placeholder="Alert, Drowsy, Unresponsive" placeholderTextColor="#64748b" value={vitals.consciousness} onChangeText={(t) => setVitals({...vitals, consciousness: t})} />
            
            <Text style={s.inputLabel}>Trauma / Patient Notes</Text>
            <TextInput style={[s.input, { height: 80, textAlignVertical: 'top' }]} placeholder="Injury description, allergies..." placeholderTextColor="#64748b" multiline value={vitals.traumaDetails} onChangeText={(t) => setVitals({...vitals, traumaDetails: t})} />

            <TouchableOpacity style={s.syncBtn} onPress={syncVitals}>
              <Text style={s.syncText}>SYNC TO HOSPITAL TERMINAL</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity style={s.finishBtn} onPress={finishIncident}>
          <Text style={s.finishText}>COMPLETE DISPATCH</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  mapContainer: { height: height * 0.3, width: '100%' },
  map: { flex: 1 },
  content: { flex: 1, padding: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  header: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 6 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  card: { backgroundColor: '#1e293b', padding: 16, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: '#334155' },
  label: { color: '#94a3b8', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 4 },
  value: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  notes: { color: '#38bdf8', fontSize: 14, marginTop: 8, fontStyle: 'italic' },
  statusRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  btn: { flex: 1, backgroundColor: '#1e293b', padding: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  btnActive: { backgroundColor: '#2563eb', borderColor: '#60a5fa' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  vitalsBox: { backgroundColor: '#1e293b', padding: 20, borderRadius: 12, marginBottom: 24, borderWidth: 1, borderColor: '#334155' },
  vitalsTitle: { color: '#10b981', fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
  row: { flexDirection: 'row', gap: 12, marginBottom: 4 },
  inputWrap: { flex: 1 },
  inputLabel: { color: '#94a3b8', fontSize: 12, marginBottom: 6, marginLeft: 2 },
  input: { backgroundColor: '#0f172a', color: '#fff', padding: 12, borderRadius: 8, fontSize: 16, marginBottom: 16, borderWidth: 1, borderColor: '#334155' },
  syncBtn: { backgroundColor: '#10b981', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 10, shadowColor: '#10b981', shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  syncText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  finishBtn: { backgroundColor: 'transparent', padding: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#ef4444' },
  finishText: { color: '#ef4444', fontWeight: 'bold' },
});
