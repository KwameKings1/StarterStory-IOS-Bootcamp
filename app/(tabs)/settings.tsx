import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';

const PRIVACY_POLICY_URL = 'https://example.com/privacy';
const TERMS_OF_SERVICE_URL = 'https://example.com/terms';
const EULA_URL = 'https://example.com/eula';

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
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Text style={styles.title}>Settings</Text>

          <TouchableOpacity
            style={styles.button}
            onPress={handleSignOut}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>Sign Out</Text>
          </TouchableOpacity>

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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { flexGrow: 1, padding: 24, paddingTop: 32 },
  container: { alignItems: 'center', paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 32, color: '#111' },
  button: {
    backgroundColor: '#000',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 24,
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
    marginBottom: 32,
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  policyRow: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' },
  policyLink: { marginHorizontal: 10, fontSize: 14, color: '#111', textDecorationLine: 'underline' },
});
