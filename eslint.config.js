const fs = require('node:fs');
const path = require('node:path');
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const featuresDir = path.join(__dirname, 'src/features');
const features = fs
  .readdirSync(featuresDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

module.exports = defineConfig([
  expoConfig,
  { ignores: ['node_modules/**', '.expo/**', 'ios/**', 'android/**', 'dist/**'] },
  {
    files: ['*.config.js'],
    languageOptions: { globals: { __dirname: 'readonly' } },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'import/no-restricted-paths': [
        'error',
        {
          basePath: __dirname,
          zones: [
            {
              target: './src/shared',
              from: ['./src/features', './src/app'],
              message: 'shared는 features와 app을 import할 수 없습니다.',
            },
            {
              target: './src/features',
              from: './src/app',
              message: 'features는 app을 import할 수 없습니다.',
            },
            // 기능마다 "자기 폴더를 제외한 features 전체"를 금지한다.
            ...features.map((name) => ({
              target: `./src/features/${name}`,
              from: './src/features',
              except: [`./${name}`],
              message: '다른 기능을 직접 import할 수 없습니다. app에서 조립하세요.',
            })),
          ],
        },
      ],
    },
  },
  {
    files: ['src/app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: 'features/[^/]+/.+',
              message: '기능은 index.ts로 공개된 것만 import하세요.',
            },
          ],
        },
      ],
    },
  },
]);
