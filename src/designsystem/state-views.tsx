import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { Button } from './button';
import { Text } from './text';

type CenteredProps = {
  children: ReactNode;
};

function Centered({ children }: CenteredProps) {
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

type ErrorViewProps = {
  message: string;
  onRetry: () => void;
};

export function ErrorView({ message, onRetry }: ErrorViewProps) {
  return (
    <Centered>
      <Text accessibilityRole="alert">{message}</Text>
      <Button title="다시 시도" onPress={onRetry} />
    </Centered>
  );
}

type EmptyViewProps = {
  message: string;
};

export function EmptyView({ message }: EmptyViewProps) {
  return (
    <Centered>
      <Text color="textMuted">{message}</Text>
    </Centered>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
