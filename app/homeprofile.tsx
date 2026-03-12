import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Image,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAtom } from 'jotai';
import { Ionicons } from '@expo/vector-icons';
import { PersonalizationAnswers, personalizationAtom } from '@/lib/atoms';

const listItemShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  android: { elevation: 2 },
});

const PLACE_CHOICES = ['Apartment', 'Condo', 'Townhouse', 'Single-family home', 'Mobile home'];
const LIVE_WITH_CHOICES = ['Kids', 'Elderly adults', 'Pets', 'Roommates'];
const PRIORITY_CHOICES = ['Save money', 'Save time', 'Long-term durability', 'Quickest fix'];

export default function HomeProfileScreen() {
  const router = useRouter();
  const [savedProfile, setSavedProfile] = useAtom(personalizationAtom);
  const [q3, setQ3] = useState<string[]>([]);
  const [q4, setQ4] = useState<string[]>([]);
  const [q5, setQ5] = useState<string[]>([]);

  useEffect(() => {
    if (savedProfile) {
      setQ3(Array.isArray(savedProfile.q3) ? savedProfile.q3 : []);
      setQ4(Array.isArray(savedProfile.q4) ? savedProfile.q4 : []);
      setQ5(Array.isArray(savedProfile.q5) ? savedProfile.q5 : []);
    }
  }, [savedProfile]);

  const toggle = (choice: string, current: string[], setter: (v: string[]) => void) => {
    setter(current.includes(choice) ? current.filter((c) => c !== choice) : [...current, choice]);
  };

  const handleSave = () => {
    if (q3.length === 0) {
      Alert.alert('Required', 'Please select at least one type of place you live in.');
      return;
    }
    if (q4.length === 0) {
      Alert.alert('Required', 'Please select at least one option for "Do you live with...?"');
      return;
    }
    if (q5.length === 0) {
      Alert.alert('Required', 'Please select at least one option for "Which matters more to you?"');
      return;
    }
    const updated: PersonalizationAnswers = {
      q1: savedProfile?.q1 ?? '',
      q2: savedProfile?.q2 ?? '',
      q3,
      q4,
      q5,
      q6: savedProfile?.q6 ?? [],
    };
    setSavedProfile(updated);
    Alert.alert('Saved', 'Your home profile has been updated. Future solutions will reflect your preferences.', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color="#111" />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Home Profile</Text>
        <View style={styles.navSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.accountHeader}>
          <TouchableOpacity onPress={() => router.replace('/(tabs)')} activeOpacity={0.8}>
            <Image
              source={require('../assets/images/icon.png')}
              style={styles.accountIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <Text style={styles.sectionSubtitle}>Your home context shapes the solutions you get</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.question}>What type of place do you live in?<Text style={styles.required}>*</Text></Text>
          {PLACE_CHOICES.map((choice) => (
            <TouchableOpacity
              key={choice}
              style={[styles.choice, q3.includes(choice) && styles.choiceSelected]}
              onPress={() => toggle(choice, q3, setQ3)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkbox, q3.includes(choice) && styles.checkboxSelected]}>
                {q3.includes(choice) ? <Ionicons name="checkmark" size={12} color="#222" /> : null}
              </View>
              <Text style={[styles.choiceText, q3.includes(choice) && styles.choiceTextSelected]}>{choice}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.question}>Do you live with...?<Text style={styles.required}>*</Text></Text>
          {LIVE_WITH_CHOICES.map((choice) => (
            <TouchableOpacity
              key={choice}
              style={[styles.choice, q4.includes(choice) && styles.choiceSelected]}
              onPress={() => toggle(choice, q4, setQ4)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkbox, q4.includes(choice) && styles.checkboxSelected]}>
                {q4.includes(choice) ? <Ionicons name="checkmark" size={12} color="#222" /> : null}
              </View>
              <Text style={[styles.choiceText, q4.includes(choice) && styles.choiceTextSelected]}>{choice}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.question}>Which matters more to you?<Text style={styles.required}>*</Text></Text>
          {PRIORITY_CHOICES.map((choice) => (
            <TouchableOpacity
              key={choice}
              style={[styles.choice, q5.includes(choice) && styles.choiceSelected]}
              onPress={() => toggle(choice, q5, setQ5)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkbox, q5.includes(choice) && styles.checkboxSelected]}>
                {q5.includes(choice) ? <Ionicons name="checkmark" size={12} color="#222" /> : null}
              </View>
              <Text style={[styles.choiceText, q5.includes(choice) && styles.choiceTextSelected]}>{choice}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={[styles.saveButton, listItemShadow]} onPress={handleSave} activeOpacity={0.8}>
          <Text style={styles.saveButtonText}>Save profile</Text>
        </TouchableOpacity>
      </ScrollView>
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
  scrollContent: { padding: 24, paddingBottom: 40 },
  accountHeader: { alignItems: 'center', marginBottom: 24 },
  accountIcon: { width: 64, height: 64, borderRadius: 14, marginBottom: 16 },
  sectionSubtitle: { fontSize: 15, color: '#666', textAlign: 'center', marginBottom: 4 },
  section: { marginBottom: 24 },
  question: { fontSize: 16, fontWeight: '700', marginBottom: 10, color: '#111' },
  required: { color: 'red' },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  choiceSelected: { backgroundColor: '#7CFFB2' },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#ccc',
    backgroundColor: '#fff',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: { borderColor: '#222', backgroundColor: '#7CFFB2' },
  choiceText: { fontSize: 15, color: '#666' },
  choiceTextSelected: { color: '#222', fontWeight: '600' },
  saveButton: {
    backgroundColor: '#000',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
