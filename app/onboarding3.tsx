import { useRouter } from 'expo-router';
import React from 'react';
import { Image, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const nextPath = `/personalization`;

export default function Onboarding3() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safeArea}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7} hitSlop={12}>
        <Ionicons name="arrow-back" size={24} color="#111" />
      </TouchableOpacity>
      <View style={styles.container}>
        <View style={styles.topSpacer} />
        <Image source={require('../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
        <View style={styles.middle}>
          <Text style={styles.headline}>
            Just take a{'\n'}
            deep breath, ask{'\n'}
            Home Boafo,{'\n'}
            and you’ll get the{'\n'}
            best home repair{'\n'}
            solution fast
          </Text>
        </View>
        <TouchableOpacity style={styles.button} onPress={() => router.push(nextPath)} activeOpacity={0.85}>
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
        <View style={styles.bottomSpacer} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f7e7ce' },
  backButton: { position: 'absolute', top: 56, left: 28, zIndex: 10 },
  container: { flex: 1, alignItems: 'center', paddingHorizontal: 28, backgroundColor: '#f7e7ce' },
  topSpacer: { height: 12 },
  bottomSpacer: { height: 28 },
  logo: { width: 72, height: 72, marginBottom: 20, borderRadius: 18, resizeMode: 'contain', backgroundColor: 'transparent', overflow: 'hidden' },
  headline: { fontSize: 36, lineHeight: 46, fontWeight: '800', textAlign: 'center', color: '#111' },
  middle: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  flexGrow: { flex: 1 },
  button: { backgroundColor: '#000', paddingVertical: 14, borderRadius: 14, width: '100%', maxWidth: 360 },
  buttonText: { color: '#fff', fontSize: 20, fontWeight: '700', textAlign: 'center' },
});
