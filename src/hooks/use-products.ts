import {
  type InfiniteData,
  type QueryFunctionContext,
  type QueryKey,
  useInfiniteQuery,
  useQuery,
} from '@tanstack/react-query';

import { getProduct, getProducts } from '@/api/products';
import type { ProductPage } from '@/models/product';

export const productKeys = {
  all: ['products'] as const,
  list: () => [...productKeys.all, 'list'] as const,
  detail: (id: number) => [...productKeys.all, 'detail', id] as const,
};

export function useProducts() {
  return useInfiniteQuery({
    queryKey: productKeys.list(),
    queryFn: ({ pageParam, signal }: QueryFunctionContext<QueryKey, number>) =>
      getProducts(pageParam, signal),
    initialPageParam: 0,
    getNextPageParam: (productPage: ProductPage) => {
      const next = productPage.skip + productPage.products.length;
      return productPage.products.length > 0 && next < productPage.total ? next : undefined;
    },
    select: (data: InfiniteData<ProductPage>) =>
      data.pages.flatMap((productPage: ProductPage) => productPage.products),
  });
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: ({ signal }: QueryFunctionContext) => getProduct(id, signal),
  });
}
