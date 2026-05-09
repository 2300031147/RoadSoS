import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';

export default function LoginScreen() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const router = useRouter();

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.container}>
      {/* Decorative Blobs */}
      <View style={[s.blob, { top: -100, left: -50, backgroundColor: 'rgba(239, 68, 68, 0.05)' }]} />
      <View style={[s.blob, { bottom: -100, right: -50, backgroundColor: 'rgba(37, 99, 235, 0.05)' }]} />

      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.header}>
          <View style={s.logoBox}>
            <Text style={s.logoEmoji}>🚨</Text>
          </View>
          <Text style={s.title}>Road<Text style={{ color: Colors.primary }}>SOS</Text></Text>
          <Text style={s.subtitle}>India's Emergency Response Network</Text>
        </View>

        <View style={s.form}>
          <View style={s.inputGroup}>
            <Text style={s.label}>PHONE NUMBER</Text>
            <TextInput
              style={s.input}
              placeholder="Enter 10-digit number"
              placeholderTextColor="#64748b"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
          </View>

          <View style={s.inputGroup}>
            <Text style={s.label}>ACCESS PIN</Text>
            <TextInput
              style={s.input}
              placeholder="••••••••"
              placeholderTextColor="#64748b"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <TouchableOpacity style={s.primaryBtn} onPress={() => login.mutate({ phone, password })}>
            <Text style={s.primaryBtnText}>AUTHENTICATE</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.secondaryBtn} onPress={() => router.push('/(auth)/register')}>
            <Text style={s.secondaryBtnText}>Create Personal SOS Account</Text>
          </TouchableOpacity>
        </View>

        <View style={s.footer}>
          <Text style={s.footerText}>By continuing, you agree to emergency protocols.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  blob: { position: 'absolute', width: 300, height: 300, borderRadius: 150 },
  scroll: { flexGrow: 1, padding: Spacing.xl, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 60 },
  logoBox: { width: 80, height: 80, backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.2)' },
  logoEmoji: { fontSize: 40 },
  title: { fontSize: 42, fontWeight: FontWeight.black, color: '#fff', letterSpacing: -1 },
  subtitle: { fontSize: 14, color: '#64748b', fontWeight: FontWeight.bold, marginTop: 8, textTransform: 'uppercase', letterSpacing: 1 },
  form: { gap: 24 },
  inputGroup: { gap: 8 },
  label: { fontSize: 10, fontWeight: FontWeight.black, color: '#475569', letterSpacing: 2, marginLeft: 4 },
  input: { backgroundColor: 'rgba(255,255,255,0.03)', borderWeight: 1, borderColor: 'rgba(255,255,255,0.05)', borderRadius: 20, padding: 20, color: '#fff', fontSize: 16, fontWeight: FontWeight.medium },
  primaryBtn: { backgroundColor: Colors.primary, padding: 20, borderRadius: 20, alignItems: 'center', shadowColor: Colors.primary, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10, marginTop: 10 },
  primaryBtnText: { color: '#fff', fontWeight: FontWeight.black, fontSize: 14, letterSpacing: 2 },
  secondaryBtn: { padding: 10, alignItems: 'center' },
  secondaryBtnText: { color: '#64748b', fontWeight: FontWeight.bold, fontSize: 14 },
  footer: { marginTop: 60, alignItems: 'center' },
  footerText: { fontSize: 11, color: '#334155', fontWeight: FontWeight.medium, textAlign: 'center' },
});
