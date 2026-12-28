import type { Permission } from '@/shared/auth/permissions';

/**
 * The server's role → permission mapping. In Phase 20 this lives in the
 * Spring Boot backend (and is enforced there); the admin UI only ever sees
 * the resulting permission list.
 */
export const ROLE_PERMISSIONS: Record<string, readonly Permission[]> = {
  ADMIN: [
    'product:read',
    'product:write',
    'product:price',
    'order:read',
    'order:refund',
    'user:read',
    'audit:read',
  ],
  CATALOG_MANAGER: ['product:read', 'product:write', 'product:price', 'order:read', 'audit:read'],
  CATALOG_EDITOR: ['product:read', 'product:write'],
  SUPPORT: ['product:read', 'order:read', 'order:refund'],
};

export const DEMO_PASSWORD = 'admin-demo-2026';

export const STAFF = [
  { id: 'st-1', name: 'Rohit Patil', email: 'admin@ekart.dev', role: 'ADMIN' },
  { id: 'st-2', name: 'Meera Joshi', email: 'meera@ekart.dev', role: 'CATALOG_MANAGER' },
  { id: 'st-3', name: 'Kabir Shah', email: 'kabir@ekart.dev', role: 'CATALOG_EDITOR' },
  { id: 'st-4', name: 'Sana Qureshi', email: 'sana@ekart.dev', role: 'SUPPORT' },
] as const;
