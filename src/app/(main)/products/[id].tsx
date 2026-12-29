import { Stack, useLocalSearchParams } from 'expo-router';

import { FavoriteButton } from '@/features/favorites';
import { ProductDetailScreen } from '@/features/products';

export default function ProductDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const productId = Number(id);
  return (
    <>
      <Stack.Screen options={{ headerRight: () => <FavoriteButton productId={productId} /> }} />
      <ProductDetailScreen id={productId} />
    </>
  );
}
