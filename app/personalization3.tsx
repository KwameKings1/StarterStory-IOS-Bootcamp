import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function Personalization3() {
  const router = useRouter();
  const { q1, q2, q3, q4, q5 } = useLocalSearchParams<{
    q1?: string;
    q2?: string;
    q3?: string | string[];
    q4?: string | string[];
    q5?: string | string[];
  }>();

  const [q6, setQ6] = useState<string[]>([]);

  const choices6 = ['Step-by-step checklist', 'Short video', 'Visual diagram', 'Quick summary'];

  const toggleChoice = (choice: string) => {
    setQ6(prev => prev.includes(choice) ? prev.filter(c => c !== choice) : [...prev, choice]);
  };

  const handleContinue = () => {
    router.push({
      pathname: '/personalizingscreen',
      params: {
        q1: q1 || '',
        q2: q2 || '',
        q3,
        q4,
        q5,
        q6,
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
      <Text style={styles.title}>Almost there</Text>
      <Text style={styles.subtitle}>one more question</Text>

      <Text style={styles.question}>How do you prefer to learn?<Text style={styles.required}>*</Text></Text>
      {choices6.map(choice => (
        <TouchableOpacity
          key={choice}
          style={[styles.choice, q6.includes(choice) && styles.choiceSelected]}
          onPress={() => toggleChoice(choice)}
          activeOpacity={0.8}
        >
          <View style={[styles.checkbox, q6.includes(choice) && styles.checkboxSelected]}>
            {q6.includes(choice) ? <View style={styles.checkboxInner} /> : null}
          </View>
          <Text style={[styles.choiceText, q6.includes(choice) && styles.choiceTextSelected]}>{choice}</Text>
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
