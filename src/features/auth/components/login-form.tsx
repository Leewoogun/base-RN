import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Button, Text, TextField } from '@/shared/ui';

import { type LoginForm as FormValues, loginFormSchema } from '../types';

type Props = {
  onSubmit: (values: FormValues) => void;
  loading: boolean;
  errorMessage?: string;
};

export function LoginForm({ onSubmit, loading, errorMessage }: Props) {
  const { spacing } = useTheme();
  const { control, handleSubmit } = useForm<FormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { username: '', password: '' },
  });

  return (
    <View style={{ gap: spacing.md }}>
      <Controller
        control={control}
        name="username"
        render={({ field, fieldState }) => (
          <TextField
            label="아이디"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <TextField
            label="비밀번호"
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      {errorMessage ? (
        <Text color="danger" accessibilityRole="alert">
          {errorMessage}
        </Text>
      ) : null}
      <Button title="로그인" loading={loading} onPress={handleSubmit(onSubmit)} />
    </View>
  );
}
