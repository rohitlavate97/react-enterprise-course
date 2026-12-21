import { describe, expect, it } from 'vitest';
import { formatDate, fullName, getInitials } from '@/shared/utils/format';

describe('formatDate', () => {
  it('formats an ISO date in Indian English', () => {
    expect(formatDate('2023-04-03')).toBe('03 Apr 2023');
  });

  it('returns the input unchanged when it is not a date', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date');
  });
});

describe('getInitials', () => {
  it.each([
    ['Asha Kulkarni', 'AK'],
    ['priya nair', 'PN'],
    ['Priya', 'P'],
    ['  Meera   Joshi  ', 'MJ'],
    ['Rahul Vijay Deshpande', 'RV'],
    ['', ''],
  ])('getInitials(%j) → %j', (input, expected) => {
    expect(getInitials(input)).toBe(expected);
  });
});

describe('fullName', () => {
  it('joins first and last name', () => {
    expect(fullName({ firstName: 'Asha', lastName: 'Kulkarni' })).toBe('Asha Kulkarni');
  });

  it('does not leave a trailing space when the last name is empty', () => {
    expect(fullName({ firstName: 'Priya', lastName: '' })).toBe('Priya');
  });
});
