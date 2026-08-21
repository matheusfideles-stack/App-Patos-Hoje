import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SEARCH_KEY = '@patoshoje/searchHistory';
const SAVED_IDS_KEY = '@patoshoje/savedIds';
const ONBOARDING_KEY = '@patoshoje/onboardingDone';
const LOCAL_CATS_KEY = '@patoshoje/localCategories';

interface LocalDataState {
  searchHistory: string[];
  savedIds: string[];
  onboardingDone: boolean | null;
  localCategories: string[];
  hydrate: () => Promise<void>;
  addSearch: (term: string) => void;
  clearSearchHistory: () => void;
  toggleSavedId: (id: string, saved: boolean) => void;
  setOnboardingDone: () => void;
  setLocalCategories: (slugs: string[]) => void;
}

export const useLocalData = create<LocalDataState>((set, get) => ({
  searchHistory: [],
  savedIds: [],
  onboardingDone: null,
  localCategories: [],

  hydrate: async () => {
    const entries = await AsyncStorage.multiGet([SEARCH_KEY, SAVED_IDS_KEY, ONBOARDING_KEY, LOCAL_CATS_KEY]);
    const parse = (v: string | null) => {
      try {
        return v ? (JSON.parse(v) as string[]) : [];
      } catch {
        return [];
      }
    };
    set({
      searchHistory: parse(entries[0][1]),
      savedIds: parse(entries[1][1]),
      onboardingDone: entries[2][1] === 'true',
      localCategories: parse(entries[3][1]),
    });
  },

  addSearch: (term) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    const history = [trimmed, ...get().searchHistory.filter((t) => t !== trimmed)].slice(0, 10);
    set({ searchHistory: history });
    AsyncStorage.setItem(SEARCH_KEY, JSON.stringify(history)).catch(() => undefined);
  },

  clearSearchHistory: () => {
    set({ searchHistory: [] });
    AsyncStorage.removeItem(SEARCH_KEY).catch(() => undefined);
  },

  toggleSavedId: (id, saved) => {
    const ids = saved ? [...new Set([...get().savedIds, id])] : get().savedIds.filter((s) => s !== id);
    set({ savedIds: ids });
    AsyncStorage.setItem(SAVED_IDS_KEY, JSON.stringify(ids)).catch(() => undefined);
  },

  setOnboardingDone: () => {
    set({ onboardingDone: true });
    AsyncStorage.setItem(ONBOARDING_KEY, 'true').catch(() => undefined);
  },

  setLocalCategories: (slugs) => {
    set({ localCategories: slugs });
    AsyncStorage.setItem(LOCAL_CATS_KEY, JSON.stringify(slugs)).catch(() => undefined);
  },
}));
