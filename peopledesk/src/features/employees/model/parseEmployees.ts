import type { Employee } from '@/features/employees/model/employee';
import { employeeListSchema } from '@/features/employees/model/employeeSchema';
import { ResponseShapeError } from '@/shared/api/fetchJson';

/**
 * Validates an API response at runtime with the shared Zod schema.
 * TypeScript types disappear at runtime, so data from outside the app must be
 * checked before it is trusted.
 */
export function parseEmployees(data: unknown): Employee[] {
  const result = employeeListSchema.safeParse(data);
  if (result.success) return result.data;

  // The first issue's path starts with the array index of the bad record.
  const index = result.error.issues[0]?.path[0];
  if (typeof index === 'number') {
    throw new ResponseShapeError(`Employee at index ${String(index)} has an invalid shape.`);
  }
  throw new ResponseShapeError('Expected an array of employees.');
}
