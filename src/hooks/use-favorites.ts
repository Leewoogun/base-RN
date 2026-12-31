import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { addFavorite, getFavorites, removeFavorite } from '@/database/favorites';
import type { Favorite } from '@/models/favorite';

const favoritesQuery = queryOptions({
  queryKey: ['favorites'],
  queryFn: getFavorites,
  // 로컬 DB는 앱만 바꾸므로 시간이 지나도 낡지 않고, 네트워크가 없어도 읽을 수 있다.
  staleTime: Infinity,
  networkMode: 'always',
});

export function useFavorites() {
  return useQuery(favoritesQuery);
}

export function useIsFavorite(id: number) {
  return useQuery({
    ...favoritesQuery,
    select: (favorites: Favorite[]) => favorites.some((favorite: Favorite) => favorite.id === id),
  });
}

function useFavoriteMutation<T>(mutationFn: (variables: T) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: favoritesQuery.queryKey }),
  });
}

export const useAddFavorite = () => useFavoriteMutation(addFavorite);
export const useRemoveFavorite = () => useFavoriteMutation(removeFavorite);
