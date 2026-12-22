import type { AuditEvent, RoleSummary, User } from '@/features/users/user';

/** Mock data until Phase 10 connects OpsConsole to its API. */
export const USERS: readonly User[] = [
  {
    id: 'u-01',
    name: 'Priya Nair',
    email: 'priya.nair@opsconsole.dev',
    role: 'ADMIN',
    status: 'ACTIVE',
    lastActiveAt: '2026-12-21T09:12:00Z',
  },
  {
    id: 'u-02',
    name: 'Arjun Mehta',
    email: 'arjun.mehta@opsconsole.dev',
    role: 'OPERATOR',
    status: 'ACTIVE',
    lastActiveAt: '2026-12-21T08:40:00Z',
  },
  {
    id: 'u-03',
    name: 'Sneha Patil',
    email: 'sneha.patil@opsconsole.dev',
    role: 'OPERATOR',
    status: 'ACTIVE',
    lastActiveAt: '2026-12-20T17:05:00Z',
  },
  {
    id: 'u-04',
    name: 'Vikram Rao',
    email: 'vikram.rao@opsconsole.dev',
    role: 'VIEWER',
    status: 'SUSPENDED',
    lastActiveAt: '2026-11-30T11:22:00Z',
  },
  {
    id: 'u-05',
    name: 'Fatima Shaikh',
    email: 'fatima.shaikh@opsconsole.dev',
    role: 'VIEWER',
    status: 'ACTIVE',
    lastActiveAt: '2026-12-19T14:48:00Z',
  },
];

export const ROLES: readonly RoleSummary[] = [
  { role: 'ADMIN', description: 'Full access, including users and settings', permissions: 24 },
  {
    role: 'OPERATOR',
    description: 'Runs day-to-day operations; no user management',
    permissions: 15,
  },
  { role: 'VIEWER', description: 'Read-only access to dashboards and reports', permissions: 6 },
];

export const AUDIT_EVENTS: readonly AuditEvent[] = [
  {
    id: 'a-1',
    at: '2026-12-21T09:15:00Z',
    actor: 'Priya Nair',
    action: 'Changed Arjun Mehta’s role to Operator',
  },
  { id: 'a-2', at: '2026-12-21T08:02:00Z', actor: 'System', action: 'Nightly backup completed' },
  { id: 'a-3', at: '2026-12-20T18:30:00Z', actor: 'Priya Nair', action: 'Suspended Vikram Rao' },
];
