import { create } from 'zustand';
import { api, setTokens, loadTokens, hasSession, getRefreshToken } from '../api/client';
import type { UserProfile } from '../types/models';

interface AuthState {
  user: UserProfile | null;
  initialized: boolean;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

interface AuthResponse {
  user: UserProfile;
  accessToken: string;
  refreshToken: string;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  initialized: false,

  initialize: async () => {
    await loadTokens();
    if (hasSession()) {
      try {
        const user = await api<UserProfile>('/user/me');
        set({ user, initialized: true });
        return;
      } catch {
        // sessão expirada — segue anônimo
      }
    }
    set({ initialized: true });
  },

  login: async (email, password) => {
    const data = await api<AuthResponse>('/auth/login', { method: 'POST', body: { email, password } });
    await setTokens(data.accessToken, data.refreshToken);
    set({ user: data.user });
  },

  register: async (name, email, password) => {
    const data = await api<AuthResponse>('/auth/register', {
      method: 'POST',
      body: { name, email, password },
    });
    await setTokens(data.accessToken, data.refreshToken);
    set({ user: data.user });
  },

  logout: async () => {
    const refresh = getRefreshToken();
    if (refresh) {
      api('/auth/logout', { method: 'POST', body: { refreshToken: refresh } }).catch(() => undefined);
    }
    await setTokens(null, null);
    set({ user: null });
  },

  refreshProfile: async () => {
    try {
      const user = await api<UserProfile>('/user/me');
      set({ user });
    } catch {
      // mantém o estado atual em caso de falha de rede
    }
  },
}));
