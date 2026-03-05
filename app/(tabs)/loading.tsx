import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  SafeAreaView,
  Animated,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAtom } from 'jotai';
import { sessionsAtom, Session } from '@/lib/atoms';
import { parseEdgeFunctionResponse, type OpenAICompletionResponse } from '@/lib/parseEdgeFunctionResponse';
import { supabase, OPENAI_COMPLETION_EDGE_FUNCTION } from '@/lib/supabase';

function buildSessionFromCompletion(parsed: OpenAICompletionResponse, prompt: string): Session {
  const now = new Date();
  const dateStr = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}/${String(now.getFullYear()).slice(-2)}`;
  return {
    id: `session_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    date: dateStr,
    title: parsed.name_of_solution || 'Solution',
    summary: prompt,
    facts: Array.isArray(parsed.step_by_step_instructions) ? parsed.step_by_step_instructions : [],
    furtherImpact: Array.isArray(parsed.recommendations)
      ? parsed.recommendations.join('\n\n')
      : (parsed.recommendations || ''),
  };
}

export default function LoadingScreen() {
  const router = useRouter();
  const { prompt } = useLocalSearchParams<{ prompt: string }>();
  const [, setSessions] = useAtom(sessionsAtom);
  const spinValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const spinAnimation = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    );
    spinAnimation.start();
    return () => spinAnimation.stop();
  }, [spinValue]);

  useEffect(() => {
    (async () => {
      try {
        if (!prompt) throw new Error('No prompt provided');
        const response = await supabase.functions.invoke(OPENAI_COMPLETION_EDGE_FUNCTION, {
          body: { prompt },
        });
        if (!response) {
          throw new Error('Server did not respond. Please try again.');
        }
        if (response.error) {
          const err = response.error as { message?: string };
          throw new Error(err?.message || String(response.error));
        }
        const raw = response.data;
        if (raw === null || raw === undefined) {
          throw new Error('Invalid response from server');
        }
        const parsed = parseEdgeFunctionResponse(raw);
        const session = buildSessionFromCompletion(parsed, prompt);
        setSessions(async (prevOrPromise) => {
          const prev = await prevOrPromise;
          return [session, ...(Array.isArray(prev) ? prev : [])];
        });
        router.replace(`/detail?id=${session.id}`);
      } catch (error) {
        Alert.alert('Error', (error as Error).message);
        router.replace('/(tabs)');
      }
    })();
  }, [prompt, router, setSessions]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Ok got it!</Text>
        <Text style={styles.subtitle}>Loading your solution...</Text>
        <Animated.Image
          source={require('../../assets/images/icon.png')}
          style={[styles.icon, { transform: [{ rotate: spin }] }]}
          resizeMode="contain"
        />
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f7e7ce' },
  container: {
    flex: 1,
    backgroundColor: '#f7e7ce',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#111',
    textAlign: 'center',
    marginBottom: 40,
  },
  icon: {
    width: 160,
    height: 160,
    borderRadius: 36,
  },
});

