---
name: new-project
description: "이 템플릿을 clone해서 새 앱으로 바꾼다. '새 프로젝트 시작', '이 템플릿으로 앱 만들래', '앱 이름/패키지명 바꿔줘', '예시 코드 지워줘', '상품/즐겨찾기 예시 빼줘' 요청이면 반드시 사용할 것."
---

# 템플릿으로 새 앱 시작하기

절차의 원본은 `README.md`의 "새 프로젝트 시작"이다. 먼저 읽고 그대로 따른다. 여기에는 놓치기 쉬운 것만 적는다.

## 먼저 확인

- **`git remote -v`를 본다.** 아직 템플릿 저장소(`base-RN`)를 가리키면 새 저장소 주소를 묻는다. 그대로 푸시하면 템플릿이 덮인다. 템플릿 폴더 자체에서 요청받았다면 clone부터 할지 묻는다.
- 앱 이름, 패키지명, scheme, API 주소, 남길 예시를 묻는다. 패키지명은 스토어에 올린 뒤에는 바꿀 수 없다.

## 순서

1. `app.config.ts`의 `APP`, `package.json`의 `name`, `.env.example`과 `.env`
2. 로그인 API가 다르면 `src/api/auth/auth-api.ts`와 `src/models/login-credentials.ts`
3. 예시 삭제: README의 목록을 따르고, 지운 이름을 `src`, `tests`, `scripts`에서 검색해 남은 import가 없는지 본다
   - 즐겨찾기는 `clearFavorites()` 호출 두 곳과 상품 상세의 하트 버튼까지 지운다
   - **배포 전이므로** 이때만 `MIGRATIONS`의 기존 항목을 지워도 된다
   - 예시를 모두 지울 때는 새 첫 화면을 먼저 만든다
4. 이 하네스에서 지운 예시를 가리키는 곳을 새 기능으로 바꾼다: `/feature`의 본보기 표, `CLAUDE.md`의 예
5. `/verify-feature` 후 `npm run prebuild:dev`, `npm run android`로 확인한다

서버 키나 토큰은 `EXPO_PUBLIC_`으로 넣지 않는다. 앱 안에 그대로 들어가 누구나 볼 수 있다.
