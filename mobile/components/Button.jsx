import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors, Radius, FontSize, FontWeight, Shadows } from '../constants/theme';

export default function Button({
  title,
  onPress,
  variant = 'primary', // primary | secondary | ghost | danger | success
  size = 'md',         // sm | md | lg
  loading = false,
  disabled = false,
  icon,
  style,
}) {
  const variantStyles = {
    primary: { bg: Colors.primary, text: '#fff', border: 'transparent', ...Shadows.glow },
    secondary: { bg: Colors.surfaceGlass, text: Colors.textSecondary, border: Colors.cardBorder },
    ghost: { bg: 'transparent', text: Colors.textMuted, border: 'transparent' },
    danger: { bg: Colors.errorBg, text: Colors.error, border: Colors.errorBorder },
    success: { bg: Colors.successBg, text: Colors.success, border: Colors.successBorder },
  };

  const sizeStyles = {
    sm: { paddingVertical: 8, paddingHorizontal: 16, fontSize: FontSize.sm },
    md: { paddingVertical: 14, paddingHorizontal: 24, fontSize: FontSize.md },
    lg: { paddingVertical: 18, paddingHorizontal: 32, fontSize: FontSize.lg },
  };

  const v = variantStyles[variant] || variantStyles.primary;
  const s = sizeStyles[size] || sizeStyles.md;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        styles.base,
        {
          backgroundColor: v.bg,
          borderColor: v.border,
          paddingVertical: s.paddingVertical,
          paddingHorizontal: s.paddingHorizontal,
          opacity: disabled ? 0.5 : 1,
        },
        variant === 'primary' && Shadows.glow,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={v.text} />
      ) : (
        <>
          {icon}
          <Text style={[styles.text, { color: v.text, fontSize: s.fontSize }]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 8,
  },
  text: {
    fontWeight: FontWeight.bold,
    letterSpacing: 0.3,
  },
});
