import { useInfiniteQuery } from '@tanstack/react-query';

import { getProducts } from '../api/products-api';

export function useProducts() {
  return useInfiniteQuery({
    queryKey: ['products', 'list'],
    queryFn: ({ pageParam, signal }) => getProducts(pageParam, signal),
    initialPageParam: 0,
    getNextPageParam: (page) => {
      const next = page.skip + page.products.length;
      return page.products.length > 0 && next < page.total ? next : undefined;
    },
    select: (data) => data.pages.flatMap((page) => page.products),
  });
}
