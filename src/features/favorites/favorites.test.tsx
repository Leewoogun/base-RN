import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { ApiError } from '@/api/client';
import { getProduct } from '@/api/products/products-api';
import { clearFavorites } from '@/database/favorites';
import * as dao from '@/database/favorites/favorites-dao';

import { FavoriteButton, FavoriteListScreen } from '.';

jest.mock('@/api/products/products-api');
const getProductMock = jest.mocked(getProduct);
const product = {
  id: 1,
  title: '상품 1',
  description: '',
  price: 10,
  thumbnail: 'https://a.com/a',
};
const onSelectProduct = jest.fn();

async function renderBoth() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { gcTime: Infinity },
    },
  });
  await render(
    <QueryClientProvider client={client}>
      <FavoriteButton productId={1} />
      <FavoriteListScreen onSelectProduct={onSelectProduct} />
    </QueryClientProvider>,
  );
}
const button = (name: string) => screen.findByRole('button', { name, disabled: false });

beforeEach(async () => {
  jest.restoreAllMocks();
  getProductMock.mockReset().mockResolvedValue(product);
  await clearFavorites();
});

test('추가하면 목록에 나타나고 해제하면 사라진다', async () => {
  await renderBoth();
  expect(await screen.findByText('즐겨찾기한 상품이 없어요.')).toBeTruthy();

  await fireEvent.press(await button('즐겨찾기 추가'));
  await fireEvent.press(await screen.findByText('상품 1'));
  expect(onSelectProduct).toHaveBeenCalledWith(1);

  await fireEvent.press(await button('즐겨찾기 해제'));
  expect(await screen.findByText('즐겨찾기한 상품이 없어요.')).toBeTruthy();
});

test('상품을 불러오지 못해도 저장된 목록을 보여주고 해제할 수 있다', async () => {
  await dao.addFavorite(product);
  getProductMock.mockRejectedValue(new ApiError('network'));
  await renderBoth();
  expect(await screen.findByText('상품 1')).toBeTruthy();
  await fireEvent.press(await button('즐겨찾기 해제'));
  expect(await screen.findByText('즐겨찾기한 상품이 없어요.')).toBeTruthy();
});

test('상품 정보가 없으면 추가할 수 없다', async () => {
  getProductMock.mockRejectedValue(new ApiError('network'));
  await renderBoth();
  await screen.findByText('즐겨찾기한 상품이 없어요.');
  expect(screen.getByRole('button', { name: '즐겨찾기 추가' })).toBeDisabled();
});

test('저장에 실패하면 알려준다', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await renderBoth();
  const add = await button('즐겨찾기 추가');
  await (
    await jest.requireActual('@/database/client').getDatabase()
  ).execAsync(
    "CREATE TRIGGER fail BEFORE INSERT ON favorites BEGIN SELECT RAISE(ABORT, 'fail'); END",
  );
  await fireEvent.press(add);
  await screen.findByRole('button', { name: '즐겨찾기 추가', disabled: false });
  expect(alert).toHaveBeenCalled();
});
