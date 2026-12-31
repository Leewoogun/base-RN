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

test('features에서 api, database 직접 사용 금지', async () => {
  const file = 'src/features/auth/x.ts';
  assert.deepEqual(await brokenRules(file, '@/api/auth'), ['no-restricted-imports']);
  assert.deepEqual(await brokenRules(file, '@/database/client'), ['no-restricted-imports']);
  assert.deepEqual(await brokenRules(file, '@/api/client'), []);
  assert.deepEqual(await brokenRules(file, '@/hooks/use-auth'), []);
});

async function brokenSyntax(code) {
  const [result] = await eslint.lintText(`${code}\n`, { filePath: 'src/designsystem/x.ts' });
  return result.messages.filter((m) => m.ruleId === 'no-restricted-syntax').length;
}

test('람다 매개변수 타입 필수', async () => {
  for (const code of [
    'export const f = (a) => a;',
    'export const f = ({ a }) => a;',
    'export const f = ([a]) => a;',
    'export const f = (...a) => a;',
    'export const f = (a = 1) => a;',
    'export const f = [1].map(function (a) { return a; });',
  ]) {
    assert.equal(await brokenSyntax(code), 1, code);
  }
  for (const code of [
    'export const f = () => 1;',
    'export const f = (a: number) => a;',
    'export const f = ({ a }: { a: number }) => a;',
    'export const f = (a: number = 1) => a;',
    'export const f = (...a: number[]) => a;',
  ]) {
    assert.equal(await brokenSyntax(code), 0, code);
  }
});

test('조회 결과 구조분해 금지', async () => {
  assert.equal(await brokenSyntax('const { data: product, isPending } = useProduct(1);'), 2);
  assert.equal(await brokenSyntax('const { mutate } = useLogin();'), 1);
  assert.equal(await brokenSyntax('const productQuery = useProduct(1);'), 0);
  assert.equal(await brokenSyntax('const { spacing } = useTheme();'), 0);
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
