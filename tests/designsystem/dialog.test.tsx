import { fireEvent, render, screen } from '@testing-library/react-native';
import { act } from 'react';

import { DialogHost, showDialog } from '@/designsystem';

async function open(options: Parameters<typeof showDialog>[0]) {
  let result!: Promise<boolean>;
  await act(async () => {
    result = showDialog(options);
  });
  // Promise를 그대로 돌려주면 await가 풀어버리므로 객체에 담는다.
  return { result };
}

test('확인은 true, 취소는 false를 돌려주고 닫힌다', async () => {
  await render(<DialogHost />);

  const first = await open({ title: '삭제할까요?', cancelText: '취소' });
  await fireEvent.press(screen.getByRole('button', { name: '확인' }));
  expect(await first.result).toBe(true);
  expect(screen.queryByText('삭제할까요?')).toBeNull();

  const second = await open({ title: '삭제할까요?', cancelText: '취소' });
  await fireEvent.press(screen.getByRole('button', { name: '취소' }));
  expect(await second.result).toBe(false);
});

test('cancelText가 없으면 확인 버튼만 있다', async () => {
  await render(<DialogHost />);
  const { result } = await open({ title: '안내', confirmText: '알겠어요' });
  expect(screen.getAllByRole('button')).toHaveLength(1);
  await fireEvent.press(screen.getByRole('button', { name: '알겠어요' }));
  expect(await result).toBe(true);
});

test('두 개를 띄우면 차례로 보여준다', async () => {
  await render(<DialogHost />);
  const first = await open({ title: '첫 번째' });
  const second = await open({ title: '두 번째' });
  expect(screen.queryByText('두 번째')).toBeNull();

  await fireEvent.press(screen.getByRole('button', { name: '확인' }));
  expect(await first.result).toBe(true);
  expect(screen.getByText('두 번째')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: '확인' }));
  expect(await second.result).toBe(true);
});
