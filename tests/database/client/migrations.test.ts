import { openDatabaseAsync } from 'expo-sqlite';

import { migrate, MIGRATIONS } from '@/database/client/migrations';

const version = async (db: Awaited<ReturnType<typeof openDatabaseAsync>>) =>
  (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version;

test('새로 설치하면 모두 실행하고, 다시 열면 실행하지 않는다', async () => {
  const db = await openDatabaseAsync('test');
  await migrate(db);
  expect(await version(db)).toBe(MIGRATIONS.length);
  await expect(migrate(db)).resolves.toBeUndefined();
});

test('업데이트하면 기존 데이터를 두고 새 항목만 실행한다', async () => {
  const db = await openDatabaseAsync('test');
  const v1 = ['CREATE TABLE memo (id INTEGER)'];
  await migrate(db, v1);
  await db.runAsync('INSERT INTO memo VALUES (?)', 1);

  await migrate(db, [...v1, "ALTER TABLE memo ADD COLUMN body TEXT DEFAULT ''"]);
  expect(await db.getAllAsync('SELECT * FROM memo')).toEqual([{ id: 1, body: '' }]);
  expect(await version(db)).toBe(2);
});

test('중간에 실패하면 모두 되돌린다', async () => {
  const db = await openDatabaseAsync('test');
  await expect(migrate(db, ['CREATE TABLE memo (id INTEGER)', 'WRONG SQL'])).rejects.toThrow();
  expect(await version(db)).toBe(0);
  await expect(db.getAllAsync('SELECT * FROM memo')).rejects.toThrow();
});
