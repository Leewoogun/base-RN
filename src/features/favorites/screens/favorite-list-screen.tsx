import { FlatList, type ListRenderItemInfo } from 'react-native';

import { useFavorites } from '@/hooks/use-favorites';
import type { Favorite } from '@/models/favorite';
import { EmptyView, ErrorView, ListItem, LoadingView, Screen } from '@/designsystem';
import { useTheme } from '@/theme';

type Props = {
  onSelectProduct: (id: number) => void;
};

export function FavoriteListScreen({ onSelectProduct }: Props) {
  const { spacing } = useTheme();
  const favoritesQuery = useFavorites();

  if (favoritesQuery.isPending) return <LoadingView />;
  if (!favoritesQuery.data) {
    return (
      <ErrorView message="즐겨찾기를 불러오지 못했어요." onRetry={() => favoritesQuery.refetch()} />
    );
  }

  return (
    <Screen>
      <FlatList
        data={favoritesQuery.data}
        keyExtractor={(favorite: Favorite) => String(favorite.id)}
        renderItem={({ item }: ListRenderItemInfo<Favorite>) => (
          <ListItem
            title={item.title}
            caption={`$${item.price.toFixed(2)}`}
            imageUrl={item.thumbnail}
            onPress={() => onSelectProduct(item.id)}
          />
        )}
        contentContainerStyle={{ flexGrow: 1, gap: spacing.sm, padding: spacing.md }}
        ListEmptyComponent={<EmptyView message="즐겨찾기한 상품이 없어요." />}
      />
    </Screen>
  );
}
