import { apiClient } from '@/api/client';
import { type Product, type ProductPage, productPageSchema, productSchema } from '@/models/product';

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
