// server/src/modules/payment/payment.service.ts
// Online payment with SSLCommerz.
//
//   start      customer → POST /payments/sslcommerz/init → we create a Payment attempt and an
//              SSLCommerz session → customer is sent to the GatewayPageURL
//   return     SSLCommerz → POST /payments/sslcommerz/success | fail | cancel (customer's browser)
//              SSLCommerz → POST /payments/sslcommerz/ipn (server to server, may come first or later)
//   expire     every few minutes, unpaid online orders older than PAYMENT_TIMEOUT_MINUTES are
//              cancelled and their stock released — after asking SSLCommerz one last time
//
// Golden rule: an order is "paid" ONLY when SSLCommerz's validation service confirms it for this
// exact tran_id, in BDT, for the full amount. What a browser posts to us is never trusted.
import { Types } from 'mongoose';
import { config } from '../../config';
import { AppError } from '../../utils/AppError';
import { withLock } from '../../utils/lock';
import { Order } from '../order/order.model';
import { OrderService } from '../order/order.service';
import { User } from '../user/user.model';
import type { IGatewayEvent, IPayment } from './payment.interface';
import { Payment } from './payment.model';
import { checkValidation, isPaymentOverdue, tranIdFor, type PaymentOutcome } from './payment.rules';
import { SslCommerz, type ValidationResult } from './sslcommerz.client';

/** Most online attempts per order before we suggest cash on delivery */
export const MAX_ATTEMPTS = 5;

type GatewayReturn = 'success' | 'fail' | 'cancel' | 'ipn';
type PaymentDoc = InstanceType<typeof Payment>;

const callbackUrl = (kind: GatewayReturn) =>
  `${config.serverUrl}/api/v1/payments/sslcommerz/${kind}`;

/** Keep a few useful fields from the gateway for support — nothing sensitive */
const SAFE_FIELDS = [
  'status',
  'tran_id',
  'val_id',
  'amount',
  'currency',
  'currency_type',
  'currency_amount',
  'card_type',
  'bank_tran_id',
  'error',
  'risk_level',
  'risk_title',
];
const safeData = (body: Record<string, unknown>) =>
  Object.fromEntries(
    SAFE_FIELDS.filter((k) => body[k] !== undefined && body[k] !== '').map((k) => [
      k,
      String(body[k]).slice(0, 200),
    ]),
  );

const logEvent = (
  payment: PaymentDoc,
  type: IGatewayEvent['type'],
  body: Record<string, unknown> = {},
) => {
  payment.events.push({ type, at: new Date(), data: safeData(body) });
};

// ─── Start a payment ──────────────────────────────────────────

const startPayment = async (userId: string, orderNumber: string) => {
  const order = await Order.findOne({ orderNumber, user: userId });
  if (!order) throw new AppError(404, 'Order not found');
  if (order.paymentMethod !== 'sslcommerz') {
    throw new AppError(400, 'This order is paid with cash on delivery.');
  }
  if (order.paymentStatus === 'paid')
    throw new AppError(400, 'This order is already paid.', 'ALREADY_PAID');
  if (order.orderStatus !== 'pending') {
    throw new AppError(400, 'This order can no longer be paid online.');
  }

  const user = await User.findById(userId).select('name email phone').lean();
  const { shippingAddress: ship } = order;
  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
  const postcode = '0000'; // not collected at checkout; SSLCommerz only needs a value

  // Create the attempt first (unique tran_id), then the gateway session
  let payment: PaymentDoc | undefined;
  for (let i = 0; i < 3 && !payment; i++) {
    const attempts = await Payment.countDocuments({ order: order._id });
    if (attempts >= MAX_ATTEMPTS) {
      throw new AppError(
        400,
        'Too many payment attempts for this order. Please choose cash on delivery or contact us.',
        'TOO_MANY_ATTEMPTS',
      );
    }
    try {
      payment = await Payment.create({
        order: order._id,
        orderNumber,
        user: userId,
        tranId: tranIdFor(orderNumber, attempts + 1),
        amount: order.total,
        status: 'initiated',
      });
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error; // two tabs at once → next number
    }
  }
  if (!payment) throw new AppError(409, 'Please try again.');

  try {
    const session = await SslCommerz.initSession({
      tranId: payment.tranId,
      amount: payment.amount,
      successUrl: callbackUrl('success'),
      failUrl: callbackUrl('fail'),
      cancelUrl: callbackUrl('cancel'),
      ipnUrl: callbackUrl('ipn'),
      orderNumber,
      customer: {
        name: user?.name || ship.fullName,
        email: user?.email || config.sslcommerz.fallbackEmail,
        phone: user?.phone || ship.phone, // 01XXXXXXXXX
        address: ship.addressLine,
        city: ship.district,
        postcode,
      },
      shipping: {
        name: ship.fullName,
        address: `${ship.addressLine}, ${ship.area}`,
        city: ship.district,
        postcode,
      },
      product: {
        name: order.items.map((i) => i.title).join(', '),
        category: 'Clothing',
        itemCount,
      },
    });
    payment.sessionKey = session.sessionKey;
    logEvent(payment, 'init', { status: 'SESSION_CREATED' });
    await payment.save();
    await Order.updateOne(
      { _id: order._id, paymentStatus: { $ne: 'paid' } },
      { $set: { paymentStatus: 'pending' } },
    );
    return { gatewayUrl: session.gatewayUrl, tranId: payment.tranId };
  } catch (error) {
    payment.status = 'failed';
    payment.failureReason = 'Could not start the gateway session';
    logEvent(payment, 'init', { status: 'FAILED' });
    await payment.save();
    throw error;
  }
};

// ─── Marking paid ─────────────────────────────────────────────

const markPaid = async (payment: PaymentDoc, result: ValidationResult) => {
  payment.status = 'paid';
  payment.valId = result.val_id;
  payment.bankTranId = result.bank_tran_id;
  payment.cardType = result.card_type;
  payment.paidAt = new Date();
  payment.failureReason = undefined;

  // Conditional: never "un-cancel" an order. A payment for a cancelled order is kept for a refund.
  const updated = await Order.updateOne(
    { _id: payment.order, orderStatus: { $ne: 'cancelled' } },
    { $set: { paymentStatus: 'paid', paymentMethod: 'sslcommerz' } },
  );
  if (updated.matchedCount === 0) {
    payment.needsReview = true;
    await Order.updateOne({ _id: payment.order }, { $set: { paymentStatus: 'paid' } });
    console.warn(`Payment ${payment.tranId} received for a cancelled order — refund needed.`);
  }
  await payment.save();
};

/** Ask the validation service about a val_id and act on the answer */
const validateAndSettle = async (payment: PaymentDoc, valId: string): Promise<PaymentOutcome> => {
  let result: ValidationResult;
  try {
    result = await SslCommerz.validate(valId);
  } catch {
    // Gateway unreachable: leave it open. The IPN or the expiry check will settle it.
    logEvent(payment, 'validation', { status: 'UNREACHABLE', val_id: valId });
    await payment.save();
    return 'pending';
  }
  logEvent(payment, 'validation', result as unknown as Record<string, unknown>);

  const verdict = checkValidation({ tranId: payment.tranId, amount: payment.amount }, result);
  if (verdict.ok) {
    await markPaid(payment, result);
    return 'paid';
  }
  payment.status = 'failed';
  payment.failureReason = verdict.reason;
  await payment.save();
  await Order.updateOne(
    { _id: payment.order, paymentStatus: { $ne: 'paid' } },
    { $set: { paymentStatus: 'failed' } },
  );
  console.warn(`Payment ${payment.tranId} did not validate: ${verdict.reason}`);
  return 'failed';
};

// ─── Gateway returns (success / fail / cancel / ipn) ──────────

const handleGatewayReturn = async (
  kind: GatewayReturn,
  body: Record<string, unknown>,
): Promise<{ orderNumber: string | null; outcome: PaymentOutcome }> => {
  const tranId = typeof body.tran_id === 'string' ? body.tran_id : '';
  if (!tranId || !(await Payment.exists({ tranId })))
    return { orderNumber: null, outcome: 'failed' };

  return withLock(`payment:${tranId}`, async () => {
    const payment = (await Payment.findOne({ tranId }))!;
    const orderNumber = payment.orderNumber;
    logEvent(payment, kind, body);

    // Already settled → same answer every time (customer refreshes, IPN comes twice…)
    if (payment.status === 'paid') {
      await payment.save();
      return { orderNumber, outcome: 'paid' as const };
    }

    const gatewayStatus = String(body.status ?? '').toUpperCase();
    const valId = typeof body.val_id === 'string' ? body.val_id : '';

    // A claimed success is checked with SSLCommerz — even after a "fail" (which anyone could post)
    if (
      (kind === 'success' || kind === 'ipn') &&
      valId &&
      gatewayStatus !== 'FAILED' &&
      gatewayStatus !== 'CANCELLED'
    ) {
      return { orderNumber, outcome: await validateAndSettle(payment, valId) };
    }

    if (kind === 'success') {
      // Success without a val_id can't be checked: wait for the IPN
      await payment.save();
      return { orderNumber, outcome: 'pending' as const };
    }

    const cancelled = kind === 'cancel' || gatewayStatus === 'CANCELLED';
    if (payment.status === 'initiated') {
      payment.status = cancelled ? 'cancelled' : 'failed';
      payment.failureReason = cancelled
        ? 'Cancelled on the payment page'
        : String(body.error ?? 'Declined');
    }
    await payment.save();
    await Order.updateOne(
      { _id: payment.order, paymentStatus: { $ne: 'paid' } },
      { $set: { paymentStatus: 'failed' } },
    );
    return { orderNumber, outcome: cancelled ? ('cancelled' as const) : ('failed' as const) };
  });
};

// ─── Expiry ───────────────────────────────────────────────────

/**
 * Cancel unpaid online orders that ran out of time, giving their stock back.
 * Before cancelling, SSLCommerz is asked whether any attempt was paid after all.
 * Returns how many orders were cancelled.
 */
const expireOverduePayments = async (now = new Date()) => {
  const timeout = config.paymentTimeoutMinutes;
  const cutoff = new Date(now.getTime() - timeout * 60_000);
  const candidates = await Order.find({
    paymentMethod: 'sslcommerz',
    orderStatus: 'pending',
    paymentStatus: { $in: ['pending', 'failed'] },
    createdAt: { $lt: cutoff },
  })
    .select('_id items orderNumber createdAt')
    .lean();

  let cancelled = 0;
  for (const order of candidates) {
    const attempts = await Payment.find({ order: order._id }).sort({ createdAt: -1 });
    const lastActivity = attempts[0]?.createdAt ?? order.createdAt;
    if (!isPaymentOverdue(lastActivity, now, timeout)) continue;

    const done = await withLock(`order:${String(order._id)}`, async () => {
      // Last check with the gateway for attempts that never came back to us
      if (config.sslcommerz.isConfigured) {
        for (const attempt of attempts.filter((a) => a.status === 'initiated')) {
          let found: ValidationResult[];
          try {
            found = await SslCommerz.findByTranId(attempt.tranId);
          } catch {
            return false; // can't ask right now → try again next round, don't cancel blind
          }
          const paid = found.find(
            (r) => checkValidation({ tranId: attempt.tranId, amount: attempt.amount }, r).ok,
          );
          if (paid) {
            await withLock(`payment:${attempt.tranId}`, () => markPaid(attempt, paid));
            return false;
          }
        }
      }
      const didCancel = await OrderService.cancelAndRelease(order, {
        reason: 'Payment not completed in time',
        note: `Cancelled automatically: online payment not completed within ${timeout} minutes`,
        onlyIfUnpaid: true,
      });
      if (didCancel) {
        await Payment.updateMany(
          { order: order._id, status: { $in: ['initiated', 'failed', 'cancelled'] } },
          { $set: { status: 'expired' } },
        );
      }
      return didCancel;
    });
    if (done) cancelled++;
  }
  return cancelled;
};

/** Runs the expiry check every 2 minutes (started by server.ts) */
export const startPaymentExpiryJob = () => {
  const run = () =>
    expireOverduePayments()
      .then((n) => n > 0 && console.info(`Cancelled ${n} unpaid online order(s).`))
      .catch((error) => console.error('Payment expiry check failed:', error));
  void run();
  return setInterval(run, 2 * 60_000).unref();
};

/** Latest attempt per order, for the order page (status of the last try) */
const latestAttempt = (orderId: Types.ObjectId | string) =>
  Payment.findOne({ order: orderId })
    .sort({ createdAt: -1 })
    .select('status failureReason createdAt')
    .lean<Pick<IPayment, 'status' | 'failureReason' | 'createdAt'>>();

export const PaymentService = {
  startPayment,
  handleGatewayReturn,
  expireOverduePayments,
  latestAttempt,
};
