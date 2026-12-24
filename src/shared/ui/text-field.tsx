import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';

import { useTheme } from '@/shared/theme';

import { Text } from './text';

type Props = Omit<TextInputProps, 'style'> & { label: string; error?: string };

export function TextField({ label, error, ...props }: Props) {
  const { colors, radius, spacing, typography } = useTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      <Text variant="label">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        {...props}
        style={[
          styles.input,
          {
            borderColor: error ? colors.danger : colors.border,
            borderRadius: radius.sm,
            color: colors.text,
            fontSize: typography.body.fontSize,
            paddingHorizontal: spacing.md,
          },
        ]}
      />
      {error ? (
        <Text variant="label" color="danger" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ input: { minHeight: 48, borderWidth: 1 } });
