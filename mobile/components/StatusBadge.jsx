import { View, Text, StyleSheet } from 'react-native';
import { Colors, Radius, FontSize, FontWeight } from '../constants/theme';
import { StatusColors } from '../constants/theme';

export default function StatusBadge({ status, size = 'md' }) {
  const color = StatusColors[status] || Colors.textMuted;

  const sizes = {
    sm: { fontSize: 9, px: 6, py: 2, dotSize: 5 },
    md: { fontSize: 10, px: 8, py: 4, dotSize: 6 },
    lg: { fontSize: 12, px: 12, py: 5, dotSize: 8 },
  };

  const s = sizes[size] || sizes.md;

  const label = status?.replace(/_/g, ' ').toUpperCase() || 'UNKNOWN';

  return (
    <View style={[styles.badge, { borderColor: color + '33', backgroundColor: color + '18', paddingHorizontal: s.px, paddingVertical: s.py }]}>
      <View style={[styles.dot, { backgroundColor: color, width: s.dotSize, height: s.dotSize, borderRadius: s.dotSize / 2 }]} />
      <Text style={[styles.text, { color, fontSize: s.fontSize }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.sm,
    borderWidth: 1,
    gap: 4,
  },
  dot: {},
  text: {
    fontWeight: FontWeight.bold,
    letterSpacing: 0.8,
  },
});
