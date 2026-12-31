import { Pressable } from 'react-native';

import { useLogout } from '@/hooks/use-auth';
import { Text } from '@/designsystem';

export function LogoutButton() {
  const logout = useLogout();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={logout.isPending}
      hitSlop={12}
      onPress={() => logout.mutate()}
    >
      <Text variant="label" color="primary">
        로그아웃
      </Text>
    </Pressable>
  );
}
