import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { getProduct, getProducts } from './products-api';

export const productKeys = {
  all: ['products'] as const,
  list: () => [...productKeys.all, 'list'] as const,
  detail: (id: number) => [...productKeys.all, 'detail', id] as const,
};

export function useProducts() {
  return useInfiniteQuery({
    queryKey: productKeys.list(),
    queryFn: ({ pageParam, signal }) => getProducts(pageParam, signal),
    initialPageParam: 0,
    getNextPageParam: (page) => {
      const next = page.skip + page.products.length;
      return page.products.length > 0 && next < page.total ? next : undefined;
    },
    select: (data) => data.pages.flatMap((page) => page.products),
  });
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: ({ signal }) => getProduct(id, signal),
  });
}
