import { useState } from 'react';
import { ActivityIndicator, FlatList } from 'react-native';

import { useProducts } from '@/api/products';
import { useTheme } from '@/theme';
import { Button, EmptyView, ErrorView, ListItem, LoadingView, Screen } from '@/designsystem';
import { getErrorMessage } from '@/utils/error-message';

type Props = { onSelectProduct: (id: number) => void };

export function ProductListScreen({ onSelectProduct }: Props) {
  const { spacing } = useTheme();
  const products = useProducts();
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    await products.refetch();
    setRefreshing(false);
  };

  const loadMore = () => {
    // 실패한 뒤에는 스크롤로 반복 요청하지 않고 버튼으로만 다시 시도한다.
    if (products.hasNextPage && !products.isFetching && !products.isFetchNextPageError) {
      products.fetchNextPage();
    }
  };

  if (products.isPending) return <LoadingView />;
  if (!products.data) {
    return (
      <ErrorView message={getErrorMessage(products.error)} onRetry={() => products.refetch()} />
    );
  }

  return (
    <Screen>
      <FlatList
        data={products.data}
        keyExtractor={(product) => String(product.id)}
        renderItem={({ item }) => (
          <ListItem
            title={item.title}
            caption={`$${item.price.toFixed(2)}`}
            imageUrl={item.thumbnail}
            onPress={() => onSelectProduct(item.id)}
          />
        )}
        contentContainerStyle={{ flexGrow: 1, gap: spacing.sm, padding: spacing.md }}
        refreshing={refreshing}
        onRefresh={refresh}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={<EmptyView message="상품이 없어요." />}
        ListFooterComponent={
          products.isFetchingNextPage ? (
            <ActivityIndicator />
          ) : products.isFetchNextPageError ? (
            <Button title="더 불러오기" onPress={() => products.fetchNextPage()} />
          ) : undefined
        }
      />
    </Screen>
  );
}
