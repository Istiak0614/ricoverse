// server/src/modules/admin/admin.rules.ts
// Pure rules for the back office (no database) — unit-tested in admin.rules.test.ts
import type { OrderStatus } from '../order/order.constant';

/** Where an admin can move an order from each status */
export const ADMIN_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export const canMoveTo = (from: OrderStatus, to: OrderStatus) =>
  ADMIN_TRANSITIONS[from].includes(to);

/** A size/colour with this many pieces or fewer shows up as "low stock" */
export const LOW_STOCK = 3;

const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
/** Calendar day in Bangladesh time, "2026-12-21" */
export const dhakaDay = (date: Date) =>
  new Date(date.getTime() + DHAKA_OFFSET_MS).toISOString().slice(0, 10);

/** Midnight in Dhaka, `days - 1` days ago (so "7 days" = today + the 6 days before) */
export const rangeStart = (days: number, now = new Date()) => {
  const today = dhakaDay(now);
  return new Date(
    new Date(`${today}T00:00:00.000Z`).getTime() - DHAKA_OFFSET_MS - (days - 1) * 86_400_000,
  );
};

interface OrderForStats {
  total: number;
  orderStatus: OrderStatus;
  createdAt: Date;
  items: { product: unknown; title: string; quantity: number; lineTotal: number }[];
}

/**
 * Sales numbers for the dashboard. Cancelled orders are left out of everything.
 * `daily` has one entry per day (oldest first), including days without orders.
 */
export const summarizeOrders = (orders: OrderForStats[], days: number, now = new Date()) => {
  const counted = orders.filter((o) => o.orderStatus !== 'cancelled');
  const revenue = counted.reduce((sum, o) => sum + o.total, 0);

  const start = rangeStart(days, now);
  const daily = Array.from({ length: days }, (_, i) => ({
    date: dhakaDay(new Date(start.getTime() + i * 86_400_000)),
    revenue: 0,
    orders: 0,
  }));
  const byDay = new Map(daily.map((d) => [d.date, d]));
  const sellers = new Map<
    string,
    { productId: string; title: string; quantity: number; revenue: number }
  >();

  for (const o of counted) {
    const day = byDay.get(dhakaDay(o.createdAt));
    if (day) {
      day.revenue += o.total;
      day.orders += 1;
    }
    for (const item of o.items) {
      const id = String(item.product);
      const s = sellers.get(id) ?? { productId: id, title: item.title, quantity: 0, revenue: 0 };
      s.quantity += item.quantity;
      s.revenue += item.lineTotal;
      sellers.set(id, s);
    }
  }

  return {
    revenue,
    orders: counted.length,
    averageOrderValue: counted.length ? Math.round(revenue / counted.length) : 0,
    cancelled: orders.length - counted.length,
    daily,
    bestSellers: [...sellers.values()]
      .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)
      .slice(0, 5),
  };
};
