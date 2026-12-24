import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme';

import { Text } from './text';

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export function Button({ title, onPress, loading = false, disabled = false }: Props) {
  const { colors, radius, spacing } = useTheme();
  const inactive = loading || disabled;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        {
          backgroundColor: colors.primary,
          borderRadius: radius.md,
          paddingHorizontal: spacing.md,
          opacity: inactive ? 0.5 : pressed ? 0.8 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.onPrimary} />
      ) : (
        <Text variant="label" color="onPrimary">
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});
