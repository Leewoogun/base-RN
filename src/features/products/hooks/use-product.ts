import { useQuery } from '@tanstack/react-query';

import { getProduct } from '../api/products-api';

export function useProduct(id: number) {
  return useQuery({
    queryKey: ['products', 'detail', id],
    queryFn: ({ signal }) => getProduct(id, signal),
  });
}
