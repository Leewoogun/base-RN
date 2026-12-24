import { z } from 'zod';

import { apiClient } from '@/shared/api';
import type { Tokens } from '@/shared/session';

import type { LoginForm } from '../types';

const tokensSchema = z.object({ accessToken: z.string(), refreshToken: z.string() });

export function login(form: LoginForm): Promise<Tokens> {
  return apiClient.request({
    method: 'POST',
    path: '/auth/login',
    body: form,
    schema: tokensSchema,
    auth: false,
  });
}

export function refreshTokens(refreshToken: string): Promise<Tokens> {
  return apiClient.request({
    method: 'POST',
    path: '/auth/refresh',
    body: { refreshToken },
    schema: tokensSchema,
    auth: false,
  });
}
