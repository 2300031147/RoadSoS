import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { useEffect, useRef } from 'react';
import { Colors, Radius, FontSize, FontWeight, Spacing, Shadows } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function Toast({ visible, message, type = 'info', duration = 3000, onHide }) {
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 60, friction: 10 }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();

      const timer = setTimeout(() => {
        Animated.parallel([
          Animated.timing(slideAnim, { toValue: -100, duration: 300, useNativeDriver: true }),
          Animated.timing(opacityAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
        ]).start(() => onHide?.());
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!visible) return null;

  const typeConfig = {
    info: { bg: Colors.infoBg, border: Colors.infoBorder, text: Colors.info, icon: 'ℹ️' },
    success: { bg: Colors.successBg, border: Colors.successBorder, text: Colors.success, icon: '✅' },
    error: { bg: Colors.errorBg, border: Colors.errorBorder, text: Colors.error, icon: '❌' },
    warning: { bg: Colors.warningBg, border: Colors.warningBorder, text: Colors.warning, icon: '⚠️' },
    sos: { bg: Colors.errorBg, border: Colors.errorBorder, text: Colors.error, icon: '🚨' },
  };

  const cfg = typeConfig[type] || typeConfig.info;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: cfg.bg,
          borderColor: cfg.border,
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <Text style={styles.icon}>{cfg.icon}</Text>
      <Text style={[styles.message, { color: cfg.text }]} numberOfLines={2}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: Spacing.md,
    zIndex: 999,
    ...Shadows.elevated,
  },
  icon: {
    fontSize: 20,
  },
  message: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    lineHeight: 20,
  },
});
