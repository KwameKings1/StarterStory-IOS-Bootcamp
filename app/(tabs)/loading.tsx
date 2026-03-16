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
import { useAtom, useAtomValue } from 'jotai';
import { sessionsAtom, pendingImageUriAtom, personalizationAtom, Session } from '@/lib/atoms';
import { readAsStringAsync } from 'expo-file-system/legacy';
import { parseEdgeFunctionResponse, type OpenAICompletionResponse } from '@/lib/parseEdgeFunctionResponse';
import { supabase, OPENAI_COMPLETION_EDGE_FUNCTION } from '@/lib/supabase';

/** When user sends only a photo, index uses this prompt; we must wait for imageUri before calling the API. */
const PHOTO_ONLY_PROMPT = 'I have a home repair problem (see attached photo).';

function buildSessionFromCompletion(parsed: OpenAICompletionResponse, prompt: string, image?: string): Session {
  const now = new Date();
  const dateStr = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}/${String(now.getFullYear()).slice(-2)}`;
  return {
    id: `session_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    date: dateStr,
    title: parsed.name_of_solution || 'Solution',
    image,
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
  const [imageUri, setImageUri] = useAtom(pendingImageUriAtom);
  const personalization = useAtomValue(personalizationAtom);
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
        // If this is a photo-only submission, wait for imageUri to be set before calling the API
        // so we don't request a generic solution first (setPendingImageUri is async and may not be visible yet).
        if (prompt === PHOTO_ONLY_PROMPT && !imageUri) return;
        const body: { prompt: string; imageUri?: string; imageBase64?: string; homeProfile?: string } = { prompt };
        if (personalization && (personalization.q3?.length || personalization.q4?.length || personalization.q5?.length)) {
          const parts: string[] = [];
          if (personalization.q3?.length) parts.push(`Place type(s): ${personalization.q3.join(', ')}`);
          if (personalization.q4?.length) parts.push(`Lives with: ${personalization.q4.join(', ')}`);
          if (personalization.q5?.length) parts.push(`Priorities: ${personalization.q5.join(', ')}`);
          if (parts.length) body.homeProfile = parts.join('. ');
        }
        let savedImage: string | undefined;
        if (imageUri) {
          const isLocal = imageUri.startsWith('file://') || !imageUri.startsWith('http');
          if (isLocal) {
            try {
              const base64 = await readAsStringAsync(imageUri, { encoding: 'base64' });
              body.imageBase64 = base64;
              savedImage = `data:image/jpeg;base64,${base64}`;
            } catch {
              body.imageUri = imageUri;
              savedImage = imageUri;
            }
          } else {
            body.imageUri = imageUri;
            savedImage = imageUri;
          }
          setImageUri(null);
        }
        const response = await supabase.functions.invoke(OPENAI_COMPLETION_EDGE_FUNCTION, {
          body,
        });
        if (!response) {
          throw new Error('Server did not respond. Please try again.');
        }
        if (response.error) {
          const err = response.error as { message?: string; context?: Response };
          let message = (response.data as { error?: string; details?: string } | null)?.error ?? err?.message ?? String(response.error);
          if (message === 'Edge Function returned a non-2xx status code' && err?.context) {
            try {
              const body = await (err.context as Response).json() as { error?: string };
              if (body?.error) message = body.error;
            } catch {
              // keep generic message
            }
          }
          if (message === 'Edge Function returned a non-2xx status code') {
            message = 'The solution service returned an error. Check that the openai-completion edge function is deployed and OPENAI_API_KEY is set in Supabase secrets.';
          }
          throw new Error(message);
        }
        const raw = response.data;
        if (raw === null || raw === undefined) {
          throw new Error('Invalid response from server');
        }
        if (typeof raw === 'object' && raw !== null && (raw as { out_of_scope?: boolean }).out_of_scope) {
          const msg = (raw as { message?: string }).message ?? 'This question is not about home repair. MyHomey only helps with DIY problems around the house.';
          setImageUri(null);
          Alert.alert('Not a home repair question', msg, [{ text: 'OK', onPress: () => router.replace('/(tabs)') }]);
          return;
        }
        const parsed = parseEdgeFunctionResponse(raw);
        const session = buildSessionFromCompletion(parsed, prompt, savedImage);
        setSessions(async (prevOrPromise) => {
          const prev = await prevOrPromise;
          return [session, ...(Array.isArray(prev) ? prev : [])];
        });
        router.replace(`/detail?id=${session.id}`);
      } catch (error) {
        setImageUri(null);
        Alert.alert('Error', (error as Error).message);
        router.replace('/(tabs)');
      }
    })();
  }, [prompt, imageUri, router, setSessions, setImageUri, personalization]);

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

