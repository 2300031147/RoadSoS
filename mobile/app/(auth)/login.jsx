import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadows } from '../../constants/theme';

export default function LoginScreen() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  async function handleLogin() {
    if (!phone || !password) { setError('Please fill in all fields'); return; }
    setError(''); setLoading(true);
    try {
      await login(phone, password);
      router.replace('/(main)');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        {/* Background glow */}
        <View style={s.glow1} />
        <View style={s.glow2} />

        {/* Logo */}
        <View style={s.logoWrap}>
          <View style={s.logoBox}>
            <Text style={s.logoEmoji}>🚨</Text>
          </View>
          <Text style={s.brand}>RoadSOS</Text>
          <Text style={s.subtitle}>Emergency Response</Text>
        </View>

        {/* Form card */}
        <View style={s.card}>
          <Text style={s.title}>Sign In</Text>

          {error ? (
            <View style={s.errorBox}>
              <Text style={s.errorText}>⚠️ {error}</Text>
            </View>
          ) : null}

          <Input
            label="Phone Number"
            value={phone}
            onChangeText={setPhone}
            placeholder="Enter your phone number"
            keyboardType="phone-pad"
          />

          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry
          />

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            style={{ marginTop: Spacing.sm }}
          />

          <Link href="/(auth)/register" asChild>
            <TouchableOpacity style={s.link}>
              <Text style={s.linkText}>
                Don't have an account? <Text style={s.linkBold}>Register</Text>
              </Text>
            </TouchableOpacity>
          </Link>

          <View style={s.divider} />
          <Text style={s.hint}>
            Demo: <Text style={s.hintBold}>8888888888</Text> / <Text style={s.hintBold}>user123</Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: Spacing.xxl },
  glow1: { position: 'absolute', top: '15%', left: '10%', width: 300, height: 300, borderRadius: 150, backgroundColor: Colors.primaryGlow, opacity: 0.25 },
  glow2: { position: 'absolute', bottom: '20%', right: '10%', width: 250, height: 250, borderRadius: 125, backgroundColor: 'rgba(249,115,22,0.08)' },
  logoWrap: { alignItems: 'center', marginBottom: Spacing.xxxl },
  logoBox: { width: 76, height: 76, borderRadius: Radius.xxl, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.lg, ...Shadows.glow },
  logoEmoji: { fontSize: 36 },
  brand: { fontSize: FontSize.xxxl, fontWeight: FontWeight.extrabold, color: Colors.textPrimary, letterSpacing: -0.5 },
  subtitle: { fontSize: FontSize.md, color: Colors.textMuted, marginTop: 4 },
  card: { backgroundColor: Colors.card, borderRadius: Radius.xxl, padding: Spacing.xxl + 4, borderWidth: 1, borderColor: Colors.cardBorder },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.xl },
  errorBox: { backgroundColor: Colors.errorBg, borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.lg, borderWidth: 1, borderColor: Colors.errorBorder },
  errorText: { color: Colors.primary, fontSize: FontSize.sm },
  link: { marginTop: Spacing.xl, alignItems: 'center' },
  linkText: { color: Colors.textMuted, fontSize: FontSize.md },
  linkBold: { color: Colors.primary, fontWeight: FontWeight.semibold },
  divider: { height: 1, backgroundColor: Colors.cardBorder, marginVertical: Spacing.lg },
  hint: { textAlign: 'center', fontSize: FontSize.xs, color: Colors.textDim },
  hintBold: { color: Colors.textTertiary },
});
