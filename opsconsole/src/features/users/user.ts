import type { components } from '@/api/schema';

/** Types come from the OpenAPI contract (npm run api:types), not hand-written. */
export type User = components['schemas']['User'];
export type Role = components['schemas']['Role'];
export type UserStatus = components['schemas']['UserStatus'];
export type RoleSummary = components['schemas']['RoleSummary'];
export type AuditEvent = components['schemas']['AuditEvent'];
export type CurrentUser = components['schemas']['CurrentUser'];

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Administrator',
  OPERATOR: 'Operator',
  VIEWER: 'Viewer',
};
