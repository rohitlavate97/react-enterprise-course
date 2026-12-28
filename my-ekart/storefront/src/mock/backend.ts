import 'server-only';
import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { toAmount } from '@/shared/lib/money';
import { createPaymentSession } from './payment-provider';
import seed from './seed.json';
import { SIGNATURE_HEADER, verify, webhookSecret } from './signature';

/**
 * An in-process stand-in for the Spring Boot backend of Phase 20. It speaks
 * the same contract (paths, JSON shapes, Problem Details, status codes), so
 * the storefront cannot tell the difference: set EKART_API_URL and the same
 * code talks to the real service.
 */
export interface MockRequest {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  query: URLSearchParams;
  headers: Headers;
  /** Parsed JSON, or the raw string for endpoints that verify a signature. */
  body?: unknown;
}

export interface MockResponse {
  status: number;
  body: unknown;
}

type SeedProduct = (typeof seed.products)[number];

const MAX_PER_LINE = 10;
const FREE_SHIPPING_FROM = 49_900; // paise
const SHIPPING = 4_900;

const money = (paise: number) => ({ amount: toAmount(paise), currency: 'INR' as const });
const toProduct = (p: SeedProduct) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  category: p.category,
  description: p.description,
  price: money(p.price * 100),
  mrp: money(p.mrp * 100),
  rating: p.rating,
  reviewCount: p.reviewCount,
  image: p.image,
  createdAt: p.createdAt,
});

const problem = (status: number, title: string, code?: string, detail?: string): MockResponse => ({
  status,
  body: {
    type: 'about:blank',
    title,
    status,
    ...(code && { code }),
    ...(detail && { detail }),
  },
});

// --- users and tokens --------------------------------------------------------

function hash(password: string, salt: Buffer) {
  return scryptSync(password, salt, 32);
}

const USERS = [
  {
    id: '3f6c1b8e-2d4a-4e7b-9c1f-0a2b3c4d5e01',
    email: 'rohit@example.com',
    fullName: 'Rohit Patil',
  },
  {
    id: '3f6c1b8e-2d4a-4e7b-9c1f-0a2b3c4d5e02',
    email: 'asha@example.com',
    fullName: 'Asha Kulkarni',
  },
].map((user) => {
  const salt = randomBytes(16);
  return { ...user, salt, passwordHash: hash('ekart-demo-2026', salt) };
});

const tokens = new Map<string, { userId: string; expiresAt: number }>();
const TOKEN_SECONDS = 60 * 60;

function userFromBearer(headers: Headers) {
  const token = /^Bearer (.+)$/.exec(headers.get('authorization') ?? '')?.[1];
  const entry = token ? tokens.get(token) : undefined;
  if (!entry || entry.expiresAt < Date.now()) return undefined;
  return USERS.find((u) => u.id === entry.userId);
}

// --- carts -------------------------------------------------------------------

interface CartLine {
  id: string;
  productId: string;
  quantity: number;
}
const carts = new Map<string, CartLine[]>();

function cartBody(cartId: string) {
  const lines = carts.get(cartId) ?? [];
  const items = lines.flatMap((line) => {
    const product = seed.products.find((p) => p.id === line.productId);
    return product
      ? [
          {
            id: line.id,
            product: toProduct(product),
            quantity: line.quantity,
            lineTotal: money(product.price * 100 * line.quantity),
          },
        ]
      : [];
  });
  const subtotal = items.reduce(
    (sum, item) =>
      sum + (seed.products.find((p) => p.id === item.product.id)?.price ?? 0) * 100 * item.quantity,
    0,
  );
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING;
  return {
    id: cartId,
    items,
    subtotal: money(subtotal),
    shipping: money(shipping),
    total: money(subtotal + shipping),
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
  };
}

// --- reviews (deterministic) -------------------------------------------------

const AUTHORS = [
  'Priya S.',
  'Vikram R.',
  'Neha J.',
  'Arjun M.',
  'Kavya N.',
  'Sameer D.',
  'Meera T.',
];
const TITLES = [
  ['Disappointed', 'Did not last'],
  ['Could be better', 'Just okay'],
  ['Decent for the price', 'Average'],
  ['Very good', 'Happy with it'],
  ['Excellent', 'Exactly as described'],
];

function reviewsFor(product: SeedProduct) {
  const count = 3 + (product.reviewCount % 3);
  return Array.from({ length: count }, (_, i) => {
    const rating = Math.max(1, Math.min(5, Math.round(product.rating + ((i * 7) % 5) / 2 - 1)));
    const titles = TITLES[rating - 1] ?? ['Good', 'Good'];
    return {
      id: `${product.id}-r${String(i + 1)}`,
      author: AUTHORS[(product.reviewCount + i) % AUTHORS.length] ?? 'Customer',
      rating,
      title: titles[i % 2] ?? 'Good',
      body: `${product.name}: ${rating >= 4 ? 'works well and arrived on time.' : 'not quite what I expected.'}`,
      createdAt: `2026-${String((i % 11) + 1).padStart(2, '0')}-1${String(i)}T08:00:00Z`,
    };
  });
}

// --- orders ------------------------------------------------------------------

type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'PAYMENT_FAILED'
  | 'PLACED'
  | 'PACKED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

interface OrderRecord {
  id: string;
  number: string;
  status: OrderStatus;
  placedAt: string;
  total: number;
  itemCount: number;
  cartId?: string;
}

const SEED_ORDERS: Record<string, OrderRecord[]> = {
  [USERS[0]?.id ?? '']: [
    {
      id: 'o-1',
      number: 'EK-2026-104233',
      status: 'DELIVERED',
      placedAt: '2026-11-02T06:12:00Z',
      total: 449_800,
      itemCount: 2,
    },
    {
      id: 'o-2',
      number: 'EK-2026-118904',
      status: 'SHIPPED',
      placedAt: '2026-12-19T13:40:00Z',
      total: 189_900,
      itemCount: 1,
    },
    {
      id: 'o-3',
      number: 'EK-2026-120011',
      status: 'PLACED',
      placedAt: '2026-12-23T17:05:00Z',
      total: 79_800,
      itemCount: 2,
    },
  ],
};
let orders = structuredClone(SEED_ORDERS);

const orderBody = (order: OrderRecord) => ({
  id: order.id,
  number: order.number,
  status: order.status,
  placedAt: order.placedAt,
  total: money(order.total),
  itemCount: order.itemCount,
});

function findOrder(orderId: string): { userId: string; order: OrderRecord } | undefined {
  for (const [userId, list] of Object.entries(orders)) {
    const order = list.find((o) => o.id === orderId);
    if (order) return { userId, order };
  }
  return undefined;
}

// --- checkout: idempotency and payment webhooks -------------------------------

/**
 * Idempotency keys (the IETF Idempotency-Key header): a retried POST with
 * the same key returns the first response instead of creating a second
 * order. Keys are scoped to the user, and a key reused with a different
 * request is an error. A real backend stores these in the database with a
 * unique constraint and expires them after 24 hours.
 */
const idempotency = new Map<string, { fingerprint: string; response: MockResponse }>();
/** Webhook event ids already processed: providers deliver at least once. */
const processedEvents = new Set<string>();
let orderSeq = 130_000;

const ADDRESS_FIELDS = ['fullName', 'line1', 'city', 'pincode', 'phone'] as const;

function checkout(
  userId: string,
  cartId: string,
  body: Record<string, unknown>,
  key: string,
): MockResponse {
  const address = (body['shippingAddress'] ?? {}) as Record<string, unknown>;
  const fingerprint = createHash('sha256')
    .update(JSON.stringify({ cartId, address }))
    .digest('hex');
  const scopedKey = `${userId}:${key}`;
  const previous = idempotency.get(scopedKey);
  if (previous) {
    return previous.fingerprint === fingerprint
      ? previous.response
      : problem(
          422,
          'Idempotency key reused',
          'IDEMPOTENCY_KEY_REUSED',
          'This key was used for a different request.',
        );
  }
  if (
    ADDRESS_FIELDS.some(
      (f) => typeof address[f] !== 'string' || (address[f] as string).trim() === '',
    )
  ) {
    return problem(400, 'Invalid address', 'INVALID_ADDRESS');
  }
  const cart = cartBody(cartId);
  if (cart.items.length === 0) return problem(409, 'Your cart is empty', 'CART_EMPTY');
  // The amount comes from the server's cart, never from the request.
  const total = Math.round(Number(cart.total.amount) * 100);
  const order: OrderRecord = {
    id: randomUUID(),
    number: `EK-2026-${String(++orderSeq)}`,
    status: 'PENDING_PAYMENT',
    placedAt: new Date().toISOString(),
    total,
    itemCount: cart.itemCount,
    cartId,
  };
  (orders[userId] ??= []).unshift(order);
  const payment = createPaymentSession({
    orderId: order.id,
    orderNumber: order.number,
    amount: toAmount(total),
    currency: 'INR',
    returnUrl: `/checkout/complete?order=${order.id}`,
  });
  const response = { status: 201, body: { order: orderBody(order), payment } };
  idempotency.set(scopedKey, { fingerprint, response });
  return response;
}

function paymentWebhook(rawBody: unknown, headers: Headers): MockResponse {
  if (typeof rawBody !== 'string') return problem(400, 'Raw body required', 'BAD_WEBHOOK');
  const check = verify(rawBody, headers.get(SIGNATURE_HEADER), webhookSecret());
  if (!check.ok) return problem(400, 'Invalid signature', 'BAD_SIGNATURE', check.reason);
  const event = JSON.parse(rawBody) as {
    id: string;
    type: string;
    data: { orderId: string; amount: string };
  };
  // At-least-once delivery: acknowledge duplicates without acting twice.
  if (processedEvents.has(event.id))
    return { status: 200, body: { received: true, duplicate: true } };
  const found = findOrder(event.data.orderId);
  if (!found) return problem(404, 'Order not found', 'ORDER_NOT_FOUND');
  const { order } = found;
  if (event.data.amount !== toAmount(order.total)) {
    return problem(422, 'Amount mismatch', 'AMOUNT_MISMATCH');
  }
  if (order.status === 'PENDING_PAYMENT') {
    if (event.type === 'payment.succeeded') {
      order.status = 'PAID';
      if (order.cartId) carts.delete(order.cartId); // the cart became the order
    } else if (event.type === 'payment.failed') {
      order.status = 'PAYMENT_FAILED';
    }
  }
  processedEvents.add(event.id);
  return { status: 200, body: { received: true } };
}

// --- router ------------------------------------------------------------------

const SORTS: Record<string, (a: SeedProduct, b: SeedProduct) => number> = {
  'price,asc': (a, b) => a.price - b.price,
  'price,desc': (a, b) => b.price - a.price,
  'rating,desc': (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
  'createdAt,desc': (a, b) => b.createdAt.localeCompare(a.createdAt),
  'popularity,desc': (a, b) => b.reviewCount - a.reviewCount,
};

function listProducts(query: URLSearchParams): MockResponse {
  const q = (query.get('q') ?? '').trim().toLowerCase();
  const category = query.get('category');
  const minPrice = Number(query.get('minPrice') ?? 0);
  const maxPrice = Number(query.get('maxPrice') ?? Number.MAX_SAFE_INTEGER);
  const rating = Number(query.get('rating') ?? 0);
  const inStock = query.get('inStock') === 'true';
  const sort = SORTS[query.get('sort') ?? 'popularity,desc'] ?? SORTS['popularity,desc'];
  const size = Math.min(48, Math.max(1, Number(query.get('size') ?? 12)));
  const page = Math.max(0, Number(query.get('page') ?? 0));

  const words = q.split(/\s+/).filter(Boolean);
  const matches = seed.products
    .filter(
      (p) =>
        (!category || p.category === category) &&
        p.price >= minPrice &&
        p.price <= maxPrice &&
        p.rating >= rating &&
        (!inStock || p.stock > 0) &&
        words.every((w) => `${p.name} ${p.description}`.toLowerCase().includes(w)),
    )
    .toSorted(sort);
  return {
    status: 200,
    body: {
      content: matches.slice(page * size, page * size + size).map(toProduct),
      page: {
        size,
        number: page,
        totalElements: matches.length,
        totalPages: Math.ceil(matches.length / size),
      },
    },
  };
}

async function sleep(ms: number) {
  if (ms > 0) await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function handleMock(req: MockRequest): Promise<MockResponse> {
  await sleep(Number(process.env['MOCK_LATENCY_MS'] ?? 120));
  const { method, path, query, headers } = req;
  const body = (req.body ?? {}) as Record<string, unknown>;
  let m: RegExpExecArray | null;

  if (method === 'GET' && path === '/categories') return { status: 200, body: seed.categories };
  if (method === 'GET' && path === '/products') return listProducts(query);

  if (
    (m = /^\/products\/([a-z0-9-]+)(\/availability|\/reviews)?$/.exec(path)) &&
    method === 'GET'
  ) {
    const product = seed.products.find((p) => p.slug === m?.[1]);
    if (!product) return problem(404, 'Product not found', 'PRODUCT_NOT_FOUND');
    if (m[2] === '/availability') {
      return {
        status: 200,
        body: {
          productId: product.id,
          inStock: product.stock,
          deliveryDays: product.stock > 20 ? 2 : 4,
        },
      };
    }
    if (m[2] === '/reviews') return { status: 200, body: reviewsFor(product) };
    return { status: 200, body: toProduct(product) };
  }

  if (path === '/cart' || path.startsWith('/cart/')) {
    const cartId = headers.get('x-cart-id');
    if (!cartId) return problem(400, 'Missing cart id', 'CART_ID_REQUIRED');
    if (method === 'GET' && path === '/cart') return { status: 200, body: cartBody(cartId) };

    const lines = carts.get(cartId) ?? [];
    if (method === 'POST' && path === '/cart/items') {
      const product = seed.products.find((p) => p.id === body['productId']);
      const quantity = Number(body['quantity'] ?? 1);
      if (!product) return problem(404, 'Product not found', 'PRODUCT_NOT_FOUND');
      if (!Number.isInteger(quantity) || quantity < 1)
        return problem(400, 'Invalid quantity', 'INVALID_QUANTITY');
      const line = lines.find((l) => l.productId === product.id);
      const next = (line?.quantity ?? 0) + quantity;
      if (next > Math.min(product.stock, MAX_PER_LINE)) {
        return problem(
          409,
          'Not enough stock',
          'INSUFFICIENT_STOCK',
          `Only ${String(Math.min(product.stock, MAX_PER_LINE))} can be ordered.`,
        );
      }
      if (line) line.quantity = next;
      else lines.push({ id: randomUUID(), productId: product.id, quantity });
      carts.set(cartId, lines);
      return { status: 200, body: cartBody(cartId) };
    }
    if ((m = /^\/cart\/items\/([\w-]+)$/.exec(path))) {
      const line = lines.find((l) => l.id === m?.[1]);
      if (!line) return problem(404, 'Cart item not found', 'CART_ITEM_NOT_FOUND');
      if (method === 'DELETE') {
        carts.set(
          cartId,
          lines.filter((l) => l !== line),
        );
        return { status: 200, body: cartBody(cartId) };
      }
      if (method === 'PATCH') {
        const quantity = Number(body['quantity']);
        const product = seed.products.find((p) => p.id === line.productId);
        if (
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          quantity > Math.min(product?.stock ?? 0, MAX_PER_LINE)
        ) {
          return problem(409, 'Not enough stock', 'INSUFFICIENT_STOCK');
        }
        line.quantity = quantity;
        return { status: 200, body: cartBody(cartId) };
      }
    }
  }

  if (method === 'POST' && path === '/auth/login') {
    const email = String(body['email'] ?? '').toLowerCase();
    const user = USERS.find((u) => u.email === email);
    // Hash even for unknown users, so response time does not reveal which emails exist.
    const candidate = hash(String(body['password'] ?? ''), user?.salt ?? randomBytes(16));
    if (!user || !timingSafeEqual(candidate, user.passwordHash)) {
      return problem(401, 'Invalid email or password', 'BAD_CREDENTIALS');
    }
    const accessToken = randomBytes(24).toString('base64url');
    tokens.set(accessToken, { userId: user.id, expiresAt: Date.now() + TOKEN_SECONDS * 1000 });
    return {
      status: 200,
      body: {
        user: { id: user.id, email: user.email, fullName: user.fullName },
        accessToken,
        expiresIn: TOKEN_SECONDS,
      },
    };
  }

  if (method === 'GET' && path === '/orders') {
    const user = userFromBearer(headers);
    if (!user) return problem(401, 'Authentication required', 'UNAUTHENTICATED');
    const list = (orders[user.id] ?? []).map(orderBody);
    return {
      status: 200,
      body: {
        content: list,
        page: { size: 20, number: 0, totalElements: list.length, totalPages: 1 },
      },
    };
  }

  if (method === 'GET' && (m = /^\/orders\/([\w-]+)$/.exec(path))) {
    const user = userFromBearer(headers);
    if (!user) return problem(401, 'Authentication required', 'UNAUTHENTICATED');
    const found = findOrder(m[1] ?? '');
    // Someone else's order is "not found", not "forbidden": no hint that it exists.
    if (found?.userId !== user.id) return problem(404, 'Order not found', 'ORDER_NOT_FOUND');
    return { status: 200, body: orderBody(found.order) };
  }

  if (method === 'POST' && path === '/checkout') {
    const user = userFromBearer(headers);
    if (!user) return problem(401, 'Authentication required', 'UNAUTHENTICATED');
    const cartId = headers.get('x-cart-id');
    if (!cartId) return problem(400, 'Missing cart id', 'CART_ID_REQUIRED');
    const key = headers.get('idempotency-key');
    if (!key || key.length < 16 || key.length > 64) {
      return problem(400, 'Idempotency-Key header required', 'IDEMPOTENCY_KEY_REQUIRED');
    }
    return checkout(user.id, cartId, body, key);
  }

  if (method === 'POST' && path === '/payments/webhook') return paymentWebhook(req.body, headers);

  return problem(404, 'Not found', 'NOT_FOUND');
}

/** Test helper: back to the seed state. */
export function resetMockBackend() {
  carts.clear();
  tokens.clear();
  idempotency.clear();
  processedEvents.clear();
  orders = structuredClone(SEED_ORDERS);
}
