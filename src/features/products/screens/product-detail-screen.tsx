import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { useProduct } from '@/hooks/use-products';
import { useTheme } from '@/theme';
import { ErrorView, LoadingView, Screen, showDialog, Text } from '@/designsystem';
import { getErrorMessage } from '@/utils/error-message';

type Props = {
  id: number;
};

export function ProductDetailScreen({ id }: Props) {
  const { spacing } = useTheme();
  const productQuery = useProduct(id);

  if (productQuery.isPending) return <LoadingView />;
  if (!productQuery.data) {
    return (
      <ErrorView
        message={getErrorMessage(productQuery.error)}
        onRetry={() => productQuery.refetch()}
      />
    );
  }

  const product = productQuery.data;
  const showDescription = () => {
    showDialog({ title: product.title, message: product.description });
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ gap: spacing.md, padding: spacing.md }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="상품 설명 보기"
          onPress={showDescription}
        >
          <Image source={product.thumbnail} style={styles.image} contentFit="contain" />
        </Pressable>
        <Text variant="title">{product.title}</Text>
        <Text variant="label" color="primary">
          ${product.price.toFixed(2)}
        </Text>
        <Text>{product.description}</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({ image: { width: '100%', height: 240 } });
