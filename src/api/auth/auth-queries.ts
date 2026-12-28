import { useMutation } from '@tanstack/react-query';

import { useSession } from '@/session';

import { login } from './auth-api';
import { endSession } from './setup-auth';
import type { LoginCredentials } from './types';

export function useLogin() {
  const signIn = useSession((state) => state.signIn);
  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => signIn(await login(credentials)),
  });
}

export function useLogout() {
  return useMutation({ mutationFn: endSession });
}
