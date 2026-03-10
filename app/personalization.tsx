import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function Personalization() {
  const router = useRouter();
  const [q3, setQ3] = useState<string[]>([]);
  const [q4, setQ4] = useState<string[]>([]);
  const choices = ['Apartment', 'Condo', 'Townhouse', 'Single-family home', 'Mobile home'];
  const choices4 = ['Kids', 'Elderly adults', 'Pets', 'Roommates'];

  const toggleChoice = (choice: string) => {
    setQ3(prev => prev.includes(choice) ? prev.filter(c => c !== choice) : [...prev, choice]);
  };
  const toggleChoice4 = (choice: string) => {
    setQ4(prev => prev.includes(choice) ? prev.filter(c => c !== choice) : [...prev, choice]);
  };

  const handleContinue = () => {
    if (q3.length === 0) {
      Alert.alert('Required', 'Please select at least one type of place you live in.');
      return;
    }
    if (q4.length === 0) {
      Alert.alert('Required', 'Please select at least one option for "Do you live with...?"');
      return;
    }
    router.push({ pathname: '/personalization2', params: { q1: '', q2: '', q3, q4 } });
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoid}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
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
      <Text style={styles.title}>Let's personalize</Text>
      <Text style={styles.subtitle}>your account</Text>

      <View style={[styles.questionBlock, styles.questionBlockFirst]}>
        <Text style={styles.question}>What type of place do you live in?<Text style={styles.required}>*</Text></Text>
      {choices.map(choice => (
        <TouchableOpacity
          key={choice}
          style={[styles.choice, q3.includes(choice) && styles.choiceSelected]}
          onPress={() => toggleChoice(choice)}
          activeOpacity={0.8}
        >
          <View style={[styles.checkbox, q3.includes(choice) && styles.checkboxSelected]}>
            {q3.includes(choice) ? <Ionicons name="checkmark" size={12} color="#222" /> : null}
          </View>
          <Text style={[styles.choiceText, q3.includes(choice) && styles.choiceTextSelected]}>{choice}</Text>
        </TouchableOpacity>
      ))}
      </View>

      <View style={styles.questionBlock}>
        <Text style={styles.question}>Do you live with...?<Text style={styles.required}>*</Text></Text>
        {choices4.map(choice => (
          <TouchableOpacity
            key={choice}
            style={[styles.choice, q4.includes(choice) && styles.choiceSelected]}
            onPress={() => toggleChoice4(choice)}
            activeOpacity={0.8}
          >
            <View style={[styles.checkbox, q4.includes(choice) && styles.checkboxSelected]}>
              {q4.includes(choice) ? <Ionicons name="checkmark" size={12} color="#222" /> : null}
            </View>
            <Text style={[styles.choiceText, q4.includes(choice) && styles.choiceTextSelected]}>{choice}</Text>
          </TouchableOpacity>
        ))}
      </View>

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
  container: { flexGrow: 1, alignItems: 'center', padding: 24, paddingBottom: 40, backgroundColor: '#f7e7ce' },
  spacer: { height: 24 },
  logoWrap: { marginBottom: 12 },
  logo: { width: 72, height: 72, marginBottom: 10, borderRadius: 18, resizeMode: 'contain', backgroundColor: 'transparent', overflow: 'hidden' },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 0, textAlign: 'center', color: '#111', marginTop: 0 },
  subtitle: { fontSize: 20, color: '#111', marginBottom: 16, textAlign: 'center', fontWeight: '400' },
  question: { fontSize: 16, fontWeight: 'bold', marginBottom: 6, color: '#111', alignSelf: 'flex-start' },
  required: { color: 'red', fontSize: 16 },
  questionBlock: { marginTop: 20, width: '100%' },
  questionBlockFirst: { marginTop: 10 },
  choice: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f3f3f3', borderRadius: 8, paddingVertical: 9, paddingHorizontal: 11, marginBottom: 9, width: '100%' },
  choiceSelected: { backgroundColor: '#7CFFB2' },
  checkbox: { width: 20, height: 20, borderRadius: 5, borderWidth: 2, borderColor: '#ccc', backgroundColor: '#fff', marginRight: 10, alignItems: 'center', justifyContent: 'center' },
  checkboxSelected: { borderColor: '#222', backgroundColor: '#7CFFB2' },
  checkboxInner: { width: 12, height: 12, borderRadius: 2, backgroundColor: '#fff' },
  choiceText: { fontSize: 15, color: '#888' },
  choiceTextSelected: { color: '#222', fontWeight: 'bold' },
  button: { backgroundColor: '#000', paddingVertical: 16, paddingHorizontal: 32, borderRadius: 18, marginTop: 14, width: '100%', alignItems: 'center', marginBottom: 18 },
  buttonText: { color: '#fff', fontSize: 20, fontWeight: 'bold', textAlign: 'center' },
});
