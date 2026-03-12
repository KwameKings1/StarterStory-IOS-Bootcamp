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

const PRIVACY_POLICY_URL = 'https://spangled-soybean-796.notion.site/Home-Boafo-Privacy-Policy-31a65221a29180d2965decbfaa3695e0';
const TERMS_OF_SERVICE_URL = 'https://spangled-soybean-796.notion.site/Home-Boafo-Terms-of-Service-31a65221a29180f8891deff30366ae22';
const EULA_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
const SUPPORT_EMAIL = 'kings@ayanode.com';

const listItemShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  android: { elevation: 2 },
});

export default function LegalAndSupport() {
  const router = useRouter();

  const openLink = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  const openEmail = () => {
    Linking.openURL(`mailto:${SUPPORT_EMAIL}`).catch(() => {});
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color="#111" />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Legal & Support</Text>
        <View style={styles.navSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.accountHeader}>
          <TouchableOpacity onPress={() => router.replace('/(tabs)')} activeOpacity={0.8}>
            <Image
              source={require('../assets/images/icon.png')}
              style={styles.accountIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <Text style={styles.sectionSubtitle}>Legal documents and support</Text>
        </View>

        <View style={styles.listBlock}>
          <TouchableOpacity
            style={[styles.listItem, listItemShadow]}
            onPress={() => openLink(PRIVACY_POLICY_URL)}
            activeOpacity={0.7}
          >
            <Text style={styles.listItemText}>Privacy Policy</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.listItem, listItemShadow]}
            onPress={() => openLink(TERMS_OF_SERVICE_URL)}
            activeOpacity={0.7}
          >
            <Text style={styles.listItemText}>Terms of Service</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.listItem, listItemShadow]}
            onPress={() => openLink(EULA_URL)}
            activeOpacity={0.7}
          >
            <Text style={styles.listItemText}>EULA</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.listItem, listItemShadow]}
            onPress={openEmail}
            activeOpacity={0.7}
          >
            <Text style={styles.listItemText}>Contact Support</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        </View>

        <Text style={styles.supportHint}>Contact us at {SUPPORT_EMAIL}</Text>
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
  supportHint: { fontSize: 14, color: '#666', textAlign: 'center' },
});
