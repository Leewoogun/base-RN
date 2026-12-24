import { Image } from 'expo-image';
import { ScrollView, StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme';
import { ErrorView, LoadingView, Screen, Text } from '@/shared/ui';
import { getErrorMessage } from '@/shared/utils/error-message';

import { useProduct } from '../hooks/use-product';

export function ProductDetailScreen({ id }: { id: number }) {
  const { spacing } = useTheme();
  const { data: product, isPending, error, refetch } = useProduct(id);

  if (isPending) return <LoadingView />;
  if (!product) return <ErrorView message={getErrorMessage(error)} onRetry={() => refetch()} />;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ gap: spacing.md, padding: spacing.md }}>
        <Image source={product.thumbnail} style={styles.image} contentFit="contain" />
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
