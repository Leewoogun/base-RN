export type ApiErrorKind =
  'network' | 'timeout' | 'unauthorized' | 'client' | 'server' | 'validation';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;

  constructor(kind: ApiErrorKind, options: { status?: number; cause?: unknown } = {}) {
    super(`API 요청 실패: ${kind}${options.status ? ` (${options.status})` : ''}`, {
      cause: options.cause,
    });
    this.name = 'ApiError';
    this.kind = kind;
    this.status = options.status;
  }

  static fromStatus(status: number) {
    if (status === 401) return new ApiError('unauthorized', { status });
    return new ApiError(status >= 500 ? 'server' : 'client', { status });
  }
}
