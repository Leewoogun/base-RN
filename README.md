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
