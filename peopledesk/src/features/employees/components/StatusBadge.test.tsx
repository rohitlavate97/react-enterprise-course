import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusBadge } from '@/features/employees/components/StatusBadge';
import type { EmployeeStatus } from '@/features/employees/model/employee';

describe('StatusBadge', () => {
  it.each<[EmployeeStatus, string]>([
    ['ACTIVE', 'Active'],
    ['ON_LEAVE', 'On leave'],
    ['EXITED', 'Exited'],
  ])('shows %s as the text "%s" (not colour alone)', (status, label) => {
    render(<StatusBadge status={status} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });
});
