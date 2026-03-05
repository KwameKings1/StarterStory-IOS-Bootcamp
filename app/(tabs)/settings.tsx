import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Linking,
  Image,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';

const PRIVACY_POLICY_URL = 'https://example.com/privacy';
const TERMS_OF_SERVICE_URL = 'https://example.com/terms';
const EULA_URL = 'https://example.com/eula';

const listItemShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  android: { elevation: 2 },
});

export default function Settings() {
  const router = useRouter();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace('/login');
  };

  const openLink = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Navigation bar */}
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color="#111" />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Settings</Text>
        <View style={styles.navSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Account Settings header */}
        <View style={styles.accountHeader}>
          <Image
            source={require('../../assets/images/icon.png')}
            style={styles.accountIcon}
            resizeMode="contain"
          />
          <Text style={styles.sectionTitle}>Account Settings</Text>
          <Text style={styles.sectionSubtitle}>Manage your account and preferences</Text>
        </View>

        {/* Account options list */}
        <View style={styles.listBlock}>
          <TouchableOpacity style={[styles.listItem, listItemShadow]} activeOpacity={0.7}>
            <Text style={styles.listItemText}>Profile Information</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.listItem, listItemShadow]} activeOpacity={0.7}>
            <Text style={styles.listItemText}>Notifications</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        </View>

        {/* Legal & Support */}
        <Text style={styles.legalHeader}>Legal & Support</Text>
        <View style={styles.policyRow}>
          <TouchableOpacity onPress={() => openLink(PRIVACY_POLICY_URL)}>
            <Text style={styles.policyLink}>Privacy Policy</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => openLink(TERMS_OF_SERVICE_URL)}>
            <Text style={styles.policyLink}>Terms of Service</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => openLink(EULA_URL)}>
            <Text style={styles.policyLink}>EULA</Text>
          </TouchableOpacity>
        </View>

        {/* Sign Out */}
        <TouchableOpacity
          style={styles.signOutButton}
          onPress={handleSignOut}
          activeOpacity={0.8}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Version 1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  scrollContent: { padding: 24, paddingBottom: 40 },
  accountHeader: { alignItems: 'center', marginBottom: 24 },
  accountIcon: { width: 64, height: 64, borderRadius: 14, marginBottom: 16 },
  sectionTitle: { fontSize: 22, fontWeight: '700', color: '#111', marginBottom: 6, textAlign: 'center' },
  sectionSubtitle: { fontSize: 15, color: '#666', textAlign: 'center', marginBottom: 4 },
  listBlock: { marginBottom: 28 },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginBottom: 10,
  },
  listItemText: { fontSize: 16, fontWeight: '600', color: '#111' },
  legalHeader: { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 12, textAlign: 'center' },
  policyRow: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', marginBottom: 28 },
  policyLink: { marginHorizontal: 10, fontSize: 15, color: '#666' },
  signOutButton: {
    backgroundColor: '#c62828',
    paddingVertical: 16,
    borderRadius: 24,
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  signOutText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  version: { fontSize: 13, color: '#999', textAlign: 'center' },
});
