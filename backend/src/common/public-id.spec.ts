import { generatePublicId } from './public-id.js';

describe('generatePublicId', () => {
  it('makes 10 characters people can read aloud: no 0, O, 1 or I', () => {
    for (let i = 0; i < 200; i += 1) {
      expect(generatePublicId()).toMatch(/^[A-HJ-NP-Z2-9]{10}$/);
    }
  });

  it('does not repeat itself', () => {
    const ids = new Set(Array.from({ length: 1000 }, generatePublicId));
    expect(ids.size).toBe(1000);
  });
});
