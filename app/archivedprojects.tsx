import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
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
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSessions = useMemo(() => {
    if (!searchQuery.trim()) return archivedSessions;
    const q = searchQuery.toLowerCase().trim();
    return archivedSessions.filter(
      (s: Session) =>
        (s.title?.toLowerCase().includes(q)) ||
        (s.summary?.toLowerCase().includes(q)) ||
        (s.date?.toLowerCase().includes(q))
    );
  }, [archivedSessions, searchQuery]);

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

      <Text style={styles.sectionTitle}>Archived Projects</Text>
      <View style={styles.searchBarWrap}>
        <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search archived projects..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
        />
        {searchQuery.length > 0 ? (
          <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={8} style={styles.searchClear}>
            <Ionicons name="close-circle" size={20} color="#999" />
          </TouchableOpacity>
        ) : null}
      </View>
      <FlatList
        data={filteredSessions}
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
          <Text style={styles.emptyText}>
            {searchQuery.trim() ? `No results for "${searchQuery.trim()}"` : 'No archived projects'}
          </Text>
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
  searchBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e5e5e5',
    borderRadius: 10,
    marginHorizontal: 24,
    marginBottom: 20,
    paddingHorizontal: 12,
  },
  searchIcon: { marginRight: 8 },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111',
    paddingVertical: 12,
    paddingRight: 8,
  },
  searchClear: { padding: 4 },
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
