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
src/app           라우트와 조립
src/features      기능별 화면과 화면 전용 컴포넌트
src/api           서버 호출. client/(API 클라이언트, 에러, 조회 캐시 설정)와 리소스별 폴더(호출 함수)
src/database      기기에 저장하는 데이터(SQLite). client/(연결, 테이블 버전 관리)와 데이터별 폴더(SQL)
src/models        데이터 모델 (zod 스키마와 타입)
src/hooks         여러 화면이 쓰는 데이터 훅 (useProducts, useFavorites, useLogin 등)
src/session       토큰 저장과 로그인 상태
src/theme         색상, 간격, 글자 크기
src/designsystem  공통 컴포넌트 (디자인 시스템), 다이얼로그와 토스트
src/permissions   권한 요청과 설정 화면 안내
src/config        환경 변수
src/utils         기타 공통 함수
tests             테스트. src와 같은 폴더 구조
```

- 의존 방향은 `app → features → 공통 폴더`입니다. `src`에서 `app`과 `features`를 뺀 나머지가 모두 공통 폴더입니다.
- 기능끼리는 import하지 않습니다. 두 기능을 엮는 일은 `app`이 합니다.
- 기능 밖에서는 `@/features/<이름>`으로 공개된 것만 씁니다.
- 데이터는 화면이 아니라 리소스 기준으로 나눕니다. 모델은 `src/models/`, 서버 호출은 `src/api/<리소스>/`, 훅은 `src/hooks/`에 둡니다. 여러 기능이 같은 데이터를 써도 기능끼리 import할 필요가 없고, 조회 키(`queryKey`)가 훅 파일 한 곳에 모입니다.
- 화면은 `api`나 `database`의 함수를 직접 부르지 않고 훅을 씁니다.
- 람다 매개변수에는 타입을 적고, 조회 결과는 풀지 않고 `productQuery.data`처럼 씁니다.

의존 방향과 위의 코드 규칙은 `npm run lint`가 검사합니다.

## 기능 추가

1. 새 서버 데이터가 필요하면 `src/models/<모델>.ts`(zod 스키마와 타입, 예: `product.ts`), `src/api/<리소스>/`의 `<리소스>-api.ts`(호출)와 `index.ts`, `src/hooks/use-<리소스>.ts`(조회 키와 훅)를 만듭니다. 이미 있는 리소스면 거기에 추가합니다.
2. `src/features/<이름>/`에 `screens/`와 필요한 `components/`를 만들고, 데이터는 `@/hooks/use-<리소스>`에서 가져옵니다.
3. 밖에서 쓸 화면만 `index.ts`에서 export합니다.
4. `src/app/(main)/`에 라우트 파일을 만들어 화면을 연결합니다.
5. 테스트는 `tests/`에 `src`와 같은 경로로 만듭니다. 예: `src/api/auth/setup-auth.ts` → `tests/api/auth/setup-auth.test.ts`

기기에만 저장할 데이터는 `src/database/client/migrations.ts`의 `MIGRATIONS` 맨 뒤에 테이블을 추가하고, `src/models/`에 모델, `src/database/<이름>/`에 `<이름>-dao.ts`(SQL)와 `index.ts`, `src/hooks/use-<이름>.ts`(훅)를 만듭니다. 사용자별 데이터라면 `clearFavorites()`를 부르는 두 곳(로그아웃은 `src/api/auth/setup-auth.ts`, 로그인은 `src/hooks/use-auth.ts`)에 삭제를 함께 추가합니다.

## 다이얼로그, 토스트, 권한

컴포넌트 밖의 함수에서도 바로 부를 수 있습니다.

```ts
showToast('저장했어요');

const confirmed = await showDialog({ title: '삭제할까요?', cancelText: '취소' });
```

템플릿에는 카메라나 위치 같은 권한이 들어 있지 않습니다. 필요한 프로젝트에서 라이브러리를 설치하고(`npx expo install expo-camera`) `app.config.ts`의 `plugins`에 권한이 필요한 이유를 적은 다음, prebuild 후 다시 빌드합니다. 요청할 때는 `ensurePermission()`을 씁니다.

```ts
const granted = await ensurePermission({
  name: '카메라',
  get: Camera.getCameraPermissionsAsync,
  request: Camera.requestCameraPermissionsAsync,
});
if (granted) openCamera();
```

## Claude Code

`CLAUDE.md`에 규칙이, `.claude/`에 작업별 스킬과 검토 에이전트가 있습니다. 평소처럼 요청하면 맞는 스킬이 쓰이고, 직접 부를 수도 있습니다.

| 스킬              | 하는 일                                |
| ----------------- | -------------------------------------- |
| `/explain`        | 개념과 코드를 안드로이드에 비유해 설명 |
| `/feature`        | 새 기능을 모델부터 화면, 테스트까지    |
| `/modify-feature` | 기존 기능과 구조 수정                  |
| `/bugfix`         | 오류 원인 찾기와 수정                  |
| `/verify-feature` | 검사와 검토                            |
| `/new-project`    | 템플릿으로 새 앱 시작                  |

## CI

`main`에 푸시하거나 PR을 열면 GitHub Actions가 타입, 린트, 정렬, 테스트를 검사합니다(`.github/workflows/ci.yml`). 앱 빌드와 배포는 하지 않습니다.

## 새 프로젝트 시작

1. clone한 뒤 remote를 바꿉니다: `git remote set-url origin <새 저장소 주소>`
2. `app.config.ts`의 `APP` 블록과 `package.json`의 `name`을 바꿉니다.
3. `.env.example`과 `.env`의 `EXPO_PUBLIC_API_URL`을 바꿉니다.
4. 로그인 API가 다르면 `src/api/auth/auth-api.ts`를 고칩니다.
5. 예시를 지웁니다.
   - 즐겨찾기: `src/features/favorites/`, `src/database/favorites/`, `src/hooks/use-favorites.ts`, `src/models/favorite.ts`, `src/app/(main)/favorites.tsx`와 `tests/`의 같은 경로를 삭제합니다. `MIGRATIONS`에서 `favorites` 테이블을 빼고, `src/api/auth/setup-auth.ts`와 `src/hooks/use-auth.ts`의 `clearFavorites()` 호출과 관련 테스트, `src/app/(main)/`에서 즐겨찾기를 쓰는 부분을 지웁니다. 로컬 DB가 필요 없으면 `src/database/`, `tests/database/`, `tests/__mocks__/expo-sqlite.ts`, `expo-sqlite`도 지웁니다.
   - 상품: `src/features/products/`, `src/api/products/`, `src/hooks/use-products.ts`, `src/models/product.ts`, `src/app/(main)/products/`와 `tests/`의 같은 경로를 삭제하고, `src/app/(main)/index.tsx`를 새 첫 화면으로 바꾸고, `src/app/(main)/_layout.tsx`에서 상품 화면 설정을 지웁니다.
6. `npm run prebuild:dev` 후 `npm run android`로 확인합니다.
