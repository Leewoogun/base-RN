import { create, type StoreApi } from 'zustand';

import { tokenStorage, type Tokens } from './token-storage';

export type SessionState = {
  status: 'restoring' | 'signedOut' | 'signedIn';
  tokens: Tokens | null;
  restore: () => Promise<void>;
  signIn: (tokens: Tokens) => Promise<void>;
  updateTokens: (tokens: Tokens) => Promise<void>;
  signOut: () => Promise<void>;
};

export const useSession = create<SessionState>()((set: StoreApi<SessionState>['setState']) => ({
  status: 'restoring',
  tokens: null,

  restore: async () => {
    const tokens = await tokenStorage.load().catch(() => null);
    set({ tokens, status: tokens ? 'signedIn' : 'signedOut' });
  },
  signIn: async (tokens: Tokens) => {
    await tokenStorage.save(tokens);
    set({ tokens, status: 'signedIn' });
  },
  updateTokens: async (tokens: Tokens) => {
    // 이전 refresh token은 이미 무효일 수 있으므로 메모리부터 바꾼다.
    set({ tokens });
    await tokenStorage.save(tokens);
  },
  signOut: async () => {
    set({ tokens: null, status: 'signedOut' });
    await tokenStorage.clear();
  },
}));
