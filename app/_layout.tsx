import { currentUserIdAtom } from '@/lib/atoms';
import { supabase } from '@/lib/supabase';
import { useSetAtom } from 'jotai';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const [isSignedIn, setIsSignedIn] = useState<boolean | null>(null);
  const setCurrentUserId = useSetAtom(currentUserIdAtom);

  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      const hasSession = !!data.session && !!data.session.user;
      setCurrentUserId(data.session?.user?.id ?? null);
      setIsSignedIn(hasSession);
    };
    checkSession();
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      const isAuthenticated = !!session && !!session.user;
      setCurrentUserId(session?.user?.id ?? null);
      console.log('Auth state change:', event, 'isAuthenticated:', isAuthenticated);

      setIsSignedIn(isAuthenticated);

      if (event === 'SIGNED_IN' && isAuthenticated) {
        router.replace('/(tabs)');
      }
    });
    return () => {
      listener?.subscription.unsubscribe();
    };
  }, [setCurrentUserId]);

  if (!loaded || isSignedIn === null) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={DefaultTheme}>
        <Stack
          screenOptions={{ headerShown: false, gestureEnabled: false }}
        >
        {isSignedIn ? (
          <>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="account" />
            <Stack.Screen name="change-password" />
            <Stack.Screen name="projects" />
            <Stack.Screen name="homeprofile" />
            <Stack.Screen name="legalandsupport" />
            <Stack.Screen name="about" />
            <Stack.Screen name="+not-found" />
          </>
        ) : (
          <>
            <Stack.Screen name="index" />
            <Stack.Screen name="onboarding1" />
            <Stack.Screen name="onboarding2" />
            <Stack.Screen name="onboarding3" />
            <Stack.Screen name="onboardingPathos" />
            <Stack.Screen name="onboardingEthos" />
            <Stack.Screen name="onboardingLogos" />
            <Stack.Screen name="personalization" />
            <Stack.Screen name="personalization2" />
            <Stack.Screen name="personalizingscreen" />
            <Stack.Screen name="signup" />
            <Stack.Screen name="login" />
            <Stack.Screen name="+not-found" />
          </>
        )}
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
    </GestureHandlerRootView>
  );
}
