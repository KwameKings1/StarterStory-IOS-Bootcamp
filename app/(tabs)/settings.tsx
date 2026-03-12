import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Image,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const listItemShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  android: { elevation: 2 },
});

export default function Settings() {
  const router = useRouter();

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
        {/* Account header */}
        <View style={styles.accountHeader}>
          <TouchableOpacity onPress={() => router.replace('/(tabs)')} activeOpacity={0.8}>
            <Image
              source={require('../../assets/images/icon.png')}
              style={styles.accountIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <Text style={styles.sectionSubtitle}>Manage your account and preferences</Text>
        </View>

        {/* Account options list */}
        <View style={styles.listBlock}>
          <TouchableOpacity
            style={[styles.listItem, listItemShadow]}
            activeOpacity={0.7}
            onPress={() => router.push('/account')}
          >
            <Text style={styles.listItemText}>Account</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.listItem, listItemShadow]}
            activeOpacity={0.7}
            onPress={() => router.push('/homeprofile')}
          >
            <Text style={styles.listItemText}>Home Profile</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.listItem, listItemShadow]}
            activeOpacity={0.7}
            onPress={() => router.push('/projects')}
          >
            <Text style={styles.listItemText}>Archived Projects</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.listItem, listItemShadow]}
            activeOpacity={0.7}
            onPress={() => router.push('/legalandsupport')}
          >
            <Text style={styles.listItemText}>Legal & Support</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.listItem, listItemShadow]}
            activeOpacity={0.7}
            onPress={() => router.push('/about')}
          >
            <Text style={styles.listItemText}>About</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        </View>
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
});
