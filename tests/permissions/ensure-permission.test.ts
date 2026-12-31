import { type PermissionResponse, PermissionStatus } from 'expo';
import { Linking } from 'react-native';

import { showDialog } from '@/designsystem';
import { ensurePermission } from '@/permissions';

jest.mock('@/designsystem', () => ({ showDialog: jest.fn() }));
const showDialogMock = jest.mocked(showDialog);
const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue();

const response = (granted: boolean, canAskAgain: boolean): PermissionResponse => ({
  status: granted ? PermissionStatus.GRANTED : PermissionStatus.DENIED,
  granted,
  canAskAgain,
  expires: 'never',
});
const request = jest.fn<Promise<PermissionResponse>, []>();
const ensure = (current: PermissionResponse) =>
  ensurePermission({ name: '카메라', get: async () => current, request });

beforeEach(() => jest.clearAllMocks());

test('이미 허용했으면 다시 묻지 않는다', async () => {
  expect(await ensure(response(true, true))).toBe(true);
  expect(request).not.toHaveBeenCalled();
});

test('물어볼 수 있으면 요청한 결과를 돌려준다', async () => {
  request.mockResolvedValueOnce(response(true, true));
  expect(await ensure(response(false, true))).toBe(true);
  request.mockResolvedValueOnce(response(false, false));
  expect(await ensure(response(false, true))).toBe(false);
  expect(showDialogMock).not.toHaveBeenCalled();
});

test.each([true, false])(
  '더 물어볼 수 없으면 설정으로 안내한다 (이동: %s)',
  async (confirmed: boolean) => {
    showDialogMock.mockResolvedValueOnce(confirmed);
    expect(await ensure(response(false, false))).toBe(false);
    expect(request).not.toHaveBeenCalled();
    expect(openSettings).toHaveBeenCalledTimes(confirmed ? 1 : 0);
  },
);
