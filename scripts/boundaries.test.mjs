import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { ESLint } from 'eslint';

const eslint = new ESLint();
const listDirs = (dir) =>
  readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
const features = listDirs('src/features');
const commonDirs = listDirs('src').filter((name) => name !== 'app' && name !== 'features');

async function brokenRules(filePath, importPath) {
  const [result] = await eslint.lintText(`import '${importPath}';\n`, { filePath });
  return result.messages.filter((m) => m.severity === 2).map((m) => m.ruleId);
}

const PATHS = 'import/no-restricted-paths';

test('공통 폴더 → features, app 금지', async () => {
  assert.ok(commonDirs.length > 0);
  for (const dir of commonDirs) {
    assert.deepEqual(await brokenRules(`src/${dir}/x.ts`, '@/features/auth'), [PATHS], dir);
    assert.deepEqual(await brokenRules(`src/${dir}/x.ts`, '@/app/_layout'), [PATHS], dir);
  }
});

test('features → app 금지', async () => {
  assert.deepEqual(await brokenRules('src/features/auth/x.ts', '@/app/_layout'), [PATHS]);
});

test('기능 간 import 금지', { skip: features.length < 2 }, async () => {
  const other = features.find((name) => name !== 'auth');
  assert.deepEqual(await brokenRules('src/features/auth/x.ts', `@/features/${other}`), [PATHS]);
  assert.deepEqual(await brokenRules('src/features/auth/x.ts', `../${other}`), [PATHS]);
});

test('app에서 기능 내부 경로 금지', async () => {
  const path = '@/features/auth/screens/login-screen';
  assert.deepEqual(await brokenRules('src/app/x.ts', path), ['no-restricted-imports']);
});

test('허용된 방향은 통과', async () => {
  assert.deepEqual(await brokenRules('src/app/x.ts', '@/features/auth'), []);
  assert.deepEqual(await brokenRules('src/features/auth/x.ts', '@/designsystem'), []);
  assert.deepEqual(await brokenRules('src/features/auth/x.ts', './login-form-schema'), []);
});

test('any 타입 금지', async () => {
  const [result] = await eslint.lintText('export const x: any = 1;\n', {
    filePath: 'src/designsystem/x.ts',
  });
  assert.deepEqual(
    result.messages.map((m) => m.ruleId),
    ['@typescript-eslint/no-explicit-any'],
  );
});
