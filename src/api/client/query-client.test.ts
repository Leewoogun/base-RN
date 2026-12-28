import { ApiError } from './api-error';
import { shouldRetry } from './query-client';

test.each(['network', 'timeout', 'server'] as const)('%s는 두 번까지 재시도한다', (kind) => {
  expect([0, 1, 2].map((n) => shouldRetry(n, new ApiError(kind)))).toEqual([true, true, false]);
});

test.each(['client', 'unauthorized', 'validation'] as const)('%s는 재시도하지 않는다', (kind) => {
  expect(shouldRetry(0, new ApiError(kind))).toBe(false);
});
