import { codeHash, normaliseCode } from './codes.ts';

describe('normaliseCode', () => {
  it('reads a code as typed, with spaces, other dashes or none', () => {
    for (const typed of ['123-4567-890', ' 123-4567-890 ', '1234567890', '123 4567 890', '123–4567—890', '123\u22124567\u2212890']) {
      expect(normaliseCode(typed)).toBe('123-4567-890');
    }
  });

  it('refuses what cannot be a code', () => {
    for (const typed of ['', '123-4567-89', '123-4567-8901', '123-4567-89a', '123.4567.890']) {
      expect(normaliseCode(typed)).toBeNull();
    }
  });
});

describe('codeHash', () => {
  it('depends on the pepper', () => {
    expect(codeHash('a'.repeat(32), '123-4567-890')).not.toBe(codeHash('b'.repeat(32), '123-4567-890'));
    expect(codeHash('a'.repeat(32), '123-4567-890')).toMatch(/^[0-9a-f]{64}$/);
  });
});
