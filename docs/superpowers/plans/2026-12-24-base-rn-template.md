# base-RN 템플릿 Implementation Plan

> **참고:** 최초 구현 당시의 기록이다. 이후 `src/shared`를 없애고 Axios를 도입하는 등 구조가 바뀌었다. 현재 구조는 설계 문서와 `README.md`를 본다.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** clone해서 새 앱을 바로 시작할 수 있는 React Native 템플릿을 만든다.

**Architecture:** `app → features → shared` 한 방향으로만 의존하는 기능 중심 구조다. 서버 데이터는 TanStack Query가, 로그인 세션은 Zustand가 맡는다. 인증 동작은 `features/auth`가 공통 API 클라이언트에 주입한다.

**Tech Stack:** Expo SDK 58, React Native 0.88, Expo Router, TypeScript 6, TanStack Query 5, Zustand 5, Zod 4, React Hook Form 7, Jest 30, ESLint 9

**Spec:** `docs/superpowers/specs/2026-12-24-base-rn-template-design.md`

---

## 시작 전에 알아둘 것

- 모든 명령은 레포 루트에서 실행한다.
- `react-dom`은 앱에서 직접 쓰지 않지만 `react`와 같은 19.3.0으로 고정한다. 빼면 npm이 19.3.1을 골라 peer dependency 충돌로 설치가 실패한다.
- ESLint는 9를 쓴다. `eslint-config-expo`가 쓰는 `eslint-plugin-import`가 ESLint 10을 아직 지원하지 않는다. 설치할 때 ESLint 9 지원 종료 경고가 나오지만 동작에는 문제가 없다.
- React Native Testing Library 14의 `render`와 `fireEvent`는 비동기이므로 항상 `await`한다.
- 경계 규칙은 `src/features`가 있어야 동작하므로 Task 9에서 추가한다. `npm run lint`는 그때부터 쓴다.
- 커밋은 로컬에만 한다. push는 사용자에게 확인받는다.


### Task 1: 프로젝트 뼈대

Expo 기본 템플릿에서는 아이콘 이미지만 가져오고 설정은 직접 쓴다.

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `app.config.ts`
- Create: `.gitignore`
- Create: `.env.example`
- Create: `.prettierrc.json`
- Create: `.prettierignore`
- Create: `jest.config.js`
- Create: `jest.setup.js`
- Create: `.vscode/settings.json`
- Create: `.vscode/extensions.json`


- [ ] **Step 1: 아이콘 가져오기**

```bash
TMP=$(mktemp -d)
(cd "$TMP" && npx --yes create-expo-app@latest proto --template default --no-install)
mkdir -p assets/images
cp "$TMP"/proto/assets/images/{icon,splash-icon,android-icon-foreground,android-icon-background,android-icon-monochrome}.png assets/images/
```

Run: `ls assets/images`
Expected: PNG 파일 5개


- [ ] **Step 2: 설정 파일 작성**

`package.json`

```json
{
  "name": "base-rn",
  "version": "1.0.0",
  "main": "expo-router/entry",
  "dependencies": {
    "@hookform/resolvers": "^7.0.27",
    "@tanstack/react-query": "^5.108.9",
    "expo": "~58.1.5",
    "expo-constants": "~58.0.16",
    "expo-dev-client": "~58.0.23",
    "expo-font": "~58.0.12",
    "expo-image": "~58.0.19",
    "expo-linking": "~58.0.18",
    "expo-router": "~58.1.2",
    "expo-secure-store": "~58.0.4",
    "expo-splash-screen": "~58.0.16",
    "expo-status-bar": "~58.0.6",
    "expo-system-ui": "~58.0.7",
    "react": "19.3.0",
    "react-dom": "19.3.0",
    "react-hook-form": "^7.94.0",
    "react-native": "0.88.2",
    "react-native-gesture-handler": "~3.3.0",
    "react-native-reanimated": "4.7.1",
    "react-native-safe-area-context": "~5.11.1",
    "react-native-screens": "~4.31.0",
    "react-native-worklets": "0.13.3",
    "zod": "^4.6.7",
    "zustand": "^5.1.1"
  },
  "devDependencies": {
    "@testing-library/react-native": "^14.1.1",
    "@types/jest": "^30.0.0",
    "@types/react": "~19.3.0",
    "eslint": "^9.39.5",
    "eslint-config-expo": "~58.0.4",
    "jest": "~30.5.2",
    "jest-expo": "~58.0.18",
    "prettier": "^3.10.3",
    "test-renderer": "^1.3.4",
    "typescript": "~6.0.3"
  },
  "scripts": {
    "start": "expo start --dev-client",
    "android": "expo run:android",
    "ios": "expo run:ios",
    "prebuild:dev": "APP_VARIANT=development expo prebuild --clean",
    "prebuild:prod": "APP_VARIANT=production expo prebuild --clean",
    "typecheck": "tsc --noEmit",
    "lint": "eslint . --max-warnings 0",
    "format": "prettier --write .",
    "test": "jest && npm run test:boundaries",
    "test:boundaries": "node --test scripts/boundaries.test.mjs"
  },
  "private": true
}
```

`tsconfig.json`

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "types": ["jest", "node"],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["**/*.ts", "**/*.tsx", ".expo/types/**/*.ts", "expo-env.d.ts"]
}
```

`app.config.ts`

```ts
import type { ExpoConfig } from 'expo/config';

// 새 프로젝트를 시작할 때 이 블록만 바꾼다.
const APP = {
  name: 'Base RN',
  slug: 'base-rn',
  scheme: 'basern',
  id: 'com.leewoogun.basern',
};

const variant = process.env.APP_VARIANT ?? 'development';
if (variant !== 'development' && variant !== 'production') {
  throw new Error(`APP_VARIANT는 development 또는 production이어야 합니다: ${variant}`);
}
const isDev = variant === 'development';
const appId = isDev ? `${APP.id}.dev` : APP.id;

const config: ExpoConfig = {
  name: isDev ? `${APP.name} (Dev)` : APP.name,
  slug: APP.slug,
  scheme: isDev ? `${APP.scheme}-dev` : APP.scheme,
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  userInterfaceStyle: 'automatic',
  ios: { bundleIdentifier: appId },
  android: {
    package: appId,
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    [
      'expo-splash-screen',
      { backgroundColor: '#208AEF', image: './assets/images/splash-icon.png', imageWidth: 76 },
    ],
  ],
  experiments: { typedRoutes: true, reactCompiler: true },
};

export default config;
```

`.gitignore`

```text
# Learn more https://docs.github.com/en/get-started/getting-started-with-git/ignoring-files

# dependencies
node_modules/

# Expo
.expo/
dist/
web-build/
expo-env.d.ts

# Native
.kotlin/
*.orig.*
*.jks
*.p8
*.p12
*.key
*.mobileprovision

# Metro
.metro-health-check*

# debug
npm-debug.*
yarn-debug.*
yarn-error.*

# macOS
.DS_Store
*.pem

# local env files
.env*
!.env.example

# typescript
*.tsbuildinfo


# generated native folders
/ios
/android
```

`.env.example`

```text
# EXPO_PUBLIC_ 값은 앱 번들에 그대로 포함된다. 비밀 값을 넣지 않는다.
EXPO_PUBLIC_API_URL=https://dummyjson.com
```

`.prettierrc.json`

```json
{ "singleQuote": true, "printWidth": 100 }
```

`.prettierignore`

```text
node_modules
.expo
ios
android
docs
package-lock.json
```

`jest.config.js`

```js
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
};
```

`jest.setup.js`

```js
process.env.EXPO_PUBLIC_API_URL = 'https://api.test';
```

`.vscode/settings.json`

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": { "source.fixAll.eslint": "explicit" },
  "typescript.tsdk": "node_modules/typescript/lib"
}
```

`.vscode/extensions.json`

```json
{
  "recommendations": ["dbaeumer.vscode-eslint", "esbenp.prettier-vscode", "expo.vscode-expo-tools"]
}
```


- [ ] **Step 3: 설치**

```bash
cp .env.example .env
npm install
```

Expected: `ERESOLVE` 에러 없이 끝나고 `package-lock.json`이 생긴다.


- [ ] **Step 4: 환경 분리 확인**

```bash
APP_VARIANT=development npx expo config --type public --json | grep -oE '"package":"[^"]*"'
APP_VARIANT=production npx expo config --type public --json | grep -oE '"package":"[^"]*"'
npx --yes expo-doctor
```

Expected: `com.leewoogun.basern.dev`, `com.leewoogun.basern`, 그리고 `No issues detected!`


- [ ] **Step 5: 커밋**

Run: `git status --short`
Expected: `.env`와 `node_modules`가 목록에 없다.

```bash
git add package.json package-lock.json tsconfig.json app.config.ts .gitignore .env.example .prettierrc.json .prettierignore jest.config.js jest.setup.js .vscode assets
git commit -m "chore: Expo 프로젝트 뼈대 추가" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```


### Task 2: 환경 변수 검증

API 주소가 없거나 잘못되면 앱 시작 시 원인을 알려준다.

**Files:**
- Test: `src/shared/config/env.test.ts`
- Create: `src/shared/config/env.ts`


- [ ] **Step 1: 실패하는 테스트 작성**

`src/shared/config/env.test.ts`

```ts
import { parseEnv } from './env';

test('끝의 슬래시를 제거한다', () => {
  expect(parseEnv({ EXPO_PUBLIC_API_URL: 'https://a.com/' })).toEqual({ apiUrl: 'https://a.com' });
});

test.each([undefined, 'not-a-url'])('잘못된 값(%s)이면 변수 이름을 알려준다', (value) => {
  expect(() => parseEnv({ EXPO_PUBLIC_API_URL: value })).toThrow('EXPO_PUBLIC_API_URL');
});
```


- [ ] **Step 2: 실패 확인**

Run: `npx jest src/shared/config/env.test.ts`
Expected: FAIL. `./env`를 찾을 수 없다.


- [ ] **Step 3: 구현**

`src/shared/config/env.ts`

```ts
import { z } from 'zod';

const envSchema = z.object({
  EXPO_PUBLIC_API_URL: z.url(),
});

export function parseEnv(raw: Record<string, string | undefined>) {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(
      `환경 변수가 잘못되었습니다. .env를 확인하세요.\n${z.prettifyError(result.error)}`,
    );
  }
  return { apiUrl: result.data.EXPO_PUBLIC_API_URL.replace(/\/+$/, '') };
}

// Expo가 빌드할 때 값으로 치환하므로 process.env.이름 형태로 직접 적어야 한다.
export const env = parseEnv({ EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL });
```


- [ ] **Step 4: 통과 확인**

Run: `npx jest src/shared/config/env.test.ts` 그리고 `npm run typecheck`
Expected: 모두 PASS, 타입 에러 없음


- [ ] **Step 5: 커밋**

```bash
git add src/shared/config
git commit -m "feat: 환경 변수 검증 추가" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```


### Task 3: API 클라이언트

에러 변환, 타임아웃, 401에서의 토큰 갱신을 한곳에서 처리한다. 갱신 방법은 `configureAuth`로 주입받으므로 `shared`는 `auth` 기능을 모른다.

**Files:**
- Test: `src/shared/api/api-client.test.ts`
- Test: `src/shared/api/query-client.test.ts`
- Create: `src/shared/api/api-error.ts`
- Create: `src/shared/api/api-client.ts`
- Create: `src/shared/api/query-client.ts`
- Create: `src/shared/api/index.ts`


- [ ] **Step 1: 실패하는 테스트 작성**

`src/shared/api/api-client.test.ts`

```ts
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
```

`src/shared/api/query-client.test.ts`

```ts
import { ApiError } from './api-error';
import { shouldRetry } from './query-client';

test.each(['network', 'timeout', 'server'] as const)('%s는 두 번까지 재시도한다', (kind) => {
  expect([0, 1, 2].map((n) => shouldRetry(n, new ApiError(kind)))).toEqual([true, true, false]);
});

test.each(['client', 'unauthorized', 'validation'] as const)('%s는 재시도하지 않는다', (kind) => {
  expect(shouldRetry(0, new ApiError(kind))).toBe(false);
});
```


- [ ] **Step 2: 실패 확인**

Run: `npx jest src/shared/api/api-client.test.ts src/shared/api/query-client.test.ts`
Expected: FAIL. `./api-client`, `./api-error`를 찾을 수 없다.


- [ ] **Step 3: 구현**

`src/shared/api/api-error.ts`

```ts
export type ApiErrorKind =
  'network' | 'timeout' | 'unauthorized' | 'client' | 'server' | 'validation';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;

  constructor(kind: ApiErrorKind, options: { status?: number; cause?: unknown } = {}) {
    super(`API 요청 실패: ${kind}${options.status ? ` (${options.status})` : ''}`, {
      cause: options.cause,
    });
    this.name = 'ApiError';
    this.kind = kind;
    this.status = options.status;
  }

  static fromStatus(status: number) {
    if (status === 401) return new ApiError('unauthorized', { status });
    return new ApiError(status >= 500 ? 'server' : 'client', { status });
  }
}
```

`src/shared/api/api-client.ts`

```ts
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
```

`src/shared/api/query-client.ts`

```ts
import { QueryClient } from '@tanstack/react-query';

import { ApiError, type ApiErrorKind } from './api-error';

const RETRYABLE: ApiErrorKind[] = ['network', 'timeout', 'server'];
const MAX_RETRIES = 2;

export function shouldRetry(failureCount: number, error: unknown) {
  return failureCount < MAX_RETRIES && error instanceof ApiError && RETRYABLE.includes(error.kind);
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: shouldRetry, staleTime: 30_000 },
    mutations: { retry: false },
  },
});
```

`src/shared/api/index.ts`

```ts
export { apiClient, configureAuth } from './api-client';
export { ApiError } from './api-error';
export { queryClient } from './query-client';
```


- [ ] **Step 4: 통과 확인**

Run: `npx jest src/shared/api/api-client.test.ts src/shared/api/query-client.test.ts` 그리고 `npm run typecheck`
Expected: 모두 PASS, 타입 에러 없음


- [ ] **Step 5: 커밋**

```bash
git add src/shared/api
git commit -m "feat: API 클라이언트와 토큰 갱신 추가" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```


### Task 4: 세션

토큰은 SecureStore에 저장하고 로그인 상태는 Zustand로 알린다.

**Files:**
- Test: `src/shared/session/session-store.test.ts`
- Create: `src/shared/session/token-storage.ts`
- Create: `src/shared/session/session-store.ts`
- Create: `src/shared/session/index.ts`


- [ ] **Step 1: 실패하는 테스트 작성**

`src/shared/session/session-store.test.ts`

```ts
import * as SecureStore from 'expo-secure-store';

import { useSession } from './session-store';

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
])('토큰이 %s이면 로그아웃 상태가 된다', async (_name, load) => {
  store.getItemAsync.mockImplementation(load);
  await useSession.getState().restore();
  expect(useSession.getState()).toMatchObject({ status: 'signedOut', tokens: null });
});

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
    await new Promise((resolve) => setTimeout(resolve, 10));
    calls.push('save');
  });
  store.deleteItemAsync.mockImplementation(async () => {
    calls.push('clear');
  });
  await Promise.all([useSession.getState().updateTokens(tokens), useSession.getState().signOut()]);
  expect(calls).toEqual(['save', 'clear']);
});
```


- [ ] **Step 2: 실패 확인**

Run: `npx jest src/shared/session/session-store.test.ts`
Expected: FAIL. `./session-store`를 찾을 수 없다.


- [ ] **Step 3: 구현**

`src/shared/session/token-storage.ts`

```ts
import * as SecureStore from 'expo-secure-store';
import { z } from 'zod';

const KEY = 'session.tokens';
const tokensSchema = z.object({ accessToken: z.string(), refreshToken: z.string() });

export type Tokens = z.infer<typeof tokensSchema>;

// 저장과 삭제가 겹쳐도 호출한 순서대로 끝나게 한다.
let queue: Promise<unknown> = Promise.resolve();
function enqueue(task: () => Promise<void>): Promise<void> {
  const result = queue.then(task);
  queue = result.catch(() => undefined);
  return result;
}

export const tokenStorage = {
  async load(): Promise<Tokens | null> {
    const raw = await SecureStore.getItemAsync(KEY);
    return raw === null ? null : tokensSchema.parse(JSON.parse(raw));
  },
  save: (tokens: Tokens) => enqueue(() => SecureStore.setItemAsync(KEY, JSON.stringify(tokens))),
  clear: () => enqueue(() => SecureStore.deleteItemAsync(KEY)),
};
```

`src/shared/session/session-store.ts`

```ts
import { create } from 'zustand';

import { tokenStorage, type Tokens } from './token-storage';

type SessionState = {
  status: 'restoring' | 'signedOut' | 'signedIn';
  tokens: Tokens | null;
  restore: () => Promise<void>;
  signIn: (tokens: Tokens) => Promise<void>;
  updateTokens: (tokens: Tokens) => Promise<void>;
  signOut: () => Promise<void>;
};

export const useSession = create<SessionState>()((set) => ({
  status: 'restoring',
  tokens: null,

  restore: async () => {
    const tokens = await tokenStorage.load().catch(() => null);
    set({ tokens, status: tokens ? 'signedIn' : 'signedOut' });
  },
  signIn: async (tokens) => {
    await tokenStorage.save(tokens);
    set({ tokens, status: 'signedIn' });
  },
  updateTokens: async (tokens) => {
    // 이전 refresh token은 이미 무효일 수 있으므로 메모리부터 바꾼다.
    set({ tokens });
    await tokenStorage.save(tokens);
  },
  signOut: async () => {
    set({ tokens: null, status: 'signedOut' });
    await tokenStorage.clear();
  },
}));
```

`src/shared/session/index.ts`

```ts
export { useSession } from './session-store';
export type { Tokens } from './token-storage';
```


- [ ] **Step 4: 통과 확인**

Run: `npx jest src/shared/session/session-store.test.ts` 그리고 `npm run typecheck`
Expected: 모두 PASS, 타입 에러 없음


- [ ] **Step 5: 커밋**

```bash
git add src/shared/session
git commit -m "feat: 세션 저장과 복원 추가" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```


### Task 5: 테마와 공통 UI

표시만 하는 코드라 별도 단위 테스트를 두지 않는다. 동작은 Task 6과 7의 화면 테스트가 확인한다.

**Files:**
- Create: `src/shared/theme/tokens.ts`
- Create: `src/shared/theme/theme-provider.tsx`
- Create: `src/shared/theme/index.ts`
- Create: `src/shared/ui/text.tsx`
- Create: `src/shared/ui/button.tsx`
- Create: `src/shared/ui/text-field.tsx`
- Create: `src/shared/ui/screen.tsx`
- Create: `src/shared/ui/state-views.tsx`
- Create: `src/shared/ui/index.ts`
- Create: `src/shared/utils/error-message.ts`


- [ ] **Step 1: 테마, 컴포넌트, 에러 문구 작성**

`src/shared/theme/tokens.ts`

```ts
const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
const radius = { sm: 8, md: 12 };
const typography = {
  title: { fontSize: 24, lineHeight: 32, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
} as const;

const lightColors = {
  background: '#FFFFFF',
  surface: '#F2F4F7',
  text: '#101828',
  textMuted: '#475467',
  primary: '#175CD3',
  onPrimary: '#FFFFFF',
  border: '#98A2B3',
  danger: '#B42318',
};

const darkColors: typeof lightColors = {
  background: '#0C111D',
  surface: '#1D2939',
  text: '#F9FAFB',
  textMuted: '#98A2B3',
  primary: '#84ADFF',
  onPrimary: '#0C111D',
  border: '#667085',
  danger: '#FDA29B',
};

export const lightTheme = { dark: false, colors: lightColors, spacing, radius, typography };
export const darkTheme: Theme = { ...lightTheme, dark: true, colors: darkColors };
export type Theme = typeof lightTheme;
```

`src/shared/theme/theme-provider.tsx`

```tsx
import { createContext, type PropsWithChildren, useContext } from 'react';
import { useColorScheme } from 'react-native';

import { darkTheme, lightTheme, type Theme } from './tokens';

const ThemeContext = createContext<Theme>(lightTheme);

export function ThemeProvider({ children }: PropsWithChildren) {
  const scheme = useColorScheme();
  return (
    <ThemeContext.Provider value={scheme === 'dark' ? darkTheme : lightTheme}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
```

`src/shared/theme/index.ts`

```ts
export { ThemeProvider, useTheme } from './theme-provider';
export type { Theme } from './tokens';
```

`src/shared/ui/text.tsx`

```tsx
import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { type Theme, useTheme } from '@/shared/theme';

type Props = RNTextProps & {
  variant?: keyof Theme['typography'];
  color?: keyof Theme['colors'];
};

export function Text({ variant = 'body', color = 'text', style, ...props }: Props) {
  const { colors, typography } = useTheme();
  return <RNText {...props} style={[typography[variant], { color: colors[color] }, style]} />;
}
```

`src/shared/ui/button.tsx`

```tsx
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme';

import { Text } from './text';

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export function Button({ title, onPress, loading = false, disabled = false }: Props) {
  const { colors, radius, spacing } = useTheme();
  const inactive = loading || disabled;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        {
          backgroundColor: colors.primary,
          borderRadius: radius.md,
          paddingHorizontal: spacing.md,
          opacity: inactive ? 0.5 : pressed ? 0.8 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.onPrimary} />
      ) : (
        <Text variant="label" color="onPrimary">
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});
```

`src/shared/ui/text-field.tsx`

```tsx
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';

import { useTheme } from '@/shared/theme';

import { Text } from './text';

type Props = Omit<TextInputProps, 'style'> & { label: string; error?: string };

export function TextField({ label, error, ...props }: Props) {
  const { colors, radius, spacing, typography } = useTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      <Text variant="label">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        {...props}
        style={[
          styles.input,
          {
            borderColor: error ? colors.danger : colors.border,
            borderRadius: radius.sm,
            color: colors.text,
            fontSize: typography.body.fontSize,
            paddingHorizontal: spacing.md,
          },
        ]}
      />
      {error ? (
        <Text variant="label" color="danger" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ input: { minHeight: 48, borderWidth: 1 } });
```

`src/shared/ui/screen.tsx`

```tsx
import type { PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/theme';

/** 헤더가 없는 화면은 edges에 'top'을 추가한다. */
export function Screen({
  children,
  edges = ['bottom', 'left', 'right'],
}: PropsWithChildren<{ edges?: Edge[] }>) {
  const { colors } = useTheme();
  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: colors.background }]}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
```

`src/shared/ui/state-views.tsx`

```tsx
import type { PropsWithChildren } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useTheme } from '@/shared/theme';

import { Button } from './button';
import { Text } from './text';

function Centered({ children }: PropsWithChildren) {
  const { spacing } = useTheme();
  return (
    <View style={[styles.centered, { gap: spacing.md, padding: spacing.lg }]}>{children}</View>
  );
}

export function LoadingView() {
  const { colors } = useTheme();
  return (
    <Centered>
      <ActivityIndicator accessibilityLabel="불러오는 중" size="large" color={colors.primary} />
    </Centered>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Centered>
      <Text accessibilityRole="alert">{message}</Text>
      <Button title="다시 시도" onPress={onRetry} />
    </Centered>
  );
}

export function EmptyView({ message }: { message: string }) {
  return (
    <Centered>
      <Text color="textMuted">{message}</Text>
    </Centered>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
```

`src/shared/ui/index.ts`

```ts
export { Button } from './button';
export { Screen } from './screen';
export { EmptyView, ErrorView, LoadingView } from './state-views';
export { Text } from './text';
export { TextField } from './text-field';
```

`src/shared/utils/error-message.ts`

```ts
import { ApiError } from '@/shared/api';

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.kind === 'network') return '네트워크 연결을 확인해 주세요.';
    if (error.kind === 'timeout') return '응답이 늦어지고 있어요. 다시 시도해 주세요.';
    if (error.kind === 'server') return '서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.';
  }
  return '문제가 생겼어요. 다시 시도해 주세요.';
}
```


- [ ] **Step 2: 타입 확인**

Run: `npm run typecheck`
Expected: 에러 없음


- [ ] **Step 3: 커밋**

```bash
git add src/shared/theme src/shared/ui src/shared/utils
git commit -m "feat: 테마와 공통 UI 추가" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```


### Task 6: 로그인 기능

토큰 갱신 연결과 로그인 화면을 만든다. 갱신 중에 로그아웃하면 결과를 버린다.

**Files:**
- Test: `src/features/auth/api/setup-auth.test.ts`
- Test: `src/features/auth/screens/login-screen.test.tsx`
- Create: `src/features/auth/types.ts`
- Create: `src/features/auth/api/auth-api.ts`
- Create: `src/features/auth/api/setup-auth.ts`
- Create: `src/features/auth/hooks/use-login.ts`
- Create: `src/features/auth/hooks/use-logout.ts`
- Create: `src/features/auth/components/login-form.tsx`
- Create: `src/features/auth/components/logout-button.tsx`
- Create: `src/features/auth/screens/login-screen.tsx`
- Create: `src/features/auth/index.ts`


- [ ] **Step 1: 실패하는 테스트 작성**

`src/features/auth/api/setup-auth.test.ts`

```ts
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
```

`src/features/auth/screens/login-screen.test.tsx`

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { ApiError } from '@/shared/api';
import { useSession } from '@/shared/session';

import { login } from '../api/auth-api';
import { LoginScreen } from './login-screen';

jest.mock('expo-secure-store');
jest.mock('../api/auth-api');
const loginMock = jest.mocked(login);

async function renderScreen() {
  const client = new QueryClient({ defaultOptions: { mutations: { gcTime: Infinity } } });
  await render(
    <QueryClientProvider client={client}>
      <LoginScreen />
    </QueryClientProvider>,
  );
}

async function submit(username: string, password: string) {
  await fireEvent.changeText(screen.getByLabelText('아이디'), username);
  await fireEvent.changeText(screen.getByLabelText('비밀번호'), password);
  await fireEvent.press(screen.getByRole('button', { name: '로그인' }));
}

beforeEach(() => {
  loginMock.mockReset();
  useSession.setState({ status: 'signedOut', tokens: null });
});

test('비어 있으면 안내하고 요청하지 않는다', async () => {
  await renderScreen();
  await submit('', '');
  expect(await screen.findByText('아이디를 입력해 주세요.')).toBeTruthy();
  expect(screen.getByText('비밀번호를 입력해 주세요.')).toBeTruthy();
  expect(loginMock).not.toHaveBeenCalled();
});

test('성공하면 로그인 상태가 된다', async () => {
  loginMock.mockResolvedValue({ accessToken: 'a', refreshToken: 'r' });
  await renderScreen();
  await submit('emilys', 'emilyspass');
  await waitFor(() => expect(useSession.getState().status).toBe('signedIn'));
  expect(loginMock).toHaveBeenCalledWith({ username: 'emilys', password: 'emilyspass' });
});

test.each([
  [ApiError.fromStatus(400), '아이디 또는 비밀번호가 올바르지 않아요.'],
  [new ApiError('network'), '네트워크 연결을 확인해 주세요.'],
])('실패하면 이유를 보여준다', async (error, message) => {
  loginMock.mockRejectedValue(error);
  await renderScreen();
  await submit('a', 'b');
  expect(await screen.findByText(message)).toBeTruthy();
});
```


- [ ] **Step 2: 실패 확인**

Run: `npx jest src/features/auth/api/setup-auth.test.ts src/features/auth/screens/login-screen.test.tsx`
Expected: FAIL. `./setup-auth`, `./login-screen`을 찾을 수 없다.


- [ ] **Step 3: 구현**

`src/features/auth/types.ts`

```ts
import { z } from 'zod';

export const loginFormSchema = z.object({
  username: z.string().trim().min(1, '아이디를 입력해 주세요.'),
  password: z.string().min(1, '비밀번호를 입력해 주세요.'),
});

export type LoginForm = z.infer<typeof loginFormSchema>;
```

`src/features/auth/api/auth-api.ts`

```ts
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
```

`src/features/auth/api/setup-auth.ts`

```ts
import { ApiError, configureAuth, queryClient } from '@/shared/api';
import { useSession } from '@/shared/session';

import { refreshTokens } from './auth-api';

/** 토큰과 서버 데이터 캐시를 함께 지운다. */
export async function endSession() {
  const cleared = useSession.getState().signOut();
  queryClient.clear();
  await cleared;
}

/** 공통 API 클라이언트에 이 앱의 인증 방식을 연결한다. 앱 시작 시 한 번 호출한다. */
export function setupAuth() {
  configureAuth({
    getAccessToken: () => useSession.getState().tokens?.accessToken ?? null,
    refresh: async () => {
      const before = useSession.getState().tokens;
      if (!before) throw new ApiError('unauthorized');

      const next = await refreshTokens(before.refreshToken);
      // 기다리는 동안 로그아웃하거나 다시 로그인했다면 결과를 버린다.
      if (useSession.getState().tokens !== before) throw new ApiError('unauthorized');

      // 저장에 실패해도 메모리의 새 토큰으로 계속 쓸 수 있다.
      await useSession
        .getState()
        .updateTokens(next)
        .catch(() => undefined);
      return next.accessToken;
    },
    // 삭제에 실패해도 원래 API 에러가 화면에 전달되게 한다.
    onSessionExpired: () => endSession().catch(() => undefined),
  });
}
```

`src/features/auth/hooks/use-login.ts`

```ts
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
```

`src/features/auth/hooks/use-logout.ts`

```ts
import { useMutation } from '@tanstack/react-query';

import { endSession } from '../api/setup-auth';

export function useLogout() {
  return useMutation({ mutationFn: endSession });
}
```

`src/features/auth/components/login-form.tsx`

```tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Button, Text, TextField } from '@/shared/ui';

import { type LoginForm as FormValues, loginFormSchema } from '../types';

type Props = {
  onSubmit: (values: FormValues) => void;
  loading: boolean;
  errorMessage?: string;
};

export function LoginForm({ onSubmit, loading, errorMessage }: Props) {
  const { spacing } = useTheme();
  const { control, handleSubmit } = useForm<FormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { username: '', password: '' },
  });

  return (
    <View style={{ gap: spacing.md }}>
      <Controller
        control={control}
        name="username"
        render={({ field, fieldState }) => (
          <TextField
            label="아이디"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <TextField
            label="비밀번호"
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      {errorMessage ? (
        <Text color="danger" accessibilityRole="alert">
          {errorMessage}
        </Text>
      ) : null}
      <Button title="로그인" loading={loading} onPress={handleSubmit(onSubmit)} />
    </View>
  );
}
```

`src/features/auth/components/logout-button.tsx`

```tsx
import { Pressable } from 'react-native';

import { Text } from '@/shared/ui';

import { useLogout } from '../hooks/use-logout';

export function LogoutButton() {
  const { mutate, isPending } = useLogout();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={isPending}
      hitSlop={12}
      onPress={() => mutate()}
    >
      <Text variant="label" color="primary">
        로그아웃
      </Text>
    </Pressable>
  );
}
```

`src/features/auth/screens/login-screen.tsx`

```tsx
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import { ApiError } from '@/shared/api';
import { useTheme } from '@/shared/theme';
import { Screen, Text } from '@/shared/ui';
import { getErrorMessage } from '@/shared/utils/error-message';

import { LoginForm } from '../components/login-form';
import { useLogin } from '../hooks/use-login';

function loginErrorMessage(error: unknown) {
  const rejected =
    error instanceof ApiError && (error.kind === 'client' || error.kind === 'unauthorized');
  return rejected ? '아이디 또는 비밀번호가 올바르지 않아요.' : getErrorMessage(error);
}

export function LoginScreen() {
  const { spacing } = useTheme();
  const { mutate, isPending, error } = useLogin();

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, { gap: spacing.lg, padding: spacing.lg }]}
        >
          <Text variant="title" accessibilityRole="header">
            로그인
          </Text>
          <LoginForm
            loading={isPending}
            errorMessage={error ? loginErrorMessage(error) : undefined}
            onSubmit={(values) => mutate(values)}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center' },
});
```

`src/features/auth/index.ts`

```ts
export { setupAuth } from './api/setup-auth';
export { LogoutButton } from './components/logout-button';
export { LoginScreen } from './screens/login-screen';
```


- [ ] **Step 4: 통과 확인**

Run: `npx jest src/features/auth/api/setup-auth.test.ts src/features/auth/screens/login-screen.test.tsx` 그리고 `npm run typecheck`
Expected: 모두 PASS, 타입 에러 없음


- [ ] **Step 5: 커밋**

```bash
git add src/features/auth
git commit -m "feat: 로그인 기능 추가" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```


### Task 7: 상품 예시 기능

목록과 상세 조회 패턴을 보여주는 예시다. 화면 이동은 `app`이 맡도록 콜백으로 받는다.

**Files:**
- Test: `src/features/products/screens/product-list-screen.test.tsx`
- Create: `src/features/products/types.ts`
- Create: `src/features/products/api/products-api.ts`
- Create: `src/features/products/hooks/use-products.ts`
- Create: `src/features/products/hooks/use-product.ts`
- Create: `src/features/products/components/product-list-item.tsx`
- Create: `src/features/products/screens/product-list-screen.tsx`
- Create: `src/features/products/screens/product-detail-screen.tsx`
- Create: `src/features/products/index.ts`


- [ ] **Step 1: 실패하는 테스트 작성**

`src/features/products/screens/product-list-screen.test.tsx`

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ApiError } from '@/shared/api';

import { getProducts } from '../api/products-api';
import { ProductListScreen } from './product-list-screen';

jest.mock('../api/products-api');
const getProductsMock = jest.mocked(getProducts);

const product = (id: number) => ({
  id,
  title: `상품 ${id}`,
  description: '',
  price: 10,
  thumbnail: 'https://a.com/a.png',
});
const onSelectProduct = jest.fn();

async function renderScreen() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={client}>
      <ProductListScreen onSelectProduct={onSelectProduct} />
    </QueryClientProvider>,
  );
}

beforeEach(() => jest.resetAllMocks());

test('불러오는 중을 보여준다', async () => {
  getProductsMock.mockReturnValue(new Promise(() => {}));
  await renderScreen();
  expect(screen.getByLabelText('불러오는 중')).toBeTruthy();
});

test('목록을 보여주고 누르면 id를 전달한다', async () => {
  getProductsMock.mockResolvedValue({ products: [product(1)], total: 1, skip: 0 });
  await renderScreen();
  await fireEvent.press(await screen.findByText('상품 1'));
  expect(onSelectProduct).toHaveBeenCalledWith(1);
});

test('비어 있으면 안내한다', async () => {
  getProductsMock.mockResolvedValue({ products: [], total: 0, skip: 0 });
  await renderScreen();
  expect(await screen.findByText('상품이 없어요.')).toBeTruthy();
});

test('실패하면 다시 시도할 수 있다', async () => {
  getProductsMock.mockRejectedValueOnce(new ApiError('network'));
  getProductsMock.mockResolvedValue({ products: [product(1)], total: 1, skip: 0 });
  await renderScreen();
  await fireEvent.press(await screen.findByRole('button', { name: '다시 시도' }));
  expect(await screen.findByText('상품 1')).toBeTruthy();
});
```


- [ ] **Step 2: 실패 확인**

Run: `npx jest src/features/products/screens/product-list-screen.test.tsx`
Expected: FAIL. `./product-list-screen`을 찾을 수 없다.


- [ ] **Step 3: 구현**

`src/features/products/types.ts`

```ts
import { z } from 'zod';

export const productSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string(),
  price: z.number(),
  thumbnail: z.string(),
});

export const productPageSchema = z.object({
  products: z.array(productSchema),
  total: z.number(),
  skip: z.number(),
});

export type Product = z.infer<typeof productSchema>;
export type ProductPage = z.infer<typeof productPageSchema>;
```

`src/features/products/api/products-api.ts`

```ts
import { apiClient } from '@/shared/api';

import { type Product, type ProductPage, productPageSchema, productSchema } from '../types';

const PAGE_SIZE = 20;
const FIELDS = 'id,title,description,price,thumbnail';

export function getProducts(skip: number, signal?: AbortSignal): Promise<ProductPage> {
  return apiClient.request({
    path: '/auth/products',
    query: { limit: PAGE_SIZE, skip, select: FIELDS },
    schema: productPageSchema,
    signal,
  });
}

export function getProduct(id: number, signal?: AbortSignal): Promise<Product> {
  return apiClient.request({ path: `/auth/products/${id}`, schema: productSchema, signal });
}
```

`src/features/products/hooks/use-products.ts`

```ts
import { useInfiniteQuery } from '@tanstack/react-query';

import { getProducts } from '../api/products-api';

export function useProducts() {
  return useInfiniteQuery({
    queryKey: ['products', 'list'],
    queryFn: ({ pageParam, signal }) => getProducts(pageParam, signal),
    initialPageParam: 0,
    getNextPageParam: (page) => {
      const next = page.skip + page.products.length;
      return page.products.length > 0 && next < page.total ? next : undefined;
    },
    select: (data) => data.pages.flatMap((page) => page.products),
  });
}
```

`src/features/products/hooks/use-product.ts`

```ts
import { useQuery } from '@tanstack/react-query';

import { getProduct } from '../api/products-api';

export function useProduct(id: number) {
  return useQuery({
    queryKey: ['products', 'detail', id],
    queryFn: ({ signal }) => getProduct(id, signal),
  });
}
```

`src/features/products/components/product-list-item.tsx`

```tsx
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import type { Product } from '../types';

type Props = { product: Product; onPress: () => void };

export function ProductListItem({ product, onPress }: Props) {
  const { colors, radius, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.row,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.md,
          gap: spacing.md,
          padding: spacing.md,
        },
      ]}
    >
      <Image source={product.thumbnail} style={styles.image} contentFit="contain" />
      <View style={styles.body}>
        <Text numberOfLines={2}>{product.title}</Text>
        <Text variant="label" color="textMuted">
          ${product.price.toFixed(2)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  image: { width: 64, height: 64 },
  body: { flex: 1 },
});
```

`src/features/products/screens/product-list-screen.tsx`

```tsx
import { useState } from 'react';
import { ActivityIndicator, FlatList } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Button, EmptyView, ErrorView, LoadingView, Screen } from '@/shared/ui';
import { getErrorMessage } from '@/shared/utils/error-message';

import { ProductListItem } from '../components/product-list-item';
import { useProducts } from '../hooks/use-products';

type Props = { onSelectProduct: (id: number) => void };

export function ProductListScreen({ onSelectProduct }: Props) {
  const { spacing } = useTheme();
  const products = useProducts();
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    await products.refetch();
    setRefreshing(false);
  };

  const loadMore = () => {
    // 실패한 뒤에는 스크롤로 반복 요청하지 않고 버튼으로만 다시 시도한다.
    if (products.hasNextPage && !products.isFetching && !products.isFetchNextPageError) {
      products.fetchNextPage();
    }
  };

  if (products.isPending) return <LoadingView />;
  if (!products.data) {
    return (
      <ErrorView message={getErrorMessage(products.error)} onRetry={() => products.refetch()} />
    );
  }

  return (
    <Screen>
      <FlatList
        data={products.data}
        keyExtractor={(product) => String(product.id)}
        renderItem={({ item }) => (
          <ProductListItem product={item} onPress={() => onSelectProduct(item.id)} />
        )}
        contentContainerStyle={{ flexGrow: 1, gap: spacing.sm, padding: spacing.md }}
        refreshing={refreshing}
        onRefresh={refresh}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={<EmptyView message="상품이 없어요." />}
        ListFooterComponent={
          products.isFetchingNextPage ? (
            <ActivityIndicator />
          ) : products.isFetchNextPageError ? (
            <Button title="더 불러오기" onPress={() => products.fetchNextPage()} />
          ) : undefined
        }
      />
    </Screen>
  );
}
```

`src/features/products/screens/product-detail-screen.tsx`

```tsx
import { Image } from 'expo-image';
import { ScrollView, StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme';
import { ErrorView, LoadingView, Screen, Text } from '@/shared/ui';
import { getErrorMessage } from '@/shared/utils/error-message';

import { useProduct } from '../hooks/use-product';

export function ProductDetailScreen({ id }: { id: number }) {
  const { spacing } = useTheme();
  const { data: product, isPending, error, refetch } = useProduct(id);

  if (isPending) return <LoadingView />;
  if (!product) return <ErrorView message={getErrorMessage(error)} onRetry={() => refetch()} />;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ gap: spacing.md, padding: spacing.md }}>
        <Image source={product.thumbnail} style={styles.image} contentFit="contain" />
        <Text variant="title">{product.title}</Text>
        <Text variant="label" color="primary">
          ${product.price.toFixed(2)}
        </Text>
        <Text>{product.description}</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({ image: { width: '100%', height: 240 } });
```

`src/features/products/index.ts`

```ts
export { ProductDetailScreen } from './screens/product-detail-screen';
export { ProductListScreen } from './screens/product-list-screen';
```


- [ ] **Step 4: 통과 확인**

Run: `npx jest src/features/products/screens/product-list-screen.test.tsx` 그리고 `npm run typecheck`
Expected: 모두 PASS, 타입 에러 없음


- [ ] **Step 5: 커밋**

```bash
git add src/features/products
git commit -m "feat: 상품 목록과 상세 예시 추가" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```


### Task 8: 라우트 조립

라우트 파일은 화면 연결만 한다. 로그인 여부에 따라 `(main)`과 `(auth)` 중 하나만 접근할 수 있다.

**Files:**
- Create: `src/app/_layout.tsx`
- Create: `src/app/(auth)/_layout.tsx`
- Create: `src/app/(auth)/login.tsx`
- Create: `src/app/(main)/_layout.tsx`
- Create: `src/app/(main)/index.tsx`
- Create: `src/app/(main)/products/[id].tsx`


- [ ] **Step 1: 라우트 작성**

`src/app/_layout.tsx`

```tsx
import { QueryClientProvider } from '@tanstack/react-query';
import { type ErrorBoundaryProps, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { setupAuth } from '@/features/auth';
import { queryClient } from '@/shared/api';
import { useSession } from '@/shared/session';
import { ThemeProvider } from '@/shared/theme';
import { ErrorView } from '@/shared/ui';

SplashScreen.preventAutoHideAsync();
setupAuth();

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);
  return (
    <ThemeProvider>
      <ErrorView message="예상하지 못한 문제가 생겼어요." onRetry={retry} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const status = useSession((state) => state.status);
  const restore = useSession((state) => state.restore);

  useEffect(() => {
    restore();
  }, [restore]);

  useEffect(() => {
    if (status !== 'restoring') SplashScreen.hideAsync();
  }, [status]);

  if (status === 'restoring') return null;

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={status === 'signedIn'}>
            <Stack.Screen name="(main)" />
          </Stack.Protected>
          <Stack.Protected guard={status === 'signedOut'}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
```

`src/app/(auth)/_layout.tsx`

```tsx
import { Stack } from 'expo-router';

export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
```

`src/app/(auth)/login.tsx`

```tsx
import { LoginScreen } from '@/features/auth';

export default function LoginRoute() {
  return <LoginScreen />;
}
```

`src/app/(main)/_layout.tsx`

```tsx
import { Stack } from 'expo-router';

import { LogoutButton } from '@/features/auth';
import { useTheme } from '@/shared/theme';

export default function MainLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: '상품', headerRight: () => <LogoutButton /> }} />
      <Stack.Screen name="products/[id]" options={{ title: '상품 상세' }} />
    </Stack>
  );
}
```

`src/app/(main)/index.tsx`

```tsx
import { useRouter } from 'expo-router';

import { ProductListScreen } from '@/features/products';

export default function ProductListRoute() {
  const router = useRouter();
  return (
    <ProductListScreen
      onSelectProduct={(id) =>
        router.push({ pathname: '/products/[id]', params: { id: String(id) } })
      }
    />
  );
}
```

`src/app/(main)/products/[id].tsx`

```tsx
import { useLocalSearchParams } from 'expo-router';

import { ProductDetailScreen } from '@/features/products';

export default function ProductDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ProductDetailScreen id={Number(id)} />;
}
```


- [ ] **Step 2: 타입과 번들 확인**

```bash
npm run typecheck
npx expo export --platform android --platform ios --output-dir "$(mktemp -d)"
```

Expected: 타입 에러 없음, `android bundles (1)`과 `ios bundles (1)`이 출력된다.


- [ ] **Step 3: 커밋**

```bash
git add src/app
git commit -m "feat: 라우트와 인증 분기 추가" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```


### Task 9: 의존 규칙 강제

스펙 3장의 의존 규칙과 `any` 타입 금지를 ESLint로 강제하고, 규칙이 실제로 동작하는지 테스트한다.

**Files:**
- Test: `scripts/boundaries.test.mjs`
- Create: `eslint.config.js`


- [ ] **Step 1: 실패하는 테스트 작성**

`scripts/boundaries.test.mjs`

```js
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { ESLint } from 'eslint';

const eslint = new ESLint();
const features = readdirSync('src/features', { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

async function brokenRules(filePath, importPath) {
  const [result] = await eslint.lintText(`import '${importPath}';\n`, { filePath });
  return result.messages.filter((m) => m.severity === 2).map((m) => m.ruleId);
}

const PATHS = 'import/no-restricted-paths';

test('shared → features 금지', async () => {
  assert.deepEqual(await brokenRules('src/shared/ui/x.ts', '@/features/auth'), [PATHS]);
});

test('features → app 금지', async () => {
  assert.deepEqual(await brokenRules('src/features/auth/x.ts', '@/app/_layout'), [PATHS]);
});

test('기능 간 import 금지', { skip: features.length < 2 }, async () => {
  const other = features.find((name) => name !== 'auth');
  assert.deepEqual(await brokenRules('src/features/auth/x.ts', `@/features/${other}`), [PATHS]);
  assert.deepEqual(await brokenRules('src/features/auth/x.ts', `../${other}`), [PATHS]);
});

test('app에서 기능 내부 경로 금지', async () => {
  const path = '@/features/auth/screens/login-screen';
  assert.deepEqual(await brokenRules('src/app/x.ts', path), ['no-restricted-imports']);
});

test('허용된 방향은 통과', async () => {
  assert.deepEqual(await brokenRules('src/app/x.ts', '@/features/auth'), []);
  assert.deepEqual(await brokenRules('src/features/auth/x.ts', '@/shared/ui'), []);
  assert.deepEqual(await brokenRules('src/features/auth/x.ts', './types'), []);
});

test('any 타입 금지', async () => {
  const [result] = await eslint.lintText('export const x: any = 1;\n', {
    filePath: 'src/shared/x.ts',
  });
  assert.deepEqual(
    result.messages.map((m) => m.ruleId),
    ['@typescript-eslint/no-explicit-any'],
  );
});
```


- [ ] **Step 2: 실패 확인**

Run: `npm run test:boundaries`
Expected: FAIL. ESLint 설정 파일을 찾을 수 없다.


- [ ] **Step 3: 규칙 작성**

`eslint.config.js`

```js
const fs = require('node:fs');
const path = require('node:path');
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const featuresDir = path.join(__dirname, 'src/features');
const features = fs
  .readdirSync(featuresDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

module.exports = defineConfig([
  expoConfig,
  { ignores: ['node_modules/**', '.expo/**', 'ios/**', 'android/**', 'dist/**'] },
  {
    files: ['*.config.js'],
    languageOptions: { globals: { __dirname: 'readonly' } },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'import/no-restricted-paths': [
        'error',
        {
          basePath: __dirname,
          zones: [
            {
              target: './src/shared',
              from: ['./src/features', './src/app'],
              message: 'shared는 features와 app을 import할 수 없습니다.',
            },
            {
              target: './src/features',
              from: './src/app',
              message: 'features는 app을 import할 수 없습니다.',
            },
            // 기능마다 "자기 폴더를 제외한 features 전체"를 금지한다.
            ...features.map((name) => ({
              target: `./src/features/${name}`,
              from: './src/features',
              except: [`./${name}`],
              message: '다른 기능을 직접 import할 수 없습니다. app에서 조립하세요.',
            })),
          ],
        },
      ],
    },
  },
  {
    files: ['src/app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: 'features/[^/]+/.+',
              message: '기능은 index.ts로 공개된 것만 import하세요.',
            },
          ],
        },
      ],
    },
  },
]);
```


- [ ] **Step 4: 통과 확인**

Run: `npm run test:boundaries` 그리고 `npm run lint`
Expected: 테스트 6개 PASS, 린트 에러 없음


- [ ] **Step 5: 커밋**

```bash
git add eslint.config.js scripts
git commit -m "chore: 의존 규칙을 ESLint로 강제" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```


### Task 10: README와 실제 기기 확인

자동 테스트로 잡을 수 없는 네이티브 동작을 직접 확인한다.

**Files:**
- Create: `README.md`


- [ ] **Step 1: README 작성**

`README.md`

````markdown
# base-RN

새 React Native 앱을 시작할 때 clone해서 쓰는 템플릿입니다. Expo development build를 사용합니다.

RN이 처음이라면 [안드로이드 개발자를 위한 라이브러리 안내](docs/rn-for-android-developers.md)를 먼저 읽어보세요.

## 실행

필요한 도구: Node.js 22 이상, Android Studio(Android), Xcode와 CocoaPods(iOS)

```bash
npm install
cp .env.example .env
npm run android   # 또는 npm run ios
```

처음에는 네이티브 앱을 빌드하므로 오래 걸립니다. 그다음부터 JS/TS만 고쳤다면 `npm start`로 충분합니다.
예시 로그인 계정은 `emilys` / `emilyspass`입니다(DummyJSON 공개 테스트 계정).

| 명령                                     | 하는 일                                      |
| ---------------------------------------- | -------------------------------------------- |
| `npm run typecheck`                      | 타입 검사                                    |
| `npm run lint`                           | 린트와 의존 규칙 검사                        |
| `npm test`                               | 전체 테스트                                  |
| `npm run format`                         | 코드 정렬                                    |
| `npm run prebuild:dev` / `prebuild:prod` | `ios/`, `android/`를 해당 환경으로 다시 생성 |

`ios/`와 `android/`는 생성물입니다. 직접 고치지 말고 `app.config.ts`를 바꾼 뒤 prebuild를 실행하세요.

## 구조

```
src/app       라우트와 조립
src/features  기능별 화면, 훅, API
src/shared    공통 코드
```

- 의존 방향은 `app → features → shared`입니다.
- 기능끼리는 import하지 않습니다. 두 기능을 엮는 일은 `app`이 합니다.
- 기능 밖에서는 `@/features/<이름>`으로 공개된 것만 씁니다.

## 기능 추가

1. `src/features/<이름>/`에 `types.ts`, `api/`, `hooks/`, `screens/`를 만듭니다.
2. 밖에서 쓸 화면만 `index.ts`에서 export합니다.
3. `src/app/(main)/`에 라우트 파일을 만들어 화면을 연결합니다.

## 새 프로젝트 시작

1. clone한 뒤 remote를 바꿉니다: `git remote set-url origin <새 저장소 주소>`
2. `app.config.ts`의 `APP` 블록과 `package.json`의 `name`을 바꿉니다.
3. `.env.example`과 `.env`의 `EXPO_PUBLIC_API_URL`을 바꿉니다.
4. 로그인 API가 다르면 `src/features/auth/api/auth-api.ts`를 고칩니다.
5. 예시를 지웁니다: `src/features/products/`와 `src/app/(main)/products/`를 삭제하고, `src/app/(main)/index.tsx`를 새 첫 화면으로 바꾸고, `src/app/(main)/_layout.tsx`에서 상품 화면 설정을 지웁니다.
6. `npm run prebuild:dev` 후 `npm run android`로 확인합니다.
````


- [ ] **Step 2: 전체 검사**

Run: `npm run format && npm run typecheck && npm run lint && npm test`
Expected: Jest 44개와 린트 규칙 6개 PASS, 에러 없음


- [ ] **Step 3: Android 확인**

에뮬레이터를 켜고 `npm run android`를 실행한 뒤 다음을 확인한다.

1. 잘못된 비밀번호로 로그인하면 "아이디 또는 비밀번호가 올바르지 않아요."가 보인다.
2. `emilys` / `emilyspass`로 로그인하면 상품 목록이 보인다.
3. 스크롤하면 다음 상품을 불러오고, 당기면 새로고침된다.
4. 상품을 누르면 상세가 열리고 뒤로 갈 수 있다.
5. 앱을 완전히 껐다 켜도 로그인이 유지된다.
6. 다크 모드로 바꾸면 화면 색이 바뀐다.
7. 비행기 모드에서 앱을 다시 켜면 에러 화면이 보이고, 해제한 뒤 "다시 시도"가 동작한다. (개발 서버와 연결이 끊기면 `npx expo run:android --variant release`로 확인한다.)
8. 로그아웃하면 로그인 화면으로 돌아가고, 뒤로 가기로 목록에 돌아갈 수 없다.


- [ ] **Step 4: iOS 확인**

CocoaPods가 없으면 사용자에게 설치 여부를 먼저 묻는다(`brew install cocoapods`). 설치되어 있으면 `npm run ios`를 실행해 위의 8개 항목을 똑같이 확인한다(7번의 release 빌드는 `npx expo run:ios --configuration Release`). 확인하지 못하면 완료로 표시하지 말고 미확인으로 보고한다.


- [ ] **Step 5: 커밋**

```bash
git add README.md
git commit -m "docs: README 추가" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
```
