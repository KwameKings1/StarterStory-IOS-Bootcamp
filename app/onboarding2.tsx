import { useRouter } from 'expo-router';
import React from 'react';
import { Image, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function Onboarding2() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.topSpacer} />
        <Image source={require('../assets/images/icon.png')} style={styles.logoSmall} />
        <View style={styles.flexGrow} />
        <Text style={styles.headline}>
          Don’t want to be{'\n'}
          like other people{'\n'}
          and waste time{'\n'}
          searching for{'\n'}
          the best{'\n'}
          solution?
        </Text>
        <View style={styles.flexGrow} />
        <TouchableOpacity style={styles.button} onPress={() => router.push('/onboarding3')} activeOpacity={0.85}>
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
        <View style={styles.bottomSpacer} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1, alignItems: 'center', paddingHorizontal: 28, backgroundColor: '#fff' },
  topSpacer: { height: 12 },
  bottomSpacer: { height: 28 },
  logoSmall: { width: 64, height: 64, resizeMode: 'contain' },
  headline: { fontSize: 26, lineHeight: 34, fontWeight: '800', textAlign: 'center', color: '#111' },
  flexGrow: { flex: 1 },
  button: { backgroundColor: '#000', paddingVertical: 14, borderRadius: 14, width: '100%', maxWidth: 360 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700', textAlign: 'center' },
});
