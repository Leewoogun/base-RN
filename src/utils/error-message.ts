import { ApiError } from '@/api/client';

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.kind === 'network') return '네트워크 연결을 확인해 주세요.';
    if (error.kind === 'timeout') return '응답이 늦어지고 있어요. 다시 시도해 주세요.';
    if (error.kind === 'server') return '서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.';
  }
  return '문제가 생겼어요. 다시 시도해 주세요.';
}
