// server/src/scripts/fakeSslcommerz.ts
// A pretend SSLCommerz for local development and tests — NO real money, NO real gateway.
//
//   npm run fake:sslcommerz            (listens on http://localhost:5050)
//
// Then in server/.env:
//   SSLCOMMERZ_STORE_ID=fake
//   SSLCOMMERZ_STORE_PASSWORD=fake
//   SSLCOMMERZ_BASE_URL=http://localhost:5050
//
// It answers the same three APIs our client uses (session, validation, tran_id lookup) and shows a
// payment page with buttons: Pay · Pay a wrong amount · Fail · Cancel. Like the real gateway, it
// posts the result back to the shop from the customer's browser and also sends an IPN.
import { randomUUID } from 'node:crypto';
import http from 'node:http';
import express from 'express';

const STORE_ID = 'fake';
const STORE_PASSWORD = 'fake';

interface Session {
  key: string;
  tranId: string;
  amount: string;
  fields: Record<string, string>;
  /** set once the customer pressed a button */
  result?: {
    valId: string;
    status: 'VALID' | 'FAILED' | 'CANCELLED';
    paidAmount: string;
    validatedOnce: boolean;
  };
}

const escapeHtml = (v: string) =>
  v.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );

export const createFakeGateway = () => {
  const sessions = new Map<string, Session>();
  const byValId = new Map<string, Session>();
  const app = express();
  app.use(express.urlencoded({ extended: false }));

  const credentialsOk = (q: Record<string, unknown>) =>
    q.store_id === STORE_ID && q.store_passwd === STORE_PASSWORD;

  // 1. Create a session
  app.post('/gwprocess/v4/api.php', (req, res) => {
    const f = req.body as Record<string, string>;
    if (!credentialsOk(f)) {
      res.json({ status: 'FAILED', failedreason: 'Store Credential Error Or Store is De-active' });
      return;
    }
    const missing = [
      'total_amount',
      'currency',
      'tran_id',
      'success_url',
      'fail_url',
      'cancel_url',
      'cus_name',
      'cus_email',
      'cus_phone',
      'product_name',
    ].filter((k) => !f[k]);
    if (missing.length) {
      res.json({ status: 'FAILED', failedreason: `Missing: ${missing.join(', ')}` });
      return;
    }
    const key = randomUUID().replace(/-/g, '').toUpperCase();
    sessions.set(key, { key, tranId: f.tran_id, amount: f.total_amount, fields: f });
    const base = `${req.protocol}://${req.get('host')}`;
    res.json({ status: 'SUCCESS', sessionkey: key, GatewayPageURL: `${base}/pay/${key}` });
  });

  // 2. The payment page the customer sees
  app.get('/pay/:key', (req, res) => {
    const s = sessions.get(req.params.key);
    if (!s) {
      res.status(404).send('Unknown session');
      return;
    }
    const button = (action: string, label: string, color: string) =>
      `<form method="post" action="/pay/${s.key}/${action}"><button style="width:100%;padding:14px;margin-top:10px;border:0;background:${color};color:#fff;font:600 15px system-ui;cursor:pointer">${label}</button></form>`;
    res.send(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fake SSLCommerz</title></head>
<body style="font-family:system-ui;background:#f4f4f4;margin:0;display:grid;place-items:center;min-height:100vh">
<main style="background:#fff;padding:28px;max-width:380px;width:100%;box-shadow:0 2px 12px #0002">
<p style="margin:0 0 4px;color:#b00;font-weight:700">FAKE GATEWAY — no real money</p>
<h1 style="margin:0 0 8px;font-size:22px">Pay ৳${escapeHtml(s.amount)}</h1>
<p style="margin:0 0 16px;color:#555">${escapeHtml(s.fields.product_name ?? '')}<br>Order ${escapeHtml(s.fields.value_a ?? s.tranId)}</p>
${button('success', 'Pay with bKash (success)', '#e2136e')}
${button('wrong-amount', 'Pay ৳1 less (should be rejected)', '#555')}
${button('fail', 'Payment fails', '#b00')}
${button('cancel', 'Cancel and go back', '#888')}
</main></body></html>`);
  });

  // 3. Customer pressed a button → post the result back to the shop (browser) + IPN (server)
  app.post('/pay/:key/:action', (req, res) => {
    const s = sessions.get(req.params.key);
    if (!s) {
      res.status(404).send('Unknown session');
      return;
    }
    const action = req.params.action;
    const status = action === 'fail' ? 'FAILED' : action === 'cancel' ? 'CANCELLED' : 'VALID';
    const paidAmount = action === 'wrong-amount' ? (Number(s.amount) - 1).toFixed(2) : s.amount;
    const valId =
      status === 'VALID' ? `FAKEVAL${Date.now()}${Math.floor(Math.random() * 1000)}` : '';
    s.result = { valId, status, paidAmount, validatedOnce: false };
    if (valId) byValId.set(valId, s);

    const target =
      action === 'fail'
        ? s.fields.fail_url
        : action === 'cancel'
          ? s.fields.cancel_url
          : s.fields.success_url;
    const posted: Record<string, string> = {
      tran_id: s.tranId,
      val_id: valId,
      amount: paidAmount,
      currency: 'BDT',
      card_type: status === 'VALID' ? 'BKASH-BKash' : '',
      bank_tran_id: status === 'VALID' ? `FAKEBANK${Date.now()}` : '',
      status,
      value_a: s.fields.value_a ?? '',
      ...(status === 'FAILED' && { error: 'Insufficient balance (fake)' }),
    };
    if (s.fields.ipn_url && req.query.ipn !== '0') {
      setTimeout(() => {
        void fetch(s.fields.ipn_url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(posted),
        }).catch(() => {});
      }, 300);
    }
    const inputs = Object.entries(posted)
      .map(([k, v]) => `<input type="hidden" name="${escapeHtml(k)}" value="${escapeHtml(v)}">`)
      .join('');
    res.send(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Returning to the shop…</title></head><body>
<form id="back" method="post" action="${escapeHtml(target)}">${inputs}<noscript><button>Continue</button></noscript></form>
<script>document.getElementById('back').submit()</script></body></html>`);
  });

  const describe = (s: Session) => ({
    status:
      s.result!.status === 'VALID'
        ? s.result!.validatedOnce
          ? 'VALIDATED'
          : 'VALID'
        : s.result!.status,
    tran_id: s.tranId,
    val_id: s.result!.valId,
    amount: s.result!.paidAmount,
    currency: 'BDT',
    currency_type: 'BDT',
    currency_amount: s.result!.paidAmount,
    card_type: 'BKASH-BKash',
    bank_tran_id: `FAKEBANK-${s.tranId}`,
    risk_level: '0',
    risk_title: 'Safe',
  });

  // 4. Validation API
  app.get('/validator/api/validationserverAPI.php', (req, res) => {
    if (!credentialsOk(req.query)) {
      res.json({ status: 'INVALID_TRANSACTION', error: 'Store credentials' });
      return;
    }
    const s = byValId.get(String(req.query.val_id ?? ''));
    if (!s?.result) {
      res.json({ status: 'INVALID_TRANSACTION' });
      return;
    }
    const answer = describe(s);
    s.result.validatedOnce = true;
    res.json(answer);
  });

  // 5. Look up by our tran_id
  app.get('/validator/api/merchantTransIDvalidationAPI.php', (req, res) => {
    if (!credentialsOk(req.query)) {
      res.json({ APIConnect: 'INVALID_REQUEST' });
      return;
    }
    const found = [...sessions.values()].filter(
      (s) => s.tranId === req.query.tran_id && s.result?.status === 'VALID',
    );
    res.json({ APIConnect: 'DONE', no_of_trans_found: found.length, element: found.map(describe) });
  });

  return http.createServer(app);
};

// Run directly: npm run fake:sslcommerz
if (
  process.argv[1]?.endsWith('fakeSslcommerz.ts') ||
  process.argv[1]?.endsWith('fakeSslcommerz.js')
) {
  if (process.env.NODE_ENV === 'production') {
    console.error('The fake gateway must never run in production.');
    process.exit(1);
  }
  const port = Number(process.env.FAKE_SSLCOMMERZ_PORT ?? 5050);
  createFakeGateway().listen(port, () => {
    console.info(
      `Fake SSLCommerz on http://localhost:${port}  (store id/password: ${STORE_ID}/${STORE_PASSWORD})`,
    );
  });
}
