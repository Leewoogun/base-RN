import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

/** 테스트에서 네이티브 SQLite 대신 Node에 들어 있는 SQLite를 메모리에서 쓴다. */
export async function openDatabaseAsync() {
  const db = new DatabaseSync(':memory:');
  return {
    execAsync: async (sql: string) => db.exec(sql),
    runAsync: async (sql: string, ...params: SQLInputValue[]) => db.prepare(sql).run(...params),
    getAllAsync: async (sql: string, ...params: SQLInputValue[]) => db.prepare(sql).all(...params),
    getFirstAsync: async (sql: string, ...params: SQLInputValue[]) =>
      db.prepare(sql).get(...params) ?? null,
    withTransactionAsync: async (task: () => Promise<void>) => {
      db.exec('BEGIN');
      try {
        await task();
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    closeAsync: async () => db.close(),
  };
}
