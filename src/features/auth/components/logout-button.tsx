import { Pressable } from 'react-native';

import { useLogout } from '@/api/auth';
import { Text } from '@/designsystem';

export function LogoutButton() {
  const { mutate, isPending } = useLogout();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={isPending}
      hitSlop={12}
      onPress={() => mutate()}
    >
      <Text variant="label" color="primary">
        로그아웃
      </Text>
    </Pressable>
  );
}
