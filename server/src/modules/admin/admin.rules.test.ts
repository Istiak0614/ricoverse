// server/src/modules/admin/admin.rules.test.ts
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { canMoveTo, dhakaDay, rangeStart, summarizeOrders } from './admin.rules';

describe('order status moves', () => {
  it('follows pending → processing → shipped → delivered', () => {
    assert.ok(canMoveTo('pending', 'processing'));
    assert.ok(canMoveTo('processing', 'shipped'));
    assert.ok(canMoveTo('shipped', 'delivered'));
  });
  it('can cancel before shipping only; no skipping, no going back', () => {
    assert.ok(canMoveTo('pending', 'cancelled'));
    assert.ok(canMoveTo('processing', 'cancelled'));
    assert.equal(canMoveTo('shipped', 'cancelled'), false);
    assert.equal(canMoveTo('pending', 'shipped'), false);
    assert.equal(canMoveTo('delivered', 'processing'), false);
    assert.equal(canMoveTo('cancelled', 'pending'), false);
  });
});

describe('Dhaka days', () => {
  it('11 pm in Dhaka (17:00 UTC) is still the same day; 1 am the next', () => {
    assert.equal(dhakaDay(new Date('2026-12-21T17:00:00Z')), '2026-12-21');
    assert.equal(dhakaDay(new Date('2026-12-21T19:00:00Z')), '2026-12-22');
  });
  it('a 7-day range starts at midnight Dhaka time 6 days ago', () => {
    assert.equal(
      rangeStart(7, new Date('2026-12-21T10:00:00Z')).toISOString(),
      '2026-12-14T18:00:00.000Z',
    );
  });
});

describe('summarizeOrders', () => {
  const now = new Date('2026-12-21T10:00:00Z');
  const item = (product: string, quantity: number, lineTotal: number) => ({
    product,
    title: product,
    quantity,
    lineTotal,
  });
  const orders = [
    {
      total: 3000,
      orderStatus: 'delivered' as const,
      createdAt: new Date('2026-12-21T05:00:00Z'),
      items: [item('dress', 1, 3000)],
    },
    {
      total: 2000,
      orderStatus: 'pending' as const,
      createdAt: new Date('2026-12-20T05:00:00Z'),
      items: [item('tote', 2, 2000)],
    },
    {
      total: 9999,
      orderStatus: 'cancelled' as const,
      createdAt: new Date('2026-12-21T06:00:00Z'),
      items: [item('dress', 5, 9999)],
    },
  ];
  const s = summarizeOrders(orders, 7, now);

  it('revenue, count and average leave cancelled orders out', () => {
    assert.equal(s.revenue, 5000);
    assert.equal(s.orders, 2);
    assert.equal(s.averageOrderValue, 2500);
    assert.equal(s.cancelled, 1);
  });
  it('one bucket per day, including empty days', () => {
    assert.equal(s.daily.length, 7);
    assert.equal(s.daily[6].date, '2026-12-21');
    assert.deepEqual(s.daily[6], { date: '2026-12-21', revenue: 3000, orders: 1 });
    assert.equal(s.daily[0].orders, 0);
  });
  it('best sellers by pieces sold', () => {
    assert.deepEqual(
      s.bestSellers.map((b) => [b.productId, b.quantity]),
      [
        ['tote', 2],
        ['dress', 1],
      ],
    );
  });
});
