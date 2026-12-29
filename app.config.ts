import type { ExpoConfig } from 'expo/config';

// 새 프로젝트를 시작할 때 이 블록만 바꾼다.
const APP = {
  name: 'Base RN',
  slug: 'base-rn',
  scheme: 'basern',
  id: 'com.leewoogun.basern',
};

const variant = process.env.APP_VARIANT ?? 'development';
if (variant !== 'development' && variant !== 'production') {
  throw new Error(`APP_VARIANT는 development 또는 production이어야 합니다: ${variant}`);
}
const isDev = variant === 'development';
const appId = isDev ? `${APP.id}.dev` : APP.id;

const config: ExpoConfig = {
  name: isDev ? `${APP.name} (Dev)` : APP.name,
  slug: APP.slug,
  scheme: isDev ? `${APP.scheme}-dev` : APP.scheme,
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  userInterfaceStyle: 'automatic',
  ios: { bundleIdentifier: appId },
  android: {
    package: appId,
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-sqlite',
    [
      'expo-splash-screen',
      { backgroundColor: '#208AEF', image: './assets/images/splash-icon.png', imageWidth: 76 },
    ],
  ],
  experiments: { typedRoutes: true, reactCompiler: true },
};

export default config;
