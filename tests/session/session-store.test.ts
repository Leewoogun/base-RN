import * as SecureStore from 'expo-secure-store';

import { useSession } from '@/session/session-store';

jest.mock('expo-secure-store');
const store = jest.mocked(SecureStore);
const tokens = { accessToken: 'a', refreshToken: 'r' };

beforeEach(() => {
  jest.resetAllMocks();
  useSession.setState({ status: 'restoring', tokens: null });
});

test('저장된 토큰이 있으면 로그인 상태로 복원한다', async () => {
  store.getItemAsync.mockResolvedValue(JSON.stringify(tokens));
  await useSession.getState().restore();
  expect(useSession.getState()).toMatchObject({ status: 'signedIn', tokens });
});

test.each([
  ['없음', () => Promise.resolve(null)],
  ['손상됨', () => Promise.resolve('{"broken"')],
  ['읽기 실패', () => Promise.reject(new Error('keystore'))],
])(
  '토큰이 %s이면 로그아웃 상태가 된다',
  async (_name: string, load: () => Promise<string | null>) => {
    store.getItemAsync.mockImplementation(load);
    await useSession.getState().restore();
    expect(useSession.getState()).toMatchObject({ status: 'signedOut', tokens: null });
  },
);

test('로그인하면 저장하고 로그아웃하면 지운다', async () => {
  await useSession.getState().signIn(tokens);
  expect(store.setItemAsync).toHaveBeenCalledWith('session.tokens', JSON.stringify(tokens));
  expect(useSession.getState().status).toBe('signedIn');

  await useSession.getState().signOut();
  expect(store.deleteItemAsync).toHaveBeenCalledWith('session.tokens');
  expect(useSession.getState()).toMatchObject({ status: 'signedOut', tokens: null });
});

test('저장이 늦게 끝나도 로그아웃의 삭제가 마지막에 실행된다', async () => {
  const calls: string[] = [];
  store.setItemAsync.mockImplementation(async () => {
    await new Promise((resolve: (value: unknown) => void) => setTimeout(resolve, 10));
    calls.push('save');
  });
  store.deleteItemAsync.mockImplementation(async () => {
    calls.push('clear');
  });
  await Promise.all([useSession.getState().updateTokens(tokens), useSession.getState().signOut()]);
  expect(calls).toEqual(['save', 'clear']);
});
