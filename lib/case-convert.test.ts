import { describe, expect, it } from 'vitest';
import { convert, tokenize } from './case-convert';

describe('case-convert', () => {
  it('converts one phrase into all eight outputs', () => {
    const input = 'user profile card';
    expect(convert(input, 'upper')).toBe('USER PROFILE CARD');
    expect(convert(input, 'lower')).toBe('user profile card');
    expect(convert(input, 'title')).toBe('User Profile Card');
    expect(convert(input, 'sentence')).toBe('User profile card');
    expect(convert(input, 'camel')).toBe('userProfileCard');
    expect(convert(input, 'snake')).toBe('user_profile_card');
    expect(convert(input, 'kebab')).toBe('user-profile-card');
    expect(convert(input, 'constant')).toBe('USER_PROFILE_CARD');
  });

  it('splits on whitespace, underscores, hyphens, dots, slashes and lower-to-upper boundaries', () => {
    expect(tokenize('userProfileCard')).toEqual(['user', 'Profile', 'Card']);
    expect(tokenize('user_profile-card')).toEqual(['user', 'profile', 'card']);
    expect(tokenize('user.profile/card')).toEqual(['user', 'profile', 'card']);
    expect(tokenize('user  profile card')).toEqual(['user', 'profile', 'card']);
    expect(tokenize('   ')).toEqual([]);
  });

  it('does not split a run of capitals (documented limit)', () => {
    expect(convert('XMLHttpRequest', 'snake')).toBe('xmlhttp_request');
  });

  it('returns an empty string for empty input', () => {
    expect(convert('', 'snake')).toBe('');
  });
});
