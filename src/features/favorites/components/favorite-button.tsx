import { Pressable } from 'react-native';

import { useAddFavorite, useIsFavorite, useRemoveFavorite } from '@/hooks/use-favorites';
import { useProduct } from '@/hooks/use-products';
import { showToast, Text } from '@/designsystem';

type Props = {
  productId: number;
};

const showError = () => showToast('즐겨찾기를 바꾸지 못했어요. 다시 시도해 주세요.');

export function FavoriteButton({ productId }: Props) {
  const product = useProduct(productId).data;
  const isFavorite = useIsFavorite(productId).data;
  const add = useAddFavorite();
  const remove = useRemoveFavorite();

  // 해제는 id만 있으면 되지만, 추가하려면 저장할 상품 정보가 필요하다.
  const ready = isFavorite || (isFavorite === false && product !== undefined);
  const disabled = !ready || add.isPending || remove.isPending;

  const toggle = () => {
    if (isFavorite) remove.mutate(productId, { onError: showError });
    else if (product) add.mutate(product, { onError: showError });
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={12}
      onPress={toggle}
    >
      <Text variant="title" color={isFavorite ? 'danger' : 'textMuted'}>
        {isFavorite ? '♥\uFE0E' : '♡\uFE0E'}
      </Text>
    </Pressable>
  );
}
