import type { Paise } from '@/lib/money';

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  price: Paise;
  mrp: Paise;
  rating: number;
  reviewCount: number;
  image: string;
}

export interface Page<T> {
  items: T[];
  page: number;
  totalItems: number;
  totalPages: number;
}

export interface Availability {
  inStock: number;
  deliveryDays: number;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
}

export interface CartLine {
  id: string;
  product: Product;
  quantity: number;
  lineTotal: Paise;
}

export interface Cart {
  items: CartLine[];
  subtotal: Paise;
  shipping: Paise;
  total: Paise;
  itemCount: number;
}

export interface Order {
  id: string;
  number: string;
  status: 'PLACED' | 'PACKED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  placedAt: string;
  total: Paise;
  itemCount: number;
}
