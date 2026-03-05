import { PersonalizationAnswers, personalizationAtom } from '@/lib/atoms';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSetAtom } from 'jotai';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, SafeAreaView, StyleSheet, Text, View } from 'react-native';

export default function PersonalizingScreen() {
  const router = useRouter();
  const setPersonalization = useSetAtom(personalizationAtom);
  const { q1, q2, q3, q4, q5, q6 } = useLocalSearchParams<{
    q1?: string;
    q2?: string;
    q3?: string | string[];
    q4?: string | string[];
    q5?: string | string[];
    q6?: string | string[];
  }>();

  const progressAnim = useRef(new Animated.Value(0)).current;
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const toArray = (value?: string | string[]) =>
      Array.isArray(value) ? value : value ? [value] : [];

    const answers: PersonalizationAnswers = {
      q1: q1 || '',
      q2: q2 || '',
      q3: toArray(q3),
      q4: toArray(q4),
      q5: toArray(q5),
      q6: toArray(q6),
    };
    setPersonalization(answers);

    Animated.timing(progressAnim, {
      toValue: 100,
      duration: 7000,
      useNativeDriver: false,
    }).start();

    const progressListener = progressAnim.addListener(({ value }) => {
      setProgress(Math.round(value));
    });

    const timer = setTimeout(() => {
      progressAnim.removeListener(progressListener);
      router.replace('/signup');
    }, 7000);

    return () => {
      progressAnim.removeListener(progressListener);
      clearTimeout(timer);
    };
  }, [q1, q2, q3, q4, q5, q6, setPersonalization, router, progressAnim]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Generating</Text>
        <Text style={styles.subtitle}>your first experience</Text>
        <Image
          source={require('../assets/images/icon.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.progress}>{progress}% complete</Text>
        <View style={styles.button}>
          <Text style={styles.buttonText}>Please Wait</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f7e7ce' },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#f7e7ce',
  },
  title: { fontSize: 36, fontWeight: '700', marginBottom: 4, textAlign: 'center', color: '#111' },
  subtitle: { fontSize: 22, color: '#111', marginBottom: 32, textAlign: 'center', fontWeight: '400' },
  logo: { width: 88, height: 88, marginBottom: 32, borderRadius: 20 },
  progress: { fontSize: 20, color: '#999', marginBottom: 32, textAlign: 'center' },
  button: {
    backgroundColor: '#000',
    paddingVertical: 18,
    paddingHorizontal: 48,
    borderRadius: 24,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700', textAlign: 'center' },
}); 