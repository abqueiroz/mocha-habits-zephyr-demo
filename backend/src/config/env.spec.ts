import { originMatcher } from './env.js';

describe('originMatcher', () => {
  it('keeps an exact origin as a string', () => {
    expect(originMatcher('http://localhost:3000')).toBe('http://localhost:3000');
  });

  it('matches one subdomain label for each *', () => {
    const matcher = originMatcher('https://*.zephyrcloud.app') as RegExp;

    expect(matcher.test('https://user-12-shell-mocha-habits-zephyr-demo-abqueiroz-ze.zephyrcloud.app')).toBe(true);
    expect(matcher.test('https://zephyrcloud.app')).toBe(false);
    expect(matcher.test('https://a.b.zephyrcloud.app')).toBe(false);
    expect(matcher.test('https://x.zephyrcloud.app.evil.com')).toBe(false);
    expect(matcher.test('http://x.zephyrcloud.app')).toBe(false);
    expect(matcher.test('https://xzephyrcloud.app')).toBe(false);
  });
});
