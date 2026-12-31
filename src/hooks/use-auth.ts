import { useMutation } from '@tanstack/react-query';

import { endSession, login } from '@/api/auth';
import { clearFavorites } from '@/database/favorites';
import type { LoginCredentials } from '@/models/login-credentials';
import { type SessionState, useSession } from '@/session';

export function useLogin() {
  const signIn = useSession((state: SessionState) => state.signIn);
  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const tokens = await login(credentials);
      // 토큰이 손상돼 로그아웃 절차 없이 풀린 경우에도 이전 사용자의 데이터가 남지 않게 한다.
      await clearFavorites();
      await signIn(tokens);
    },
  });
}

export function useLogout() {
  return useMutation({ mutationFn: endSession });
}
