import { z } from 'zod';

import { apiClient } from '@/api/client';
import type { Tokens } from '@/session';

import type { LoginCredentials } from './types';

const tokensSchema = z.object({ accessToken: z.string(), refreshToken: z.string() });

export function login(credentials: LoginCredentials): Promise<Tokens> {
  return apiClient.request({
    method: 'POST',
    path: '/auth/login',
    body: credentials,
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
