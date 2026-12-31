import type { InternalAxiosRequestConfig } from 'axios';
import { z } from 'zod';

import { apiClient, queryClient } from '@/api/client';
import { http } from '@/api/client/api-client';
import { addFavorite, getFavorites } from '@/database/favorites/favorites-dao';
import { useSession } from '@/session';
import { setupAuth } from '@/api/auth/setup-auth';

jest.mock('expo-secure-store');

const old = { accessToken: 'old', refreshToken: 'r1' };
const next = { accessToken: 'new', refreshToken: 'r2' };
const reply = (status: number, body: unknown = {}) => ({
  status,
  data: JSON.stringify(body),
  statusText: '',
  headers: {},
});
const adapter = jest.fn();
const request = () => apiClient.request({ path: '/me', schema: z.object({}) });

function onRefresh(handler: () => unknown) {
  adapter.mockImplementation(async (config: InternalAxiosRequestConfig) => {
    if (config.url === '/auth/refresh') return handler();
    return reply(config.headers.Authorization === 'Bearer new' ? 200 : 401);
  });
}

beforeEach(() => {
  adapter.mockReset();
  http.defaults.adapter = adapter;
  useSession.setState({ status: 'signedIn', tokens: old });
  setupAuth();
});
afterEach(() => queryClient.clear());

test('갱신한 토큰 두 개를 모두 세션에 저장한다', async () => {
  onRefresh(() => reply(200, next));
  await request();
  expect(useSession.getState().tokens).toEqual(next);
});

test('갱신이 거부되면 로그아웃하고 캐시와 즐겨찾기를 지운다', async () => {
  await addFavorite({ id: 1, title: '', description: '', price: 1, thumbnail: '' });
  queryClient.setQueryData(['private'], 1);
  onRefresh(() => reply(403));
  await expect(request()).rejects.toMatchObject({ kind: 'client' });
  expect(useSession.getState().status).toBe('signedOut');
  expect(queryClient.getQueryData(['private'])).toBeUndefined();
  expect(await getFavorites()).toEqual([]);
});

test('갱신 중에 로그아웃하면 새 토큰을 버린다', async () => {
  onRefresh(async () => {
    await useSession.getState().signOut();
    return reply(200, next);
  });
  await expect(request()).rejects.toMatchObject({ kind: 'unauthorized' });
  expect(useSession.getState()).toMatchObject({ status: 'signedOut', tokens: null });
});
