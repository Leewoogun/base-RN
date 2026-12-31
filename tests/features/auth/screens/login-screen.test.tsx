import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { login } from '@/api/auth/auth-api';
import { ApiError } from '@/api/client';
import { addFavorite, getFavorites } from '@/database/favorites/favorites-dao';
import { useSession } from '@/session';
import { LoginScreen } from '@/features/auth/screens/login-screen';

jest.mock('expo-secure-store');
jest.mock('@/api/auth/auth-api');
const loginMock = jest.mocked(login);

async function renderScreen() {
  const client = new QueryClient({ defaultOptions: { mutations: { gcTime: Infinity } } });
  await render(
    <QueryClientProvider client={client}>
      <LoginScreen />
    </QueryClientProvider>,
  );
}

async function submit(username: string, password: string) {
  await fireEvent.changeText(screen.getByLabelText('아이디'), username);
  await fireEvent.changeText(screen.getByLabelText('비밀번호'), password);
  await fireEvent.press(screen.getByRole('button', { name: '로그인' }));
}

beforeEach(() => {
  loginMock.mockReset();
  useSession.setState({ status: 'signedOut', tokens: null });
});

test('비어 있으면 안내하고 요청하지 않는다', async () => {
  await renderScreen();
  await submit('', '');
  expect(await screen.findByText('아이디를 입력해 주세요.')).toBeTruthy();
  expect(screen.getByText('비밀번호를 입력해 주세요.')).toBeTruthy();
  expect(loginMock).not.toHaveBeenCalled();
});

test('성공하면 이전 즐겨찾기를 지우고 로그인 상태가 된다', async () => {
  await addFavorite({ id: 1, title: '', description: '', price: 1, thumbnail: '' });
  loginMock.mockResolvedValue({ accessToken: 'a', refreshToken: 'r' });
  await renderScreen();
  await submit('emilys', 'emilyspass');
  await waitFor(() => expect(useSession.getState().status).toBe('signedIn'));
  expect(loginMock).toHaveBeenCalledWith({ username: 'emilys', password: 'emilyspass' });
  expect(await getFavorites()).toEqual([]);
});

test.each([
  [ApiError.fromStatus(400), '아이디 또는 비밀번호가 올바르지 않아요.'],
  [new ApiError('network'), '네트워크 연결을 확인해 주세요.'],
])('실패하면 이유를 보여준다', async (error: ApiError, message: string) => {
  loginMock.mockRejectedValue(error);
  await renderScreen();
  await submit('a', 'b');
  expect(await screen.findByText(message)).toBeTruthy();
});
