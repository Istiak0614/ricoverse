// client/src/mocks/admin.ts — back-office mock data for /styleguide (WEB-12)
import type { AdminCategory, AdminOrder, AdminOrderRow, AdminStats } from '@/types/admin';
import { mockOrder } from './orders';

const days = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 10, 22 + i));
  const revenue = Math.round((Math.sin(i / 3) + 1.4) * 9000 + (i % 7 === 5 ? 14000 : 0));
  return {
    date: d.toISOString().slice(0, 10),
    revenue,
    orders: Math.max(1, Math.round(revenue / 4200)),
  };
});

export const mockAdminStats: AdminStats = {
  days: 30,
  revenue: days.reduce((s, d) => s + d.revenue, 0),
  orders: days.reduce((s, d) => s + d.orders, 0),
  averageOrderValue: 4180,
  cancelled: 3,
  daily: days,
  bestSellers: [
    { productId: 'p1', title: 'Washed Linen Column Dress', quantity: 18, revenue: 122400 },
    { productId: 'p2', title: 'Linen Camp Shirt', quantity: 14, revenue: 49000 },
    { productId: 'p3', title: 'Kids Plaid Cotton Shirt', quantity: 9, revenue: 13050 },
  ],
  newCustomers: 27,
  pipeline: { pending: 4, processing: 2, shipped: 5 },
  lowStock: [
    {
      productId: 'p1',
      title: 'Washed Linen Column Dress',
      slug: 'the-column-dress',
      image: null,
      sku: 'A',
      size: 'XS',
      color: 'Ivory',
      stock: 0,
    },
    {
      productId: 'p2',
      title: 'Linen Camp Shirt',
      slug: 'linen-camp-shirt',
      image: null,
      sku: 'B',
      size: 'XL',
      color: 'Olive',
      stock: 2,
    },
  ],
  refundsNeeded: 1,
};

export const mockAdminOrderRows: AdminOrderRow[] = [
  {
    _id: 'o1',
    orderNumber: 'RV-261221-K7QF',
    total: 6800,
    orderStatus: 'pending',
    paymentStatus: 'unpaid',
    paymentMethod: 'cod',
    shippingMethod: 'standard',
    customer: { fullName: 'Nadia Rahman', phone: '01712345678', district: 'Dhaka' },
    itemCount: 1,
    createdAt: '2026-12-21T09:12:00.000Z',
  },
  {
    _id: 'o2',
    orderNumber: 'RV-261220-M3XD',
    total: 4370,
    orderStatus: 'processing',
    paymentStatus: 'paid',
    paymentMethod: 'sslcommerz',
    shippingMethod: 'standard',
    customer: { fullName: 'Tanvir Ahmed', phone: '01812345678', district: 'Sylhet' },
    itemCount: 2,
    coupon: { code: 'RICO200', discount: 200 },
    createdAt: '2026-12-20T14:40:00.000Z',
  },
];

export const mockAdminOrder: AdminOrder = {
  ...mockOrder,
  user: {
    _id: 'u1',
    name: 'Nadia Rahman',
    email: 'nadia@example.com',
    phone: '01712345678',
    createdAt: '2026-11-01T00:00:00.000Z',
  },
  adminLog: [],
  payments: [],
};

export const mockAdminCategories: AdminCategory[] = [
  {
    _id: 'c1',
    name: 'Women',
    slug: 'women',
    parent: null,
    sortOrder: 1,
    isActive: true,
    productCount: 0,
  },
  {
    _id: 'c2',
    name: 'Dresses',
    slug: 'dresses',
    parent: { _id: 'c1', name: 'Women', slug: 'women' },
    sortOrder: 2,
    isActive: true,
    productCount: 6,
  },
];
