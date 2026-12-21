// server/src/modules/payment/payment.interface.ts
import type { Types } from 'mongoose';

/**
 * initiated – session created, customer sent to SSLCommerz
 * paid      – SSLCommerz's validation service confirmed the money
 * failed    – declined, or the gateway's answer didn't check out
 * cancelled – the customer pressed "Cancel" on the SSLCommerz page
 * expired   – the order was cancelled for not being paid in time
 */
export const PAYMENT_ATTEMPT_STATUSES = [
  'initiated',
  'paid',
  'failed',
  'cancelled',
  'expired',
] as const;
export type PaymentAttemptStatus = (typeof PAYMENT_ATTEMPT_STATUSES)[number];

export type GatewayEventType = 'init' | 'success' | 'fail' | 'cancel' | 'ipn' | 'validation';

export interface IGatewayEvent {
  type: GatewayEventType;
  at: Date;
  /** A few safe fields from the gateway (never card numbers or passwords) */
  data?: Record<string, string | number | null>;
}

/** One attempt to pay an order online. An order can have several (retry after a failure). */
export interface IPayment {
  order: Types.ObjectId;
  orderNumber: string;
  user: Types.ObjectId;
  /** Our id for this attempt, sent to SSLCommerz: RV-261218-K7QF-1, -2, … */
  tranId: string;
  /** Whole taka */
  amount: number;
  currency: 'BDT';
  gateway: 'sslcommerz';
  status: PaymentAttemptStatus;
  sessionKey?: string;
  /** From SSLCommerz after paying */
  valId?: string;
  bankTranId?: string;
  cardType?: string;
  /** Why it failed (for support), e.g. "Amount mismatch" */
  failureReason?: string;
  /** Paid after the order was already cancelled → someone must refund it */
  needsReview: boolean;
  events: IGatewayEvent[];
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
