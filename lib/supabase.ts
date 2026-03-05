import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

/**
 * Edge function used for solution generation.
 * Expected: POST body { prompt: string } → response.data.text (JSON string) or response.data (object)
 * with { name_of_solution, step_by_step_instructions, recommendations }.
 */
export const OPENAI_COMPLETION_EDGE_FUNCTION = 'openai-completion';

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase env: add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to .env in StarterStory-IOS-Bootcamp'
  );
}

// Use AsyncStorage for session persistence in React Native
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
