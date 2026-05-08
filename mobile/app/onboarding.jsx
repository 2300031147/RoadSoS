import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { markOnboarded } from '../services/cache';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../constants/theme';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    emoji: '🚨',
    title: 'One-Tap SOS',
    description: 'Instantly alert nearby emergency services with a single tap. Your GPS location is shared automatically.',
  },
  {
    emoji: '🗺️',
    title: 'Nearby Services',
    description: 'Find hospitals, ambulances, police stations, and rescue units sorted by distance with real-time availability.',
  },
  {
    emoji: '📡',
    title: 'Live Tracking',
    description: 'Track responders in real-time as they make their way to you. Share your live location with contacts.',
  },
  {
    emoji: '🛡️',
    title: 'Medical Profile',
    description: 'Store your blood group, allergies, and insurance info. Auto-shared with responders during emergencies.',
  },
];

export default function OnboardingScreen() {
  const [current, setCurrent] = useState(0);
  const router = useRouter();
  const fadeAnim = new Animated.Value(1);

  function goToSlide(index) {
    Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => {
      setCurrent(index);
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    });
  }

  async function handleFinish() {
    await markOnboarded();
    router.replace('/(auth)/login');
  }

  function handleNext() {
    if (current < SLIDES.length - 1) goToSlide(current + 1);
    else handleFinish();
  }

  const slide = SLIDES[current];

  return (
    <View style={s.container}>
      {/* Background glow */}
      <View style={s.glowCircle} />

      <Animated.View style={[s.content, { opacity: fadeAnim }]}>
        <Text style={s.emoji}>{slide.emoji}</Text>
        <Text style={s.title}>{slide.title}</Text>
        <Text style={s.description}>{slide.description}</Text>
      </Animated.View>

      {/* Pagination dots */}
      <View style={s.dots}>
        {SLIDES.map((_, i) => (
          <TouchableOpacity key={i} onPress={() => goToSlide(i)}>
            <View style={[s.dot, current === i && s.dotActive]} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Actions */}
      <View style={s.actions}>
        {current < SLIDES.length - 1 ? (
          <>
            <TouchableOpacity onPress={handleFinish}>
              <Text style={s.skipText}>Skip</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.nextBtn} onPress={handleNext}>
              <Text style={s.nextText}>Next →</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={s.getStartedBtn} onPress={handleFinish}>
            <Text style={s.getStartedText}>Get Started</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg, justifyContent: 'center', paddingHorizontal: Spacing.xxl },
  glowCircle: { position: 'absolute', top: '20%', alignSelf: 'center', width: 300, height: 300, borderRadius: 150, backgroundColor: Colors.primaryGlow, opacity: 0.3 },
  content: { alignItems: 'center', paddingHorizontal: Spacing.lg },
  emoji: { fontSize: 80, marginBottom: Spacing.xxl },
  title: { fontSize: FontSize.xxxl, fontWeight: FontWeight.extrabold, color: Colors.textPrimary, textAlign: 'center', marginBottom: Spacing.md },
  description: { fontSize: FontSize.lg, color: Colors.textMuted, textAlign: 'center', lineHeight: 26 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 48 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.surfaceLight },
  dotActive: { backgroundColor: Colors.primary, width: 24 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 40, paddingHorizontal: Spacing.sm },
  skipText: { fontSize: FontSize.md, color: Colors.textDim, fontWeight: FontWeight.medium },
  nextBtn: { backgroundColor: Colors.primary, borderRadius: Radius.lg, paddingVertical: Spacing.md, paddingHorizontal: Spacing.xxl },
  nextText: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  getStartedBtn: { flex: 1, backgroundColor: Colors.primary, borderRadius: Radius.lg, paddingVertical: Spacing.lg, alignItems: 'center' },
  getStartedText: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
});
