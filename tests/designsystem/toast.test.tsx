import { render, screen } from '@testing-library/react-native';
import { act } from 'react';

import { showToast, ToastHost } from '@/designsystem';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test('3초 뒤에 사라지고, 새 메시지가 오면 시간을 다시 센다', async () => {
  await render(<ToastHost />);
  await act(async () => showToast('저장했어요'));
  expect(screen.getByText('저장했어요')).toBeTruthy();

  await act(async () => jest.advanceTimersByTime(2_000));
  await act(async () => showToast('삭제했어요'));
  expect(screen.queryByText('저장했어요')).toBeNull();

  await act(async () => jest.advanceTimersByTime(2_000));
  expect(screen.getByText('삭제했어요')).toBeTruthy();
  await act(async () => jest.advanceTimersByTime(1_000));
  expect(screen.queryByText('삭제했어요')).toBeNull();
});
