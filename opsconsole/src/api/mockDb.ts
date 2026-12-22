import type { AuditEvent, RoleSummary, User, UserStatus } from '@/features/users/user';
import { AUDIT_EVENTS, ROLES, USERS } from '@/features/users/users.mock';

/**
 * An in-memory stand-in for the OpsConsole API until Phase 10 (MSW, then a real
 * server). Every function is async and copies its data, like a network call.
 */
let users: User[] = [...USERS];
let auditEvents: AuditEvent[] = [...AUDIT_EVENTS];
let latencyMs = 300;

/** Tests set this to 0; the app keeps a little delay so pending UI is visible. */
export function setLatency(ms: number): void {
  latencyMs = ms;
}

/** Restores the seed data (tests call this before each test). */
export function resetDb(): void {
  users = [...USERS];
  auditEvents = [...AUDIT_EVENTS];
}

async function respond<T>(value: T): Promise<T> {
  if (latencyMs > 0) await new Promise((resolve) => setTimeout(resolve, latencyMs));
  return structuredClone(value);
}

export interface UserFilters {
  q: string;
  role: string;
  status: string;
}

export function getUsers({ q, role, status }: UserFilters): Promise<User[]> {
  const needle = q.trim().toLowerCase();
  return respond(
    users.filter(
      (user) =>
        (needle === '' ||
          user.name.toLowerCase().includes(needle) ||
          user.email.includes(needle)) &&
        (role === '' || user.role === role) &&
        (status === '' || user.status === status),
    ),
  );
}

export function getUser(id: string): Promise<User | null> {
  return respond(users.find((user) => user.id === id) ?? null);
}

export function findUserByEmail(email: string): User | null {
  return users.find((user) => user.email === email.trim().toLowerCase()) ?? null;
}

export function findUserById(id: string): User | null {
  return users.find((user) => user.id === id) ?? null;
}

export function getRoles(): Promise<readonly RoleSummary[]> {
  return respond(ROLES);
}

export function getAuditEvents(): Promise<AuditEvent[]> {
  return respond([...auditEvents].sort((a, b) => b.at.localeCompare(a.at)));
}

export async function setUserStatus(id: string, status: UserStatus, actor: string): Promise<User> {
  const user = users.find((candidate) => candidate.id === id);
  if (!user) throw new Error(`No user ${id}`);
  const updated = { ...user, status };
  users = users.map((candidate) => (candidate.id === id ? updated : candidate));
  auditEvents = [
    ...auditEvents,
    {
      id: `a-${String(auditEvents.length + 1)}`,
      at: new Date().toISOString(),
      actor,
      action: `${status === 'SUSPENDED' ? 'Suspended' : 'Reactivated'} ${user.name}`,
    },
  ];
  return respond(updated);
}
