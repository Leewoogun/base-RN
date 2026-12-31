import { getDatabase } from '@/database/client';
import type { Favorite } from '@/models/favorite';

export async function getFavorites(): Promise<Favorite[]> {
  const db = await getDatabase();
  return db.getAllAsync<Favorite>(
    'SELECT id, title, description, price, thumbnail FROM favorites ORDER BY created_at DESC, id DESC',
  );
}

export async function addFavorite(favorite: Favorite): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO favorites (id, title, description, price, thumbnail, created_at)
     VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING`,
    favorite.id,
    favorite.title,
    favorite.description,
    favorite.price,
    favorite.thumbnail,
    Date.now(),
  );
}

export async function removeFavorite(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM favorites WHERE id = ?', id);
}

export async function clearFavorites(): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM favorites');
}
