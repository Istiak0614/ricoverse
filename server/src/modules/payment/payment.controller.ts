// server/src/modules/payment/payment.controller.ts
import type { Request, Response } from 'express';
import { config } from '../../config';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import type { PaymentOutcome } from './payment.rules';
import { PaymentService } from './payment.service';

const init = catchAsync(async (req, res) => {
  const data = await PaymentService.startPayment(req.user!.userId, req.body.orderNumber);
  sendResponse(res, { statusCode: 200, message: 'Payment started', data });
});

/** Where the customer's browser goes after SSLCommerz */
const resultUrl = (orderNumber: string | null, outcome: PaymentOutcome) =>
  orderNumber
    ? `${config.clientUrls[0]}/checkout/payment/${orderNumber}?status=${outcome}`
    : `${config.clientUrls[0]}/account/orders`;

/**
 * success / fail / cancel: SSLCommerz posts a form from the customer's browser.
 * We settle the payment, then send the browser to the shop's result page (303 = follow with GET).
 * These always redirect — the customer must never be stuck on a JSON error.
 */
const browserReturn =
  (kind: 'success' | 'fail' | 'cancel') => async (req: Request, res: Response) => {
    try {
      const { orderNumber, outcome } = await PaymentService.handleGatewayReturn(kind, {
        ...req.body,
      });
      res.redirect(303, resultUrl(orderNumber, outcome));
    } catch (error) {
      console.error(`SSLCommerz ${kind} handling failed:`, error);
      const tranId = typeof req.body?.tran_id === 'string' ? req.body.tran_id : '';
      const orderNumber = /^RV-\d{6}-[A-Z0-9]{4}-\d+$/.test(tranId)
        ? tranId.replace(/-\d+$/, '')
        : null;
      res.redirect(303, resultUrl(orderNumber, 'pending'));
    }
  };

/** IPN: SSLCommerz's server tells ours about a payment. Answer 200 once handled. */
const ipn = catchAsync(async (req, res) => {
  const { outcome } = await PaymentService.handleGatewayReturn('ipn', { ...req.body });
  res.status(200).json({ success: true, outcome });
});

export const PaymentController = {
  init,
  success: browserReturn('success'),
  fail: browserReturn('fail'),
  cancel: browserReturn('cancel'),
  ipn,
};
