import { describe, expect, it } from 'vitest';
import {
  CROCKFORD_AURI_ID_REGEX,
  DEFAULT_HOME_LAYOUT,
  homeLayoutSchema,
  passwordChangeSchema,
  usernameSchema,
} from '../identity';

describe('identity validation schemas', () => {
  it('validates and normalizes usernames while blocking reserved words', () => {
    expect(usernameSchema.parse('  Moss_Walker7 ')).toBe('moss_walker7');
    expect(() => usernameSchema.parse('ab')).toThrow();
    expect(() => usernameSchema.parse('a'.repeat(21))).toThrow();
    expect(() => usernameSchema.parse('bad-name')).toThrow();
    expect(() => usernameSchema.parse('admin')).toThrow();
    expect(() => usernameSchema.parse('auri')).toThrow();
    expect(() => usernameSchema.parse('nyri')).toThrow();
  });

  it('matches Crockford Base32 AURI IDs without ambiguous I/L/O/U characters', () => {
    expect(CROCKFORD_AURI_ID_REGEX.test('AURI-7K3M-Q9XD')).toBe(true);
    expect(CROCKFORD_AURI_ID_REGEX.test('AURI-7I3M-Q9XD')).toBe(false);
    expect(CROCKFORD_AURI_ID_REGEX.test('AURI-7L3M-Q9XD')).toBe(false);
    expect(CROCKFORD_AURI_ID_REGEX.test('AURI-7O3M-Q9XD')).toBe(false);
    expect(CROCKFORD_AURI_ID_REGEX.test('AURI-7U3M-Q9XD')).toBe(false);
  });

  it('enforces complete section permutation in homeLayoutSchema', () => {
    expect(homeLayoutSchema.parse(DEFAULT_HOME_LAYOUT)).toEqual(DEFAULT_HOME_LAYOUT);
    expect(
      homeLayoutSchema.parse({
        order: ['games', 'focus', 'tasks', 'rituals', 'memories'],
        hidden: ['rituals'],
      }),
    ).toBeDefined();
    expect(() =>
      homeLayoutSchema.parse({
        order: ['rituals', 'rituals', 'focus', 'memories', 'games'],
        hidden: [],
      }),
    ).toThrow();
  });

  it('validates password confirmation match', () => {
    expect(
      passwordChangeSchema.safeParse({
        newPassword: 'warm-tea-morning',
        confirmPassword: 'warm-tea-morning',
      }).success,
    ).toBe(true);
    expect(
      passwordChangeSchema.safeParse({
        newPassword: 'warm-tea-morning',
        confirmPassword: 'different-password',
      }).success,
    ).toBe(false);
  });
});
