import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Platform,
  Share,
  Alert,
  Image,
} from 'react-native';
import { AppIcon } from '@/components/AppIcon';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';

const APP_VERSION = '1.0.0';
const APP_ICON = require('../assets/images/icon.png');
const SHARE_MESSAGE = 'Check out MyHomey — your DIY companion for home repairs!';

const listItemShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  android: { elevation: 2 },
});

export default function About() {
  const router = useRouter();

  const handleShare = async () => {
    try {
      const resolved = Image.resolveAssetSource(APP_ICON);
      const iconUri = resolved?.uri;
      const isLocalUri = iconUri && !iconUri.startsWith('http://') && !iconUri.startsWith('https://');
      const canShare = Platform.OS !== 'web' && (await Sharing.isAvailableAsync());
      if (canShare && isLocalUri && iconUri) {
        await Sharing.shareAsync(iconUri, {
          mimeType: 'image/png',
          dialogTitle: SHARE_MESSAGE,
        });
      } else {
        await Share.share({
          message: SHARE_MESSAGE,
          title: 'MyHomey',
        });
      }
    } catch (err) {
      if ((err as Error).message !== 'User did not share') {
        try {
          await Share.share({
            message: SHARE_MESSAGE,
            title: 'MyHomey',
          });
        } catch (fallbackErr) {
          Alert.alert('Error', 'Could not open share sheet.');
        }
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color="#111" />
        </TouchableOpacity>
        <Text style={styles.navTitle}>About</Text>
        <View style={styles.navSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.accountHeader}>
          <TouchableOpacity onPress={() => router.replace('/(tabs)')} activeOpacity={0.8}>
            <AppIcon style={styles.accountIcon} />
          </TouchableOpacity>
          <Text style={styles.sectionSubtitle}>About MyHomey</Text>
        </View>

        <View style={[styles.versionCard, listItemShadow]}>
          <Text style={styles.versionLabel}>Version</Text>
          <Text style={styles.versionValue}>{APP_VERSION}</Text>
        </View>

        <Text style={styles.sectionTitle}>Release notes</Text>
        <View style={[styles.notesCard, listItemShadow]}>
          <Text style={styles.notesText}>
            Version 1.0.0 — Initial release. MyHomey helps you with step-by-step DIY home repair solutions.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.listItem, listItemShadow]}
          onPress={handleShare}
          activeOpacity={0.7}
        >
          <Text style={styles.listItemText}>Share MyHomey</Text>
          <Ionicons name="share-outline" size={20} color="#999" />
        </TouchableOpacity>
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
  versionCard: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginBottom: 24,
  },
  versionLabel: { fontSize: 14, color: '#666', marginBottom: 4 },
  versionValue: { fontSize: 18, fontWeight: '700', color: '#111' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 10 },
  notesCard: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginBottom: 24,
  },
  notesText: { fontSize: 15, color: '#333', lineHeight: 22 },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  listItemText: { fontSize: 16, fontWeight: '600', color: '#111' },
});
