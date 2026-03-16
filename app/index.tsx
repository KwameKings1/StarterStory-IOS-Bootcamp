import { useRouter } from 'expo-router';
import React from 'react';
import { Image, Pressable, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const nextPath = `/onboarding1`;
const loginPath = `/login`;

export default function Start() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.flexGrow} />
        <Image source={require('../assets/images/icon.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>MyHomey</Text>
        <Text style={styles.subtitle}>Your companion for{'\n'}DIY home repairs</Text>
        <View style={styles.flexGrow} />
        <TouchableOpacity style={styles.button} onPress={() => router.push(nextPath)} activeOpacity={0.85}>
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>
        <Pressable onPress={() => router.push(`${loginPath}?from=welcome`)} hitSlop={10}>
          <Text style={styles.signInText}>or Sign In Here</Text>
        </Pressable>
        <View style={styles.spacer} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f7e7ce' },
  container: { flex: 1, alignItems: 'center', paddingHorizontal: 28, backgroundColor: '#f7e7ce' },
  spacer: { height: 28 },
  logo: { width: 160, height: 160, marginBottom: 28, borderRadius: 28, backgroundColor: 'transparent', overflow: 'hidden' },
  title: { fontSize: 52, fontWeight: '800', marginBottom: 12, textAlign: 'center', color: '#111' },
  subtitle: { fontSize: 24, lineHeight: 34, color: '#111', textAlign: 'center' },
  flexGrow: { flex: 1 },
  button: { backgroundColor: '#000', paddingVertical: 14, borderRadius: 14, marginTop: 24, marginBottom: 12, width: '100%', maxWidth: 360 },
  buttonText: { color: '#fff', fontSize: 20, fontWeight: '700', textAlign: 'center' },
  signInText: { color: '#111', fontSize: 18, textAlign: 'center', textDecorationLine: 'underline' },
});
