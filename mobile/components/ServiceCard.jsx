import { View, Text, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { Colors, Radius, FontSize, FontWeight, Spacing, Shadows } from '../constants/theme';
import { ServiceColors, ServiceEmoji } from '../constants/theme';

export default function ServiceCard({ service, compact = false }) {
  const color = ServiceColors[service.type] || Colors.textMuted;
  const emoji = ServiceEmoji[service.type] || '📍';

  function handleCall() {
    if (service.phone) Linking.openURL(`tel:${service.phone}`);
  }

  function handleRoute() {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${service.lat},${service.lng}&travelmode=driving`;
    Linking.openURL(url);
  }

  function formatDistance(m) {
    if (!m) return '—';
    return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`;
  }

  if (compact) {
    return (
      <TouchableOpacity style={styles.compact} onPress={handleCall} activeOpacity={0.7}>
        <Text style={styles.compactEmoji}>{emoji}</Text>
        <View style={styles.compactInfo}>
          <Text style={styles.compactName} numberOfLines={1}>{service.name}</Text>
          <Text style={[styles.compactDist, { color }]}>{formatDistance(service.distanceMeters)}</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.emoji}>{emoji}</Text>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{service.name}</Text>
          <Text style={[styles.type, { color }]}>{service.type?.toUpperCase()}</Text>
        </View>
        <View style={styles.distCol}>
          <Text style={[styles.distance, { color }]}>{formatDistance(service.distanceMeters)}</Text>
          {service.etaMinutes != null && (
            <Text style={styles.eta}>~{service.etaMinutes} min</Text>
          )}
        </View>
      </View>

      {/* Address */}
      {service.address && (
        <Text style={styles.address} numberOfLines={2}>{service.address}</Text>
      )}

      {/* Phone */}
      {service.phone && (
        <Text style={styles.phone}>📞 {service.phone}</Text>
      )}

      {/* Availability indicator */}
      <View style={styles.statusRow}>
        <View style={[styles.availDot, { backgroundColor: service.isAvailable !== false ? Colors.success : Colors.textDim }]} />
        <Text style={styles.availText}>{service.isAvailable !== false ? 'Available' : 'Unavailable'}</Text>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.callBtn} onPress={handleCall} activeOpacity={0.7}>
          <Text style={styles.callText}>📞 Call Now</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.routeBtn} onPress={handleRoute} activeOpacity={0.7}>
          <Text style={styles.routeText}>🧭 Directions</Text>
        </TouchableOpacity>
      </View>
    </View>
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
    borderLeftWidth: 3,
    ...Shadows.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  emoji: {
    fontSize: 30,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  type: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    letterSpacing: 1,
    marginTop: 2,
  },
  distCol: {
    alignItems: 'flex-end',
  },
  distance: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  eta: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
  address: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    marginTop: Spacing.md,
    lineHeight: 18,
  },
  phone: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    marginTop: Spacing.sm,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.md,
  },
  availDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  availText: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontWeight: FontWeight.medium,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
  },
  callBtn: {
    flex: 1,
    backgroundColor: Colors.successBg,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.successBorder,
  },
  callText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.success,
  },
  routeBtn: {
    flex: 1,
    backgroundColor: Colors.infoBg,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.infoBorder,
  },
  routeText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.info,
  },
  // Compact variant
  compact: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceGlass,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  compactEmoji: { fontSize: 18 },
  compactInfo: { flex: 1 },
  compactName: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  compactDist: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, marginTop: 1 },
});
