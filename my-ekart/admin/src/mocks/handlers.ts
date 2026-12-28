import { http, HttpResponse } from 'msw';
import type { Permission } from '@/shared/auth/permissions';
import { REFUNDABLE } from '@/shared/api/contract';
import { toAmount, parseAmount } from '@/shared/lib/money';
import { audit, db, type ProductRow } from './data';
import { DEMO_PASSWORD, ROLE_PERMISSIONS, STAFF } from './rbac';

const API = '/api/v1/admin';

const problem = (status: number, title: string, code?: string, detail?: string) =>
  HttpResponse.json(
    { title, status, ...(code && { code }), ...(detail && { detail }) },
    { status },
  );

/**
 * Server-side authorisation: EVERY handler checks the token and the
 * permission, whatever the UI shows. Hiding a button is convenience; this
 * is security.
 */
function authorize(request: Request, permission: Permission) {
  const token = /^Bearer (.+)$/.exec(request.headers.get('authorization') ?? '')?.[1];
  const staffId = token ? db.tokens.get(token) : undefined;
  const staff = STAFF.find((s) => s.id === staffId);
  if (!staff) return { error: problem(401, 'Authentication required', 'UNAUTHENTICATED') };
  if (!ROLE_PERMISSIONS[staff.role]?.includes(permission)) {
    return { error: problem(403, 'Forbidden', 'MISSING_PERMISSION', `Requires ${permission}.`) };
  }
  return { staff };
}

const productDto = (p: ProductRow) => ({
  ...p,
  price: { amount: toAmount(p.price), currency: 'INR' as const },
});

export const handlers = [
  http.post(`${API}/auth/login`, async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };
    const staff = STAFF.find((s) => s.email === body.email?.toLowerCase());
    if (!staff || body.password !== DEMO_PASSWORD)
      return problem(401, 'Invalid email or password', 'BAD_CREDENTIALS');
    const accessToken = crypto.randomUUID();
    db.tokens.set(accessToken, staff.id);
    return HttpResponse.json({
      user: {
        id: staff.id,
        name: staff.name,
        role: staff.role,
        permissions: ROLE_PERMISSIONS[staff.role] ?? [],
      },
      accessToken,
      expiresIn: 900,
    });
  }),

  http.get(`${API}/products`, ({ request }) => {
    const auth = authorize(request, 'product:read');
    if (auth.error) return auth.error;
    const q = new URL(request.url).searchParams.get('q')?.toLowerCase() ?? '';
    return HttpResponse.json(
      db.products.filter((p) => p.name.toLowerCase().includes(q)).map(productDto),
    );
  }),

  http.get(`${API}/products/:id`, ({ request, params }) => {
    const auth = authorize(request, 'product:read');
    if (auth.error) return auth.error;
    const product = db.products.find((p) => p.id === params['id']);
    return product
      ? HttpResponse.json(productDto(product))
      : problem(404, 'Product not found', 'PRODUCT_NOT_FOUND');
  }),

  http.patch(`${API}/products/:id`, async ({ request, params }) => {
    const auth = authorize(request, 'product:write');
    if (auth.error) return auth.error;
    const product = db.products.find((p) => p.id === params['id']);
    if (!product) return problem(404, 'Product not found', 'PRODUCT_NOT_FOUND');
    const body = (await request.json()) as {
      name?: string;
      stock?: number;
      active?: boolean;
      price?: { amount: string };
    };
    const price = body.price ? parseAmount(body.price.amount) : product.price;
    // Field-level rule: changing the price needs its own permission.
    if (price !== product.price && !ROLE_PERMISSIONS[auth.staff.role]?.includes('product:price')) {
      return problem(
        403,
        'Forbidden',
        'MISSING_PERMISSION',
        'Changing a price requires product:price.',
      );
    }
    if (body.name !== undefined && body.name.trim().length < 3)
      return problem(400, 'Invalid name', 'INVALID_NAME');
    if (body.stock !== undefined && (!Number.isInteger(body.stock) || body.stock < 0)) {
      return problem(400, 'Invalid stock', 'INVALID_STOCK');
    }
    const changes: string[] = [];
    if (body.name !== undefined && body.name !== product.name)
      changes.push(`name "${product.name}" → "${body.name}"`);
    if (price !== product.price)
      changes.push(`price ${toAmount(product.price)} → ${toAmount(price)}`);
    if (body.stock !== undefined && body.stock !== product.stock)
      changes.push(`stock ${String(product.stock)} → ${String(body.stock)}`);
    if (body.active !== undefined && body.active !== product.active)
      changes.push(body.active ? 'activated' : 'deactivated');
    Object.assign(product, {
      ...(body.name !== undefined && { name: body.name.trim() }),
      ...(body.stock !== undefined && { stock: body.stock }),
      ...(body.active !== undefined && { active: body.active }),
      price,
      updatedAt: new Date().toISOString(),
    });
    if (changes.length > 0)
      audit(auth.staff.name, 'product.updated', product.name, changes.join(', '));
    return HttpResponse.json(productDto(product));
  }),

  http.get(`${API}/orders`, ({ request }) => {
    const auth = authorize(request, 'order:read');
    if (auth.error) return auth.error;
    return HttpResponse.json(
      db.orders.map((o) => ({ ...o, total: { amount: toAmount(o.total), currency: 'INR' } })),
    );
  }),

  http.post(`${API}/orders/:id/refund`, ({ request, params }) => {
    const auth = authorize(request, 'order:refund');
    if (auth.error) return auth.error;
    const order = db.orders.find((o) => o.id === params['id']);
    if (!order) return problem(404, 'Order not found', 'ORDER_NOT_FOUND');
    if (!REFUNDABLE.includes(order.status)) {
      return problem(
        409,
        'Order cannot be refunded',
        'NOT_REFUNDABLE',
        `The order is ${order.status.toLowerCase()}.`,
      );
    }
    order.status = 'REFUNDED';
    audit(auth.staff.name, 'order.refunded', order.number, `₹${toAmount(order.total)} refunded`);
    return HttpResponse.json({
      ...order,
      total: { amount: toAmount(order.total), currency: 'INR' },
    });
  }),

  http.get(`${API}/users`, ({ request }) => {
    const auth = authorize(request, 'user:read');
    if (auth.error) return auth.error;
    return HttpResponse.json(STAFF.map((s) => ({ ...s })));
  }),

  http.get(`${API}/audit`, ({ request }) => {
    const auth = authorize(request, 'audit:read');
    if (auth.error) return auth.error;
    return HttpResponse.json(db.audit);
  }),
];
