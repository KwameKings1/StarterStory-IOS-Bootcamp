import { atomWithStorage, createJSONStorage } from 'jotai/utils';
import { atom } from 'jotai';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Session {
  id: string;
  date: string;
  title: string;
  image?: string;
  summary?: string;
  facts?: string[];
  furtherImpact?: string;
}

const sessionsByUserStorage = createJSONStorage<Record<string, Session[]>>(() => AsyncStorage);

export const sessionsByUserAtom = atomWithStorage<Record<string, Session[]>>(
  'sessions_by_user',
  {},
  sessionsByUserStorage,
  { getOnInit: true }
);

const archivedSessionsByUserStorage = createJSONStorage<Record<string, Session[]>>(() => AsyncStorage);

export const archivedSessionsByUserAtom = atomWithStorage<Record<string, Session[]>>(
  'archived_sessions_by_user',
  {},
  archivedSessionsByUserStorage,
  { getOnInit: true }
);

/** Set by (tabs) layout when signed-in; used to scope sessions per user. */
export const currentUserIdAtom = atom<string | null>(null);

/** Sessions for the currently signed-in user. Read/write is scoped to currentUserId. */
type SessionsUpdate = Session[] | ((prev: Session[] | Promise<Session[]>) => Session[] | Promise<Session[]>);

/** Archived sessions for the currently signed-in user (read-only). */
export const archivedSessionsAtom = atom((get) => {
  const userId = get(currentUserIdAtom);
  const byUser = get(archivedSessionsByUserAtom);
  if (!userId) return [];
  return byUser[userId] ?? [];
});

export const sessionsAtom = atom(
  (get) => {
    const userId = get(currentUserIdAtom);
    const byUser = get(sessionsByUserAtom);
    if (!userId) return [];
    return byUser[userId] ?? [];
  },
  async (get, set, update: SessionsUpdate) => {
    const userId = get(currentUserIdAtom);
    if (!userId) return;
    const byUser = await Promise.resolve(get(sessionsByUserAtom));
    const current = byUser[userId] ?? [];
    const next =
      typeof update === 'function'
        ? await Promise.resolve(update(current))
        : update;
    set(sessionsByUserAtom, { ...byUser, [userId]: next });
  }
);

export interface PersonalizationAnswers {
  q1: string;
  q2: string;
  q3: string; // single selection: one place type
  q4: string[];
  q5: string[];
  q6: string[];
}

const personalizationStorage = createJSONStorage<PersonalizationAnswers | null>(() => AsyncStorage);

export const personalizationAtom = atomWithStorage<PersonalizationAnswers | null>(
  'personalization',
  null,
  personalizationStorage,
  { getOnInit: true }
);

/** Optional image URI passed from home to loading when user submits a photo. Cleared after loading reads it. */
export const pendingImageUriAtom = atom<string | null>(null);
