import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { create } from 'zustand';

import { useTheme } from '@/theme';

import { Text } from './text';

const DURATION_MS = 3_000;

type ToastState = { toast: { message: string } | null };

const useToast = create<ToastState>()(() => ({ toast: null }));

/** 잠깐 보였다 사라지는 안내. 이미 떠 있으면 새 메시지로 바꾼다. */
export function showToast(message: string) {
  useToast.setState({ toast: { message } });
}

/** showToast()가 그려지는 자리. 앱의 루트에 한 번만 둔다. */
export function ToastHost() {
  const toast = useToast((state: ToastState) => state.toast);
  const { colors, radius, spacing } = useTheme();

  useEffect(() => {
    if (!toast) return;
    // iOS는 accessibilityLiveRegion을 지원하지 않는다.
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(toast.message);
    const timer = setTimeout(() => useToast.setState({ toast: null }), DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;
  return (
    <SafeAreaView
      edges={['bottom']}
      accessibilityLiveRegion="polite"
      style={[styles.container, { padding: spacing.lg }]}
    >
      <View
        style={{
          backgroundColor: colors.text,
          borderRadius: radius.sm,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
        }}
      >
        <Text color="background">{toast.message}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // 토스트 아래에 있는 버튼도 누를 수 있게 한다.
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    pointerEvents: 'none',
  },
});
