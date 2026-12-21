// server/src/modules/payment/sslcommerz.client.ts
// The only file that talks to SSLCommerz (API v4).
//   1. initSession  → POST /gwprocess/v4/api.php            → GatewayPageURL to send the customer to
//   2. validate     → GET  /validator/api/validationserverAPI.php → is this val_id really paid?
// The base URL is sandbox / live / a local fake gateway (config.sslcommerz.baseUrl).
import { config } from '../../config';
import { AppError } from '../../utils/AppError';

export interface InitSessionParams {
  tranId: string;
  amount: number;
  successUrl: string;
  failUrl: string;
  cancelUrl: string;
  ipnUrl: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postcode: string;
  };
  shipping: { name: string; address: string; city: string; postcode: string };
  product: { name: string; category: string; itemCount: number };
  /** Echoed back by SSLCommerz in every callback */
  orderNumber: string;
}

export interface InitSessionResult {
  gatewayUrl: string;
  sessionKey: string;
}

/** What the validation service answers (only the fields we use) */
export interface ValidationResult {
  status: string; // VALID | VALIDATED | INVALID_TRANSACTION | …
  tran_id?: string;
  val_id?: string;
  amount?: string;
  currency?: string;
  currency_type?: string;
  currency_amount?: string;
  bank_tran_id?: string;
  card_type?: string;
  risk_level?: string;
  risk_title?: string;
}

const TIMEOUT_MS = 15_000;

const credentials = () => {
  const { storeId, storePassword } = config.sslcommerz;
  if (!storeId || !storePassword) {
    throw new AppError(
      503,
      'Online payment is not available right now. Please choose cash on delivery.',
    );
  }
  return { store_id: storeId, store_passwd: storePassword };
};

/** Turn our params into SSLCommerz's form fields */
export const toInitFields = (p: InitSessionParams): Record<string, string> => ({
  ...credentials(),
  total_amount: p.amount.toFixed(2),
  currency: 'BDT',
  tran_id: p.tranId,
  success_url: p.successUrl,
  fail_url: p.failUrl,
  cancel_url: p.cancelUrl,
  ipn_url: p.ipnUrl,
  emi_option: '0',
  cus_name: p.customer.name,
  cus_email: p.customer.email,
  cus_add1: p.customer.address,
  cus_city: p.customer.city,
  cus_postcode: p.customer.postcode,
  cus_country: 'Bangladesh',
  cus_phone: p.customer.phone,
  shipping_method: 'Courier',
  num_of_item: String(p.product.itemCount),
  ship_name: p.shipping.name,
  ship_add1: p.shipping.address,
  ship_city: p.shipping.city,
  ship_postcode: p.shipping.postcode,
  ship_country: 'Bangladesh',
  product_name: p.product.name.slice(0, 255),
  product_category: p.product.category,
  product_profile: 'physical-goods',
  value_a: p.orderNumber,
});

const gatewayError = () =>
  new AppError(
    502,
    'We could not reach the payment gateway. Please try again in a moment.',
    'GATEWAY_ERROR',
  );

export const initSession = async (params: InitSessionParams): Promise<InitSessionResult> => {
  let body: {
    status?: string;
    failedreason?: string;
    GatewayPageURL?: string;
    sessionkey?: string;
  };
  try {
    const res = await fetch(`${config.sslcommerz.baseUrl}/gwprocess/v4/api.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(toInitFields(params)),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    body = (await res.json()) as typeof body;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw gatewayError();
  }
  if (body.status !== 'SUCCESS' || !body.GatewayPageURL) {
    console.error('SSLCommerz init failed:', body.failedreason ?? body.status);
    throw gatewayError();
  }
  return { gatewayUrl: body.GatewayPageURL, sessionKey: body.sessionkey ?? '' };
};

/** Ask SSLCommerz whether a val_id is a real, completed payment */
export const validate = async (valId: string): Promise<ValidationResult> => {
  const query = new URLSearchParams({ val_id: valId, ...credentials(), v: '1', format: 'json' });
  try {
    const res = await fetch(
      `${config.sslcommerz.baseUrl}/validator/api/validationserverAPI.php?${query}`,
      { signal: AbortSignal.timeout(TIMEOUT_MS) },
    );
    return (await res.json()) as ValidationResult;
  } catch {
    throw gatewayError();
  }
};

/** All payments SSLCommerz has for one of our tran_ids (used before cancelling an unpaid order) */
export const findByTranId = async (tranId: string): Promise<ValidationResult[]> => {
  const query = new URLSearchParams({ tran_id: tranId, ...credentials(), format: 'json' });
  try {
    const res = await fetch(
      `${config.sslcommerz.baseUrl}/validator/api/merchantTransIDvalidationAPI.php?${query}`,
      { signal: AbortSignal.timeout(TIMEOUT_MS) },
    );
    const body = (await res.json()) as { element?: ValidationResult[] };
    return body.element ?? [];
  } catch {
    throw gatewayError();
  }
};

export const SslCommerz = { initSession, validate, findByTranId };
