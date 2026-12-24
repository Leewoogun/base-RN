import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { type Theme, useTheme } from '@/shared/theme';

type Props = RNTextProps & {
  variant?: keyof Theme['typography'];
  color?: keyof Theme['colors'];
};

export function Text({ variant = 'body', color = 'text', style, ...props }: Props) {
  const { colors, typography } = useTheme();
  return <RNText {...props} style={[typography[variant], { color: colors[color] }, style]} />;
}
