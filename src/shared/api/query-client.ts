import { QueryClient } from '@tanstack/react-query';

import { ApiError, type ApiErrorKind } from './api-error';

const RETRYABLE: ApiErrorKind[] = ['network', 'timeout', 'server'];
const MAX_RETRIES = 2;

export function shouldRetry(failureCount: number, error: unknown) {
  return failureCount < MAX_RETRIES && error instanceof ApiError && RETRYABLE.includes(error.kind);
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: shouldRetry, staleTime: 30_000 },
    mutations: { retry: false },
  },
});
