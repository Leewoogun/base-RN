import { useRouter } from 'expo-router';

import { FavoriteListScreen } from '@/features/favorites';

export default function FavoriteListRoute() {
  const router = useRouter();
  return (
    <FavoriteListScreen
      onSelectProduct={(id: number) =>
        router.push({ pathname: '/products/[id]', params: { id: String(id) } })
      }
    />
  );
}
