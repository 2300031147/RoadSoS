import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';
import { userApi } from '../../services/api';
import { cacheProfile, getSettings, saveSettings, clearAllCache } from '../../services/cache';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Card from '../../components/Card';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadows } from '../../constants/theme';

export default function ProfileScreen() {
  const { user, logout, refreshProfile } = useAuth();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', bloodGroup: '', allergies: '', insuranceInfo: '' });
  const [contacts, setContacts] = useState([]);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        bloodGroup: user.bloodGroup || '',
        allergies: user.allergies || '',
        insuranceInfo: user.insuranceInfo || '',
      });
      setContacts(user.contacts || []);
    }
    getSettings().then(setSettings);
  }, [user]);

  const updateMut = useMutation({
    mutationFn: (data) => userApi.updateProfile(data),
    onSuccess: (data) => {
      refreshProfile();
      cacheProfile(data.user);
      setEditing(false);
      Alert.alert('✅ Profile Updated');
    },
    onError: (err) => Alert.alert('Error', err.message),
  });

  function handleSave() {
    updateMut.mutate({ ...form, contacts });
  }

  function addContact() {
    setContacts([...contacts, { name: '', phone: '', relation: '' }]);
  }

  function updateContact(idx, key, val) {
    const updated = [...contacts];
    updated[idx] = { ...updated[idx], [key]: val };
    setContacts(updated);
  }

  function removeContact(idx) {
    setContacts(contacts.filter((_, i) => i !== idx));
  }

  function handleLogout() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await clearAllCache();
          logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  }

  async function toggleSetting(key) {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    await saveSettings(updated);
  }

  return (
    <ScrollView style={s.container} contentContainerStyle={s.scroll}>
      {/* Avatar & info */}
      <View style={s.header}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{user?.name?.[0]?.toUpperCase() || '?'}</Text>
        </View>
        <Text style={s.userName}>{user?.name}</Text>
        <Text style={s.userPhone}>{user?.phone}</Text>
        {user?.bloodGroup && (
          <View style={s.bloodBadge}>
            <Text style={s.bloodText}>🩸 {user.bloodGroup}</Text>
          </View>
        )}
      </View>

      {/* Medical Profile */}
      <Card style={s.section}>
        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>🏥 Medical Profile</Text>
          <TouchableOpacity onPress={() => editing ? handleSave() : setEditing(true)}>
            <Text style={s.editBtn}>{updateMut.isPending ? '⏳' : editing ? '💾 Save' : '✏️ Edit'}</Text>
          </TouchableOpacity>
        </View>

        {editing ? (
          <View style={s.formGrid}>
            <Input label="Full Name" value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} />
            <Input label="Blood Group" value={form.bloodGroup} onChangeText={(v) => setForm({ ...form, bloodGroup: v })} placeholder="e.g. O+, B+, AB-" />
            <Input label="Allergies" value={form.allergies} onChangeText={(v) => setForm({ ...form, allergies: v })} placeholder="Any known allergies" multiline />
            <Input label="Insurance Info" value={form.insuranceInfo} onChangeText={(v) => setForm({ ...form, insuranceInfo: v })} placeholder="Policy number, provider" multiline />
          </View>
        ) : (
          <View style={s.infoList}>
            {[
              { label: '👤 Name', value: form.name },
              { label: '🩸 Blood Group', value: form.bloodGroup },
              { label: '⚠️ Allergies', value: form.allergies },
              { label: '🛡️ Insurance', value: form.insuranceInfo },
            ].map(({ label, value }) => (
              <View key={label} style={s.infoRow}>
                <Text style={s.infoLabel}>{label}</Text>
                <Text style={s.infoValue}>{value || '—'}</Text>
              </View>
            ))}
          </View>
        )}
      </Card>

      {/* Emergency Contacts */}
      <Card style={s.section}>
        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>📱 Emergency Contacts</Text>
          {editing && (
            <TouchableOpacity onPress={addContact}>
              <Text style={s.addBtn}>+ Add</Text>
            </TouchableOpacity>
          )}
        </View>

        {contacts.length === 0 ? (
          <Text style={s.emptyText}>No emergency contacts added yet</Text>
        ) : (
          contacts.map((c, i) => (
            <View key={i} style={s.contactCard}>
              {editing ? (
                <View style={s.contactForm}>
                  <Input label="Name" value={c.name} onChangeText={(v) => updateContact(i, 'name', v)} />
                  <Input label="Phone" value={c.phone} onChangeText={(v) => updateContact(i, 'phone', v)} keyboardType="phone-pad" />
                  <View style={s.contactFormRow}>
                    <View style={{ flex: 1 }}>
                      <Input label="Relation" value={c.relation || ''} onChangeText={(v) => updateContact(i, 'relation', v)} />
                    </View>
                    <TouchableOpacity style={s.removeBtn} onPress={() => removeContact(i)}>
                      <Text style={s.removeText}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View style={s.contactDisplay}>
                  <View style={s.contactAvatar}>
                    <Text style={s.contactAvatarText}>{c.name?.[0] || '?'}</Text>
                  </View>
                  <View style={s.contactInfo}>
                    <Text style={s.contactName}>{c.name || 'Unnamed'}</Text>
                    <Text style={s.contactPhone}>{c.phone} {c.relation ? `· ${c.relation}` : ''}</Text>
                  </View>
                </View>
              )}
            </View>
          ))
        )}
      </Card>

      {/* Settings */}
      <Card style={s.section}>
        <Text style={[s.sectionTitle, { marginBottom: Spacing.lg }]}>⚙️ Settings</Text>
        {[
          { key: 'autoShareLocation', label: 'Auto-share location on SOS', icon: '📤' },
          { key: 'notificationsEnabled', label: 'Push notifications', icon: '🔔' },
          { key: 'hapticFeedback', label: 'Haptic feedback', icon: '📳' },
        ].map(({ key, label, icon }) => (
          <TouchableOpacity key={key} style={s.settingRow} onPress={() => toggleSetting(key)}>
            <Text style={s.settingLabel}>{icon} {label}</Text>
            <View style={[s.toggle, settings[key] && s.toggleOn]}>
              <View style={[s.toggleKnob, settings[key] && s.toggleKnobOn]} />
            </View>
          </TouchableOpacity>
        ))}
      </Card>

      {/* Sign out */}
      <Button
        title="Sign Out"
        variant="danger"
        onPress={handleLogout}
        style={{ marginTop: Spacing.md }}
      />

      {/* App info */}
      <View style={s.appInfo}>
        <Text style={s.appName}>RoadSOS v1.0.0</Text>
        <Text style={s.appDesc}>Emergency Response Platform</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: Spacing.lg, paddingBottom: 50 },
  header: { alignItems: 'center', marginBottom: Spacing.xxl, paddingTop: Spacing.md },
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.1)', ...Shadows.glow, marginBottom: Spacing.md },
  avatarText: { fontSize: 36, fontWeight: FontWeight.extrabold, color: '#fff' },
  userName: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  userPhone: { fontSize: FontSize.md, color: Colors.textMuted, marginTop: 4 },
  bloodBadge: { backgroundColor: Colors.errorBg, borderRadius: Radius.md, paddingHorizontal: 16, paddingVertical: 6, marginTop: Spacing.md, borderWidth: 1, borderColor: Colors.errorBorder },
  bloodText: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.primary },
  section: { marginBottom: Spacing.lg },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  editBtn: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.info },
  addBtn: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.success },
  formGrid: { gap: 0 },
  infoList: { gap: Spacing.md },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoLabel: { fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: FontWeight.medium },
  infoValue: { fontSize: FontSize.md, color: Colors.textSecondary, fontWeight: FontWeight.semibold, textAlign: 'right', flex: 1, marginLeft: Spacing.lg },
  emptyText: { color: Colors.textDim, fontSize: FontSize.md, textAlign: 'center', paddingVertical: Spacing.xl },
  contactCard: { marginBottom: Spacing.md, backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: Radius.lg, padding: Spacing.md, borderWidth: 1, borderColor: Colors.cardBorder },
  contactForm: {},
  contactFormRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm },
  removeBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.errorBg, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.lg },
  removeText: { fontSize: 18 },
  contactDisplay: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  contactAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surface, justifyContent: 'center', alignItems: 'center' },
  contactAvatarText: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textTertiary },
  contactInfo: { flex: 1 },
  contactName: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  contactPhone: { fontSize: FontSize.sm, color: Colors.textTertiary, marginTop: 2 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.cardBorder },
  settingLabel: { fontSize: FontSize.md, color: Colors.textSecondary },
  toggle: { width: 48, height: 28, borderRadius: 14, backgroundColor: Colors.surfaceLight, justifyContent: 'center', paddingHorizontal: 3 },
  toggleOn: { backgroundColor: Colors.success },
  toggleKnob: { width: 22, height: 22, borderRadius: 11, backgroundColor: Colors.textMuted },
  toggleKnobOn: { backgroundColor: '#fff', alignSelf: 'flex-end' },
  appInfo: { alignItems: 'center', marginTop: Spacing.xxl, marginBottom: Spacing.lg },
  appName: { fontSize: FontSize.sm, color: Colors.textDim, fontWeight: FontWeight.semibold },
  appDesc: { fontSize: FontSize.xs, color: Colors.textDim, marginTop: 2 },
});
