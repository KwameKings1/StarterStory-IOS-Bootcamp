import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Platform, SafeAreaView, Image } from 'react-native';
import { AppIcon } from '@/components/AppIcon';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAtom, useSetAtom, useAtomValue } from 'jotai';
import { sessionsAtom, archivedSessionsAtom, archivedSessionsByUserAtom, currentUserIdAtom, Session } from '@/lib/atoms';
import { Ionicons } from '@expo/vector-icons';

const cardShadow = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  android: { elevation: 4 },
});

export default function Detail() {
  const router = useRouter();
  const { id, archived } = useLocalSearchParams<{ id: string; archived?: string }>();
  const [sessions] = useAtom(sessionsAtom);
  const [archivedSessions] = useAtom(archivedSessionsAtom);
  const setSessions = useSetAtom(sessionsAtom);
  const setArchivedByUser = useSetAtom(archivedSessionsByUserAtom);
  const userId = useAtomValue(currentUserIdAtom);
  const session: Session | undefined = archived === '1'
    ? archivedSessions.find((s: Session) => s.id === id)
    : sessions.find((s: Session) => s.id === id);

  const restoreFromArchive = async () => {
    if (!session || !userId) return;
    await setSessions((prev) => [...prev, session]);
    setArchivedByUser((prev) => ({
      ...prev,
      [userId]: (prev[userId] ?? []).filter((s) => s.id !== session.id),
    }));
    router.replace('/(tabs)');
  };

  if (!session) {
    return (
      <View style={[styles.page, styles.container]}>
        <Text style={styles.error}>Session not found</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {archived === '1' && (
        <View style={styles.navBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton} hitSlop={12}>
            <Ionicons name="arrow-back" size={24} color="#111" />
          </TouchableOpacity>
          <Text style={styles.navTitle} numberOfLines={1}>{session.title || 'Archived entry'}</Text>
          <View style={styles.navSpacer} />
        </View>
      )}
    <ScrollView
      contentContainerStyle={[styles.scrollContent, archived === '1' && styles.scrollContentArchived]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topBlock}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.replace('/(tabs)')} activeOpacity={0.8}>
            <AppIcon style={styles.appIcon} />
          </TouchableOpacity>
          <Text style={styles.title}>{session.title || 'Solution Name'}</Text>
        </View>

        {session.image ? (
          <View style={[styles.card, cardShadow, styles.photoCard]}>
            <Text style={styles.cardTitle}>Your photo</Text>
            <Image source={{ uri: session.image }} style={styles.savedPhoto} resizeMode="cover" />
          </View>
        ) : null}

        <View style={[styles.card, cardShadow]}>
          <Text style={styles.cardTitle}>Step by Step Instructions</Text>
          {session.facts && session.facts.length > 0 ? (
            session.facts.map((step: string, idx: number) => (
              <View key={idx} style={styles.stepRow}>
                <Text style={styles.stepNumber}>{idx + 1}</Text>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.placeholderText}>Instructions will appear here.</Text>
          )}
        </View>
      </View>

      {archived === '1' && (
        <TouchableOpacity style={styles.button} onPress={restoreFromArchive} activeOpacity={0.8}>
          <Text style={styles.buttonText}>Restore to Previous Projects</Text>
        </TouchableOpacity>
      )}

      {archived !== '1' && (
        <TouchableOpacity style={styles.button} onPress={() => router.replace('/(tabs)')} activeOpacity={0.8}>
          <Text style={styles.buttonText}>Got another problem?</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f7e7ce' },
  page: { flex: 1, backgroundColor: '#f7e7ce' },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.1)',
    backgroundColor: '#f7e7ce',
  },
  backButton: { padding: 4 },
  navTitle: { flex: 1, fontSize: 18, fontWeight: '700', color: '#111', textAlign: 'center', marginHorizontal: 8 },
  navSpacer: { width: 32 },
  container: { padding: 24, paddingBottom: 40 },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 56,
    paddingHorizontal: 24,
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scrollContentArchived: {
    paddingTop: 24,
  },
  topBlock: { width: '100%', alignItems: 'center' },
  error: { textAlign: 'center', marginTop: 32, color: 'red' },
  header: { alignItems: 'center', marginBottom: 24 },
  appIcon: {
    width: 72,
    height: 72,
    borderRadius: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111',
    textAlign: 'center',
  },
  card: {
    width: '100%',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  photoCard: { overflow: 'hidden' },
  savedPhoto: {
    width: '100%',
    height: 220,
    borderRadius: 8,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#111',
    marginBottom: 12,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#111',
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 24,
    marginRight: 12,
  },
  stepText: { flex: 1, fontSize: 15, color: '#111', lineHeight: 22 },
  placeholderText: { fontSize: 15, color: '#666', lineHeight: 22 },
  button: {
    width: '100%',
    backgroundColor: '#000',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
