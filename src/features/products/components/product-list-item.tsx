import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Product } from '@/api/products';
import { useTheme } from '@/theme';
import { Text } from '@/designsystem';

type Props = { product: Product; onPress: () => void };

export function ProductListItem({ product, onPress }: Props) {
  const { colors, radius, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.row,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.md,
          gap: spacing.md,
          padding: spacing.md,
        },
      ]}
    >
      <Image source={product.thumbnail} style={styles.image} contentFit="contain" />
      <View style={styles.body}>
        <Text numberOfLines={2}>{product.title}</Text>
        <Text variant="label" color="textMuted">
          ${product.price.toFixed(2)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  image: { width: 64, height: 64 },
  body: { flex: 1 },
});
