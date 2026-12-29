import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { migrate } from './migrations';

async function open() {
  const db = await openDatabaseAsync('app.db');
  try {
    await migrate(db);
    return db;
  } catch (error) {
    await db.closeAsync();
    throw error;
  }
}

let opening: Promise<SQLiteDatabase> | null = null;

/** 처음 부를 때 DB를 열고, 그다음부터는 같은 연결을 돌려준다. */
export function getDatabase(): Promise<SQLiteDatabase> {
  opening ??= open().catch((error: unknown) => {
    opening = null; // 다음 호출에서 다시 열 수 있게 한다.
    throw error;
  });
  return opening;
}
