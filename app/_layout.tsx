import { currentUserIdAtom } from '@/lib/atoms';
import { supabase } from '@/lib/supabase';
import { useSetAtom } from 'jotai';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppIcon } from '@/components/AppIcon';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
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
      {/* Preload app icon into expo-image cache so it appears immediately on every screen */}
      <View style={styles.iconPreload} pointerEvents="none">
        <AppIcon style={styles.iconPreloadImage} />
      </View>
      <ThemeProvider value={DefaultTheme}>
        <Stack
          screenOptions={{ headerShown: false, gestureEnabled: false }}
        >
        {isSignedIn ? (
          <>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="account" />
            <Stack.Screen name="change-password" />
            <Stack.Screen name="archivedprojects" />
            <Stack.Screen name="archived-detail" />
            <Stack.Screen name="homeprofile" />
            <Stack.Screen name="legal" />
            <Stack.Screen name="support" />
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

const styles = StyleSheet.create({
  iconPreload: {
    position: 'absolute',
    left: -9999,
    top: 0,
    width: 72,
    height: 72,
    overflow: 'hidden',
    opacity: 0,
    zIndex: -1,
  },
  iconPreloadImage: {
    width: 72,
    height: 72,
    borderRadius: 18,
  },
});
