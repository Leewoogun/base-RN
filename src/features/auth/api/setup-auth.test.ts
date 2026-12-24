import { z } from 'zod';

import { apiClient, queryClient } from '@/shared/api';
import { useSession } from '@/shared/session';

import { setupAuth } from './setup-auth';

jest.mock('expo-secure-store');

const old = { accessToken: 'old', refreshToken: 'r1' };
const next = { accessToken: 'new', refreshToken: 'r2' };
const reply = (status: number, body: unknown = {}) => ({
  status,
  text: async () => JSON.stringify(body),
});
const fetchMock = jest.fn();
const request = () => apiClient.request({ path: '/me', schema: z.object({}) });

function onRefresh(handler: () => unknown) {
  fetchMock.mockImplementation(async (url: string, init: RequestInit) => {
    if (url.endsWith('/auth/refresh')) return handler();
    const { Authorization } = init.headers as Record<string, string>;
    return reply(Authorization === 'Bearer new' ? 200 : 401);
  });
}

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
  useSession.setState({ status: 'signedIn', tokens: old });
  setupAuth();
});
afterEach(() => queryClient.clear());

test('갱신한 토큰 두 개를 모두 세션에 저장한다', async () => {
  onRefresh(() => reply(200, next));
  await request();
  expect(useSession.getState().tokens).toEqual(next);
});

test('갱신이 거부되면 로그아웃하고 캐시를 지운다', async () => {
  queryClient.setQueryData(['private'], 1);
  onRefresh(() => reply(403));
  await expect(request()).rejects.toMatchObject({ kind: 'client' });
  expect(useSession.getState().status).toBe('signedOut');
  expect(queryClient.getQueryData(['private'])).toBeUndefined();
});

test('갱신 중에 로그아웃하면 새 토큰을 버린다', async () => {
  onRefresh(async () => {
    await useSession.getState().signOut();
    return reply(200, next);
  });
  await expect(request()).rejects.toMatchObject({ kind: 'unauthorized' });
  expect(useSession.getState()).toMatchObject({ status: 'signedOut', tokens: null });
});
