import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useActiveIncident } from '../../hooks/useActiveIncident';
import { useAuth } from '../../hooks/useAuth';
import { incidentApi } from '../../services/api';
import { shareLocation, shareViaWhatsApp, shareViaSMS } from '../../services/share';
import StatusBadge from '../../components/StatusBadge';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import Button from '../../components/Button';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../constants/theme';

const STATUS_STEPS = ['dispatched', 'en_route', 'arrived'];
const STATUS_LABELS = { dispatched: 'Dispatched', en_route: 'En Route', arrived: 'Arrived' };
const STATUS_EMOJI = { dispatched: '📤', en_route: '🚗', arrived: '✅' };

export default function IncidentScreen() {
  const { incident, isActive, refreshIncident, loading } = useActiveIncident();
  const { user } = useAuth();

  // Fetch history for fallback
  const { data: historyData } = useQuery({
    queryKey: ['incident-history-brief'],
    queryFn: () => incidentApi.getHistory(1, 5),
  });

  if (!isActive && !incident) {
    return (
      <ScrollView style={s.container} contentContainerStyle={s.scrollCenter}>
        <EmptyState
          emoji="📡"
          title="No Active Incident"
          description="Trigger an SOS from the Map tab to see real-time responder tracking here."
        />
      </ScrollView>
    );
  }

  function handleShare() {
    if (!incident) return;
    Alert.alert('📤 Share Location', 'How would you like to share?', [
      { text: 'Cancel', style: 'cancel' },
      { text: '📱 Native Share', onPress: () => shareLocation(Number(incident.lat), Number(incident.lng), { incidentId: incident.id, userName: user?.name }) },
      { text: '💬 WhatsApp', onPress: () => shareViaWhatsApp(Number(incident.lat), Number(incident.lng), '', { incidentId: incident.id, userName: user?.name }) },
    ]);
  }

  return (
    <ScrollView style={s.container} contentContainerStyle={s.scroll}>
      {/* Active incident card */}
      <Card variant="highlighted" style={s.activeCard}>
        <View style={s.header}>
          <View style={s.headerLeft}>
            <View style={[s.liveDot, incident.status === 'active' && s.liveDotPulse]} />
            <Text style={s.title}>Incident #{incident.id}</Text>
          </View>
          <StatusBadge status={incident.status} size="lg" />
        </View>

        <View style={s.infoGrid}>
          <View style={s.infoItem}>
            <Text style={s.infoLabel}>📍 Location</Text>
            <Text style={s.infoValue}>{Number(incident.lat).toFixed(4)}, {Number(incident.lng).toFixed(4)}</Text>
          </View>
          <View style={s.infoItem}>
            <Text style={s.infoLabel}>⏰ Triggered</Text>
            <Text style={s.infoValue}>{new Date(incident.createdAt).toLocaleTimeString()}</Text>
          </View>
          <View style={s.infoItem}>
            <Text style={s.infoLabel}>👥 Responders</Text>
            <Text style={s.infoValue}>{incident.responders?.length || 0}</Text>
          </View>
        </View>

        {/* Share button */}
        <Button title="📤 Share Live Location" variant="secondary" size="sm" onPress={handleShare} style={{ marginTop: Spacing.lg }} />
      </Card>

      {/* Patient Vitals Card (Live Sync) */}
      {incident?.vitals && (
        <Card style={s.vitalsCard}>
          <Text style={s.vitalsTitle}>📋 Medical Status (Live Sync)</Text>
          <View style={s.vitalsGrid}>
            <View style={s.vitalsItem}>
              <Text style={s.vitalsLabel}>Heart Rate</Text>
              <Text style={s.vitalsValue}>{incident.vitals.heartRate || '--'} bpm</Text>
            </View>
            <View style={s.vitalsItem}>
              <Text style={s.vitalsLabel}>SpO2</Text>
              <Text style={s.vitalsValue}>{incident.vitals.oxygenLevel || '--'} %</Text>
            </View>
            <View style={s.vitalsItem}>
              <Text style={s.vitalsLabel}>BP</Text>
              <Text style={s.vitalsValue}>
                {incident.vitals.bloodPressureSys || '--'}/{incident.vitals.bloodPressureDia || '--'}
              </Text>
            </View>
          </View>
          {incident.vitals.traumaDetails && (
            <View style={s.traumaDetails}>
              <Text style={s.vitalsLabel}>Paramedic Notes</Text>
              <Text style={s.traumaText}>{incident.vitals.traumaDetails}</Text>
            </View>
          )}
        </Card>
      )}

      {/* Responders section */}
      <Text style={s.sectionTitle}>Responder Status</Text>

      {incident.responders?.map((r, i) => (
        <Card key={r.id || i} style={s.responderCard}>
          <View style={s.responderHeader}>
            <View>
              <Text style={s.responderName}>{r.service?.name || 'Service'}</Text>
              <Text style={s.responderType}>{r.service?.type?.toUpperCase()}</Text>
            </View>
            <StatusBadge status={r.status} size="sm" />
          </View>

          {r.service?.phone && (
            <Text style={s.responderPhone}>📞 {r.service.phone}</Text>
          )}

          {/* Timeline */}
          <View style={s.timeline}>
            {STATUS_STEPS.map((step, si) => {
              const stepIndex = STATUS_STEPS.indexOf(r.status);
              const isComplete = stepIndex >= si;
              const isCurrent = stepIndex === si;
              return (
                <View key={step} style={s.timelineStep}>
                  <View style={s.timelineDotCol}>
                    <View style={[
                      s.timelineDotOuter,
                      isComplete && { borderColor: Colors.success },
                      isCurrent && { borderColor: Colors.warning },
                    ]}>
                      <Text style={{ fontSize: 14 }}>{isComplete ? STATUS_EMOJI[step] : '⚪'}</Text>
                    </View>
                    {si < STATUS_STEPS.length - 1 && (
                      <View style={[s.timelineStem, isComplete && { backgroundColor: Colors.success }]} />
                    )}
                  </View>
                  <View style={s.timelineContent}>
                    <Text style={[s.timelineLabel, isComplete && { color: Colors.textPrimary }]}>
                      {STATUS_LABELS[step]}
                    </Text>
                    {step === 'dispatched' && r.dispatchedAt && (
                      <Text style={s.timelineTime}>{new Date(r.dispatchedAt).toLocaleTimeString()}</Text>
                    )}
                    {step === 'en_route' && r.enRouteAt && (
                      <Text style={s.timelineTime}>{new Date(r.enRouteAt).toLocaleTimeString()}</Text>
                    )}
                    {step === 'arrived' && r.arrivedAt && (
                      <Text style={s.timelineTime}>{new Date(r.arrivedAt).toLocaleTimeString()}</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </Card>
      ))}

      {/* Refresh */}
      <Button
        title="🔄 Refresh Status"
        variant="ghost"
        size="sm"
        onPress={() => refreshIncident()}
        style={{ alignSelf: 'center', marginTop: Spacing.md }}
      />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: Spacing.lg, paddingBottom: 40 },
  scrollCenter: { flexGrow: 1, justifyContent: 'center' },
  activeCard: { marginBottom: Spacing.xl },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  liveDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.warning },
  liveDotPulse: { backgroundColor: Colors.error },
  title: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  infoGrid: { flexDirection: 'row', gap: Spacing.md },
  infoItem: { flex: 1, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: Radius.md, padding: Spacing.md },
  infoLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginBottom: 4 },
  infoValue: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.textSecondary },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.md, marginTop: Spacing.sm },
  responderCard: { marginBottom: Spacing.md },
  responderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm },
  responderName: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  responderType: { fontSize: FontSize.xs, color: Colors.textMuted, fontWeight: FontWeight.semibold, letterSpacing: 1, marginTop: 2 },
  responderPhone: { fontSize: FontSize.sm, color: Colors.textTertiary, marginBottom: Spacing.md },
  timeline: { gap: 0 },
  timelineStep: { flexDirection: 'row', gap: Spacing.md },
  timelineDotCol: { alignItems: 'center', width: 36 },
  timelineDotOuter: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: Colors.surfaceLight, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.03)' },
  timelineStem: { width: 2, height: 20, backgroundColor: Colors.surfaceLight, marginVertical: 2 },
  timelineContent: { flex: 1, paddingTop: 6, paddingBottom: 8 },
  timelineLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.textDim },
  timelineTime: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  vitalsCard: { marginBottom: Spacing.xl, borderLeftWidth: 4, borderLeftColor: Colors.success },
  vitalsTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  vitalsGrid: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.md },
  vitalsItem: { flex: 1, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: Radius.sm, padding: Spacing.sm, alignItems: 'center' },
  vitalsLabel: { fontSize: 10, color: Colors.textMuted, textTransform: 'uppercase', marginBottom: 2 },
  vitalsValue: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.success },
  traumaDetails: { marginTop: Spacing.sm, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  traumaText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontStyle: 'italic' },
});
