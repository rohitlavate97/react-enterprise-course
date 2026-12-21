import type { EmployeeDraft } from '@/features/employees/model/draft';

/**
 * Everything the directory can ask its owner to change. The owner decides
 * HOW: local state today (Phase 05), a reducer (Phase 06), API calls via
 * TanStack Query (Phase 10). The view only knows WHAT was requested.
 */
export interface EmployeeMutations {
  onCreate: (draft: EmployeeDraft) => void;
  onUpdate: (employeeId: string, draft: EmployeeDraft) => void;
  onDelete: (employeeIds: readonly string[]) => void;
  onMarkExited: (employeeIds: readonly string[]) => void;
}
