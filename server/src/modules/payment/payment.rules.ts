// server/src/modules/payment/payment.rules.ts
// Pure rules (no database), unit-tested in payment.rules.test.ts.
import type { ValidationResult } from './sslcommerz.client';

/** RV-261218-K7QF + attempt 2 → RV-261218-K7QF-2 */
export const tranIdFor = (orderNumber: string, attempt: number) => `${orderNumber}-${attempt}`;

/** RV-261218-K7QF-2 → RV-261218-K7QF */
export const orderNumberFromTranId = (tranId: string) => tranId.replace(/-\d+$/, '');

export type ValidationVerdict = { ok: true } | { ok: false; reason: string };

/**
 * A payment counts as paid only if SSLCommerz's validation service says so AND
 * it is for this exact attempt, in taka, for the full amount.
 */
export const checkValidation = (
  expected: { tranId: string; amount: number },
  result: ValidationResult,
): ValidationVerdict => {
  if (result.status !== 'VALID' && result.status !== 'VALIDATED') {
    return { ok: false, reason: `Gateway status ${result.status || 'missing'}` };
  }
  if (result.tran_id !== expected.tranId) return { ok: false, reason: 'Transaction id mismatch' };
  if (result.currency_type && result.currency_type !== 'BDT') {
    return { ok: false, reason: `Paid in ${result.currency_type}` };
  }
  const paid = Number(result.currency_amount ?? result.amount);
  if (!Number.isFinite(paid) || Math.abs(paid - expected.amount) > 0.009) {
    return {
      ok: false,
      reason: `Amount mismatch (paid ${result.currency_amount ?? result.amount})`,
    };
  }
  return { ok: true };
};

/** Where the customer lands after SSLCommerz */
export type PaymentOutcome = 'paid' | 'failed' | 'cancelled' | 'pending';

/**
 * Has an unpaid online order run out of time? The clock restarts whenever the customer
 * starts a new payment attempt, so someone paying at minute 29 is never cut off.
 */
export const isPaymentOverdue = (lastActivity: Date, now: Date, timeoutMinutes: number) =>
  now.getTime() - lastActivity.getTime() > timeoutMinutes * 60_000;
