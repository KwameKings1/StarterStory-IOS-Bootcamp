import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Alert,
  Share,
  Modal,
  Pressable,
} from 'react-native';
import { AppIcon } from '@/components/AppIcon';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { sessionsAtom, sessionsByUserAtom, currentUserIdAtom, pendingImageUriAtom, archivedSessionsByUserAtom, Session } from '@/lib/atoms';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Swipeable } from 'react-native-gesture-handler';

const SESSIONS_STORAGE_KEY = 'sessions_by_user';

const OUT_OF_SCOPE_TITLE = 'Not a home repair question';
const OUT_OF_SCOPE_MESSAGE =
  'MyHomey only helps with do-it-yourself (DIY) problems around the house. Please ask about something you can fix at home (e.g. leaks, squeaky doors, broken fixtures, painting, simple repairs).';

/** Only block prompts that are clearly off-topic (math, English trivia). Questions in any language about home repair are allowed. */
const OFF_TOPIC_PATTERNS: RegExp[] = [
  /\d+\s*[\+\-\*\/x×]\s*\d+/,                    // math: 1+1, 2 - 3
  /\bcalculate\b/i,
  /\bsolve\s+(for|equation)\b/i,
  /\bcapital\s+of\b/i,
  /\bwho\s+is\b/i,
  /\bdefine\s+/i,
  /\bpopulation\s+of\b/i,
  /\bhow\s+many\s+countries\b/i,
  /\bwho\s+wrote\b/i,
  /\bwhat\s+is\s+the\s+meaning\s+of\b/i,
  /\bconvert\s+\d+\s*(to|into)/i,
  /\b(\d+)\s*[+\-*\/]\s*(\d+)\s*=/i,             // 1+1=
];

function isPromptOutOfScope(prompt: string): boolean {
  const trimmed = prompt.trim();
  if (trimmed.length < 3) return true;
  return OFF_TOPIC_PATTERNS.some((re) => re.test(prompt));
}

export default function HomeScreen() {
  const router = useRouter();
  const [sessions] = useAtom(sessionsAtom);
  const userId = useAtomValue(currentUserIdAtom);
  const archivedByUser = useAtomValue(archivedSessionsByUserAtom);
  const setSessionsByUser = useSetAtom(sessionsByUserAtom);
  const setArchivedByUser = useSetAtom(archivedSessionsByUserAtom);
  const setSessions = useSetAtom(sessionsAtom);
  const setPendingImageUri = useSetAtom(pendingImageUriAtom);
  const [input, setInput] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [appMenuVisible, setAppMenuVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSessions = React.useMemo(() => {
    if (!searchQuery.trim()) return sessions;
    const q = searchQuery.toLowerCase().trim();
    return (Array.isArray(sessions) ? sessions : []).filter(
      (s: Session) =>
        (s.title?.toLowerCase().includes(q)) ||
        (s.summary?.toLowerCase().includes(q)) ||
        (s.date?.toLowerCase().includes(q))
    );
  }, [sessions, searchQuery]);

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Camera access', 'Camera permission is needed to take a photo of your repair problem.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const clearPhoto = () => setPhotoUri(null);

  // Prime sessions from AsyncStorage on mount so previous entries show immediately after login
  useEffect(() => {
    if (!userId) return;
    AsyncStorage.getItem(SESSIONS_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        try {
          const byUser = JSON.parse(raw) as Record<string, Session[]>;
          if (byUser && typeof byUser === 'object') {
            setSessionsByUser(async (prev) => {
              const p = await Promise.resolve(prev);
              return { ...(p && typeof p === 'object' ? p : {}), ...byUser };
            });
          }
        } catch {
          // ignore parse errors
        }
      })
      .catch(() => {});
  }, [userId, setSessionsByUser]);

  const handleSubmit = () => {
    const text = input.trim();
    if (!text && !photoUri) return;
    const prompt = text || "I have a home repair problem (see attached photo).";
    if (text && isPromptOutOfScope(text)) {
      Alert.alert(OUT_OF_SCOPE_TITLE, OUT_OF_SCOPE_MESSAGE);
      return;
    }
    if (photoUri) {
      setPendingImageUri(photoUri);
      setPhotoUri(null);
    }
    router.push(`/loading?prompt=${encodeURIComponent(prompt)}`);
    setInput('');
  };

  const handleShare = async (item: Session) => {
    try {
      const parts: string[] = [item.title];
      if (item.summary) parts.push(`Original question:\n${item.summary}`);
      if (item.facts && item.facts.length > 0) {
        const steps = item.facts.map((step, i) => `${i + 1}. ${step}`).join('\n');
        parts.push(`Step by step instructions:\n${steps}`);
      }
      await Share.share({
        message: parts.join('\n\n'),
        title: item.title,
      });
    } catch {
      // user cancelled or share failed
    }
  };

  const handleArchive = (item: Session) => {
    if (!userId) return;
    setSessions(async (prev) => {
      const p = await Promise.resolve(prev);
      return p.filter((s: Session) => s.id !== item.id);
    });
    const byUser =
      archivedByUser &&
      typeof archivedByUser === 'object' &&
      !(archivedByUser instanceof Promise)
        ? archivedByUser
        : {};
    setArchivedByUser({
      ...byUser,
      [userId]: [...(byUser[userId] ?? []), item],
    });
  };

  const handleDelete = (item: Session) => {
    Alert.alert(
      'Delete entry',
      `Remove "${item.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            setSessions(async (prev) => {
              const p = await Promise.resolve(prev);
              return p.filter((s: Session) => s.id !== item.id);
            }),
        },
      ]
    );
  };

  const renderRightActions = (item: Session) => (
    <View style={styles.actionsRow}>
      <TouchableOpacity style={[styles.actionBtn, styles.actionShare]} onPress={() => handleShare(item)}>
        <Ionicons name="share-outline" size={20} color="#fff" />
        <Text style={styles.actionLabel}>Share</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.actionBtn, styles.actionArchive]} onPress={() => handleArchive(item)}>
        <Ionicons name="archive-outline" size={20} color="#fff" />
        <Text style={styles.actionLabel}>Archive</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.actionBtn, styles.actionDelete]} onPress={() => handleDelete(item)}>
        <Ionicons name="trash-outline" size={20} color="#fff" />
        <Text style={styles.actionLabel}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoid}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
        {/* Header: logo + title + settings */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setAppMenuVisible(true)} activeOpacity={0.8} hitSlop={8}>
            <AppIcon style={styles.logo} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>MyHomey</Text>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/settings')}
            hitSlop={12}
            style={styles.settingsButton}
          >
            <Ionicons name="settings-outline" size={26} color="#111" />
          </TouchableOpacity>
        </View>

        <Modal
          visible={appMenuVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setAppMenuVisible(false)}
        >
          <Pressable style={styles.menuBackdrop} onPress={() => setAppMenuVisible(false)}>
            <Pressable style={styles.menuCard} onPress={(e) => e.stopPropagation()}>
              <Text style={styles.menuTitle}>Menu</Text>
              <TouchableOpacity
                style={styles.menuItem}
                activeOpacity={0.7}
                onPress={() => {
                  setAppMenuVisible(false);
                  router.push('/homeprofile');
                }}
              >
                <Text style={styles.menuItemText}>Home Profile</Text>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.menuItem}
                activeOpacity={0.7}
                onPress={() => {
                  setAppMenuVisible(false);
                  router.push('/archivedprojects');
                }}
              >
                <Text style={styles.menuItemText}>Archived Projects</Text>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </TouchableOpacity>
            </Pressable>
          </Pressable>
        </Modal>

        {/* Previous Projects section */}
        <Text style={styles.sectionTitle}>Previous Projects</Text>
        <View style={styles.searchBarWrap}>
          <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search projects..."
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
            <Swipeable renderRightActions={() => renderRightActions(item)}>
              <TouchableOpacity
                style={styles.entryItem}
                onPress={() => router.push(`/detail?id=${item.id}`)}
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
            </Swipeable>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {searchQuery.trim() ? `No results for "${searchQuery.trim()}"` : 'No previous projects'}
            </Text>
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />

        {/* Bottom input bar */}
        {photoUri ? (
          <View style={styles.photoPreviewWrap}>
            <Image source={{ uri: photoUri }} style={styles.photoPreview} resizeMode="cover" />
            <TouchableOpacity style={styles.removePhotoButton} onPress={clearPhoto} hitSlop={8}>
              <Ionicons name="close-circle" size={28} color="#fff" />
            </TouchableOpacity>
          </View>
        ) : null}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.textInput}
            placeholder="What's the problem in your home?"
            placeholderTextColor="rgba(255,255,255,0.7)"
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
          />
          <TouchableOpacity style={styles.mediaButton} onPress={handleTakePhoto} hitSlop={8}>
            <Ionicons name="camera-outline" size={28} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.sendButton}
            onPress={handleSubmit}
            activeOpacity={0.8}
          >
            <Ionicons name="chevron-forward" size={30} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardAvoid: { flex: 1, backgroundColor: '#f7e7ce' },
  safeArea: { flex: 1, backgroundColor: '#f7e7ce' },
  container: { flex: 1, backgroundColor: '#f7e7ce' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
  },
  logo: { width: 44, height: 44, borderRadius: 12 },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 20, fontWeight: '700', color: '#111' },
  settingsButton: { padding: 4 },
  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-start',
    paddingTop: 56,
    paddingHorizontal: 24,
    alignItems: 'flex-start',
  },
  menuCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 4,
    minWidth: 220,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 8 },
      android: { elevation: 6 },
    }),
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  menuItemText: { fontSize: 18, fontWeight: '600', color: '#111' },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#666',
    marginTop: 10,
    marginBottom: 12,
    paddingHorizontal: 24,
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
  actionsRow: { flexDirection: 'row', alignItems: 'stretch', marginBottom: 10 },
  actionBtn: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 72,
    paddingHorizontal: 8,
  },
  actionShare: { backgroundColor: '#007AFF' },
  actionArchive: { backgroundColor: '#FF9500' },
  actionDelete: { backgroundColor: '#FF3B30' },
  actionLabel: { color: '#fff', fontSize: 11, marginTop: 4 },
  photoPreviewWrap: {
    position: 'relative',
    alignSelf: 'center',
    marginBottom: 8,
    marginHorizontal: 24,
  },
  photoPreview: { width: 120, height: 120, borderRadius: 12 },
  removePhotoButton: { position: 'absolute', top: -6, right: -6 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000',
    paddingVertical: 36,
    paddingHorizontal: 28,
    paddingBottom: 44,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    gap: 10,
  },
  textInput: {
    flex: 1,
    color: '#fff',
    fontSize: 22,
    paddingVertical: 16,
    paddingHorizontal: 0,
    maxHeight: 160,
  },
  mediaButton: { padding: 8 },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
