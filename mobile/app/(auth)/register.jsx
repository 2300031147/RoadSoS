import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../constants/theme';

export default function RegisterScreen() {
  const [form, setForm] = useState({ name: '', phone: '', password: '', bloodGroup: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const update = (key, val) => setForm({ ...form, [key]: val });

  async function handleRegister() {
    if (!form.name || !form.phone || !form.password) { setError('Name, phone, and password are required'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setError(''); setLoading(true);
    try {
      await register(form);
      router.replace('/(main)');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.header}>
          <Text style={s.emoji}>🚑</Text>
          <Text style={s.brand}>Create Account</Text>
          <Text style={s.subtitle}>Join RoadSOS for instant emergency help</Text>
        </View>

        <View style={s.card}>
          {error ? (
            <View style={s.errorBox}>
              <Text style={s.errorText}>⚠️ {error}</Text>
            </View>
          ) : null}

          <Input label="Full Name" value={form.name} onChangeText={(v) => update('name', v)} placeholder="Your full name" />
          <Input label="Phone Number" value={form.phone} onChangeText={(v) => update('phone', v)} placeholder="10-digit phone number" keyboardType="phone-pad" />
          <Input label="Password" value={form.password} onChangeText={(v) => update('password', v)} placeholder="Min 6 characters" secureTextEntry />
          <Input label="Blood Group (optional)" value={form.bloodGroup} onChangeText={(v) => update('bloodGroup', v)} placeholder="e.g. O+, B+, AB-" />

          <Button title="Create Account" onPress={handleRegister} loading={loading} style={{ marginTop: Spacing.sm }} />

          <Link href="/(auth)/login" asChild>
            <TouchableOpacity style={s.link}>
              <Text style={s.linkText}>
                Already have an account? <Text style={s.linkBold}>Sign In</Text>
              </Text>
            </TouchableOpacity>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: Spacing.xxl },
  header: { alignItems: 'center', marginBottom: Spacing.xxl },
  emoji: { fontSize: 48, marginBottom: Spacing.md },
  brand: { fontSize: FontSize.xxxl - 2, fontWeight: FontWeight.extrabold, color: Colors.textPrimary },
  subtitle: { fontSize: FontSize.md, color: Colors.textMuted, marginTop: 6, textAlign: 'center' },
  card: { backgroundColor: Colors.card, borderRadius: Radius.xxl, padding: Spacing.xxl + 4, borderWidth: 1, borderColor: Colors.cardBorder },
  errorBox: { backgroundColor: Colors.errorBg, borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.errorBorder },
  errorText: { color: Colors.primary, fontSize: FontSize.sm },
  link: { marginTop: Spacing.xl, alignItems: 'center' },
  linkText: { color: Colors.textMuted, fontSize: FontSize.md },
  linkBold: { color: Colors.primary, fontWeight: FontWeight.semibold },
});
