import { useMutation } from '@tanstack/react-query';

import { useSession } from '@/shared/session';

import { login } from '../api/auth-api';
import type { LoginForm } from '../types';

export function useLogin() {
  const signIn = useSession((state) => state.signIn);
  return useMutation({
    mutationFn: async (form: LoginForm) => signIn(await login(form)),
  });
}
