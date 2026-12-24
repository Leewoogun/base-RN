import type { PropsWithChildren } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useTheme } from '@/shared/theme';

import { Button } from './button';
import { Text } from './text';

function Centered({ children }: PropsWithChildren) {
  const { spacing } = useTheme();
  return (
    <View style={[styles.centered, { gap: spacing.md, padding: spacing.lg }]}>{children}</View>
  );
}

export function LoadingView() {
  const { colors } = useTheme();
  return (
    <Centered>
      <ActivityIndicator accessibilityLabel="불러오는 중" size="large" color={colors.primary} />
    </Centered>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Centered>
      <Text accessibilityRole="alert">{message}</Text>
      <Button title="다시 시도" onPress={onRetry} />
    </Centered>
  );
}

export function EmptyView({ message }: { message: string }) {
  return (
    <Centered>
      <Text color="textMuted">{message}</Text>
    </Centered>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
