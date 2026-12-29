import { ApiError, configureAuth, queryClient } from '@/api/client';
import { clearFavorites } from '@/database/favorites';
import { useSession } from '@/session';

import { refreshTokens } from './auth-api';

/** 토큰, 서버 데이터 캐시, 기기에 저장한 사용자 데이터를 함께 지운다. */
export async function endSession() {
  const cleared = useSession.getState().signOut();
  queryClient.clear();
  await Promise.all([cleared, clearFavorites()]);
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
