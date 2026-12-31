const fs = require('node:fs');
const path = require('node:path');
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const listDirs = (dir) =>
  fs
    .readdirSync(path.join(__dirname, dir), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

const features = listDirs('src/features');
// app과 features를 뺀 src의 모든 폴더는 공통 코드다. 새 폴더를 만들어도 규칙이 자동 적용된다.
const commonDirs = listDirs('src').filter((name) => name !== 'app' && name !== 'features');

const lambda = ':matches(ArrowFunctionExpression, FunctionExpression)';
const untypedLambda = [
  `${lambda} > :matches(Identifier, ObjectPattern, ArrayPattern, RestElement).params:not([typeAnnotation])`,
  `${lambda} > AssignmentPattern.params > .left:not([typeAnnotation])`,
].join(', ');
const queryResultKeys =
  '/^(data|error|status|isPending|isLoading|isFetching|isSuccess|isError|refetch|fetchNextPage|hasNextPage|isFetchingNextPage|mutate|mutateAsync)$/';

module.exports = defineConfig([
  expoConfig,
  { ignores: ['node_modules/**', '.expo/**', 'ios/**', 'android/**', 'dist/**'] },
  {
    files: ['*.config.js'],
    languageOptions: { globals: { __dirname: 'readonly' } },
  },
  {
    files: ['src/**/*.{ts,tsx}', 'tests/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: untypedLambda,
          message: '람다 매개변수에 타입을 적으세요. 예: (product: Product) => product.id',
        },
        {
          selector: `VariableDeclarator[init.callee.name=/^use[A-Z]/] > ObjectPattern > Property[key.name=${queryResultKeys}]`,
          message:
            '조회 결과를 풀지 말고 통째로 받으세요. 예: const productQuery = useProduct(id); productQuery.data',
        },
      ],
    },
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^@/(api/(?!client$)|database)',
              message: '화면은 api나 database를 직접 부르지 않습니다. @/hooks의 훅을 쓰세요.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          basePath: __dirname,
          zones: [
            ...commonDirs.map((name) => ({
              target: `./src/${name}`,
              from: ['./src/features', './src/app'],
              message: '공통 코드는 features와 app을 import할 수 없습니다.',
            })),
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
