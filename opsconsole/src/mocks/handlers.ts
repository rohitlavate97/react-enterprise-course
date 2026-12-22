import { delay, http, HttpResponse } from 'msw';
import type { components } from '@/api/schema';
import {
  consumeRefreshToken,
  currentUserFor,
  issueAccessToken,
  issueRefreshToken,
  revokeRefreshToken,
  userIdFromAuthorization,
} from '@/mocks/auth';
import { db, DEMO_PASSWORD, ROLES } from '@/mocks/data';

type Permission = components['schemas']['Permission'];
type User = components['schemas']['User'];

const API = '/api/v1';
let latencyMs = 0;

/** The browser worker uses a small delay so pending states are visible; tests use 0. */
export function setMockLatency(ms: number): void {
  latencyMs = ms;
}

async function wait(): Promise<void> {
  if (latencyMs > 0) await delay(latencyMs);
}

/** RFC 9457 Problem Details, as Spring's ProblemDetail produces. */
export function problem(
  status: number,
  title: string,
  detail?: string,
  errors?: components['schemas']['FieldError'][],
) {
  return HttpResponse.json(
    {
      type: 'about:blank',
      title,
      status,
      detail,
      traceId: crypto.randomUUID().slice(0, 16),
      errors,
    },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  );
}

const REFRESH_COOKIE = 'refresh_token';
const XSRF_COOKIE = 'XSRF-TOKEN';

function sessionCookies(refreshToken: string, xsrfToken: string): [string, string][] {
  return [
    // httpOnly: page scripts can never read it; Path: sent only to the auth endpoints.
    [
      'Set-Cookie',
      `${REFRESH_COOKIE}=${refreshToken}; Path=/api/v1/auth; HttpOnly; Secure; SameSite=Strict; Max-Age=604800`,
    ],
    // Readable on purpose: the client copies it into the X-XSRF-TOKEN header.
    ['Set-Cookie', `${XSRF_COOKIE}=${xsrfToken}; Path=/; Secure; SameSite=Strict`],
  ];
}

/** Bearer check + permission check, like Spring Security's filter chain. */
function authorize(request: Request, permission?: Permission): { userId: string } | Response {
  const userId = userIdFromAuthorization(request.headers.get('Authorization'));
  if (userId === null) return problem(401, 'Unauthorized', 'Missing or expired access token.');
  const user = currentUserFor(userId);
  if (!user) return problem(401, 'Unauthorized', 'Unknown user.');
  if (permission && !user.permissions.includes(permission)) {
    return problem(403, 'Forbidden', `Requires permission ${permission}.`);
  }
  return { userId };
}

const ROLE_VALUES = ['ADMIN', 'OPERATOR', 'VIEWER'] as const;

const SORTABLE = ['fullName', 'role', 'status', 'lastActiveAt'] as const;
type SortField = (typeof SORTABLE)[number];

function compareUsers(field: SortField, a: User, b: User): number {
  return a[field].localeCompare(b[field]);
}

export const handlers = [
  http.post(`${API}/auth/login`, async ({ request }) => {
    await wait();
    const body = (await request.json()) as { email?: unknown; password?: unknown };
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const user = db.users.find((candidate) => candidate.email === email);
    // One answer for every failure: no account enumeration.
    if (!user || body.password !== DEMO_PASSWORD || user.status !== 'ACTIVE') {
      return problem(
        401,
        'Invalid credentials',
        'The e-mail or password is incorrect, or the account is suspended.',
      );
    }
    const tokens = issueAccessToken(user.id);
    return HttpResponse.json(
      { ...tokens, user: currentUserFor(user.id) },
      { headers: sessionCookies(issueRefreshToken(user.id), crypto.randomUUID()) },
    );
  }),

  http.post(`${API}/auth/refresh`, async ({ request, cookies }) => {
    await wait();
    // CSRF: the header must match the cookie. A forged cross-site request
    // carries the cookies automatically but cannot read them to set the header.
    const xsrfHeader = request.headers.get('X-XSRF-TOKEN');
    if (!xsrfHeader || xsrfHeader !== cookies[XSRF_COOKIE]) {
      return problem(403, 'CSRF check failed', 'Missing or invalid X-XSRF-TOKEN header.');
    }
    const userId = consumeRefreshToken(cookies[REFRESH_COOKIE]);
    if (userId === null || currentUserFor(userId) === null) {
      return problem(401, 'Session expired', 'Please sign in again.');
    }
    return HttpResponse.json(issueAccessToken(userId), {
      headers: sessionCookies(issueRefreshToken(userId), crypto.randomUUID()),
    });
  }),

  http.post(`${API}/auth/logout`, async ({ cookies }) => {
    await wait();
    revokeRefreshToken(cookies[REFRESH_COOKIE]);
    return new HttpResponse(null, {
      status: 204,
      headers: [
        [
          'Set-Cookie',
          `${REFRESH_COOKIE}=; Path=/api/v1/auth; HttpOnly; Secure; SameSite=Strict; Max-Age=0`,
        ],
      ],
    });
  }),

  http.get(`${API}/auth/me`, async ({ request }) => {
    await wait();
    const auth = authorize(request);
    if (auth instanceof Response) return auth;
    return HttpResponse.json(currentUserFor(auth.userId));
  }),

  http.get(`${API}/users`, async ({ request }) => {
    await wait();
    const auth = authorize(request, 'users:read');
    if (auth instanceof Response) return auth;
    const params = new URL(request.url).searchParams;
    const page = Math.max(0, Number(params.get('page') ?? '0') || 0);
    const size = Math.min(100, Math.max(1, Number(params.get('size') ?? '10') || 10));
    const [field = 'fullName', direction = 'asc'] = (params.get('sort') ?? 'fullName,asc').split(
      ',',
    );
    if (!(SORTABLE as readonly string[]).includes(field) || !['asc', 'desc'].includes(direction)) {
      return problem(400, 'Invalid sort', `Sort by one of ${SORTABLE.join(', ')}, asc or desc.`);
    }
    const q = (params.get('q') ?? '').trim().toLowerCase();
    const role = params.get('role');
    const status = params.get('status');
    const matching = db.users
      .filter(
        (user) => q === '' || user.fullName.toLowerCase().includes(q) || user.email.includes(q),
      )
      .filter((user) => !role || user.role === role)
      .filter((user) => !status || user.status === status)
      .sort((a, b) => compareUsers(field as SortField, a, b) * (direction === 'desc' ? -1 : 1));
    return HttpResponse.json({
      content: matching.slice(page * size, page * size + size),
      page: {
        size,
        number: page,
        totalElements: matching.length,
        totalPages: Math.ceil(matching.length / size),
      },
    });
  }),

  http.get(`${API}/users/:id`, async ({ request, params }) => {
    await wait();
    const auth = authorize(request, 'users:read');
    if (auth instanceof Response) return auth;
    const user = db.users.find((candidate) => candidate.id === params.id);
    return user
      ? HttpResponse.json(user)
      : problem(404, 'Not found', `No user ${String(params.id)}.`);
  }),

  http.patch(`${API}/users/:id`, async ({ request, params }) => {
    await wait();
    const auth = authorize(request, 'users:write');
    if (auth instanceof Response) return auth;
    const user = db.users.find((candidate) => candidate.id === params.id);
    if (!user) return problem(404, 'Not found', `No user ${String(params.id)}.`);
    const body = (await request.json()) as { status?: unknown };
    if (body.status !== 'ACTIVE' && body.status !== 'SUSPENDED') {
      return problem(422, 'Validation failed', '1 field is invalid.', [
        { field: 'status', code: 'INVALID', message: 'Status must be ACTIVE or SUSPENDED.' },
      ]);
    }
    // Business rules live on the server; the UI only mirrors them.
    if (user.role === 'ADMIN')
      return problem(409, 'Conflict', 'Administrators cannot be suspended.');
    if (user.id === auth.userId)
      return problem(409, 'Conflict', 'You cannot change your own status.');
    const updated: User = { ...user, status: body.status };
    db.users = db.users.map((candidate) => (candidate.id === user.id ? updated : candidate));
    const actor = currentUserFor(auth.userId)?.fullName ?? 'Unknown';
    db.audit.push({
      id: `a-${String(db.audit.length + 1)}`,
      at: new Date().toISOString(),
      actor,
      action: `${updated.status === 'SUSPENDED' ? 'Suspended' : 'Reactivated'} ${user.fullName}`,
    });
    return HttpResponse.json(updated);
  }),

  http.get(`${API}/roles`, async ({ request }) => {
    await wait();
    const auth = authorize(request, 'roles:manage');
    if (auth instanceof Response) return auth;
    return HttpResponse.json(ROLES);
  }),

  http.get(`${API}/audit-events`, async ({ request }) => {
    await wait();
    const auth = authorize(request, 'reports:view');
    if (auth instanceof Response) return auth;
    return HttpResponse.json([...db.audit].sort((a, b) => b.at.localeCompare(a.at)));
  }),

  http.get(`${API}/notifications`, async ({ request }) => {
    await wait();
    const auth = authorize(request);
    if (auth instanceof Response) return auth;
    return HttpResponse.json([...db.notifications].sort((a, b) => b.at.localeCompare(a.at)));
  }),

  http.post(`${API}/users/invitations`, async ({ request }) => {
    await wait();
    const auth = authorize(request, 'users:write');
    if (auth instanceof Response) return auth;
    // Untrusted input: typed as unknown fields until checked, like a real server.
    const body = (await request.json()) as {
      invitees?: { email?: unknown; fullName?: unknown }[];
      role?: unknown;
    };
    const invitees = (Array.isArray(body.invitees) ? body.invitees : []).map((invitee) => ({
      email: typeof invitee.email === 'string' ? invitee.email.trim().toLowerCase() : '',
      fullName: typeof invitee.fullName === 'string' ? invitee.fullName.trim() : '',
    }));
    const role = ROLE_VALUES.find((value) => value === body.role);
    const errors: components['schemas']['FieldError'][] = [];
    if (invitees.length === 0 || invitees.length > 10) {
      errors.push({ field: 'invitees', code: 'SIZE', message: 'Invite between 1 and 10 people.' });
    }
    if (role === undefined) {
      errors.push({ field: 'role', code: 'INVALID', message: 'Choose a role.' });
    }
    const seen = new Set<string>();
    invitees.forEach((invitee, index) => {
      const { email } = invitee;
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        errors.push({
          field: `invitees[${String(index)}].email`,
          code: 'EMAIL',
          message: 'Enter a valid e-mail address.',
        });
      } else if (db.users.some((user) => user.email === email)) {
        errors.push({
          field: `invitees[${String(index)}].email`,
          code: 'EXISTS',
          message: 'Already has an account.',
        });
      } else if (seen.has(email)) {
        errors.push({
          field: `invitees[${String(index)}].email`,
          code: 'DUPLICATE',
          message: 'Listed twice.',
        });
      }
      seen.add(email);
      if (invitee.fullName === '') {
        errors.push({
          field: `invitees[${String(index)}].fullName`,
          code: 'REQUIRED',
          message: 'Enter a name.',
        });
      }
    });
    if (errors.length > 0 || role === undefined) {
      return problem(
        422,
        'Validation failed',
        `${String(errors.length)} field(s) are invalid.`,
        errors,
      );
    }
    const now = new Date().toISOString();
    for (const invitee of invitees) {
      db.users.push({
        id: crypto.randomUUID(),
        fullName: invitee.fullName,
        email: invitee.email,
        role,
        status: 'ACTIVE',
        lastActiveAt: now,
      });
    }
    db.audit.push({
      id: `a-${String(db.audit.length + 1)}`,
      at: now,
      actor: currentUserFor(auth.userId)?.fullName ?? 'Unknown',
      action: `Invited ${String(invitees.length)} ${invitees.length === 1 ? 'person' : 'people'} as ${role.toLowerCase()}`,
    });
    return HttpResponse.json({ invited: invitees.length }, { status: 201 });
  }),
];
