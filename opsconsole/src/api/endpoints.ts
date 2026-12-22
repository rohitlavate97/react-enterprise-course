import type { components } from '@/api/schema';
import { parseResponse } from '@/api/errors';
import { authHttp, http } from '@/api/http';
import {
  auditEventSchema,
  currentUserSchema,
  invitationResultSchema,
  loginResponseSchema,
  pagedUsersSchema,
  roleSummarySchema,
  serverNotificationSchema,
  userSchema,
} from '@/api/schemas';
import { z } from 'zod';

type Schemas = components['schemas'];

/**
 * The API service layer: one typed function per endpoint. Components and
 * loaders call these, never Axios directly, so URLs, validation and error
 * handling live in one place.
 */
export async function login(email: string, password: string) {
  const response = await authHttp.post('/auth/login', {
    email,
    password,
  } satisfies Schemas['LoginRequest']);
  return parseResponse(loginResponseSchema, response.data);
}

export async function logout(): Promise<void> {
  await authHttp.post('/auth/logout');
}

export async function getMe() {
  return parseResponse(currentUserSchema, (await http.get('/auth/me')).data);
}

export interface UserListParams {
  page: number; // 0-based, as the API expects
  size: number;
  sort: string; // "field,direction"
  q: string;
  role: string;
  status: string;
}

export async function listUsers({ q, role, status, ...rest }: UserListParams) {
  // Leave empty filters out of the URL instead of sending role=&status=.
  const params = { ...rest, ...(q && { q }), ...(role && { role }), ...(status && { status }) };
  return parseResponse(pagedUsersSchema, (await http.get('/users', { params })).data);
}

export async function getUser(id: string) {
  return parseResponse(userSchema, (await http.get(`/users/${encodeURIComponent(id)}`)).data);
}

export async function updateUserStatus(id: string, status: Schemas['UserStatus']) {
  const body: Schemas['UserPatch'] = { status };
  return parseResponse(
    userSchema,
    (await http.patch(`/users/${encodeURIComponent(id)}`, body)).data,
  );
}

export async function listRoles() {
  return parseResponse(z.array(roleSummarySchema), (await http.get('/roles')).data);
}

export async function listAuditEvents() {
  return parseResponse(z.array(auditEventSchema), (await http.get('/audit-events')).data);
}

export async function listNotifications(signal?: AbortSignal) {
  return parseResponse(
    z.array(serverNotificationSchema),
    (await http.get('/notifications', { signal })).data,
  );
}

export async function sendInvitations(request: Schemas['InvitationRequest']) {
  return parseResponse(
    invitationResultSchema,
    (await http.post('/users/invitations', request)).data,
  );
}
