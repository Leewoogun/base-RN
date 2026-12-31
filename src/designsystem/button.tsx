import {
  ActivityIndicator,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
} from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './text';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  loading?: boolean;
  disabled?: boolean;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
}: Props) {
  const { colors, radius, spacing } = useTheme();
  const inactive = loading || disabled;
  const pressedOpacity = (pressed: boolean) => (pressed ? 0.8 : 1);
  const contentColor = variant === 'primary' ? 'onPrimary' : 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }: PressableStateCallbackType) => [
        styles.container,
        {
          backgroundColor: variant === 'primary' ? colors.primary : 'transparent',
          borderRadius: radius.md,
          paddingHorizontal: spacing.md,
          opacity: inactive ? 0.5 : pressedOpacity(pressed),
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors[contentColor]} />
      ) : (
        <Text variant="label" color={contentColor}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});
