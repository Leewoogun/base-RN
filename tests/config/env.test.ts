import { parseEnv } from '@/config/env';

test('끝의 슬래시를 제거한다', () => {
  expect(parseEnv({ EXPO_PUBLIC_API_URL: 'https://a.com/' })).toEqual({ apiUrl: 'https://a.com' });
});

test.each([undefined, 'not-a-url'])(
  '잘못된 값(%s)이면 변수 이름을 알려준다',
  (value: string | undefined) => {
    expect(() => parseEnv({ EXPO_PUBLIC_API_URL: value })).toThrow('EXPO_PUBLIC_API_URL');
  },
);
