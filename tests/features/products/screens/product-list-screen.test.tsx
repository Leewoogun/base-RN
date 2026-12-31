import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ApiError } from '@/api/client';
import { getProducts } from '@/api/products/products-api';
import { ProductListScreen } from '@/features/products/screens/product-list-screen';

jest.mock('@/api/products/products-api');
const getProductsMock = jest.mocked(getProducts);

const product = (id: number) => ({
  id,
  title: `상품 ${id}`,
  description: '',
  price: 10,
  thumbnail: 'https://a.com/a.png',
});
const onSelectProduct = jest.fn();

async function renderScreen() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={client}>
      <ProductListScreen onSelectProduct={onSelectProduct} />
    </QueryClientProvider>,
  );
}

beforeEach(() => jest.resetAllMocks());

test('불러오는 중을 보여준다', async () => {
  getProductsMock.mockReturnValue(new Promise(() => {}));
  await renderScreen();
  expect(screen.getByLabelText('불러오는 중')).toBeTruthy();
});

test('목록을 보여주고 누르면 id를 전달한다', async () => {
  getProductsMock.mockResolvedValue({ products: [product(1)], total: 1, skip: 0 });
  await renderScreen();
  await fireEvent.press(await screen.findByText('상품 1'));
  expect(onSelectProduct).toHaveBeenCalledWith(1);
});

test('비어 있으면 안내한다', async () => {
  getProductsMock.mockResolvedValue({ products: [], total: 0, skip: 0 });
  await renderScreen();
  expect(await screen.findByText('상품이 없어요.')).toBeTruthy();
});

test('실패하면 다시 시도할 수 있다', async () => {
  getProductsMock.mockRejectedValueOnce(new ApiError('network'));
  getProductsMock.mockResolvedValue({ products: [product(1)], total: 1, skip: 0 });
  await renderScreen();
  await fireEvent.press(await screen.findByRole('button', { name: '다시 시도' }));
  expect(await screen.findByText('상품 1')).toBeTruthy();
});
