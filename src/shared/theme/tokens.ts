const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
const radius = { sm: 8, md: 12 };
const typography = {
  title: { fontSize: 24, lineHeight: 32, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
} as const;

const lightColors = {
  background: '#FFFFFF',
  surface: '#F2F4F7',
  text: '#101828',
  textMuted: '#475467',
  primary: '#175CD3',
  onPrimary: '#FFFFFF',
  border: '#98A2B3',
  danger: '#B42318',
};

const darkColors: typeof lightColors = {
  background: '#0C111D',
  surface: '#1D2939',
  text: '#F9FAFB',
  textMuted: '#98A2B3',
  primary: '#84ADFF',
  onPrimary: '#0C111D',
  border: '#667085',
  danger: '#FDA29B',
};

export const lightTheme = { dark: false, colors: lightColors, spacing, radius, typography };
export const darkTheme: Theme = { ...lightTheme, dark: true, colors: darkColors };
export type Theme = typeof lightTheme;
