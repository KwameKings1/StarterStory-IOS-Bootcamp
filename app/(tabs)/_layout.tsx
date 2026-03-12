import { Tabs } from 'expo-router';
import { useSetAtom } from 'jotai';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { HapticTab } from '@/components/HapticTab';
import { IconSymbol } from '@/components/ui/IconSymbol';
import TabBarBackground from '@/components/ui/TabBarBackground';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { currentUserIdAtom, archivedSessionsByUserAtom, Session } from '@/lib/atoms';
import { supabase } from '@/lib/supabase';

const ARCHIVED_STORAGE_KEY = 'archived_sessions_by_user';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const setCurrentUserId = useSetAtom(currentUserIdAtom);
  const setArchivedByUser = useSetAtom(archivedSessionsByUserAtom);

  useEffect(() => {
    const syncUser = async () => {
      const { data } = await supabase.auth.getSession();
      setCurrentUserId(data.session?.user?.id ?? null);
      // Re-hydrate archived sessions from storage so they persist across logout/login
      if (data.session?.user?.id) {
        try {
          const raw = await AsyncStorage.getItem(ARCHIVED_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as Record<string, unknown>;
            if (parsed && typeof parsed === 'object') {
              setArchivedByUser(parsed as Record<string, Session[]>);
            }
          }
        } catch {
          // ignore parse errors
        }
      }
    };
    syncUser();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUserId(session?.user?.id ?? null);
    });
    return () => {
      setCurrentUserId(null);
      listener?.subscription.unsubscribe();
    };
  }, [setCurrentUserId, setArchivedByUser]);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            // Use a transparent background on iOS to show the blur effect
            position: 'absolute',
            display: 'none'
          },
          default: {},
        }),
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="detail"
        options={{
          title: 'Detail Page',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="gearshape.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="loading"
        options={{
          title: 'Loading Screen',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}
