# base-RN 템플릿 설계

- 작성일: 2026-12-24
- 수정일: 2026-12-28 (공통 폴더를 `src/` 바로 아래로 이동, 서버 데이터를 `src/api`로 통합, Axios 사용, 즐겨찾기 예시와 로컬 DB 추가)
- 상태: 승인됨

## 1. 목적

이 레포를 clone해서 새 React Native 프로젝트를 시작한다. 아키텍처, 공통 기반, 예시 기능을 미리 갖춰 새 프로젝트가 기능 개발부터 시작할 수 있게 한다.

### 성공 기준

- clone 후 `npm install`과 development build만으로 예시 앱이 Android와 iOS에서 실행된다.
- 앱 이름, 번들 ID, scheme을 `app.config.ts` 한 파일에서 바꿀 수 있다.
- 예시 기능(`products`)은 기능 폴더, `src/api/products`, `src/hooks/use-products.ts`, `src/models/product.ts`, 해당 라우트 파일, 관련 테스트만 지우면 제거된다.
- 의존 방향을 어긴 import는 `npm run lint`에서 에러가 된다.
- `npm run typecheck`, `npm run lint`, `npm test`가 모두 통과한다.

### 범위 밖

푸시 알림, 다국어, 분석/크래시 수집, 소셜 로그인, 앱 빌드와 배포 자동화, 개별 기기 권한, 회원가입, 오프라인 캐시 영속화, 웹 지원.

## 2. 기술 스택

| 역할 | 선택 |
|---|---|
| 기반 | Expo 최신 안정 SDK, development build, TypeScript strict |
| 라우팅 | Expo Router |
| 서버 상태 | TanStack Query |
| 전역 상태 | Zustand |
| API | Axios를 감싼 자체 클라이언트 |
| 검증 | Zod |
| 폼 | React Hook Form + Zod |
| 토큰 저장 | expo-secure-store |
| 로컬 DB | expo-sqlite |
| 스타일 | StyleSheet + 자체 테마 토큰 |
| 테스트 | Jest(jest-expo), React Native Testing Library |
| 코드 품질 | ESLint, Prettier |
| 패키지 매니저 | npm |

- 버전은 구현 시점의 최신 안정 Expo SDK를 기준으로 하고, Expo 관련 패키지는 `npx expo install`이 고르는 호환 버전을 쓴다.
- `ios/`, `android/`는 생성물로 취급해 git에 넣지 않는다. 네이티브 설정은 `app.config.ts`와 config plugin으로 바꾼다.

## 3. 구조

```
app.config.ts
src/
  app/                    # 라우트와 Provider 조립만
    _layout.tsx           # Provider, 세션 복원, 인증 분기, ErrorBoundary
    (auth)/
      _layout.tsx
      login.tsx
    (main)/
      _layout.tsx
      index.tsx           # 상품 목록
      favorites.tsx       # 즐겨찾기 목록
      products/[id].tsx   # 상품 상세
  features/
    auth/
      components/  screens/  <모델>.ts  index.ts
    products/
      components/  screens/  index.ts
    favorites/
      components/  screens/  index.ts
  api/                    # 서버 호출. 화면이 아니라 리소스 기준으로 나눈다
    client/               # HTTP 클라이언트, ApiError, QueryClient
    auth/                 # 로그인과 갱신 호출, 인증 연결
    products/             # 상품 호출
  database/               # 기기에 저장하는 데이터
    client/               # DB 연결, 테이블 버전 관리
    favorites/            # SQL
  models/                 # 데이터 모델 (zod 스키마와 타입)
  hooks/                  # 데이터 훅과 조회 키 (use-products, use-favorites, use-auth)
  session/                # 토큰 저장과 로그인 상태
  theme/                  # 토큰, ThemeProvider, useTheme
  designsystem/           # 공통 컴포넌트, 다이얼로그와 토스트
  permissions/            # 권한 요청과 설정 화면 안내
  config/                 # 환경 변수 읽기와 검증
  utils/
```

### 의존 규칙 (ESLint로 강제)

1. 의존 방향은 `app → features → 공통 폴더`이다. 역방향은 금지한다. `src`에서 `app`과 `features`를 뺀 모든 폴더가 공통 폴더다.
2. 기능끼리는 서로 import하지 않는다. 두 기능을 엮는 일은 `app`이 맡는다.
3. 기능 외부에서는 `@/features/<name>`(`index.ts`)만 import한다. 내부 경로는 금지한다.
4. 같은 기능 안에서는 상대 경로를 쓴다.
5. `src/app`의 라우트 파일은 화면 연결과 파라미터 전달만 한다. 비즈니스 로직을 두지 않는다. 테스트는 `src`가 아니라 `tests/`에 같은 폴더 구조로 둔다.

경로 alias는 `@/* → src/*` 하나만 둔다.

## 4. 구성 요소

### api/client

- `apiClient.request({ method, path, query, body, schema, auth })`: base URL 결합, JSON 직렬화, 타임아웃(15초), access token 첨부, 응답 Zod 검증을 한다. `auth` 기본값은 `true`이며, 로그인과 토큰 갱신 요청은 `false`로 보낸다.
- `configureAuth({ getAccessToken, refresh, onSessionExpired })`: 인증 동작을 주입받는다. `api/auth`의 `setupAuth()`가 `session`과 토큰 갱신을 연결하고 `app/_layout.tsx`가 앱 시작 시 한 번 호출하므로, `api/client`는 `api/auth`를 모른다.
- Axios 에러에는 비밀번호와 토큰이 든 요청 정보가 있으므로 `ApiError`에는 에러 코드만 남긴다.

### api/auth, api/products, models, hooks

호출 함수는 `api/<리소스>/*-api.ts`, 모델은 `models/`, TanStack Query 훅은 `hooks/use-<리소스>.ts`에 둔다. 모두 공통 폴더라서 여러 기능이 같은 데이터를 써도 기능끼리 import할 필요가 없다. `hooks/use-auth.ts`는 `useLogin()`, `useLogout()`을, `hooks/use-products.ts`는 `useProducts()`, `useProduct()`를 제공하고, 토큰 갱신은 `api/auth`가 맡는다.

### session

- Zustand store. 상태는 `restoring | signedOut | signedIn`이다.
- 토큰은 expo-secure-store에 저장하고, 메모리에는 현재 토큰을 둔다.
- `restore()`, `signIn(tokens)`, `updateTokens(tokens)`, `signOut()`을 제공한다.
- 저장소 읽기에 실패하면 `signedOut`으로 처리한다.

### theme

- `colors`(light/dark), `spacing`, `radius`, `typography` 토큰을 정의한다.
- 시스템 설정에 따라 라이트/다크를 고른다. 앱 안의 수동 전환은 제공하지 않는다.
- 컴포넌트는 색상을 직접 쓰지 않고 `useTheme()`으로 꺼낸다.

### designsystem

`Text`, `Button`, `TextField`, `Screen`, `LoadingView`, `ErrorView`(재시도 버튼), `EmptyView`. 이 외의 컴포넌트는 필요한 프로젝트에서 추가한다.

### features/auth

아이디/비밀번호 로그인 화면과 로그아웃 버튼을 제공한다.

### features/products

상품 목록(당겨서 새로고침, 무한 스크롤)과 상세 화면으로 조회 패턴을 보여주는 예시다.

### features/favorites, database

- 상품 상세의 하트 버튼과 즐겨찾기 목록으로 로컬 저장 패턴을 보여주는 예시다. 하트 버튼은 `app`이 상품 상세의 헤더에 넣는다.
- 목록에 필요한 상품 정보를 함께 저장하므로 오프라인에서도 목록이 보인다. 상세는 서버에서 조회한다.
- 테이블 버전은 `PRAGMA user_version`으로 관리하고, 실행하지 않은 항목만 한 트랜잭션에서 실행한다.
- 로그아웃, 세션 만료, 로그인 때 즐겨찾기를 지워 다른 사용자에게 보이지 않게 한다. 서버에 저장하지 않으므로 복구되지 않는다.

## 5. 데이터 흐름

### 조회

Screen → `useProducts()` (`hooks`) → TanStack Query → `api/products`의 호출 함수 → `apiClient` → Zod 검증 → 화면

서버 데이터는 TanStack Query에만 둔다. Zustand에 복사하지 않는다.

### 앱 시작

1. 스플래시를 유지한 채 `session.restore()`를 실행한다.
2. 저장된 토큰이 있으면 `(main)`, 없으면 `(auth)`로 분기한다.
3. 토큰이 만료됐다면 첫 요청의 401에서 갱신한다.

### 토큰 갱신

1. `auth: true` 요청이 401을 받으면 `refresh`를 호출한다.
2. 갱신 중 다른 요청도 401을 받으면 같은 갱신 결과를 기다린다. 동시에 실행되는 갱신은 항상 1개다.
3. 실패한 요청의 토큰이 현재 토큰과 다르면 이미 갱신된 것이므로, 갱신 없이 새 토큰으로 재시도한다.
4. 갱신에 성공하면 원래 요청을 한 번만 재시도한다. 재시도도 401이면 세션 만료로 처리한다.
5. 서버가 갱신을 거부하면(4xx) 세션 만료로 처리한다. 네트워크 오류, 타임아웃, 5xx로 실패하면 로그인 상태를 유지하고 에러만 전달한다.
6. 갱신 중에 로그아웃했다면 갱신 결과를 버린다.

세션 만료와 로그아웃은 토큰, Query 캐시, 즐겨찾기를 모두 지우고 `(auth)`로 이동한다.

## 6. 에러 처리

모든 API 실패는 `ApiError` 하나로 통일한다.

| kind | 조건 |
|---|---|
| `network` | 연결 실패 |
| `timeout` | 제한 시간 초과 |
| `unauthorized` | 401 |
| `client` | 401을 제외한 4xx |
| `server` | 5xx |
| `validation` | 응답이 스키마와 다름 |

- 호출자가 취소한 요청은 `ApiError`로 바꾸지 않는다.
- 조회 자동 재시도는 `network`, `timeout`, `server`만 최대 2회 한다. 변경 요청(mutation)은 자동 재시도하지 않는다.
- 조회 에러는 `ErrorView`로, 로그인 실패는 폼 안의 메시지로 보여준다.
- 예상하지 못한 렌더링 에러는 Expo Router의 `ErrorBoundary`가 받는다.
- 토큰과 비밀번호는 로그에 남기지 않는다.

## 7. 환경

- `APP_VARIANT`(`development` | `production`)로 앱 이름, 번들 ID, scheme을 나눈다. 기본값은 `development`이다. 두 앱은 한 기기에 함께 설치할 수 있다.
- API 주소는 `EXPO_PUBLIC_API_URL`로 받고, 앱 시작 시 Zod로 검증한다. 값이 없거나 잘못되면 원인을 알 수 있는 에러를 낸다.
- `.env.example`은 커밋하고 `.env*`의 실제 값은 커밋하지 않는다. `EXPO_PUBLIC_` 값은 앱 번들에 포함되므로 비밀 값을 넣지 않는다.
- 예시 백엔드는 공개 테스트 API인 DummyJSON이다. 구현을 시작할 때 로그인, 갱신, 상품 API의 현재 응답 형식을 확인한다.

## 8. 테스트

네트워크와 secure-store는 mock으로 대체한다. 실제 DummyJSON을 호출하는 테스트는 두지 않는다.

- `apiClient`: 에러 종류별 변환, 타임아웃, 응답 검증
- 토큰 갱신: 동시 401에서 갱신 1회, 재시도 1회 제한, 거부 시 로그아웃, 네트워크 실패 시 세션 유지, 갱신 중 로그아웃
- `session`: 복원, 로그인, 로그아웃, 저장소 읽기 실패
- 로그인 화면: 입력 검증, 성공, 실패 메시지
- 상품 목록: 로딩, 성공, 빈 목록, 에러 후 재시도
- DB: 새로 설치와 업데이트, 실패 시 되돌리기, 즐겨찾기 SQL(Node의 SQLite로 실제 실행)
- 즐겨찾기: 추가와 해제, 오프라인 목록, 저장 실패 안내
- ESLint 경계 규칙: 금지된 import 예시가 실제로 에러가 되는지 확인

자동 테스트와 별도로 Android와 iOS에서 development build를 실행해 로그인, 목록, 상세, 로그아웃을 확인한다. iOS 로컬 빌드에는 CocoaPods 설치가 필요하다.

## 9. 문서

`README.md`에 다음을 적는다.

- 실행 방법과 필요한 도구
- 폴더 구조와 의존 규칙
- 새 기능을 추가하는 방법
- 새 프로젝트를 시작하는 순서: clone → git remote 교체 → 이름/번들 ID/scheme 변경 → API 주소 변경 → 예시 기능 삭제
