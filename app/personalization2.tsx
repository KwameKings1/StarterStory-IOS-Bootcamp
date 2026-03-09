import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function Personalization2() {
  const router = useRouter();
  const { q1, q2, q3 } = useLocalSearchParams<{ q1?: string; q2?: string; q3?: string | string[] }>();

  const [q4, setQ4] = useState<string[]>([]);
  const [q5, setQ5] = useState<string[]>([]);

  const choices4 = ['Kids', 'Elderly adults', 'Pets', 'Roommates'];
  const choices5 = ['Save money', 'Save time', 'Long-term durability', 'Quickest fix'];

  const toggleChoice = (current: string[], setter: (value: string[]) => void, choice: string) => {
    setter(current.includes(choice) ? current.filter(c => c !== choice) : [...current, choice]);
  };

  const handleContinue = () => {
    if (q4.length === 0) {
      Alert.alert('Required', 'Please select at least one option for "Do you live with...?"');
      return;
    }
    if (q5.length === 0) {
      Alert.alert('Required', 'Please select at least one option for "Which matters more to you?"');
      return;
    }
    router.push({
      pathname: '/personalizingscreen',
      params: {
        q1: q1 || '',
        q2: q2 || '',
        q3,
        q4,
        q5,
        q6: [],
      },
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoid}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
    <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7} hitSlop={12}>
        <Ionicons name="arrow-back" size={24} color="#111" />
      </TouchableOpacity>
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.spacer} />
      <View style={styles.spacer} />
      <View style={styles.logoWrap}>
        <Image
          source={require('../assets/images/icon.png')}
          style={styles.logo}
        />
      </View>
      <Text style={styles.title}>A few more details</Text>
      <Text style={styles.subtitle}>to tailor Home Boafo for you</Text>

      <Text style={styles.question}>Do you live with...?<Text style={styles.required}>*</Text></Text>
      {choices4.map(choice => (
        <TouchableOpacity
          key={choice}
          style={[styles.choice, q4.includes(choice) && styles.choiceSelected]}
          onPress={() => toggleChoice(q4, setQ4, choice)}
          activeOpacity={0.8}
        >
          <View style={[styles.checkbox, q4.includes(choice) && styles.checkboxSelected]}>
            {q4.includes(choice) ? <Ionicons name="checkmark" size={16} color="#222" /> : null}
          </View>
          <Text style={[styles.choiceText, q4.includes(choice) && styles.choiceTextSelected]}>{choice}</Text>
        </TouchableOpacity>
      ))}

      <Text style={styles.question}>Which matters more to you?<Text style={styles.required}>*</Text></Text>
      {choices5.map(choice => (
        <TouchableOpacity
          key={choice}
          style={[styles.choice, q5.includes(choice) && styles.choiceSelected]}
          onPress={() => toggleChoice(q5, setQ5, choice)}
          activeOpacity={0.8}
        >
          <View style={[styles.checkbox, q5.includes(choice) && styles.checkboxSelected]}>
            {q5.includes(choice) ? <Ionicons name="checkmark" size={16} color="#222" /> : null}
          </View>
          <Text style={[styles.choiceText, q5.includes(choice) && styles.choiceTextSelected]}>{choice}</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={styles.button} onPress={handleContinue} activeOpacity={0.8}>
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
      <View style={styles.spacer} />
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardAvoid: { flex: 1, backgroundColor: '#f7e7ce' },
  backButton: { position: 'absolute', top: 56, left: 28, zIndex: 10 },
  container: { flexGrow: 1, justifyContent: 'flex-start', alignItems: 'center', padding: 24, paddingBottom: 40, backgroundColor: '#f7e7ce' },
  spacer: { height: 24 },
  logoWrap: { marginBottom: 24 },
  logo: { width: 72, height: 72, marginBottom: 20, borderRadius: 18, resizeMode: 'contain', backgroundColor: 'transparent', overflow: 'hidden' },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 0, textAlign: 'center', color: '#111', marginTop: 0 },
  subtitle: { fontSize: 20, color: '#111', marginBottom: 24, textAlign: 'center', fontWeight: '400' },
  question: { fontSize: 18, fontWeight: 'bold', marginBottom: 8, color: '#111', alignSelf: 'flex-start' },
  required: { color: 'red', fontSize: 18 },
  choice: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f3f3f3', borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 12, width: '100%' },
  choiceSelected: { backgroundColor: '#7CFFB2' },
  checkbox: { width: 22, height: 22, borderRadius: 5, borderWidth: 2, borderColor: '#ccc', backgroundColor: '#fff', marginRight: 12, alignItems: 'center', justifyContent: 'center' },
  checkboxSelected: { borderColor: '#222', backgroundColor: '#7CFFB2' },
  checkboxInner: { width: 12, height: 12, borderRadius: 2, backgroundColor: '#fff' },
  choiceText: { fontSize: 16, color: '#888' },
  choiceTextSelected: { color: '#222', fontWeight: 'bold' },
  button: { backgroundColor: '#000', paddingVertical: 14, paddingHorizontal: 32, borderRadius: 18, marginTop: 18, width: '100%', alignItems: 'center', marginBottom: 18 },
  buttonText: { color: '#fff', fontSize: 20, fontWeight: 'bold', textAlign: 'center' },
});

