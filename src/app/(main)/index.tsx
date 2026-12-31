import { useRouter } from 'expo-router';

import { ProductListScreen } from '@/features/products';

export default function ProductListRoute() {
  const router = useRouter();
  return (
    <ProductListScreen
      onSelectProduct={(id: number) =>
        router.push({ pathname: '/products/[id]', params: { id: String(id) } })
      }
    />
  );
}
