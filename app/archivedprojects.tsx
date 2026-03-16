import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { AppIcon } from '@/components/AppIcon';
import { useRouter } from 'expo-router';
import { useAtom } from 'jotai';
import { archivedSessionsAtom, Session } from '@/lib/atoms';
import { Ionicons } from '@expo/vector-icons';

export default function ArchivedProjectsScreen() {
  const router = useRouter();
  const [archivedSessions] = useAtom(archivedSessionsAtom);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color="#111" />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Archived Projects</Text>
        <View style={styles.navSpacer} />
      </View>

      <View style={styles.accountHeader}>
        <TouchableOpacity onPress={() => router.replace('/(tabs)')} activeOpacity={0.8}>
          <AppIcon style={styles.accountIcon} />
        </TouchableOpacity>
        <Text style={styles.sectionSubtitle}>Your archived repair entries</Text>
      </View>

      <Text style={styles.sectionTitle}>Archived entries</Text>
      <FlatList
        data={archivedSessions}
        keyExtractor={(item: Session) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.entryItem}
            onPress={() => router.push(`/archived-detail?id=${item.id}`)}
            activeOpacity={0.7}
          >
            <View style={styles.entryTextWrap}>
              <Text style={styles.entryDate}>{item.date}</Text>
              <Text style={styles.entryTitle}>{item.title}</Text>
            </View>
            <View style={styles.entryRight}>
              {item.image ? (
                <View style={styles.photoIndicator}>
                  <Ionicons name="image" size={16} color="#666" />
                </View>
              ) : null}
              <Ionicons name="chevron-forward" size={20} color="#999" />
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No archived entries</Text>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f7e7ce' },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  backButton: { padding: 4 },
  navTitle: { fontSize: 18, fontWeight: '700', color: '#111' },
  navSpacer: { width: 32 },
  accountHeader: { alignItems: 'center', marginBottom: 24, marginTop: 24 },
  accountIcon: { width: 64, height: 64, borderRadius: 14, marginBottom: 16 },
  sectionSubtitle: { fontSize: 15, color: '#666', textAlign: 'center', marginBottom: 4 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#666',
    marginBottom: 12,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  listContent: { paddingHorizontal: 24, paddingBottom: 24 },
  entryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  entryTextWrap: { flex: 1 },
  entryDate: { fontSize: 13, color: '#666', marginBottom: 2 },
  entryTitle: { fontSize: 16, fontWeight: '600', color: '#111' },
  entryRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  photoIndicator: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { textAlign: 'center', marginTop: 24, color: '#999', fontSize: 15 },
});
