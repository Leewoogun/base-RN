import { Modal, StyleSheet, View } from 'react-native';
import { create } from 'zustand';

import { useTheme } from '@/theme';

import { Button } from './button';
import { Text } from './text';

type DialogOptions = {
  title: string;
  message?: string;
  confirmText?: string;
  /** 넣으면 취소 버튼이 생긴다. */
  cancelText?: string;
};

type DialogRequest = DialogOptions & { id: number; resolve: (confirmed: boolean) => void };
type DialogState = { queue: DialogRequest[] };

let nextId = 0;
const useDialogs = create<DialogState>()(() => ({ queue: [] }));

/** 확인을 누르면 true, 취소나 뒤로 가기로 닫으면 false. 이미 떠 있으면 닫힌 다음에 보여준다. */
export function showDialog(options: DialogOptions): Promise<boolean> {
  return new Promise((resolve: (confirmed: boolean) => void) => {
    const request = { ...options, id: nextId++, resolve };
    useDialogs.setState(({ queue }: DialogState) => ({ queue: [...queue, request] }));
  });
}

function close(request: DialogRequest, confirmed: boolean) {
  useDialogs.setState(({ queue }: DialogState) => ({
    queue: queue.filter(({ id }: DialogRequest) => id !== request.id),
  }));
  request.resolve(confirmed);
}

/** showDialog()가 그려지는 자리. 앱의 루트에 한 번만 둔다. */
export function DialogHost() {
  const current = useDialogs((state: DialogState) => state.queue[0]);
  const { colors, radius, spacing } = useTheme();
  if (!current) return null;

  return (
    <Modal
      key={current.id}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      onRequestClose={() => close(current, false)}
    >
      <View style={[styles.backdrop, { padding: spacing.lg }]}>
        <View
          accessibilityViewIsModal
          style={[
            styles.card,
            {
              backgroundColor: colors.background,
              borderRadius: radius.md,
              gap: spacing.md,
              padding: spacing.lg,
            },
          ]}
        >
          <Text accessibilityRole="header" style={styles.title}>
            {current.title}
          </Text>
          {current.message ? <Text color="textMuted">{current.message}</Text> : null}
          <View style={[styles.actions, { gap: spacing.sm }]}>
            {current.cancelText ? (
              <Button
                title={current.cancelText}
                variant="secondary"
                onPress={() => close(current, false)}
              />
            ) : null}
            <Button title={current.confirmText ?? '확인'} onPress={() => close(current, true)} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  card: { width: '100%', maxWidth: 400 },
  title: { fontWeight: '700' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
});
