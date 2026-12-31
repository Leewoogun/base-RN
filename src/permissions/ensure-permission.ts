import type { PermissionResponse } from 'expo';
import { Linking } from 'react-native';

import { showDialog } from '@/designsystem';

type PermissionRequest = {
  /** 안내 문구에 쓰는 이름. 예: 카메라 */
  name: string;
  /** Expo 라이브러리의 get...PermissionsAsync */
  get: () => Promise<PermissionResponse>;
  /** Expo 라이브러리의 request...PermissionsAsync */
  request: () => Promise<PermissionResponse>;
};

/**
 * 권한이 있으면 true. 없으면 요청하고, 더 이상 요청할 수 없으면 설정 화면으로 안내한다.
 * 설정으로 이동해도 false다. 돌아온 사용자가 버튼을 다시 누르면 그때 새 상태를 확인한다.
 */
export async function ensurePermission({
  name,
  get,
  request,
}: PermissionRequest): Promise<boolean> {
  const current = await get();
  if (current.granted) return true;
  // 방금 거부한 사용자에게 곧바로 설정 안내를 띄우지 않는다.
  if (current.canAskAgain) return (await request()).granted;

  const openSettings = await showDialog({
    title: `${name} 권한이 필요해요`,
    message: `설정에서 ${name} 권한을 허용해 주세요.`,
    confirmText: '설정으로 이동',
    cancelText: '취소',
  });
  if (openSettings) await Linking.openSettings();
  return false;
}
