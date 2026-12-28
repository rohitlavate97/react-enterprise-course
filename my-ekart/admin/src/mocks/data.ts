import type { AdminOrderDto } from '@/shared/api/contract';
import seedProducts from './products.json';

export interface ProductRow {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number; // paise
  stock: number;
  active: boolean;
  updatedAt: string;
}

export interface OrderRow {
  id: string;
  number: string;
  customer: string;
  status: AdminOrderDto['status'];
  total: number;
  placedAt: string;
}

export interface AuditRow {
  id: string;
  at: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
}

const CUSTOMERS = [
  'Asha Kulkarni',
  'Vikram Rao',
  'Neha Jain',
  'Arjun Menon',
  'Kavya Nair',
  'Sameer Desai',
];
const STATUSES: OrderRow['status'][] = [
  'PLACED',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
  'DELIVERED',
  'CANCELLED',
];

function freshDb() {
  return {
    products: seedProducts.map((p): ProductRow => ({ ...p, updatedAt: '2026-12-01T09:00:00Z' })),
    orders: Array.from({ length: 12 }, (_, i): OrderRow => ({
      id: `ord-${String(i + 1)}`,
      number: `EK-2026-12${String(1000 + i * 37)}`,
      customer: CUSTOMERS[i % CUSTOMERS.length] ?? 'Customer',
      status: STATUSES[i % STATUSES.length] ?? 'PLACED',
      total: 49_900 + i * 12_350,
      placedAt: `2026-12-${String(10 + i).padStart(2, '0')}T10:30:00Z`,
    })),
    audit: [] as AuditRow[],
    tokens: new Map<string, string>(), // token → staff id
  };
}

export let db = freshDb();

export function resetDb() {
  db = freshDb();
}

export function audit(actor: string, action: string, target: string, detail: string) {
  db.audit.unshift({
    id: `a-${String(db.audit.length + 1)}`,
    at: new Date().toISOString(),
    actor,
    action,
    target,
    detail,
  });
}
