import { apiClient } from '@/shared/api';

import { type Product, type ProductPage, productPageSchema, productSchema } from '../types';

const PAGE_SIZE = 20;
const FIELDS = 'id,title,description,price,thumbnail';

export function getProducts(skip: number, signal?: AbortSignal): Promise<ProductPage> {
  return apiClient.request({
    path: '/auth/products',
    query: { limit: PAGE_SIZE, skip, select: FIELDS },
    schema: productPageSchema,
    signal,
  });
}

export function getProduct(id: number, signal?: AbortSignal): Promise<Product> {
  return apiClient.request({ path: `/auth/products/${id}`, schema: productSchema, signal });
}
