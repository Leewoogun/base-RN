import type { PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/theme';

/** 헤더가 없는 화면은 edges에 'top'을 추가한다. */
export function Screen({
  children,
  edges = ['bottom', 'left', 'right'],
}: PropsWithChildren<{ edges?: Edge[] }>) {
  const { colors } = useTheme();
  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: colors.background }]}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
