import { z } from 'zod';
import type { components } from '@/api/schema';

type Schemas = components['schemas'];

/**
 * Runtime validation of API responses. The generated types (schema.d.ts) are
 * compile-time only; these schemas check what actually arrives, and
 * `satisfies` proves they match the generated types, so the two cannot drift.
 */
export const roleSchema = z.enum(['ADMIN', 'OPERATOR', 'VIEWER']) satisfies z.ZodType<
  Schemas['Role']
>;
export const userStatusSchema = z.enum(['ACTIVE', 'SUSPENDED']) satisfies z.ZodType<
  Schemas['UserStatus']
>;
export const permissionSchema = z.enum([
  'users:read',
  'users:write',
  'roles:manage',
  'reports:view',
  'settings:manage',
]) satisfies z.ZodType<Schemas['Permission']>;

export const userSchema = z.object({
  id: z.uuid(),
  fullName: z.string(),
  email: z.string(),
  role: roleSchema,
  status: userStatusSchema,
  lastActiveAt: z.iso.datetime(),
}) satisfies z.ZodType<Schemas['User']>;

export const pagedUsersSchema = z.object({
  content: z.array(userSchema),
  page: z.object({
    size: z.number().int(),
    number: z.number().int(),
    totalElements: z.number().int(),
    totalPages: z.number().int(),
  }),
}) satisfies z.ZodType<Schemas['PagedUsers']>;

export const currentUserSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  fullName: z.string(),
  roles: z.array(roleSchema),
  permissions: z.array(permissionSchema),
}) satisfies z.ZodType<Schemas['CurrentUser']>;

export const tokenResponseSchema = z.object({
  accessToken: z.string().min(1),
  expiresIn: z.number().int().positive(),
}) satisfies z.ZodType<Schemas['TokenResponse']>;

export const loginResponseSchema = tokenResponseSchema.extend({
  user: currentUserSchema,
}) satisfies z.ZodType<Schemas['LoginResponse']>;

export const roleSummarySchema = z.object({
  role: roleSchema,
  description: z.string(),
  permissions: z.array(permissionSchema),
}) satisfies z.ZodType<Schemas['RoleSummary']>;

export const auditEventSchema = z.object({
  id: z.string(),
  at: z.iso.datetime(),
  actor: z.string(),
  action: z.string(),
}) satisfies z.ZodType<Schemas['AuditEvent']>;

export const serverNotificationSchema = z.object({
  id: z.string(),
  at: z.iso.datetime(),
  title: z.string(),
  body: z.string().optional(),
  tone: z.enum(['info', 'success', 'warning']),
  read: z.boolean(),
}) satisfies z.ZodType<Schemas['ServerNotification']>;

export const invitationResultSchema = z.object({
  invited: z.number().int(),
}) satisfies z.ZodType<Schemas['InvitationResult']>;

export const problemSchema = z.object({
  type: z.string().optional(),
  title: z.string(),
  status: z.number().int(),
  detail: z.string().optional(),
  instance: z.string().optional(),
  traceId: z.string().optional(),
  errors: z
    .array(z.object({ field: z.string(), code: z.string(), message: z.string() }))
    .optional(),
});
