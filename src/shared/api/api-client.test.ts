import { z } from 'zod';

import { apiClient, configureAuth } from './api-client';
import { ApiError } from './api-error';

const schema = z.object({ ok: z.boolean() });
const fetchMock = jest.fn();
const reply = (status: number, body: unknown = { ok: true }) => ({
  status,
  text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
});
const get = (extra = {}) => apiClient.request({ path: '/x', schema, ...extra });

let token: string | null;
const refresh = jest.fn<Promise<string>, []>();
const onSessionExpired = jest.fn(async () => {
  token = null;
});

beforeEach(() => {
  jest.resetAllMocks();
  globalThis.fetch = fetchMock;
  token = 'old';
  onSessionExpired.mockImplementation(async () => {
    token = null;
  });
  refresh.mockImplementation(async () => (token = 'new'));
  configureAuth({ getAccessToken: () => token, refresh, onSessionExpired });
});

/** old 토큰이면 401, new 토큰이면 200 */
const byToken = async (_url: string, init: { headers: Record<string, string> }) =>
  reply(init.headers.Authorization === 'Bearer new' ? 200 : 401);

describe('요청과 에러 변환', () => {
  test('URL, 쿼리, 본문, 토큰을 보낸다', async () => {
    fetchMock.mockResolvedValue(reply(200));
    await get({ method: 'POST', query: { q: 'a b', skip: undefined }, body: { a: 1 } });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.test/x?q=a%20b',
      expect.objectContaining({
        method: 'POST',
        body: '{"a":1}',
        headers: expect.objectContaining({ Authorization: 'Bearer old' }),
      }),
    );
  });

  test.each([
    [400, 'client'],
    [404, 'client'],
    [500, 'server'],
  ])('%i → %s', async (status, kind) => {
    fetchMock.mockResolvedValue(reply(status));
    await expect(get()).rejects.toMatchObject({ kind, status });
  });

  test.each([{ ok: 'no' }, '<html>'])('스키마와 다르면 validation', async (body) => {
    fetchMock.mockResolvedValue(reply(200, body));
    await expect(get()).rejects.toMatchObject({ kind: 'validation' });
  });

  test('연결 실패는 network', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    await expect(get()).rejects.toMatchObject({ kind: 'network' });
  });

  const hang = (_url: string, init: { signal: AbortSignal }) =>
    new Promise((_resolve, reject) => {
      init.signal.addEventListener('abort', () => reject(new Error('Aborted')));
    });

  test('15초가 지나면 timeout', async () => {
    jest.useFakeTimers();
    fetchMock.mockImplementation(hang);
    const assertion = expect(get()).rejects.toMatchObject({ kind: 'timeout' });
    jest.advanceTimersByTime(15_000);
    await assertion;
    jest.useRealTimers();
  });

  test('호출자가 취소하면 ApiError로 바꾸지 않는다', async () => {
    fetchMock.mockImplementation(hang);
    const controller = new AbortController();
    const promise = get({ signal: controller.signal });
    controller.abort();
    await expect(promise).rejects.not.toBeInstanceOf(ApiError);
  });
});

describe('토큰 갱신', () => {
  test('동시에 401을 받아도 갱신은 한 번이다', async () => {
    fetchMock.mockImplementation(byToken);
    await expect(Promise.all([get(), get(), get()])).resolves.toHaveLength(3);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(6);
  });

  test('이미 갱신됐다면 갱신 없이 새 토큰으로 재시도한다', async () => {
    fetchMock.mockImplementationOnce(async () => {
      token = 'new';
      return reply(401);
    });
    fetchMock.mockImplementation(byToken);
    await expect(get()).resolves.toEqual({ ok: true });
    expect(refresh).not.toHaveBeenCalled();
  });

  test('재시도도 401이면 한 번만 재시도하고 세션을 만료한다', async () => {
    fetchMock.mockResolvedValue(reply(401));
    await expect(get()).rejects.toMatchObject({ kind: 'unauthorized' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
  });

  test('갱신이 거부되면 세션을 만료한다', async () => {
    fetchMock.mockResolvedValue(reply(401));
    refresh.mockRejectedValue(ApiError.fromStatus(403));
    await expect(get()).rejects.toMatchObject({ kind: 'client' });
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
  });

  test.each(['network', 'timeout', 'server'] as const)(
    '갱신이 %s로 실패하면 세션을 유지한다',
    async (kind) => {
      fetchMock.mockResolvedValue(reply(401));
      refresh.mockRejectedValue(new ApiError(kind));
      await expect(get()).rejects.toMatchObject({ kind });
      expect(onSessionExpired).not.toHaveBeenCalled();
    },
  );

  test('갱신 중에 세션이 바뀌면 새 세션을 만료하지 않는다', async () => {
    fetchMock.mockResolvedValue(reply(401));
    refresh.mockImplementation(async () => {
      token = 'other-user';
      throw ApiError.fromStatus(403);
    });
    await expect(get()).rejects.toBeInstanceOf(ApiError);
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  test('auth: false는 토큰도 갱신도 없다', async () => {
    fetchMock.mockResolvedValue(reply(401));
    await expect(get({ auth: false })).rejects.toMatchObject({ kind: 'unauthorized' });
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined();
    expect(refresh).not.toHaveBeenCalled();
  });
});
