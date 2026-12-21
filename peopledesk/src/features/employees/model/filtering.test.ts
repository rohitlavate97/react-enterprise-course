import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FILTERS,
  filterEmployees,
  hasActiveFilters,
  matchesQuery,
  normalise,
} from '@/features/employees/model/filtering';
import { buildEmployee } from '@/test/factories';

const asha = buildEmployee({
  id: 'a',
  firstName: 'Asha',
  lastName: 'Kulkarni',
  email: 'asha.kulkarni@peopledesk.dev',
  employeeCode: 'EMP-1042',
  designation: 'Senior Software Engineer',
  department: 'ENGINEERING',
  status: 'ACTIVE',
});
const rahul = buildEmployee({
  id: 'r',
  firstName: 'Rahul',
  lastName: 'Deshpande',
  email: 'rahul.deshpande@peopledesk.dev',
  employeeCode: 'EMP-1057',
  designation: 'Payroll Specialist',
  department: 'FINANCE',
  status: 'ON_LEAVE',
});
const jose = buildEmployee({ id: 'j', firstName: 'José', lastName: 'Fernandes' });

describe('normalise', () => {
  it('lower-cases, trims and removes accents', () => {
    expect(normalise('  José ')).toBe('jose');
  });
});

describe('matchesQuery', () => {
  it.each([
    ['asha', true],
    ['KULKARNI', true],
    ['asha kulkarni', true],
    ['emp-1042', true],
    ['software', true],
    ['peopledesk.dev', true],
    ['rahul', false],
  ])('query %j matches Asha: %s', (query, expected) => {
    expect(matchesQuery(asha, query)).toBe(expected);
  });

  it('matches everyone for an empty or blank query', () => {
    expect(matchesQuery(asha, '')).toBe(true);
    expect(matchesQuery(asha, '   ')).toBe(true);
  });

  it('ignores accents in both directions', () => {
    expect(matchesQuery(jose, 'jose')).toBe(true);
    expect(matchesQuery(jose, 'José')).toBe(true);
  });
});

describe('filterEmployees', () => {
  const all = [asha, rahul, jose];

  it('returns everyone with default filters', () => {
    expect(filterEmployees(all, DEFAULT_FILTERS)).toEqual(all);
  });

  it('combines department, status and query with AND', () => {
    expect(filterEmployees(all, { ...DEFAULT_FILTERS, department: 'FINANCE' })).toEqual([rahul]);
    expect(filterEmployees(all, { ...DEFAULT_FILTERS, status: 'ON_LEAVE' })).toEqual([rahul]);
    expect(filterEmployees(all, { query: 'asha', department: 'FINANCE', status: 'ALL' })).toEqual(
      [],
    );
  });

  it('does not modify the input array', () => {
    const input = [asha, rahul];
    filterEmployees(input, { ...DEFAULT_FILTERS, department: 'FINANCE' });
    expect(input).toEqual([asha, rahul]);
  });
});

describe('hasActiveFilters', () => {
  it('is false for the defaults and for a whitespace-only query', () => {
    expect(hasActiveFilters(DEFAULT_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, query: '  ' })).toBe(false);
  });

  it('is true when any filter is set', () => {
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, status: 'EXITED' })).toBe(true);
  });
});
