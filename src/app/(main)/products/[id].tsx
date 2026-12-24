import { useLocalSearchParams } from 'expo-router';

import { ProductDetailScreen } from '@/features/products';

export default function ProductDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ProductDetailScreen id={Number(id)} />;
}
