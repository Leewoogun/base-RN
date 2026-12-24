import type { ZodType } from 'zod';

import { env } from '@/shared/config/env';

import { ApiError } from './api-error';

const TIMEOUT_MS = 15_000;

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

type RawResponse = { status: number; text: string };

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
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, TIMEOUT_MS);
  const abort = () => controller.abort();
  if (signal?.aborted) abort();
  signal?.addEventListener('abort', abort);

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    return { status: response.status, text: await response.text() };
  } catch (error) {
    if (timedOut) throw new ApiError('timeout', { cause: error });
    if (signal?.aborted) throw error; // 호출자가 취소한 요청은 에러로 바꾸지 않는다.
    throw new ApiError('network', { cause: error });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

function buildUrl(path: string, query: RequestOptions<unknown>['query'] = {}) {
  const search = Object.entries(query)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');
  return `${env.apiUrl}${path}${search ? `?${search}` : ''}`;
}

function parse<T>({ status, text }: RawResponse, schema: ZodType<T>): T {
  let json: unknown;
  try {
    json = text === '' ? undefined : JSON.parse(text);
  } catch (error) {
    throw new ApiError('validation', { status, cause: error });
  }
  const result = schema.safeParse(json);
  if (!result.success) throw new ApiError('validation', { status, cause: result.error });
  return result.data;
}
