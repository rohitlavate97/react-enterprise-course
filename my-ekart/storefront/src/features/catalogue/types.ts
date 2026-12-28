import type { Paise } from '@/shared/lib/money';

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
