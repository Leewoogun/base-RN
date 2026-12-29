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
src/api           서버 데이터. client/(API 클라이언트, 에러, 조회 캐시 설정)와 리소스별 폴더(호출, 조회 훅, 타입)
src/database      기기에 저장하는 데이터(SQLite). client/(연결, 테이블 버전 관리)와 데이터별 폴더(SQL, 훅, 타입)
src/session       토큰 저장과 로그인 상태
src/theme         색상, 간격, 글자 크기
src/designsystem  공통 컴포넌트 (디자인 시스템)
src/config        환경 변수
src/utils         기타 공통 함수
```

- 의존 방향은 `app → features → 공통 폴더`입니다. `src`에서 `app`과 `features`를 뺀 나머지가 모두 공통 폴더입니다.
- 기능끼리는 import하지 않습니다. 두 기능을 엮는 일은 `app`이 합니다.
- 기능 밖에서는 `@/features/<이름>`으로 공개된 것만 씁니다.
- 서버 데이터는 화면이 아니라 리소스 기준으로 `src/api/<리소스>/`에 둡니다. 여러 기능이 같은 데이터를 써도 기능끼리 import할 필요가 없고, 조회 키(`queryKey`)가 한 곳에 모입니다.

## 기능 추가

1. 새 서버 데이터가 필요하면 `src/api/<리소스>/`에 `types.ts`(zod 스키마), `<리소스>-api.ts`(호출), `<리소스>-queries.ts`(조회 키와 훅), `index.ts`를 만듭니다. 이미 있는 리소스면 거기에 추가합니다.
2. `src/features/<이름>/`에 `screens/`와 필요한 `components/`를 만들고, 데이터는 `@/api/<리소스>`에서 가져옵니다.
3. 밖에서 쓸 화면만 `index.ts`에서 export합니다.
4. `src/app/(main)/`에 라우트 파일을 만들어 화면을 연결합니다.

기기에만 저장할 데이터는 `src/database/client/migrations.ts`의 `MIGRATIONS` 맨 뒤에 테이블을 추가하고, `src/database/<이름>/`에 `<이름>-dao.ts`(SQL)와 `<이름>-queries.ts`(훅)를 만듭니다. 사용자별 데이터라면 `src/api/auth/`에서 `clearFavorites()`를 부르는 두 곳(로그아웃, 로그인)에 삭제를 함께 추가합니다.

## 새 프로젝트 시작

1. clone한 뒤 remote를 바꿉니다: `git remote set-url origin <새 저장소 주소>`
2. `app.config.ts`의 `APP` 블록과 `package.json`의 `name`을 바꿉니다.
3. `.env.example`과 `.env`의 `EXPO_PUBLIC_API_URL`을 바꿉니다.
4. 로그인 API가 다르면 `src/api/auth/auth-api.ts`를 고칩니다.
5. 예시를 지웁니다.
   - 즐겨찾기: `src/features/favorites/`, `src/database/favorites/`, `src/app/(main)/favorites.tsx`를 삭제합니다. `MIGRATIONS`에서 `favorites` 테이블을 빼고, `src/api/auth/`의 `clearFavorites()` 호출과 관련 테스트, `src/app/(main)/`에서 즐겨찾기를 쓰는 부분을 지웁니다. 로컬 DB가 필요 없으면 `src/database/`, `__mocks__/expo-sqlite.ts`, `expo-sqlite`도 지웁니다.
   - 상품: `src/features/products/`, `src/api/products/`, `src/app/(main)/products/`를 삭제하고, `src/app/(main)/index.tsx`를 새 첫 화면으로 바꾸고, `src/app/(main)/_layout.tsx`에서 상품 화면 설정을 지웁니다.
6. `npm run prebuild:dev` 후 `npm run android`로 확인합니다.
