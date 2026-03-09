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
import { Ionicons } from '@expo/vector-icons';

export default function OnboardingPathos() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safeArea}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7} hitSlop={12}>
        <Ionicons name="arrow-back" size={24} color="#111" />
      </TouchableOpacity>
      <View style={styles.topRow}>
        <Image
          source={require('../assets/images/icon.png')}
          style={styles.logo}
          resizeMode="contain"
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
        <Text style={styles.title}>Darn it,{'\n'}not again!</Text>
      </View>
      <View style={styles.buttonWrap}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/onboarding1')}
          activeOpacity={0.85}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f7e7ce' },
  backButton: { position: 'absolute', top: 56, left: 28, zIndex: 10 },
  topRow: {
    alignItems: 'center',
    paddingTop: 12,
    paddingHorizontal: 28,
  },
  logo: { width: 72, height: 72, marginBottom: 20, borderRadius: 18, resizeMode: 'contain', backgroundColor: 'transparent', overflow: 'hidden' },
  middle: {
    flex: 1,
    justifyContent: 'center',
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
    fontSize: 40,
    lineHeight: 48,
    fontWeight: '800',
    textAlign: 'center',
    color: '#111',
  },
  buttonWrap: {
    paddingHorizontal: 28,
    paddingTop: 16,
    paddingBottom: 24,
    backgroundColor: '#f7e7ce',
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
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
});
