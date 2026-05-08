import { View, StyleSheet } from 'react-native';
import { Colors, Radius, Spacing, Shadows } from '../constants/theme';

export default function Card({
  children,
  variant = 'default', // default | highlighted | danger
  style,
  borderLeftColor,
  padded = true,
}) {
  const variants = {
    default: { borderColor: Colors.cardBorder },
    highlighted: { borderColor: Colors.primaryGlow },
    danger: { borderColor: Colors.errorBorder },
    success: { borderColor: Colors.successBorder },
    info: { borderColor: Colors.infoBorder },
  };

  const v = variants[variant] || variants.default;

  return (
    <View
      style={[
        styles.card,
        { borderColor: v.borderColor },
        borderLeftColor && { borderLeftWidth: 3, borderLeftColor },
        padded && styles.padded,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    borderWidth: 1,
    ...Shadows.card,
  },
  padded: {
    padding: Spacing.xl,
  },
});
