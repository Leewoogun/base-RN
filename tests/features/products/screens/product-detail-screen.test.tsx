import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { getProduct } from '@/api/products/products-api';
import { DialogHost } from '@/designsystem';
import { ProductDetailScreen } from '@/features/products/screens/product-detail-screen';

jest.mock('@/api/products/products-api');

test('이미지를 누르면 상품 설명을 다이얼로그로 보여준다', async () => {
  jest.mocked(getProduct).mockResolvedValue({
    id: 1,
    title: '상품 1',
    description: '설명 1',
    price: 10,
    thumbnail: 'https://a.com/a.png',
  });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={client}>
      <ProductDetailScreen id={1} />
      <DialogHost />
    </QueryClientProvider>,
  );

  const image = await screen.findByRole('button', { name: '상품 설명 보기' });
  expect(screen.getAllByText('설명 1')).toHaveLength(1);

  await fireEvent.press(image);
  expect(screen.getAllByText('설명 1')).toHaveLength(2);

  await fireEvent.press(screen.getByRole('button', { name: '확인' }));
  expect(screen.getAllByText('설명 1')).toHaveLength(1);
});
