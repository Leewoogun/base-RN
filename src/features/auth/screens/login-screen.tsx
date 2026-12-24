import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import { ApiError } from '@/shared/api';
import { useTheme } from '@/shared/theme';
import { Screen, Text } from '@/shared/ui';
import { getErrorMessage } from '@/shared/utils/error-message';

import { LoginForm } from '../components/login-form';
import { useLogin } from '../hooks/use-login';

function loginErrorMessage(error: unknown) {
  const rejected =
    error instanceof ApiError && (error.kind === 'client' || error.kind === 'unauthorized');
  return rejected ? '아이디 또는 비밀번호가 올바르지 않아요.' : getErrorMessage(error);
}

export function LoginScreen() {
  const { spacing } = useTheme();
  const { mutate, isPending, error } = useLogin();

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, { gap: spacing.lg, padding: spacing.lg }]}
        >
          <Text variant="title" accessibilityRole="header">
            로그인
          </Text>
          <LoginForm
            loading={isPending}
            errorMessage={error ? loginErrorMessage(error) : undefined}
            onSubmit={(values) => mutate(values)}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center' },
});
