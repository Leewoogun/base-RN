import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * 테이블을 바꿀 때는 맨 뒤에 SQL을 추가한다.
 * 이미 배포한 항목은 고치거나 지우지 않는다. 설치된 앱에서 다시 실행되지 않기 때문이다.
 */
export const MIGRATIONS = [
  `CREATE TABLE favorites (
    id INTEGER PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price REAL NOT NULL,
    thumbnail TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`,
];

/** 아직 실행하지 않은 항목만 순서대로 실행한다. 하나라도 실패하면 모두 되돌린다. */
export async function migrate(db: SQLiteDatabase, migrations = MIGRATIONS) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const pending = migrations.slice(row?.user_version ?? 0);
  if (pending.length === 0) return;

  await db.withTransactionAsync(async () => {
    for (const sql of pending) await db.execAsync(sql);
    await db.execAsync(`PRAGMA user_version = ${migrations.length}`);
  });
}
