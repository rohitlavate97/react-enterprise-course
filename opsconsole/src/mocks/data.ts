import type { components } from '@/api/schema';

type User = components['schemas']['User'];
type Role = components['schemas']['Role'];
type Permission = components['schemas']['Permission'];
type AuditEvent = components['schemas']['AuditEvent'];
type RoleSummary = components['schemas']['RoleSummary'];

/** Readable, valid UUIDs for seed data: 00000000-0000-4000-8000-0000000000NN. */
export const seedId = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

/** Well-known seed users, for tests and the demo sign-in hint. */
export const SEED = {
  priya: seedId(1), // ADMIN
  arjun: seedId(2), // OPERATOR
  sneha: seedId(3), // OPERATOR
  vikram: seedId(4), // VIEWER, SUSPENDED
  fatima: seedId(5), // VIEWER
} as const;

export const DEMO_PASSWORD = 'opsconsole';

/** The server's permission table. The UI never hard-codes it: it reads /auth/me. */
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  ADMIN: ['users:read', 'users:write', 'roles:manage', 'reports:view', 'settings:manage'],
  OPERATOR: ['users:read', 'users:write', 'reports:view'],
  VIEWER: ['users:read'],
};

export const ROLES: RoleSummary[] = [
  {
    role: 'ADMIN',
    description: 'Full access, including users and settings',
    permissions: ROLE_PERMISSIONS.ADMIN,
  },
  {
    role: 'OPERATOR',
    description: 'Runs day-to-day operations; no role management',
    permissions: ROLE_PERMISSIONS.OPERATOR,
  },
  { role: 'VIEWER', description: 'Read-only access', permissions: ROLE_PERMISSIONS.VIEWER },
];

const EXTRA_NAMES = [
  'Rahul Deshpande',
  'Kavya Iyer',
  'Meera Joshi',
  'Aditya Kulkarni',
  'Neha Gupta',
  'Rohan Shah',
  'Ananya Rao',
  'Karan Malhotra',
  'Isha Banerjee',
  'Siddharth Menon',
  'Pooja Reddy',
  'Varun Nair',
  'Divya Pillai',
  'Nikhil Jain',
  'Shreya Ghosh',
  'Aman Verma',
  'Tanvi Kapoor',
  'Yash Patil',
];

function emailFor(fullName: string): string {
  return `${fullName.toLowerCase().replace(' ', '.')}@opsconsole.dev`;
}

function buildSeedUsers(): User[] {
  const base: Omit<User, 'email'>[] = [
    {
      id: SEED.priya,
      fullName: 'Priya Nair',
      role: 'ADMIN',
      status: 'ACTIVE',
      lastActiveAt: '2026-12-21T09:12:00Z',
    },
    {
      id: SEED.arjun,
      fullName: 'Arjun Mehta',
      role: 'OPERATOR',
      status: 'ACTIVE',
      lastActiveAt: '2026-12-21T08:40:00Z',
    },
    {
      id: SEED.sneha,
      fullName: 'Sneha Patil',
      role: 'OPERATOR',
      status: 'ACTIVE',
      lastActiveAt: '2026-12-20T17:05:00Z',
    },
    {
      id: SEED.vikram,
      fullName: 'Vikram Rao',
      role: 'VIEWER',
      status: 'SUSPENDED',
      lastActiveAt: '2026-11-30T11:22:00Z',
    },
    {
      id: SEED.fatima,
      fullName: 'Fatima Shaikh',
      role: 'VIEWER',
      status: 'ACTIVE',
      lastActiveAt: '2026-12-19T14:48:00Z',
    },
  ];
  const extra = EXTRA_NAMES.map((fullName, index): Omit<User, 'email'> => ({
    id: seedId(index + 6),
    fullName,
    role: index % 3 === 0 ? 'OPERATOR' : 'VIEWER',
    status: index % 7 === 3 ? 'SUSPENDED' : 'ACTIVE',
    // Spread over the last weeks, newest first.
    lastActiveAt: new Date(Date.UTC(2026, 11, 20 - index, 10 + (index % 8))).toISOString(),
  }));
  return [...base, ...extra].map((user) => ({ ...user, email: emailFor(user.fullName) }));
}

const SEED_AUDIT: AuditEvent[] = [
  {
    id: 'a-1',
    at: '2026-12-21T09:15:00Z',
    actor: 'Priya Nair',
    action: 'Changed Arjun Mehta’s role to Operator',
  },
  { id: 'a-2', at: '2026-12-21T08:02:00Z', actor: 'System', action: 'Nightly backup completed' },
  { id: 'a-3', at: '2026-12-20T18:30:00Z', actor: 'Priya Nair', action: 'Suspended Vikram Rao' },
];

const HISTORY_ACTORS = ['Priya Nair', 'Arjun Mehta', 'Sneha Patil', 'System'];
const HISTORY_ACTIONS = [
  (subject: string) => `Viewed ${subject}’s profile`,
  () => 'Signed in',
  () => 'Exported the users report',
  (subject: string) => `Reset ${subject}’s password`,
  () => 'Nightly backup completed',
  (subject: string) => `Changed ${subject}’s notification settings`,
  () => 'Rotated the API signing key',
];

/**
 * 1,200 older events (one every 37 minutes before the seeds), so the audit
 * log is big enough for search to cost real rendering work (Phase 11).
 * Deterministic: the same data on every run.
 */
function buildHistory(count = 1_200): AuditEvent[] {
  const newest = Date.UTC(2026, 11, 20, 17, 0);
  return Array.from({ length: count }, (_, index) => {
    const subject = EXTRA_NAMES[index % EXTRA_NAMES.length] ?? 'a user';
    const action = HISTORY_ACTIONS[index % HISTORY_ACTIONS.length] ?? (() => 'Signed in');
    return {
      id: `h-${String(index + 1)}`,
      at: new Date(newest - index * 37 * 60_000).toISOString(),
      actor: HISTORY_ACTORS[index % HISTORY_ACTORS.length] ?? 'System',
      action: action(subject),
    };
  });
}

const SEED_NOTIFICATIONS: components['schemas']['ServerNotification'][] = [
  {
    id: 'n-1',
    at: '2026-12-21T08:02:00Z',
    title: 'Nightly backup completed',
    body: 'All databases were backed up at 01:30.',
    tone: 'success',
    read: false,
  },
  {
    id: 'n-2',
    at: '2026-12-20T09:00:00Z',
    title: '3 users have not signed in for 30 days',
    body: 'Review inactive accounts on the Users page.',
    tone: 'warning',
    read: false,
  },
  {
    id: 'n-3',
    at: '2026-12-18T12:00:00Z',
    title: 'OpsConsole 0.4 is live',
    tone: 'info',
    read: true,
  },
];

/** The mock server's mutable state. */
export const db = {
  users: buildSeedUsers(),
  audit: [...SEED_AUDIT, ...buildHistory()],
  notifications: [...SEED_NOTIFICATIONS],
};

export function resetData(): void {
  db.users = buildSeedUsers();
  db.audit = [...SEED_AUDIT, ...buildHistory()];
  db.notifications = [...SEED_NOTIFICATIONS];
}
