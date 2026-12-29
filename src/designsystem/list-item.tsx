import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './text';

type Props = {
  title: string;
  caption: string;
  imageUrl: string;
  onPress: () => void;
};

export function ListItem({ title, caption, imageUrl, onPress }: Props) {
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
      <Image source={imageUrl} style={styles.image} contentFit="contain" />
      <View style={styles.body}>
        <Text numberOfLines={2}>{title}</Text>
        <Text variant="label" color="textMuted">
          {caption}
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
