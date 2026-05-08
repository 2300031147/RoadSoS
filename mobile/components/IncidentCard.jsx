import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Radius, FontSize, FontWeight, Spacing } from '../constants/theme';
import StatusBadge from './StatusBadge';

export default function IncidentCard({ incident, onPress, compact = false }) {
  function timeAgo(dateStr) {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }

  if (compact) {
    return (
      <TouchableOpacity style={styles.compact} onPress={onPress} activeOpacity={0.7}>
        <View style={[styles.statusDot, { backgroundColor: incident.status === 'active' ? Colors.error : incident.status === 'resolved' ? Colors.success : Colors.warning }]} />
        <View style={styles.compactInfo}>
          <Text style={styles.compactId}>#{incident.id}</Text>
          <Text style={styles.compactTime}>{timeAgo(incident.createdAt)}</Text>
        </View>
        <StatusBadge status={incident.status} size="sm" />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.id}>Incident #{incident.id}</Text>
          <StatusBadge status={incident.status} />
        </View>
        <Text style={styles.time}>{timeAgo(incident.createdAt)}</Text>
      </View>

      <View style={styles.details}>
        <Text style={styles.detailItem}>📍 {Number(incident.lat).toFixed(4)}, {Number(incident.lng).toFixed(4)}</Text>
        <Text style={styles.detailItem}>👥 {incident.responders?.length || 0} responders</Text>
        {incident.createdAt && (
          <Text style={styles.detailItem}>🕐 {new Date(incident.createdAt).toLocaleString()}</Text>
        )}
      </View>

      {/* Responder chips */}
      {incident.responders && incident.responders.length > 0 && (
        <View style={styles.responders}>
          {incident.responders.slice(0, 4).map((r, i) => (
            <View key={r.id || i} style={styles.responderChip}>
              <Text style={styles.responderText}>
                {r.service?.type?.[0]?.toUpperCase()}{r.service?.type?.slice(1) || 'Service'}
              </Text>
            </View>
          ))}
          {incident.responders.length > 4 && (
            <Text style={styles.moreText}>+{incident.responders.length - 4}</Text>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  id: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  time: {
    fontSize: FontSize.sm,
    color: Colors.textDim,
  },
  details: {
    gap: 4,
  },
  detailItem: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
  },
  responders: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
  },
  responderChip: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: Radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  responderText: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    fontWeight: FontWeight.medium,
  },
  moreText: {
    fontSize: FontSize.xs,
    color: Colors.textDim,
    alignSelf: 'center',
  },
  // Compact
  compact: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceGlassLight,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  compactInfo: {
    flex: 1,
  },
  compactId: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  compactTime: {
    fontSize: FontSize.xs,
    color: Colors.textDim,
    marginTop: 1,
  },
});
