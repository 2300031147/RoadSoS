import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { incidentApi } from '../../services/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import StatusBadge from '../../components/StatusBadge';

export default function DriverDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  // Fetch active assignment
  const { data: incident, refetch } = useQuery({
    queryKey: ['active-assignment'],
    queryFn: async () => {
      const res = await incidentApi.getHistory(1, 1); // Simplification: get latest
      const latest = res.incidents[0];
      if (latest && (latest.status === 'active' || latest.status === 'open')) {
        return latest;
      }
      return null;
    }
  });

  const updateStatus = useMutation({
    mutationFn: ({ incidentId, responderId, status }) => 
      incidentApi.updateResponderStatus(incidentId, responderId, status),
    onSuccess: () => {
      queryClient.invalidateQueries(['active-assignment']);
      Alert.alert('Status Updated', 'Dispatch has been notified.');
    }
  });

  const myResponder = incident?.responders?.find(r => r.serviceId === user?.serviceId);

  if (!incident) {
    return (
      <View style={s.container}>
        <View style={s.idleContainer}>
          <Text style={s.idleEmoji}>😴</Text>
          <Text style={s.idleTitle}>No Active Dispatch</Text>
          <Text style={s.idleSubtitle}>You are currently on standby. We will notify you of incoming emergencies.</Text>
          <TouchableOpacity style={s.refreshBtn} onPress={() => refetch()}>
            <Text style={s.refreshBtnText}>CHECK FOR ALERTS</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={s.container} contentContainerStyle={s.scroll}>
      {/* Critical Alert Header */}
      <View style={s.alertCard}>
        <View style={s.alertHeader}>
          <Text style={s.alertBadge}>CRITICAL INCIDENT</Text>
          <Text style={s.alertTime}>{new Date(incident.createdAt).toLocaleTimeString()}</Text>
        </View>
        <Text style={s.alertTitle}>Cardiac Arrest - Sector 14</Text>
        <Text style={s.alertAddress}>142 Baker St, Near Metro Pillar 84</Text>
        
        <View style={s.alertActions}>
          <TouchableOpacity style={s.acceptBtn} onPress={() => updateStatus.mutate({ incidentId: incident.id, responderId: myResponder?.id, status: 'en_route' })}>
            <Text style={s.btnText}>ACCEPT DISPATCH</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.rejectBtn} onPress={() => Alert.alert('Unavailable', 'Dispatch will reassign.')}>
            <Text style={s.rejectText}>REJECT</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Navigation Card */}
      <View style={s.navCard}>
        <View style={s.navItem}>
          <Text style={s.navLabel}>DISTANCE</Text>
          <Text style={s.navValue}>2.4 MI</Text>
        </View>
        <View style={s.navDivider} />
        <View style={s.navItem}>
          <Text style={s.navLabel}>ETA</Text>
          <Text style={s.navValue}>6 MIN</Text>
        </View>
      </View>

      {/* Live Vitals Card */}
      <View style={s.vitalsCard}>
        <Text style={s.sectionTitle}>PATIENT VITALS (LIVE)</Text>
        <View style={s.vitalsGrid}>
          <View style={s.vitalBox}>
            <Text style={s.vitalLabel}>HR</Text>
            <Text style={[s.vitalValue, { color: Colors.error }]}>112</Text>
            <Text style={s.vitalUnit}>BPM</Text>
          </View>
          <View style={s.vitalBox}>
            <Text style={s.vitalLabel}>SPO2</Text>
            <Text style={[s.vitalValue, { color: Colors.success }]}>94</Text>
            <Text style={s.vitalUnit}>%</Text>
          </View>
          <View style={s.vitalBox}>
            <Text style={s.vitalLabel}>BP</Text>
            <Text style={[s.vitalValue, { color: Colors.info }]}>130/85</Text>
            <Text style={s.vitalUnit}>SYS/DIA</Text>
          </View>
        </View>
      </View>

      {/* Status Toggle (Bottom) */}
      <View style={s.statusToggle}>
        {['dispatched', 'en_route', 'arrived'].map((status) => {
          const isActive = myResponder?.status === status;
          return (
            <TouchableOpacity 
              key={status} 
              style={[s.statusBtn, isActive && s.statusBtnActive]}
              onPress={() => updateStatus.mutate({ incidentId: incident.id, responderId: myResponder?.id, status })}
            >
              <Text style={[s.statusBtnText, isActive && s.statusBtnTextActive]}>
                {status.replace('_', ' ').toUpperCase()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  scroll: { padding: Spacing.lg, paddingBottom: 100 },
  idleContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, marginTop: 100 },
  idleEmoji: { fontSize: 80, marginBottom: 20 },
  idleTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.black, color: '#fff', marginBottom: 10 },
  idleSubtitle: { fontSize: FontSize.md, color: '#64748b', textAlign: 'center', lineHeight: 22 },
  refreshBtn: { marginTop: 40, backgroundColor: 'rgba(255,255,255,0.05)', paddingVertical: 15, paddingHorizontal: 30, borderRadius: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  refreshBtnText: { color: '#fff', fontWeight: FontWeight.bold, letterSpacing: 1 },

  alertCard: { backgroundColor: 'rgba(220, 38, 38, 0.1)', borderRadius: 24, padding: 24, borderWidth: 1, borderColor: 'rgba(220, 38, 38, 0.2)', marginBottom: 20 },
  alertHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  alertBadge: { backgroundColor: Colors.primary, color: '#fff', fontSize: 10, fontWeight: FontWeight.black, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  alertTime: { color: '#ef4444', fontWeight: FontWeight.bold, fontSize: 12 },
  alertTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.black, color: '#fff', marginBottom: 5 },
  alertAddress: { fontSize: FontSize.md, color: '#fca5a5', marginBottom: 25 },
  alertActions: { flexDirection: 'row', gap: 12 },
  acceptBtn: { flex: 2, backgroundColor: Colors.primary, padding: 18, borderRadius: 16, alignItems: 'center' },
  rejectBtn: { flex: 1, backgroundColor: 'rgba(255,255,255,0.05)', padding: 18, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  btnText: { color: '#fff', fontWeight: FontWeight.black, fontSize: 13, letterSpacing: 1 },
  rejectText: { color: '#64748b', fontWeight: FontWeight.bold },

  navCard: { flexDirection: 'row', backgroundColor: '#1e293b', borderRadius: 24, padding: 20, marginBottom: 20 },
  navItem: { flex: 1, alignItems: 'center' },
  navLabel: { fontSize: 10, color: '#94a3b8', fontWeight: FontWeight.black, letterSpacing: 1, marginBottom: 8 },
  navValue: { fontSize: FontSize.xxl, fontWeight: FontWeight.black, color: '#fff' },
  navDivider: { width: 1, height: '60%', backgroundColor: 'rgba(255,255,255,0.1)', alignSelf: 'center' },

  vitalsCard: { backgroundColor: '#0f172a', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  sectionTitle: { fontSize: 12, fontWeight: FontWeight.black, color: '#475569', letterSpacing: 2, marginBottom: 20 },
  vitalsGrid: { flexDirection: 'row', gap: 12 },
  vitalBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 20, padding: 15, alignItems: 'center' },
  vitalLabel: { fontSize: 10, fontWeight: FontWeight.black, color: '#64748b', marginBottom: 5 },
  vitalValue: { fontSize: FontSize.xl, fontWeight: FontWeight.black },
  vitalUnit: { fontSize: 10, color: '#475569', marginTop: 2, fontWeight: FontWeight.bold },

  statusToggle: { position: 'absolute', bottom: 30, left: 20, right: 20, backgroundColor: '#1e293b', borderRadius: 24, padding: 8, flexDirection: 'row', gap: 5 },
  statusBtn: { flex: 1, paddingVertical: 15, alignItems: 'center', borderRadius: 18 },
  statusBtnActive: { backgroundColor: Colors.primary },
  statusBtnText: { fontSize: 10, fontWeight: FontWeight.black, color: '#64748b' },
  statusBtnTextActive: { color: '#fff' },
});
