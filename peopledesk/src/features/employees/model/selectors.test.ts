import { describe, expect, it } from 'vitest';
import { countByStatus, isNewJoiner } from '@/features/employees/model/selectors';
import { buildEmployee } from '@/test/factories';

describe('isNewJoiner', () => {
  const asOf = '2026-12-21';

  it('is true for someone who joined within the window', () => {
    expect(isNewJoiner(buildEmployee({ dateOfJoining: '2026-11-16' }), asOf)).toBe(true);
  });

  it('includes the boundary day (exactly 90 days ago)', () => {
    expect(isNewJoiner(buildEmployee({ dateOfJoining: '2026-09-22' }), asOf)).toBe(true);
  });

  it('is false one day outside the window', () => {
    expect(isNewJoiner(buildEmployee({ dateOfJoining: '2026-09-21' }), asOf)).toBe(false);
  });

  it('is false for a future joining date (offer accepted, not started)', () => {
    expect(isNewJoiner(buildEmployee({ dateOfJoining: '2027-01-04' }), asOf)).toBe(false);
  });

  it('respects a custom window', () => {
    const employee = buildEmployee({ dateOfJoining: '2026-12-01' });
    expect(isNewJoiner(employee, asOf, 30)).toBe(true);
    expect(isNewJoiner(employee, asOf, 7)).toBe(false);
  });
});

describe('countByStatus', () => {
  it('counts every status, including ones with no employees', () => {
    const employees = [
      buildEmployee({ id: '1', status: 'ACTIVE' }),
      buildEmployee({ id: '2', status: 'ACTIVE' }),
      buildEmployee({ id: '3', status: 'ON_LEAVE' }),
    ];
    expect(countByStatus(employees)).toEqual({ ACTIVE: 2, ON_LEAVE: 1, EXITED: 0 });
  });

  it('returns zeros for an empty list', () => {
    expect(countByStatus([])).toEqual({ ACTIVE: 0, ON_LEAVE: 0, EXITED: 0 });
  });
});
