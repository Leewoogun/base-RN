import { Pressable } from 'react-native';

import { Text } from '@/shared/ui';

import { useLogout } from '../hooks/use-logout';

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
