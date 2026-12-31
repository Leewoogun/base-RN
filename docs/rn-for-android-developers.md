# 안드로이드 개발자를 위한 라이브러리 안내

이 템플릿이 쓰는 도구를 안드로이드에 비유해 설명합니다. 비유는 이해를 돕기 위한 것이라 완전히 같지는 않습니다. 헷갈리기 쉬운 차이는 **다른 점**에 적었습니다.

## 한눈에 보기

| 이 템플릿 | 안드로이드로 치면 | 하는 일 |
|---|---|---|
| React | Compose 런타임 | 상태가 바뀌면 화면을 다시 그림 |
| React Native | Compose UI | 화면 요소를 네이티브 View로 표시 |
| Expo | AGP + Jetpack 라이브러리 모음 | 빌드 설정과 기기 기능 제공 |
| Metro | Kotlin 컴파일러의 일부 + Live Edit | JS 코드를 묶어 앱에 전달 |
| npm, `package.json` | Gradle 의존성, `libs.versions.toml` | 라이브러리 관리 |
| TypeScript | Kotlin의 타입 시스템 | JS에 타입 추가 |
| Expo Router | Navigation Compose | 화면 이동 |
| TanStack Query | Repository의 캐시 + `UiState` | 서버 데이터 조회와 캐시 |
| Zustand | 싱글턴 `StateFlow` 홀더 | 앱 전역 상태 |
| Axios | OkHttp + JSON 컨버터 | HTTP 통신, JSON 파싱 |
| `apiClient` (Axios를 감싼 코드) | OkHttp `Interceptor`, `Authenticator` | 토큰 첨부와 갱신, 에러 통일 |
| Zod | kotlinx.serialization + 값 검증 | 데이터가 예상한 모양인지 확인 |
| React Hook Form | 폼 전용 상태 홀더 | 입력값과 에러 관리 |
| expo-secure-store | Keystore로 암호화한 저장소 | 토큰 보관 |
| expo-sqlite | Room의 바탕인 SQLite | 기기에 데이터 저장 |
| `useTheme()` (직접 작성) | `MaterialTheme` | 색상, 간격, 글자 크기 |
| expo-image | Coil | 이미지 로딩과 캐시 |
| Jest + Testing Library | JUnit + MockK + Compose UI Test | 테스트 |
| ESLint / Prettier | Android Lint, detekt / ktlint | 코드 검사 / 정렬 |

---

## 1. 화면을 그리는 것

### React와 React Native

Compose를 써봤다면 절반은 아는 셈입니다. 둘 다 "상태를 받아 UI를 돌려주는 함수"를 만듭니다.

```kotlin
@Composable
fun Counter() {
    var count by remember { mutableStateOf(0) }
    Button(onClick = { count++ }) { Text("$count") }
}
```

```tsx
function Counter() {
  const [count, setCount] = useState(0);
  return <Button title={`${count}`} onPress={() => setCount(count + 1)} />;
}
```

| Compose | React |
|---|---|
| `@Composable` 함수 | 컴포넌트 (대문자로 시작하는 함수) |
| 파라미터 | props |
| `remember { mutableStateOf() }` | `useState()` |
| `LaunchedEffect(key)`, `DisposableEffect(key)` | `useEffect(() => {...}, [key])` |
| `CompositionLocal` | Context |
| Recomposition | 리렌더링 |
| `Column`, `Row` | `View` (기본이 세로, 가로는 `flexDirection: 'row'`) |
| `LazyColumn` | `FlatList` |
| `Modifier` | `style` |

**다른 점**
- 상태 값을 직접 바꾸면 화면이 갱신되지 않습니다. `list.push(x)` 대신 `setList([...list, x])`처럼 새 값을 넣어야 합니다. `data class`의 `copy()`를 쓰는 습관과 같습니다.
- `View`에는 `onClick`이 없습니다. 누르는 요소는 `Pressable`을 씁니다.
- 글자는 반드시 `Text` 안에 있어야 합니다. `View`에 바로 넣으면 에러가 납니다.

### 훅 (`use...`)

`use`로 시작하는 함수입니다. 화면의 상태와 로직을 꺼내 재사용할 때 직접 만들기도 하는데, 이 템플릿에서는 이것이 **ViewModel 자리**를 맡습니다. 예: `useLogin()`, `useProducts()`

**다른 점**
- 훅은 컴포넌트나 다른 훅의 맨 위에서만 부를 수 있습니다. `if`나 반복문 안에서 부르면 안 됩니다.
- 훅의 상태는 화면이 사라지면 같이 사라집니다. 더 오래 살아야 하는 것은 TanStack Query나 Zustand에 둡니다.

## 2. 빌드하는 것

### Expo

RN 위에서 빌드 설정, 카메라나 보안 저장소 같은 기기 기능, 업그레이드를 맡아줍니다.

| 안드로이드 | Expo |
|---|---|
| `applicationId`, 앱 이름, 아이콘 (Gradle, Manifest) | `app.config.ts` |
| `buildTypes`, `productFlavors` | `APP_VARIANT` 환경 변수 |
| 직접 관리하는 `android/` | `app.config.ts`에서 생성되는 **결과물** |

`android/`를 만드는 명령이 **prebuild**입니다. `android/` 안을 직접 고치면 다음 prebuild 때 사라지므로 `build/` 폴더처럼 생각하면 됩니다.

### development build와 Metro

앱은 두 부분으로 나뉩니다.

- **네이티브 껍데기:** 평소의 APK입니다. `npm run android`가 Gradle로 빌드해서 설치합니다.
- **JS 코드:** 화면과 로직입니다. Metro라는 개발 서버가 묶어서 앱에 보내줍니다.

그래서 화면 코드만 고치면 APK를 다시 빌드하지 않고도 거의 바로 반영됩니다(Fast Refresh).

| 바꾼 것 | 해야 할 일 |
|---|---|
| `src/`의 코드 | 저장만 하면 됨 |
| `.env` | `npm start` 다시 실행 |
| 네이티브 코드가 있는 라이브러리 추가 | `npm run android` 다시 실행 |
| `app.config.ts`의 이름, 아이콘, 패키지명 | `npm run prebuild:dev` 후 `npm run android` |

### npm

| Gradle | npm |
|---|---|
| `build.gradle.kts`의 `dependencies` | `package.json`의 `dependencies` |
| `testImplementation`, 빌드 플러그인 | `devDependencies` |
| 의존성 잠금 파일 | `package-lock.json` (커밋해야 함) |
| Gradle 캐시 | `node_modules/` (커밋하지 않음) |
| Gradle task | `scripts` (`npm run 이름`) |

라이브러리는 되도록 `npm install` 대신 `npx expo install 이름`으로 추가하세요. BOM처럼 현재 Expo 버전에 맞는 버전을 골라줍니다.

### TypeScript

| Kotlin | TypeScript |
|---|---|
| `String?` | `string \| null` 또는 `string \| undefined` |
| `user?.name ?: "없음"` | `user?.name ?? '없음'` |
| `data class` | `type` |
| `sealed interface` | `'loading' \| 'error'` 같은 유니온 타입 |
| `suspend fun` | `async function` (`Promise`를 돌려줌) |
| `import` + `internal` | `import` / `export` |

**다른 점:** 타입은 빌드할 때만 있고 실행 중에는 사라집니다. 서버가 엉뚱한 값을 보내도 타입만으로는 막지 못해서 Zod가 필요합니다.

## 3. 화면 이동: Expo Router

Navigation Compose에서 `NavHost`에 route를 등록하는 대신, **파일을 만들면 그 경로가 화면이 됩니다.**

| 파일 | Navigation Compose로 치면 |
|---|---|
| `src/app/(main)/index.tsx` | 시작 화면 `composable("/")` |
| `src/app/(main)/products/[id].tsx` | `composable("products/{id}")` |
| `_layout.tsx` | 그 폴더를 감싸는 `NavHost`와 공통 `TopAppBar` |
| `(main)`, `(auth)` | 중첩 그래프. 괄호 이름은 경로에 나타나지 않음 |

| Navigation Compose | Expo Router |
|---|---|
| `navController.navigate("products/1")` | `router.push('/products/1')` |
| `popBackStack()` | `router.back()` |
| `backStackEntry.arguments` | `useLocalSearchParams()` |

로그인 분기는 `src/app/_layout.tsx`의 `Stack.Protected`가 맡습니다. 로그아웃하면 `(main)` 화면이 접근 불가가 되어 자동으로 로그인 화면으로 바뀝니다. `popUpTo(...) { inclusive = true }`를 직접 부를 필요가 없습니다.

**다른 점:** 파라미터는 항상 문자열로 옵니다. 그래서 `Number(id)`로 바꿔 씁니다.

## 4. 데이터

### TanStack Query

안드로이드에서 목록 화면 하나를 만들려면 보통 Repository, 메모리 캐시, ViewModel, `UiState`(Loading/Success/Error)를 만듭니다. TanStack Query는 이것을 훅 하나로 줄여줍니다.

```kotlin
class ProductViewModel(private val repo: ProductRepository) : ViewModel() {
    val uiState: StateFlow<UiState<Product>> = ...
}
```

```tsx
const productQuery = useQuery({
  queryKey: ['products', 'detail', id], // 캐시의 키
  queryFn: () => getProduct(id), // suspend 함수 자리
});
// productQuery.data, productQuery.isPending, productQuery.error, productQuery.refetch()
```

| 용어 | 뜻 |
|---|---|
| `queryKey` | 캐시 Map의 키. 같은 키를 쓰는 화면은 데이터를 공유함 |
| `useQuery` | 조회 (GET) |
| `useInfiniteQuery` | Paging 3처럼 다음 페이지를 이어 붙이는 조회 |
| `useMutation` | 등록, 수정, 삭제, 로그인 |
| `staleTime` | 이 시간 안에는 캐시를 최신으로 보고 다시 요청하지 않음 |

**다른 점:** Room 같은 저장소가 아니라 메모리 캐시입니다. 앱을 끄면 사라집니다.

### Zustand

서버 데이터가 아닌 앱 전역 상태를 둡니다. Hilt의 `@Singleton` 클래스가 `StateFlow`를 가진 모습과 비슷합니다. 이 템플릿에서는 로그인 세션만 씁니다.

| 안드로이드 | Zustand |
|---|---|
| `sessionManager.state.map { it.status }.collectAsStateWithLifecycle()` | `useSession((state: SessionState) => state.status)` |
| `sessionManager.state.value` | `useSession.getState()` |
| `_state.update { it.copy(...) }` | `set({ ... })` |

**상태를 어디에 둘지 고르는 법**

1. 서버에서 온 데이터인가? → TanStack Query
2. 여러 화면이 함께 쓰는가? → Zustand
3. 한 화면에서만 쓰는가? → `useState`

서버 데이터를 Zustand에 복사하지 마세요. 원본이 둘이 되어 서로 어긋납니다.

### Axios와 apiClient

실제 통신과 JSON 파싱은 **Axios**가 합니다. `src/api/client/api-client.ts`는 그것을 감싸 토큰과 에러 처리를 더한 코드입니다. 화면이나 기능에서는 Axios를 직접 부르지 말고 `apiClient`를 쓰세요.

| OkHttp / Retrofit | 여기서는 |
|---|---|
| `Interceptor`로 토큰 헤더 추가 | `apiClient`가 자동으로 추가 |
| `Authenticator`로 401 처리 | 토큰을 한 번 갱신하고 재시도 |
| `Mutex`로 중복 갱신 방지 | 진행 중인 갱신 하나를 함께 기다림 |
| `HttpException`, `IOException` | `ApiError` 하나로 통일 (`kind`로 구분) |

**다른 점:** 앱의 JS 코드는 기본적으로 스레드 하나에서 돌기 때문에 `Dispatchers.IO`로 바꿀 필요가 없습니다. 네트워크는 `await`하는 동안 화면을 막지 않습니다. 대신 무거운 계산을 오래 하면 화면 반응이 느려집니다.

### Zod

`@Serializable data class`처럼 데이터 모양을 정의하고, 실행 중에 실제로 맞는지 검사합니다.

```tsx
const productSchema = z.object({ id: z.number(), title: z.string() });
type Product = z.infer<typeof productSchema>; // data class를 따로 쓰지 않아도 됨
```

이 템플릿은 API 응답, 로그인 폼, 환경 변수를 검사할 때 씁니다.

### expo-secure-store

토큰을 암호화해서 저장합니다. Android는 Keystore, iOS는 Keychain을 이용합니다. 토큰처럼 작은 비밀 값에만 쓰고, 큰 데이터나 일반 설정값은 넣지 않습니다.

### expo-sqlite

폰에 데이터를 저장하는 로컬 DB입니다. 네이티브 코드는 라이브러리에 들어 있어서 TypeScript만 쓰면 됩니다. 즐겨찾기가 예시입니다.

| Room | 여기서는 |
|---|---|
| `RoomDatabase` | `src/database/client/database.ts` |
| `@Entity`, `Migration` | `src/database/client/migrations.ts`의 SQL |
| `@Dao` | `src/database/favorites/favorites-dao.ts` |
| `Flow`로 변경 감지 | `useFavorites()`로 조회하고, 바꾼 뒤 `invalidateQueries`로 다시 읽음 |

**다른 점:** Room은 SQL을 컴파일할 때 검사하지만 여기서는 실행해야 틀린 것을 압니다. 그래서 테스트가 실제 SQLite로 SQL을 실행합니다.

## 5. 입력과 디자인

### React Hook Form

입력값, 에러, 제출을 관리합니다. ViewModel에 입력 필드마다 `MutableStateFlow`를 만들던 일을 대신합니다. 검증 규칙은 Zod로 적고 `zodResolver`로 연결합니다. `Controller`는 입력창 하나를 폼에 연결하는 역할입니다.

### 테마

| Compose | 이 템플릿 |
|---|---|
| `Color.kt`, `Type.kt` | `src/theme/tokens.ts` |
| `MaterialTheme.colorScheme.primary` | `useTheme().colors.primary` |
| `isSystemInDarkTheme()` | `useColorScheme()` |
| `16.dp`, `16.sp` | `16` (단위를 적지 않음) |

새 프로젝트에서는 `tokens.ts`의 값만 바꾸면 전체 디자인에 반영됩니다. 바뀌지 않는 스타일은 `StyleSheet.create`에, 테마 값은 컴포넌트 안에서 `useTheme()`으로 넣습니다.

### 다이얼로그, 토스트, 권한

| 안드로이드 | 이 템플릿 |
|---|---|
| `Toast.makeText(...).show()` | `showToast('저장했어요')` |
| `AlertDialog`와 버튼 콜백 | `await showDialog({ ... })`가 `true`/`false`를 돌려줌 |
| `AndroidManifest.xml`의 권한 선언 | `app.config.ts`의 `plugins` |
| `checkSelfPermission` → 권한 요청 → 거부 시 설정으로 안내 | `await ensurePermission({ ... })` |

## 6. 품질

| 안드로이드 | 여기서는 |
|---|---|
| JUnit `@Test`, `assertEquals` | Jest `test()`, `expect().toBe()` |
| MockK `mockk()`, `coEvery` | `jest.fn()`, `jest.mock()` |
| `composeTestRule.onNodeWithText("로그인")` | `screen.getByText('로그인')` |
| `performClick()` | `await fireEvent.press(...)` |
| Gradle 모듈 경계 | ESLint 경계 규칙 |

화면 테스트는 에뮬레이터 없이 PC에서 돌아서 Robolectric에 가깝습니다. 실제 네이티브 동작은 기기에서 따로 확인해야 합니다.

**다른 점:** 모듈 경계를 어겨도 앱은 실행됩니다. 컴파일러가 아니라 `npm run lint`가 잡아주므로 커밋하기 전에 실행하세요.

## 7. 로그인 버튼을 누르면 생기는 일

전체 흐름을 안드로이드와 나란히 보면 이렇습니다.

| 순서 | 파일 | 안드로이드로 치면 |
|---|---|---|
| 1. 입력 검증 | `login-form.tsx` | Composable + 폼 상태 |
| 2. 로그인 요청 | `src/hooks/use-auth.ts`의 `useLogin` | `viewModel.login()` |
| 3. API 호출 | `auth-api.ts` → `api-client.ts` | Retrofit 서비스 → OkHttp |
| 4. 토큰 저장 | `session-store.ts` | `SessionManager` + 암호화 저장소 |
| 5. 화면 전환 | `src/app/_layout.tsx` | `NavHost`가 상태를 보고 그래프 교체 |

## 읽는 순서

1. `src/features/products/`, `src/hooks/use-products.ts`, `src/api/products/`, `src/models/product.ts`: 조회 화면과 그 데이터
2. `src/app/`: 화면 연결 방식
3. `src/features/auth/`: 폼과 등록 요청
4. `src/api/client/api-client.ts`: 가장 복잡한 코드이므로 마지막에

공식 문서: [React](https://ko.react.dev) · [Expo](https://docs.expo.dev) · [TanStack Query](https://tanstack.com/query/latest) · [Zustand](https://zustand.docs.pmnd.rs) · [Zod](https://zod.dev) · [React Hook Form](https://react-hook-form.com)
