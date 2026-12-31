import { useState } from 'react';
import { ActivityIndicator, FlatList, type ListRenderItemInfo } from 'react-native';

import { useProducts } from '@/hooks/use-products';
import type { Product } from '@/models/product';
import { useTheme } from '@/theme';
import { Button, EmptyView, ErrorView, ListItem, LoadingView, Screen } from '@/designsystem';
import { getErrorMessage } from '@/utils/error-message';

type Props = { onSelectProduct: (id: number) => void };

export function ProductListScreen({ onSelectProduct }: Props) {
  const { spacing } = useTheme();
  const productsQuery = useProducts();
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    await productsQuery.refetch();
    setRefreshing(false);
  };

  const loadMore = () => {
    // 실패한 뒤에는 스크롤로 반복 요청하지 않고 버튼으로만 다시 시도한다.
    if (
      productsQuery.hasNextPage &&
      !productsQuery.isFetching &&
      !productsQuery.isFetchNextPageError
    ) {
      productsQuery.fetchNextPage();
    }
  };

  const renderFooter = () => {
    if (productsQuery.isFetchingNextPage) return <ActivityIndicator />;
    if (productsQuery.isFetchNextPageError) {
      return <Button title="더 불러오기" onPress={() => productsQuery.fetchNextPage()} />;
    }
    return undefined;
  };

  if (productsQuery.isPending) return <LoadingView />;
  if (!productsQuery.data) {
    return (
      <ErrorView
        message={getErrorMessage(productsQuery.error)}
        onRetry={() => productsQuery.refetch()}
      />
    );
  }

  return (
    <Screen>
      <FlatList
        data={productsQuery.data}
        keyExtractor={(product: Product) => String(product.id)}
        renderItem={({ item }: ListRenderItemInfo<Product>) => (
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
        ListFooterComponent={renderFooter()}
      />
    </Screen>
  );
}
