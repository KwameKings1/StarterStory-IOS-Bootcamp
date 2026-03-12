import React from 'react';
import { View, Text, Image, ScrollView, StyleSheet, TouchableOpacity, Platform, SafeAreaView } from 'react-native';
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

  const restoreFromArchive = () => {
    if (!session || !userId) return;
    setSessions((prev) => [...prev, session]);
    setArchivedByUser((prev) => ({
      ...prev,
      [userId]: (prev[userId] ?? []).filter((s) => s.id !== session.id),
    }));
    router.back();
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
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topBlock}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.replace('/(tabs)')} activeOpacity={0.8}>
            <Image
              source={require('../../assets/images/icon.png')}
              style={styles.appIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <Text style={styles.title}>{session.title || 'Solution Name'}</Text>
        </View>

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
        <TouchableOpacity style={styles.restoreButton} onPress={restoreFromArchive} activeOpacity={0.8}>
          <Text style={styles.restoreButtonText}>Restore to entries</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.button} onPress={() => router.replace('/(tabs)')} activeOpacity={0.8}>
        <Text style={styles.buttonText}>Got another problem?</Text>
      </TouchableOpacity>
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
    paddingTop: 100,
    paddingHorizontal: 24,
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'space-between',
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
  restoreButton: {
    width: '100%',
    backgroundColor: 'transparent',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 2,
    borderColor: '#000',
  },
  restoreButtonText: { color: '#000', fontSize: 16, fontWeight: '600' },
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
