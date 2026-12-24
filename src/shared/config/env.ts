import { z } from 'zod';

const envSchema = z.object({
  EXPO_PUBLIC_API_URL: z.url(),
});

export function parseEnv(raw: Record<string, string | undefined>) {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(
      `환경 변수가 잘못되었습니다. .env를 확인하세요.\n${z.prettifyError(result.error)}`,
    );
  }
  return { apiUrl: result.data.EXPO_PUBLIC_API_URL.replace(/\/+$/, '') };
}

// Expo가 빌드할 때 값으로 치환하므로 process.env.이름 형태로 직접 적어야 한다.
export const env = parseEnv({ EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL });
