import * as SecureStore from 'expo-secure-store';
import { z } from 'zod';

const KEY = 'session.tokens';
const tokensSchema = z.object({ accessToken: z.string(), refreshToken: z.string() });

export type Tokens = z.infer<typeof tokensSchema>;

// 저장과 삭제가 겹쳐도 호출한 순서대로 끝나게 한다.
let queue: Promise<unknown> = Promise.resolve();
function enqueue(task: () => Promise<void>): Promise<void> {
  const result = queue.then(task);
  queue = result.catch(() => undefined);
  return result;
}

export const tokenStorage = {
  async load(): Promise<Tokens | null> {
    const raw = await SecureStore.getItemAsync(KEY);
    return raw === null ? null : tokensSchema.parse(JSON.parse(raw));
  },
  save: (tokens: Tokens) => enqueue(() => SecureStore.setItemAsync(KEY, JSON.stringify(tokens))),
  clear: () => enqueue(() => SecureStore.deleteItemAsync(KEY)),
};
