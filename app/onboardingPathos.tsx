import { useRouter } from 'expo-router';
import React from 'react';
import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function OnboardingPathos() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topRow}>
        <Image
          source={require('../assets/images/icon.png')}
          style={styles.logo}
        />
      </View>
      <View style={styles.middle}>
        <Image
          source={require('../assets/images/onboarding-pathos-illustration.png')}
          style={styles.illustration}
          resizeMode="contain"
        />
      </View>
      <View style={styles.titleWrap}>
        <Text style={styles.title}>Darn it, not again!</Text>
      </View>
      <View style={styles.buttonWrap}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/personalization')}
          activeOpacity={0.85}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  topRow: {
    alignItems: 'center',
    paddingTop: 12,
    paddingHorizontal: 28,
  },
  logo: { width: 64, height: 64, resizeMode: 'contain' },
  middle: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 28,
  },
  illustration: {
    width: '100%',
    maxWidth: 360,
    height: 310,
    resizeMode: 'contain',
  },
  titleWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '800',
    textAlign: 'center',
    color: '#111',
  },
  buttonWrap: {
    paddingHorizontal: 28,
    paddingTop: 16,
    paddingBottom: 24,
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: '#000',
    paddingVertical: 14,
    borderRadius: 14,
    width: '100%',
    maxWidth: 360,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
});
