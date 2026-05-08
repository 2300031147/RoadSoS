import { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Colors, Radius, FontSize, FontWeight, Shadows } from '../constants/theme';

export default function SOSButton({ onPress, loading = false, disabled = false, size = 100 }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const ringAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    // Pulsing scale
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.06, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );

    // Ring expansion
    const ring = Animated.loop(
      Animated.sequence([
        Animated.timing(ringAnim, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(ringAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );

    // Glow pulse
    const glow = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 0.6, duration: 1200, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.3, duration: 1200, useNativeDriver: true }),
      ])
    );

    pulse.start();
    ring.start();
    glow.start();

    return () => { pulse.stop(); ring.stop(); glow.stop(); };
  }, []);

  const ringScale = ringAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.8],
  });

  const ringOpacity = ringAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.4, 0.2, 0],
  });

  return (
    <View style={styles.container}>
      {/* Expanding ring animation */}
      <Animated.View
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            transform: [{ scale: ringScale }],
            opacity: ringOpacity,
          },
        ]}
      />

      {/* Glow backdrop */}
      <Animated.View
        style={[
          styles.glow,
          {
            width: size * 1.6,
            height: size * 1.6,
            borderRadius: size * 0.8,
            opacity: glowAnim,
          },
        ]}
      />

      {/* Main button */}
      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <TouchableOpacity
          style={[
            styles.button,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
            },
            loading && styles.buttonLoading,
            disabled && styles.buttonDisabled,
          ]}
          onPress={onPress}
          disabled={disabled || loading}
          activeOpacity={0.8}
        >
          <Text style={styles.emoji}>{loading ? '⏳' : '🚨'}</Text>
          <Text style={[styles.text, { fontSize: size > 80 ? FontSize.lg : FontSize.sm }]}>
            {loading ? 'SENDING' : 'SOS'}
          </Text>
        </TouchableOpacity>
      </Animated.View>

      <Text style={styles.hint}>Tap for emergency help</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  glow: {
    position: 'absolute',
    backgroundColor: Colors.primaryGlow,
  },
  button: {
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    ...Shadows.glow,
  },
  buttonLoading: {
    backgroundColor: Colors.primaryDark,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  emoji: {
    fontSize: 28,
  },
  text: {
    fontWeight: FontWeight.black,
    color: Colors.textPrimary,
    letterSpacing: 3,
    marginTop: 2,
  },
  hint: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    marginTop: 12,
  },
});
