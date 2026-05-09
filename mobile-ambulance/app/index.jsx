import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageKeys } from '../constants/config';
import { authApi } from '../services/api';

export default function DriverLogin() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    setLoading(true);
    try {
      const data = await authApi.login(phone, password);
      if (data.user.role !== 'ambulance') throw new Error('Unauthorized role');
      await AsyncStorage.setItem(StorageKeys.TOKEN, data.token);
      await AsyncStorage.setItem(StorageKeys.USER, JSON.stringify(data.user));
      router.replace('/(driver)');
    } catch (err) {
      Alert.alert('Authentication Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.container}>
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.header}>
          <View style={s.badge}>
            <Text style={s.badgeEmoji}>🚑</Text>
          </View>
          <Text style={s.title}>PARAMEDIC<Text style={{ color: '#3b82f6' }}> TERMINAL</Text></Text>
          <Text style={s.subtitle}>Emergency Responder Protocol v2.4</Text>
        </View>

        <View style={s.form}>
          <View style={s.inputGroup}>
            <Text style={s.label}>RESPONDER ID (PHONE)</Text>
            <TextInput
              style={s.input}
              placeholder="0000000000"
              placeholderTextColor="#475569"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
          </View>

          <View style={s.inputGroup}>
            <Text style={s.label}>SECURITY KEY</Text>
            <TextInput
              style={s.input}
              placeholder="••••••••"
              placeholderTextColor="#475569"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <TouchableOpacity 
            style={[s.primaryBtn, loading && { opacity: 0.7 }]} 
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={s.primaryBtnText}>{loading ? 'VERIFYING...' : 'INITIALIZE DUTY'}</Text>
          </TouchableOpacity>
        </View>

        <View style={s.footer}>
          <Text style={s.footerText}>Secure biometric link established.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  scroll: { flexGrow: 1, padding: 30, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 50 },
  badge: { width: 90, height: 90, backgroundColor: 'rgba(59, 130, 246, 0.1)', borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 20, borderWidth: 2, borderColor: 'rgba(59, 130, 246, 0.3)' },
  badgeEmoji: { fontSize: 45 },
  title: { fontSize: 28, fontWeight: '900', color: '#fff', letterSpacing: 1 },
  subtitle: { fontSize: 12, color: '#64748b', fontWeight: '800', marginTop: 10, letterSpacing: 2, textTransform: 'uppercase' },
  form: { gap: 25 },
  inputGroup: { gap: 10 },
  label: { fontSize: 11, fontWeight: '900', color: '#475569', letterSpacing: 2, marginLeft: 5 },
  input: { backgroundColor: '#1e293b', borderRadius: 15, padding: 22, color: '#fff', fontSize: 16, fontWeight: 'bold', borderWidth: 1, borderColor: '#334155' },
  primaryBtn: { backgroundColor: '#2563eb', padding: 22, borderRadius: 15, alignItems: 'center', shadowColor: '#3b82f6', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.4, shadowRadius: 15, elevation: 8, marginTop: 10 },
  primaryBtnText: { color: '#fff', fontWeight: '900', fontSize: 14, letterSpacing: 2 },
  footer: { marginTop: 80, alignItems: 'center' },
  footerText: { fontSize: 10, color: '#334155', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
});
