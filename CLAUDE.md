# base-RN 개발 가이드

clone해서 새 앱을 시작하는 React Native 템플릿이다(Expo, TypeScript). 아래 표에 맞는 스킬이 있으면 먼저 호출한다. 이 프로젝트의 스킬이 범용 스킬(superpowers 등)보다 우선한다.

## 스킬

| 요청                                                                   | 스킬              |
| ---------------------------------------------------------------------- | ----------------- |
| "이건 뭐야", "왜 이렇게 써", "코틀린에서는…", 코드 조각과 함께 온 질문 | `/explain`        |
| "기능 추가", "화면 만들어줘", "API 연동", "로컬 저장"                  | `/feature`        |
| "필드 추가", "화면 수정", "API 변경", "이름 변경", "구조 바꿔줘"       | `/modify-feature` |
| "에러", "크래시", "안 돼", "화면이 안 떠"                              | `/bugfix`         |
| "검증", "점검", "리뷰", 커밋 직전                                      | `/verify-feature` |
| "이 템플릿으로 새 프로젝트", "예시 지워줘"                             | `/new-project`    |

질문과 변경 요청이 섞여 있으면 질문에 먼저 답하고 변경을 진행한다.

## 사용자

안드로이드(Kotlin, Compose, 클린 아키텍처, 멀티모듈) 개발자이고 RN, JS, TS는 처음이다.

- 한국어로 답하고, 새 개념은 안드로이드에 비유한다. 비유가 어긋나는 곳은 반드시 함께 말한다.
- 이유를 궁금해한다. 무엇을 했는지만이 아니라 왜 그렇게 했는지도 쓴다.

## 판단 기준

구조나 방식을 고를 때 이 순서로 정한다.

1. **RN의 기존 관례를 따른다.** 안드로이드 구조를 그대로 옮기려고 관례에 없는 구조를 만들지 않는다.
2. **관례가 여러 개면 안드로이드 멀티모듈과 비슷한 쪽**을 고른다. 그래서 기능 중심 구조(`app → features → 공통`)를 쓴다.
3. **읽기 쉬운 쪽**을 고른다. JS는 한 줄로 압축하기 쉽지만 사용자는 겹친 괄호를 읽기 어려워한다.
4. **필요해질 때 만든다.** 쓰지 않는 계층이나 추상화를 미리 만들지 않는다.

이미 정한 것: Expo Router, Axios, TanStack Query(서버와 DB 데이터), Zustand(전역 상태), Zod, `StyleSheet` + 직접 만든 테마. 바꾸자고 먼저 제안하지 않는다.

## 구조

| 폴더                                                            | 역할                                      | 안드로이드로 치면      |
| --------------------------------------------------------------- | ----------------------------------------- | ---------------------- |
| `src/app`                                                       | 라우트, 화면 조립                         | `:app`, NavHost        |
| `src/features/<기능>`                                           | `screens/`, `components/`, `index.ts`     | `:feature`             |
| `src/hooks`                                                     | 데이터 훅, `queryKey` (`use-products.ts`) | Repository + 조회 상태 |
| `src/models`                                                    | zod 스키마와 타입 (`product.ts`)          | `data class`           |
| `src/api/<리소스>`                                              | 서버 호출 함수만                          | Retrofit interface     |
| `src/database/<이름>`                                           | SQL만                                     | DAO                    |
| `designsystem` `theme` `session` `permissions` `config` `utils` | 공통 코드                                 | `:core`                |
| `tests`                                                         | `src`와 같은 경로의 테스트                | `src/test`             |

- 기능끼리는 import하지 않는다. 두 기능을 엮는 일은 `src/app`이 한다.
- 공통 폴더는 `src` 바로 아래에 둔다. `shared`나 `core`로 묶지 않는다.
- 한 화면에서만 쓰는 훅과 스키마는 그 기능 폴더에 둔다.
- `android/`, `ios/`는 생성물이다. 고치지 말고 `app.config.ts`를 바꾼 뒤 prebuild한다.

## 코드 규칙

아래는 `npm run lint`가 검사한다. 메시지를 따르고, 규칙을 끄지 않는다.

- 의존 방향, 기능의 `index.ts` 밖 import 금지, 화면에서 `api`·`database` 직접 사용 금지, `any` 금지
- 람다 매개변수에 타입 명시: `(product: Product) => product.id`
- 조회 결과를 풀지 않기: `const productQuery = useProduct(id)` → `productQuery.data`

아래는 도구가 잡지 못하므로 직접 지킨다.

- **람다 매개변수 이름은 모델 이름**으로 짓는다. `ProductPage`면 `page`가 아니라 `productPage`. `{ item }`, `{ pageParam }`처럼 라이브러리가 정한 이름은 그대로 둔다.
- **조회 결과는 `~Query`**, 변경은 동작 이름(`login.mutate()`)으로 받는다. `data`만 필요하면 `useProduct(id).data`.
- **파일 이름은 kebab-case**, 모델 파일은 모델 이름으로 짓는다. 내용을 알 수 없는 `types.ts`는 만들지 않는다.
- **props 타입은 컴포넌트 위에 `type Props`로** 뺀다. 매개변수 자리에 `{ ... }: { ... }`로 겹쳐 쓰지 않는다.
- 중첩 삼항과 여러 단계로 겹친 호출은 이름 있는 변수나 함수로 나눈다.
- 색과 간격은 `useTheme()`의 값을 쓴다. 안내는 `showToast()`, 확인은 `await showDialog()`를 쓰고 `Alert`는 쓰지 않는다.
- 화면 이동에는 `id`만 넘기고, 받은 화면이 훅으로 조회한다. 객체를 통째로 넘기지 않는다.
- 주석은 코드만으로 알 수 없는 이유만 한국어로 쓴다.

## 작업 방식

- **커밋과 푸시는 요청받았을 때만** 한다. "커밋해줘"는 커밋까지만이고 푸시는 따로 묻는다.
- 구조 변경은 커밋하지 않은 상태로 먼저 보여준다.
- 끝나면 `bash .claude/skills/verify-feature/scripts/verify.sh`를 돌리고, 결과와 확인하지 못한 것(실제 기기, iOS 등)을 그대로 말한다.
- 예시 기능을 더하거나 빼면 README의 예시 삭제 목록을 고친다. 폴더 구조나 규칙이 바뀌면 `README.md`, `docs/rn-for-android-developers.md`, 이 파일과 관련 스킬도 함께 고친다.
- 커밋 메시지는 `feat:`, `fix:`, `refactor:`, `docs:`, `chore:` 뒤에 한국어로 쓴다.
