// server/src/modules/payment/payment.rules.test.ts
// Run: npm test
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  checkValidation,
  isPaymentOverdue,
  orderNumberFromTranId,
  tranIdFor,
} from './payment.rules';

const expected = { tranId: 'RV-261218-K7QF-1', amount: 3270 };
const valid = {
  status: 'VALID',
  tran_id: 'RV-261218-K7QF-1',
  amount: '3270.00',
  currency_type: 'BDT',
  currency_amount: '3270.00',
};

describe('tran ids', () => {
  it('numbers attempts per order', () => {
    assert.equal(tranIdFor('RV-261218-K7QF', 2), 'RV-261218-K7QF-2');
    assert.equal(orderNumberFromTranId('RV-261218-K7QF-12'), 'RV-261218-K7QF');
  });
});

describe('checkValidation — when is an order really paid?', () => {
  it('accepts VALID and VALIDATED for the right attempt and amount', () => {
    assert.deepEqual(checkValidation(expected, valid), { ok: true });
    assert.deepEqual(checkValidation(expected, { ...valid, status: 'VALIDATED' }), { ok: true });
  });

  it('rejects any other gateway status', () => {
    for (const status of ['INVALID_TRANSACTION', 'FAILED', 'CANCELLED', 'UNATTEMPTED', '']) {
      assert.equal(checkValidation(expected, { ...valid, status }).ok, false, status);
    }
  });

  it('rejects a payment made for another attempt or order', () => {
    const r = checkValidation(expected, { ...valid, tran_id: 'RV-261218-K7QF-2' });
    assert.deepEqual(r, { ok: false, reason: 'Transaction id mismatch' });
  });

  it('rejects a smaller (or larger) amount', () => {
    assert.equal(
      checkValidation(expected, { ...valid, currency_amount: '3269.00', amount: '3269.00' }).ok,
      false,
    );
    assert.equal(
      checkValidation(expected, { ...valid, currency_amount: '3271.00', amount: '3271.00' }).ok,
      false,
    );
  });

  it('rejects another currency', () => {
    assert.equal(checkValidation(expected, { ...valid, currency_type: 'USD' }).ok, false);
  });

  it('falls back to `amount` when currency_amount is missing', () => {
    const rest = {
      status: valid.status,
      tran_id: valid.tran_id,
      amount: valid.amount,
      currency_type: 'BDT',
    };
    assert.deepEqual(checkValidation(expected, rest), { ok: true });
    assert.equal(checkValidation(expected, { ...rest, amount: 'abc' }).ok, false);
  });
});

describe('isPaymentOverdue', () => {
  const start = new Date('2026-12-18T10:00:00Z');
  it('gives the full timeout from the last attempt', () => {
    assert.equal(isPaymentOverdue(start, new Date('2026-12-18T10:29:59Z'), 30), false);
    assert.equal(isPaymentOverdue(start, new Date('2026-12-18T10:30:01Z'), 30), true);
  });
});
