import { FlatList } from 'react-native';

import { useFavorites } from '@/database/favorites';
import { EmptyView, ErrorView, ListItem, LoadingView, Screen } from '@/designsystem';
import { useTheme } from '@/theme';

type Props = {
  onSelectProduct: (id: number) => void;
};

export function FavoriteListScreen({ onSelectProduct }: Props) {
  const { spacing } = useTheme();
  const { data: favorites, isPending, refetch } = useFavorites();

  if (isPending) return <LoadingView />;
  if (!favorites) {
    return <ErrorView message="즐겨찾기를 불러오지 못했어요." onRetry={() => refetch()} />;
  }

  return (
    <Screen>
      <FlatList
        data={favorites}
        keyExtractor={(favorite) => String(favorite.id)}
        renderItem={({ item }) => (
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
