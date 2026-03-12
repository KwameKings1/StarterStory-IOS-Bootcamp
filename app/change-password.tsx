import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';

export default function ChangePassword() {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [hideNew, setHideNew] = useState(true);
  const [hideConfirm, setHideConfirm] = useState(true);

  const handleSubmit = async () => {
    const trimmed = newPassword.trim();
    const confirmTrimmed = confirmPassword.trim();
    if (!trimmed) {
      Alert.alert('Error', 'Please enter a new password.');
      return;
    }
    if (trimmed.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters.');
      return;
    }
    if (trimmed !== confirmTrimmed) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: trimmed });
      if (error) throw error;
      Alert.alert('Success', 'Your password has been updated.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err) {
      Alert.alert('Error', (err as Error)?.message ?? 'Could not update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboard}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.navBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton} hitSlop={12}>
            <Ionicons name="arrow-back" size={24} color="#111" />
          </TouchableOpacity>
          <Text style={styles.navTitle}>Change password</Text>
          <View style={styles.navSpacer} />
        </View>

        <View style={styles.content}>
          <View style={styles.accountHeader}>
            <TouchableOpacity onPress={() => router.replace('/(tabs)')} activeOpacity={0.8}>
              <Image
                source={require('../assets/images/icon.png')}
                style={styles.accountIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <Text style={styles.sectionSubtitle}>Set a new password</Text>
          </View>

          <Text style={styles.label}>New password</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="Enter new password"
              placeholderTextColor="#999"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry={hideNew}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity onPress={() => setHideNew(!hideNew)} style={styles.eye}>
              <Ionicons name={hideNew ? 'eye-off-outline' : 'eye-outline'} size={22} color="#666" />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Confirm new password</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="Confirm new password"
              placeholderTextColor="#999"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={hideConfirm}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity onPress={() => setHideConfirm(!hideConfirm)} style={styles.eye}>
              <Ionicons name={hideConfirm ? 'eye-off-outline' : 'eye-outline'} size={22} color="#666" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitDisabled]}
            onPress={handleSubmit}
            activeOpacity={0.8}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.submitText}>Update password</Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboard: { flex: 1, backgroundColor: '#f7e7ce' },
  safeArea: { flex: 1, backgroundColor: '#f7e7ce' },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  backButton: { padding: 4 },
  navTitle: { fontSize: 18, fontWeight: '700', color: '#111' },
  navSpacer: { width: 32 },
  content: { padding: 24 },
  accountHeader: { alignItems: 'center', marginBottom: 24 },
  accountIcon: { width: 64, height: 64, borderRadius: 14, marginBottom: 16 },
  sectionSubtitle: { fontSize: 15, color: '#666', textAlign: 'center', marginBottom: 4 },
  label: { fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 8 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f5f5f5', borderRadius: 12, marginBottom: 20, paddingHorizontal: 14 },
  input: { flex: 1, paddingVertical: 14, fontSize: 16, color: '#111' },
  eye: { padding: 8 },
  submitButton: { backgroundColor: '#000', paddingVertical: 16, borderRadius: 24, alignItems: 'center', marginTop: 12 },
  submitDisabled: { opacity: 0.7 },
  submitText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
