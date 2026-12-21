// server/src/modules/coupon/coupon.rules.test.ts
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { computeDiscount, normalizeCode } from './coupon.rules';

const percent = {
  type: 'percent' as const,
  value: 10,
  minSubtotal: 1500,
  maxDiscount: 500,
  isActive: true,
};
const fixed = { type: 'fixed' as const, value: 200, minSubtotal: 2500, isActive: true };

describe('computeDiscount', () => {
  it('percent: rounds down to whole taka', () => {
    assert.deepEqual(computeDiscount(percent, 3999), { ok: true, discount: 399 });
  });
  it('percent: capped by maxDiscount', () => {
    assert.deepEqual(computeDiscount(percent, 9000), { ok: true, discount: 500 });
  });
  it('fixed amount', () => {
    assert.deepEqual(computeDiscount(fixed, 2500), { ok: true, discount: 200 });
  });
  it('never more than the subtotal', () => {
    assert.deepEqual(computeDiscount({ ...fixed, value: 5000, minSubtotal: 0 }, 1200), {
      ok: true,
      discount: 1200,
    });
  });
  it('minimum subtotal says how much more to add', () => {
    const r = computeDiscount(fixed, 2000);
    assert.equal(r.ok, false);
    assert.match(!r.ok ? r.reason : '', /Add ৳500 more/);
  });
  it('inactive, not started, expired', () => {
    const now = new Date('2026-12-21T12:00:00Z');
    assert.equal(computeDiscount({ ...fixed, isActive: false }, 9000, now).ok, false);
    assert.equal(
      computeDiscount({ ...fixed, startsAt: new Date('2026-12-22') }, 9000, now).ok,
      false,
    );
    assert.equal(
      computeDiscount({ ...fixed, endsAt: new Date('2026-12-20') }, 9000, now).ok,
      false,
    );
    assert.equal(
      computeDiscount(
        { ...fixed, startsAt: new Date('2026-12-01'), endsAt: new Date('2026-12-31') },
        9000,
        now,
      ).ok,
      true,
    );
  });
});

describe('normalizeCode', () => {
  it('trims and uppercases', () => assert.equal(normalizeCode('  welcome10 '), 'WELCOME10'));
});
