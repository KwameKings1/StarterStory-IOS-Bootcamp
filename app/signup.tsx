import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppIcon } from '@/components/AppIcon';
import { Ionicons } from '@expo/vector-icons';

const PRIVACY_POLICY_URL = 'https://spangled-soybean-796.notion.site/MyHomey-Privacy-Policy-31a65221a29180d2965decbfaa3695e0';
const TERMS_OF_SERVICE_URL = 'https://spangled-soybean-796.notion.site/MyHomey-Terms-of-Service-31a65221a29180f8891deff30366ae22';
const EULA_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

export default function SignUp() {
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const scrollY = useRef(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [hidePassword, setHidePassword] = useState(true);
  const [hideConfirm, setHideConfirm] = useState(true);

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => {
        setTimeout(() => {
          scrollRef.current?.scrollTo({
            y: scrollY.current + 140,
            animated: true,
          });
        }, 100);
      }
    );
    return () => showSub.remove();
  }, []);

  const handleSignUp = async () => {
    if (password !== confirm) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) Alert.alert('Error', error.message);
    else router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoid}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView
        ref={scrollRef}
        onScroll={(e) => { scrollY.current = e.nativeEvent.contentOffset.y; }}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <AppIcon style={styles.logo} />
          <Text style={styles.title}>Sign up</Text>
          <Text style={styles.subtitle}>Your DIY companion for{'\n'}home repairs</Text>

          <Text style={styles.label}>Email<Text style={styles.required}>*</Text></Text>
          <TextInput
            style={styles.inputStandalone}
            placeholder="example@email.com"
            placeholderTextColor="#bbb"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Password<Text style={styles.required}>*</Text></Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="enter a secure password"
              placeholderTextColor="#bbb"
              secureTextEntry={hidePassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setHidePassword(!hidePassword)} style={styles.eye}>
              <Ionicons name={hidePassword ? 'eye-off-outline' : 'eye-outline'} size={22} color="#666" />
            </TouchableOpacity>
          </View>
          <Text style={styles.label}>Confirm password<Text style={styles.required}>*</Text></Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="confirm your password"
              placeholderTextColor="#bbb"
              secureTextEntry={hideConfirm}
              value={confirm}
              onChangeText={setConfirm}
            />
            <TouchableOpacity onPress={() => setHideConfirm(!hideConfirm)} style={styles.eye}>
              <Ionicons name={hideConfirm ? 'eye-off-outline' : 'eye-outline'} size={22} color="#666" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={handleSignUp}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>{loading ? 'Signing Up...' : 'Sign Up'}</Text>
          </TouchableOpacity>

          <View style={styles.policyRow}>
            <TouchableOpacity onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}>
              <Text style={styles.policyLink}>Privacy Policy</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => Linking.openURL(TERMS_OF_SERVICE_URL)}>
              <Text style={styles.policyLink}>Terms of Service</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => Linking.openURL(EULA_URL)}>
              <Text style={styles.policyLink}>EULA</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <TouchableOpacity onPress={() => router.push('/login')}>
              <Text style={styles.footerLink}>Already A User?</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardAvoid: { flex: 1, backgroundColor: '#f7e7ce' },
  scrollContent: { flexGrow: 1, paddingTop: 88, paddingBottom: 24 },
  container: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 40,
    backgroundColor: '#f7e7ce',
  },
  logo: { width: 72, height: 72, marginBottom: 20, borderRadius: 18 },
  title: { fontSize: 32, fontWeight: '700', textAlign: 'center', marginBottom: 8, color: '#111' },
  subtitle: { fontSize: 18, color: '#111', textAlign: 'center', marginBottom: 28, fontWeight: '400', lineHeight: 24 },
  label: { fontSize: 16, fontWeight: '700', alignSelf: 'flex-start', marginBottom: 8, color: '#111', width: '100%' },
  required: { color: 'red', fontSize: 16 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f3f3',
    borderRadius: 12,
    marginBottom: 18,
    paddingHorizontal: 14,
    width: '100%',
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    paddingRight: 8,
    fontSize: 16,
    color: '#222',
  },
  eye: { padding: 8 },
  inputStandalone: {
    backgroundColor: '#f3f3f3',
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
    fontSize: 16,
    color: '#222',
    width: '100%',
  },
  button: {
    backgroundColor: '#000',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 24,
    marginTop: 8,
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700', textAlign: 'center' },
  policyRow: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', marginBottom: 8 },
  policyLink: { marginHorizontal: 10, fontSize: 14, color: '#111', textDecorationLine: 'underline' },
  footer: { marginTop: 24, alignItems: 'center', width: '100%' },
  footerLink: { color: '#111', fontSize: 16, fontWeight: '600', textDecorationLine: 'underline' },
});
