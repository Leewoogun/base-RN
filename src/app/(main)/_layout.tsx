import { Link, Stack } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Text } from '@/designsystem';
import { LogoutButton } from '@/features/auth';
import { useTheme } from '@/theme';

function HomeActions() {
  const { spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
      <Link href="/favorites" asChild>
        <Pressable accessibilityRole="button" hitSlop={12}>
          <Text variant="label" color="primary">
            즐겨찾기
          </Text>
        </Pressable>
      </Link>
      <LogoutButton />
    </View>
  );
}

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
      <Stack.Screen name="index" options={{ title: '상품', headerRight: () => <HomeActions /> }} />
      <Stack.Screen name="favorites" options={{ title: '즐겨찾기' }} />
      <Stack.Screen name="products/[id]" options={{ title: '상품 상세' }} />
    </Stack>
  );
}
