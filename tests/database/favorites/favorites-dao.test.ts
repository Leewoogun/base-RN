import {
  addFavorite,
  clearFavorites,
  getFavorites,
  removeFavorite,
} from '@/database/favorites/favorites-dao';

const favorite = (id: number) => ({
  id,
  title: `상품 '${id}'`,
  description: '설명',
  price: 9.99,
  thumbnail: 'https://a.com/a.png',
});

beforeEach(clearFavorites);
afterEach(() => jest.restoreAllMocks());

test('나중에 추가한 것부터 저장한 값 그대로 돌려준다', async () => {
  const now = jest.spyOn(Date, 'now');
  now.mockReturnValue(1000);
  await addFavorite(favorite(2));
  now.mockReturnValue(2000);
  await addFavorite(favorite(1));
  expect(await getFavorites()).toEqual([favorite(1), favorite(2)]);
});

test('같은 상품을 두 번 추가해도 하나만 남는다', async () => {
  await addFavorite(favorite(1));
  await addFavorite(favorite(1));
  expect(await getFavorites()).toHaveLength(1);
});

test('고른 것만 삭제한다', async () => {
  await addFavorite(favorite(1));
  await addFavorite(favorite(2));
  await removeFavorite(1);
  expect(await getFavorites()).toEqual([favorite(2)]);
});
