import { Stack } from 'expo-router';

import { LogoutButton } from '@/features/auth';
import { useTheme } from '@/shared/theme';

export default function MainLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: '상품', headerRight: () => <LogoutButton /> }} />
      <Stack.Screen name="products/[id]" options={{ title: '상품 상세' }} />
    </Stack>
  );
}
