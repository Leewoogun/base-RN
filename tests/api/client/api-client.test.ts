import { AxiosError, CanceledError, type InternalAxiosRequestConfig } from 'axios';
import { z } from 'zod';

import { apiClient, configureAuth, http } from '@/api/client/api-client';
import { ApiError, type ApiErrorKind } from '@/api/client/api-error';

const schema = z.object({ ok: z.boolean() });
const adapter = jest.fn();
const reply = (status: number, body: unknown = { ok: true }) => ({
  status,
  data: typeof body === 'string' ? body : JSON.stringify(body),
  statusText: '',
  headers: {},
});
const get = (extra: object = {}) => apiClient.request({ path: '/x', schema, ...extra });

let token: string | null;
const refresh = jest.fn<Promise<string>, []>();
const onSessionExpired = jest.fn(async () => {
  token = null;
});

beforeEach(() => {
  jest.resetAllMocks();
  http.defaults.adapter = adapter;
  token = 'old';
  onSessionExpired.mockImplementation(async () => {
    token = null;
  });
  refresh.mockImplementation(async () => (token = 'new'));
  configureAuth({ getAccessToken: () => token, refresh, onSessionExpired });
});

/** old 토큰이면 401, new 토큰이면 200 */
const byToken = async (config: InternalAxiosRequestConfig) =>
  reply(config.headers.Authorization === 'Bearer new' ? 200 : 401);

describe('요청과 에러 변환', () => {
  test('URL, 쿼리, 본문, 토큰을 보낸다', async () => {
    adapter.mockResolvedValue(reply(200));
    await get({ method: 'POST', query: { q: 'a b', skip: undefined }, body: { a: 1 } });
    const config = adapter.mock.calls[0][0];
    expect(http.getUri(config)).toBe('https://api.test/x?q=a+b');
    expect(config).toMatchObject({ method: 'post', data: '{"a":1}', timeout: 15_000 });
    expect(config.headers.Authorization).toBe('Bearer old');
  });

  test.each([
    [400, 'client'],
    [404, 'client'],
    [500, 'server'],
  ])('%i → %s', async (status: number, kind: string) => {
    adapter.mockResolvedValue(reply(status));
    await expect(get()).rejects.toMatchObject({ kind, status });
  });

  test.each([{ ok: 'no' }, '<html>'])('스키마와 다르면 validation', async (body: unknown) => {
    adapter.mockResolvedValue(reply(200, body));
    await expect(get()).rejects.toMatchObject({ kind: 'validation' });
  });

  test('연결 실패는 network', async () => {
    adapter.mockRejectedValue(new AxiosError('Network Error', 'ERR_NETWORK'));
    await expect(get()).rejects.toMatchObject({ kind: 'network' });
  });

  test('에러에 요청 정보(토큰, 본문)를 남기지 않는다', async () => {
    adapter.mockImplementation(async (config: InternalAxiosRequestConfig) => {
      throw new AxiosError('Network Error', 'ERR_NETWORK', config);
    });
    await expect(get({ body: { password: 'secret' } })).rejects.toMatchObject({
      cause: 'ERR_NETWORK',
    });
  });

  test('시간 초과는 timeout', async () => {
    adapter.mockRejectedValue(new AxiosError('timeout', 'ETIMEDOUT'));
    await expect(get()).rejects.toMatchObject({ kind: 'timeout' });
  });

  test('본문이 없는 응답은 undefined로 검사한다', async () => {
    adapter.mockResolvedValue(reply(204, ''));
    await expect(get({ schema: z.undefined() })).resolves.toBeUndefined();
  });

  test('호출자가 취소하면 ApiError로 바꾸지 않는다', async () => {
    adapter.mockImplementation(
      (config: InternalAxiosRequestConfig) =>
        new Promise((_resolve: (value: unknown) => void, reject: (reason: Error) => void) => {
          config.signal?.addEventListener?.('abort', () => reject(new CanceledError()));
        }),
    );
    const controller = new AbortController();
    const promise = get({ signal: controller.signal });
    await Promise.resolve();
    controller.abort();
    await expect(promise).rejects.toBeInstanceOf(CanceledError);
  });
});

describe('토큰 갱신', () => {
  test('동시에 401을 받아도 갱신은 한 번이다', async () => {
    adapter.mockImplementation(byToken);
    await expect(Promise.all([get(), get(), get()])).resolves.toHaveLength(3);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(adapter).toHaveBeenCalledTimes(6);
  });

  test('이미 갱신됐다면 갱신 없이 새 토큰으로 재시도한다', async () => {
    adapter.mockImplementationOnce(async () => {
      token = 'new';
      return reply(401);
    });
    adapter.mockImplementation(byToken);
    await expect(get()).resolves.toEqual({ ok: true });
    expect(refresh).not.toHaveBeenCalled();
  });

  test('재시도도 401이면 한 번만 재시도하고 세션을 만료한다', async () => {
    adapter.mockResolvedValue(reply(401));
    await expect(get()).rejects.toMatchObject({ kind: 'unauthorized' });
    expect(adapter).toHaveBeenCalledTimes(2);
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
  });

  test('갱신이 거부되면 세션을 만료한다', async () => {
    adapter.mockResolvedValue(reply(401));
    refresh.mockRejectedValue(ApiError.fromStatus(403));
    await expect(get()).rejects.toMatchObject({ kind: 'client' });
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
  });

  test.each(['network', 'timeout', 'server'] as const)(
    '갱신이 %s로 실패하면 세션을 유지한다',
    async (kind: ApiErrorKind) => {
      adapter.mockResolvedValue(reply(401));
      refresh.mockRejectedValue(new ApiError(kind));
      await expect(get()).rejects.toMatchObject({ kind });
      expect(onSessionExpired).not.toHaveBeenCalled();
    },
  );

  test('갱신 중에 세션이 바뀌면 새 세션을 만료하지 않는다', async () => {
    adapter.mockResolvedValue(reply(401));
    refresh.mockImplementation(async () => {
      token = 'other-user';
      throw ApiError.fromStatus(403);
    });
    await expect(get()).rejects.toBeInstanceOf(ApiError);
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  test('auth: false는 토큰도 갱신도 없다', async () => {
    adapter.mockResolvedValue(reply(401));
    await expect(get({ auth: false })).rejects.toMatchObject({ kind: 'unauthorized' });
    expect(adapter.mock.calls[0][0].headers.Authorization).toBeUndefined();
    expect(refresh).not.toHaveBeenCalled();
  });
});
