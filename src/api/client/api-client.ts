import { create as createHttp, isAxiosError, isCancel } from 'axios';
import type { ZodType } from 'zod';

import { env } from '@/config/env';

import { ApiError } from './api-error';

export const http = createHttp({
  baseURL: env.apiUrl,
  timeout: 15_000,
  // 상태 코드는 아래에서 직접 판단하므로 4xx, 5xx에서도 예외를 던지지 않게 한다.
  validateStatus: () => true,
  // 타임아웃을 ETIMEDOUT으로 구분한다. 기본값은 연결 중단과 같은 코드다.
  transitional: { clarifyTimeoutError: true },
});

type RequestOptions<T> = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  schema: ZodType<T>;
  /** false면 토큰을 붙이지 않고 401에서 갱신도 하지 않는다. */
  auth?: boolean;
  signal?: AbortSignal;
};

type AuthConfig = {
  getAccessToken: () => string | null;
  /** 새 토큰을 저장하고 새 access token을 돌려준다. */
  refresh: () => Promise<string>;
  onSessionExpired: () => Promise<void>;
};

type RawResponse = { status: number; data: unknown };

let authConfig: AuthConfig | null = null;
let refreshing: { token: string | null; promise: Promise<string> } | null = null;

export function configureAuth(config: AuthConfig) {
  authConfig = config;
  refreshing = null;
}

export const apiClient = {
  async request<T>(options: RequestOptions<T>): Promise<T> {
    const response =
      options.auth === false ? await send(options, null) : await sendWithAuth(options);
    if (response.status < 200 || response.status >= 300) {
      throw ApiError.fromStatus(response.status);
    }
    return parse(response, options.schema);
  },
};

async function sendWithAuth(options: RequestOptions<unknown>): Promise<RawResponse> {
  if (!authConfig) throw new Error('configureAuth()를 먼저 호출해야 합니다.');
  const auth = authConfig;

  const usedToken = auth.getAccessToken();
  const response = await send(options, usedToken);
  if (response.status !== 401) return response;

  const currentToken = auth.getAccessToken();
  if (currentToken === null) return response; // 그사이 로그아웃했다.

  // 토큰이 이미 바뀌었다면 다른 요청이 갱신을 끝낸 것이다.
  const nextToken = currentToken === usedToken ? await refreshOnce(auth, usedToken) : currentToken;

  const retried = await send(options, nextToken);
  if (retried.status === 401 && auth.getAccessToken() === nextToken) {
    await auth.onSessionExpired();
  }
  return retried;
}

function refreshOnce(auth: AuthConfig, token: string | null): Promise<string> {
  if (refreshing?.token === token) return refreshing.promise;

  const promise = auth
    .refresh()
    .catch(async (error: unknown) => {
      const rejected =
        error instanceof ApiError && (error.kind === 'client' || error.kind === 'unauthorized');
      // 갱신 중에 로그아웃했거나 다시 로그인했다면 새 세션을 건드리지 않는다.
      if (rejected && auth.getAccessToken() === token) await auth.onSessionExpired();
      throw error;
    })
    .finally(() => {
      if (refreshing?.promise === promise) refreshing = null;
    });
  refreshing = { token, promise };
  return promise;
}

async function send(options: RequestOptions<unknown>, token: string | null): Promise<RawResponse> {
  const { method = 'GET', path, query, body, signal } = options;
  try {
    const { status, data } = await http.request<unknown>({
      method,
      url: path,
      params: query,
      data: body,
      signal,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return { status, data };
  } catch (error) {
    if (isCancel(error)) throw error; // 호출자가 취소한 요청은 에러로 바꾸지 않는다.
    // Axios 에러에는 비밀번호와 토큰이 담긴 요청 정보가 있으므로 코드만 남긴다.
    const cause = isAxiosError(error) ? error.code : error;
    throw new ApiError(cause === 'ETIMEDOUT' ? 'timeout' : 'network', { cause });
  }
}

// JSON 파싱은 Axios가 끝냈다. 여기서는 데이터가 예상한 모양인지 검사한다.
function parse<T>({ status, data }: RawResponse, schema: ZodType<T>): T {
  const result = schema.safeParse(data === '' ? undefined : data);
  if (!result.success) throw new ApiError('validation', { status, cause: result.error });
  return result.data;
}
