// server/src/modules/payment/sslcommerz.client.test.ts
// Talks to the fake gateway (scripts/fakeSslcommerz.ts) over real HTTP. Run: npm test
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';

import '../../test/env'; // must come before anything that reads config
import { config } from '../../config';
import { createFakeGateway } from '../../scripts/fakeSslcommerz';
import { checkValidation } from './payment.rules';
import * as client from './sslcommerz.client';

let server: ReturnType<typeof createFakeGateway>;
/** config is read-only in the app; tests point it at the fake gateway */
const setBaseUrl = (url: string) => ((config.sslcommerz as { baseUrl: string }).baseUrl = url);

const params = (tranId: string, amount = 1500) => ({
  tranId,
  amount,
  successUrl: 'http://shop.test/success',
  failUrl: 'http://shop.test/fail',
  cancelUrl: 'http://shop.test/cancel',
  ipnUrl: '', // no IPN in this test
  orderNumber: tranId.replace(/-\d+$/, ''),
  customer: {
    name: 'Nadia',
    email: 'n@test.com',
    phone: '01712345678',
    address: 'House 1',
    city: 'Dhaka',
    postcode: '0000',
  },
  shipping: { name: 'Nadia', address: 'House 1, Dhanmondi', city: 'Dhaka', postcode: '0000' },
  product: { name: 'The Column Dress', category: 'Clothing', itemCount: 1 },
});

/** Press a button on the fake payment page; returns the fields it posts back to the shop */
const press = async (gatewayUrl: string, action: string) => {
  const html = await (await fetch(`${gatewayUrl}/${action}`, { method: 'POST' })).text();
  const action_ = /action="([^"]+)"/.exec(html)?.[1];
  const fields = Object.fromEntries(
    [...html.matchAll(/name="([^"]+)" value="([^"]*)"/g)].map((m) => [m[1], m[2]]),
  );
  return { postedTo: action_, fields };
};

before(async () => {
  server = createFakeGateway();
  await new Promise<void>((resolve) => server.listen(0, resolve));
  setBaseUrl(`http://127.0.0.1:${(server.address() as AddressInfo).port}`);
});
after(() => server.close());

describe('SSLCommerz client (against the fake gateway)', () => {
  it('sends the right fields when starting a session', () => {
    const f = client.toInitFields(params('RV-261218-AAAA-1'));
    assert.equal(f.store_id, 'fake');
    assert.equal(f.total_amount, '1500.00');
    assert.equal(f.currency, 'BDT');
    assert.equal(f.tran_id, 'RV-261218-AAAA-1');
    assert.equal(f.value_a, 'RV-261218-AAAA');
    assert.equal(f.product_profile, 'physical-goods');
  });

  it('pays: session → customer pays → validation says VALID, then VALIDATED', async () => {
    const { gatewayUrl, sessionKey } = await client.initSession(params('RV-261218-BBBB-1'));
    assert.match(gatewayUrl, /\/pay\//);
    assert.ok(sessionKey);

    const { postedTo, fields } = await press(gatewayUrl, 'success');
    assert.equal(postedTo, 'http://shop.test/success');
    assert.equal(fields.status, 'VALID');

    const first = await client.validate(fields.val_id);
    assert.equal(first.status, 'VALID');
    assert.deepEqual(checkValidation({ tranId: 'RV-261218-BBBB-1', amount: 1500 }, first), {
      ok: true,
    });
    assert.equal((await client.validate(fields.val_id)).status, 'VALIDATED');

    const found = await client.findByTranId('RV-261218-BBBB-1');
    assert.equal(found.length, 1);
  });

  it('a short payment is caught by the amount check', async () => {
    const { gatewayUrl } = await client.initSession(params('RV-261218-CCCC-1', 2000));
    const { fields } = await press(gatewayUrl, 'wrong-amount');
    const result = await client.validate(fields.val_id);
    assert.equal(checkValidation({ tranId: 'RV-261218-CCCC-1', amount: 2000 }, result).ok, false);
  });

  it('fail and cancel go to their own URLs, with no val_id', async () => {
    const s1 = await client.initSession(params('RV-261218-DDDD-1'));
    const failed = await press(s1.gatewayUrl, 'fail');
    assert.equal(failed.postedTo, 'http://shop.test/fail');
    assert.equal(failed.fields.val_id, '');
    const s2 = await client.initSession(params('RV-261218-DDDD-2'));
    assert.equal((await press(s2.gatewayUrl, 'cancel')).postedTo, 'http://shop.test/cancel');
    assert.deepEqual(await client.findByTranId('RV-261218-DDDD-1'), []);
  });

  it('a made-up val_id is INVALID_TRANSACTION', async () => {
    assert.equal((await client.validate('FORGED123')).status, 'INVALID_TRANSACTION');
  });

  it('an unreachable gateway becomes a friendly 502', async () => {
    const realBase = config.sslcommerz.baseUrl;
    setBaseUrl('http://127.0.0.1:1');
    await assert.rejects(
      client.initSession(params('RV-261218-EEEE-1')),
      (e: { statusCode?: number; code?: string }) => {
        assert.equal(e.statusCode, 502);
        assert.equal(e.code, 'GATEWAY_ERROR');
        return true;
      },
    );
    setBaseUrl(realBase);
  });
});
