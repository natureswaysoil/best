const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');

require('ts-node').register({
  transpileOnly: true,
  compilerOptions: { module: 'CommonJS', moduleResolution: 'node', jsx: 'react-jsx' },
});

const auth = require('../../lib/packingAuth.ts');
const sessionHandler = require('../../pages/api/packing-session.ts').default;
const Module = require('node:module');
let stripeFactory = () => { throw new Error('Unexpected Stripe access'); };
const originalLoad = Module._load;
let queueHandler;
try {
  Module._load = function load(name, parent, main) {
    if (name === 'stripe') return class FakeStripe { constructor() { return stripeFactory(); } };
    return originalLoad.call(this, name, parent, main);
  };
  queueHandler = require('../../pages/api/print-queue.ts').default;
} finally {
  Module._load = originalLoad;
}
const envNames = ['PRINT_QUEUE_SECRET', 'PRINT_SLIP_TOKEN', 'NODE_ENV', 'NEXT_PUBLIC_SITE_URL', 'STRIPE_SECRET_KEY'];
let savedEnv;
beforeEach(() => {
  savedEnv = envNames.map(name => [name, process.env[name]]);
  process.env.PRINT_QUEUE_SECRET = 'queue-access-key-for-tests-only\r\n';
  process.env.PRINT_SLIP_TOKEN = 'slip-access-key-for-tests-only\r\n';
  process.env.NEXT_PUBLIC_SITE_URL = 'https://www.natureswaysoil.com\r\n';
  process.env.STRIPE_SECRET_KEY = 'sk_test_not_a_real_stripe_key';
  process.env.NODE_ENV = 'production';
  stripeFactory = () => { throw new Error('Unexpected Stripe access'); };
});
afterEach(() => {
  for (const [name, value] of savedEnv) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

function response() {
  const headers = {};
  return {
    headers,
    statusCode: 200,
    body: undefined,
    setHeader(name, value) { headers[name.toLowerCase()] = value; return this; },
    getHeader(name) { return headers[name.toLowerCase()]; },
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
    send(value) { this.body = value; return this; },
    end(value) { this.body = value; return this; },
    redirect(code, location) { this.statusCode = code; headers.location = location; return this; },
  };
}

function request(extra = {}) {
  return { method: 'GET', headers: { host: 'www.natureswaysoil.com' }, query: {}, cookies: {}, ...extra };
}

function cookieRequest(value) {
  return request({ headers: { host: 'www.natureswaysoil.com', cookie: `${auth.PACKING_COOKIE}=${value}` } });
}

test('packing access fails closed without configured keys, even for previously valid cookies', () => {
  const session = auth.createPackingSessionValue();
  delete process.env.PRINT_QUEUE_SECRET;
  delete process.env.PRINT_SLIP_TOKEN;
  assert.equal(auth.isPackingKey(''), false);
  assert.equal(auth.isPackingKey(undefined), false);
  assert.equal(auth.hasPackingAccess(request()), false);
  assert.equal(auth.hasPackingSession(cookieRequest(session)), false);
  assert.throws(() => auth.createPackingSessionValue(), /not configured/);
});

test('legacy emailed keys survive CRLF cleanup, but wrong, empty, and repeated query values do not authenticate', () => {
  assert.equal(auth.isPackingKey('slip-access-key-for-tests-only'), true);
  assert.equal(auth.isPackingKey('slip-access-key-for-tests-only\r\n'), true);
  assert.equal(auth.isPackingKey('queue-access-key-for-tests-only'), true);
  for (const value of ['', '   ', 'wrong', ['slip-access-key-for-tests-only'], 'x'.repeat(2049)]) {
    assert.equal(auth.isPackingKey(value), false);
  }
});

test('session signatures reject tampering, expired cookies, and later key rotation', () => {
  const now = Date.now();
  const session = auth.createPackingSessionValue(now);
  assert.equal(auth.hasPackingSession(cookieRequest(session), now), true);
  const tampered = session.slice(0, -1) + (session.endsWith('a') ? 'b' : 'a');
  assert.equal(auth.hasPackingSession(cookieRequest(tampered), now), false);
  assert.equal(auth.hasPackingSession(cookieRequest(session), now + 30 * 24 * 60 * 60 * 1000), false);
  process.env.PRINT_QUEUE_SECRET = 'rotated-test-key';
  assert.equal(auth.hasPackingSession(cookieRequest(session), now), false);
});

test('invitation and browser-session credentials cannot be exchanged across their scopes', () => {
  const now = Date.now();
  const invitation = auth.createPackingInvitation(now);
  const session = auth.createPackingSessionValue(now);
  assert.equal(auth.isPackingInvitation(invitation, now), true);
  assert.equal(auth.isPackingInvitation(invitation, now + 7 * 24 * 60 * 60 * 1000), false);
  assert.equal(auth.isPackingInvitation(session, now), false);
  assert.equal(auth.hasPackingSession(cookieRequest(invitation), now), false);
  assert.equal(auth.isPackingKey(invitation), false);
});

test('malformed and oversized cookie inputs do not throw or authenticate', () => {
  for (const value of ['%ZZ', 'v1.invalid.value.signature', 'x'.repeat(1000), '']) {
    assert.equal(auth.hasPackingSession(cookieRequest(value)), false);
  }
});

test('unauthenticated station props contain no credentials or order data', async () => {
  const res = response();
  const result = await auth.getPackingStationAccess({ req: request(), res, query: {} });
  assert.deepEqual(result, { props: { authorized: false } });
  assert.match(res.headers['cache-control'], /private.*no-store/);
  assert.equal(res.headers['referrer-policy'], 'no-referrer');
  assert.match(res.headers['x-robots-tag'], /noindex/);
  assert.equal(res.headers['x-frame-options'], 'SAMEORIGIN');
  assert.equal(res.headers['content-security-policy'], "frame-ancestors 'self'");
  assert.equal(res.headers['set-cookie'], undefined);
});

test('valid invitation bootstraps a private cookie then redirects to a clean station URL', async () => {
  const invitation = auth.createPackingInvitation();
  const res = response();
  const result = await auth.getPackingStationAccess({ req: request(), res, query: { invite: invitation } });
  assert.deepEqual(result, { redirect: { destination: '/admin/packing-station', permanent: false } });
  const cookies = res.headers['set-cookie'];
  assert.equal(cookies.length, 1);
  assert.match(cookies[0], /^nws_packing_session=v1\./);
  assert.match(cookies[0], /HttpOnly/);
  assert.match(cookies[0], /Secure/);
  assert.match(cookies[0], /SameSite=Lax/);
  assert.doesNotMatch(cookies[0], /access-key-for-tests/);
  assert.doesNotMatch(JSON.stringify(result), /invite|access-key-for-tests/);
});

test('invalid invitation redirects cleanly without signing in', async () => {
  const res = response();
  const result = await auth.getPackingStationAccess({ req: request(), res, query: { invite: 'untrusted' } });
  assert.deepEqual(result, { redirect: { destination: '/admin/packing-station?access=invalid', permanent: false } });
  assert.equal(res.headers['set-cookie'], undefined);
});

test('legacy slip access establishes a session, while an anonymous slip request stays unauthenticated', () => {
  const anonymous = response();
  assert.equal(auth.authorizePackingSlip(request(), anonymous), false);
  assert.equal(anonymous.headers['set-cookie'], undefined);
  const authenticated = response();
  assert.equal(auth.authorizePackingSlip(request({ query: { token: 'slip-access-key-for-tests-only\r\n' } }), authenticated), true);
  assert.match(authenticated.headers['set-cookie'][0], /HttpOnly/);
});

test('packing-session accepts only same-origin POST and never sends keys back to the page', () => {
  const invalidMethod = response();
  sessionHandler(request(), invalidMethod);
  assert.equal(invalidMethod.statusCode, 405);
  const crossSite = response();
  sessionHandler(request({ method: 'POST', headers: { host: 'www.natureswaysoil.com', origin: 'https://untrusted.example', 'sec-fetch-site': 'cross-site' }, body: { token: 'slip-access-key-for-tests-only' } }), crossSite);
  assert.equal(crossSite.statusCode, 403);
  assert.equal(crossSite.headers['set-cookie'], undefined);
  const success = response();
  sessionHandler(request({ method: 'POST', headers: { host: 'www.natureswaysoil.com', origin: 'https://www.natureswaysoil.com' }, body: { token: 'slip-access-key-for-tests-only' } }), success);
  assert.equal(success.statusCode, 303);
  assert.equal(success.headers.location, '/admin/packing-station');
  assert.match(success.headers['set-cookie'][0], /HttpOnly/);
  assert.equal(success.body, undefined);
});

test('wrong login does not create a session and logout expires the cookie', () => {
  const denied = response();
  sessionHandler(request({ method: 'POST', body: { token: 'incorrect' } }), denied);
  assert.equal(denied.statusCode, 303);
  assert.equal(denied.headers.location, '/admin/packing-station?access=invalid');
  assert.equal(denied.headers['set-cookie'], undefined);
  const loggedOut = response();
  sessionHandler(request({ method: 'POST', query: { action: 'logout' } }), loggedOut);
  assert.equal(loggedOut.statusCode, 303);
  assert.match(loggedOut.headers['set-cookie'][0], /Max-Age=0;/);
});

test('generated links contain no CRLF and invitation links do not disclose permanent keys', () => {
  const slip = new URL(auth.getPackingSlipUrl('payment', 'pi_example'));
  assert.equal(slip.origin, 'https://www.natureswaysoil.com');
  assert.equal(slip.pathname, '/api/packing-slip/payment/pi_example');
  assert.equal(slip.searchParams.get('token'), 'slip-access-key-for-tests-only');
  assert.equal(slip.searchParams.has('auto'), false);
  assert.doesNotMatch(slip.href, /%0d|%0a/i);
  const invitation = new URL(auth.packingStationUrl());
  assert.equal(invitation.pathname, '/admin/packing-station');
  assert.equal(auth.isPackingInvitation(invitation.searchParams.get('invite')), true);
  assert.doesNotMatch(invitation.href, /access-key-for-tests|token=|secret=/);
});

function paidSession(extra = {}) {
  return {
    id: 'cs_cart', payment_intent: 'pi_cart', created: 200, status: 'complete', payment_status: 'paid',
    amount_total: 5098, metadata: { source: 'website-cart', product_id: 'CART', quantity: '2' },
    customer_details: { name: 'Example Customer', email: 'customer@example.test' },
    line_items: { data: [
      { id: 'li_charcoal', description: 'Horticultural Activated Charcoal – 4 Quarts', quantity: 1, amount_subtotal: 2999, amount_total: 2549, price: { product: 'prod_charcoal' } },
      { id: 'li_compost', description: 'Enhanced Living Compost with Fermented Duckweed – 10 lb', quantity: 1, amount_subtotal: 2999, amount_total: 2549, price: { product: 'prod_compost' } },
    ] },
    ...extra,
  };
}

function paidPayment(extra = {}) {
  return {
    id: 'pi_single', created: 100, status: 'succeeded', currency: 'usd', amount: 2999, amount_received: 2999,
    metadata: { product_id: 'NWS_002', product_name: 'Horticultural Activated Charcoal', size_name: '4 Quarts', sku: 'NWS-4q-ABC', quantity: '1' },
    ...extra,
  };
}

function stripeLists(sessions, payments) {
  return {
    checkout: { sessions: { list: async () => ({ data: sessions, has_more: false }) } },
    paymentIntents: { list: async () => ({ data: payments, has_more: false }) },
  };
}

test('print queue denies anonymous requests and invalid methods before touching Stripe', async () => {
  const anonymous = response();
  await queueHandler(request({ query: { browser: '1' } }), anonymous);
  assert.equal(anonymous.statusCode, 401);
  assert.match(anonymous.headers['cache-control'], /no-store/);
  assert.equal(anonymous.body.orders, undefined);
  const invalidMethod = response();
  await queueHandler(request({ method: 'POST' }), invalidMethod);
  assert.equal(invalidMethod.statusCode, 405);
});

test('print queue reports missing provider configuration instead of pretending there are no orders', async () => {
  delete process.env.STRIPE_SECRET_KEY;
  const res = response();
  await queueHandler(cookieRequest(auth.createPackingSessionValue()), res);
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.orders, undefined);
});

test('browser queue exposes one named paid order per payment and no reusable keys', async () => {
  stripeFactory = () => stripeLists([
    paidSession(),
    paidSession({ id: 'cs_unpaid', payment_intent: 'pi_unpaid', payment_status: 'unpaid' }),
    paidSession({ id: 'cs_other', payment_intent: 'pi_other', metadata: { product_id: 'OTHER_APP' } }),
  ], [
    paidPayment(),
    paidPayment({ id: 'pi_cart', created: 200, amount_received: 5098, metadata: { source: 'website-cart', product_id: 'CART' } }),
    paidPayment({ id: 'pi_failed', status: 'requires_payment_method' }),
    paidPayment({ id: 'pi_other', metadata: { product_id: 'OTHER_APP' } }),
  ]);
  const req = cookieRequest(auth.createPackingSessionValue());
  req.query = { browser: '1', limit: '50' };
  const res = response();
  await queueHandler(req, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.orders.map(order => order.paymentIntentId), ['pi_cart', 'pi_single']);
  assert.equal(res.body.orders[0].sessionId, 'cs_cart');
  assert.equal(res.body.orders[0].amountTotal, 50.98);
  assert.match(res.body.orders[0].productName, /Horticultural Activated Charcoal/);
  assert.match(res.body.orders[0].productName, /Enhanced Living Compost/);
  assert.match(res.body.orders[0].productName, /4 Quarts/);
  assert.match(res.body.orders[0].productName, /10 lb/);
  assert.equal(res.body.orders[0].printableUrl, '/api/packing-slip/cs_cart');
  assert.equal(res.body.orders[1].printableUrl, '/api/packing-slip/payment/pi_single');
  assert.ok(Number.isFinite(Date.parse(res.body.checkedAt)));
  assert.doesNotMatch(JSON.stringify(res.body), /access-key-for-tests|token=|secret=|auto=1/);
});

test('legacy printer agents retain authenticated absolute slip links and opt-in auto printing', async () => {
  stripeFactory = () => stripeLists([], [paidPayment()]);
  const res = response();
  await queueHandler(request({ query: { secret: 'queue-access-key-for-tests-only\r\n', limit: '1' } }), res);
  assert.equal(res.statusCode, 200);
  const url = new URL(res.body.orders[0].printableUrl);
  assert.equal(url.origin, 'https://www.natureswaysoil.com');
  assert.equal(url.searchParams.get('token'), 'slip-access-key-for-tests-only');
  assert.equal(url.searchParams.get('auto'), '1');
  assert.equal(res.body.orders[0].sessionId, 'pi_single');
});

test('queue scans past unpaid and unrelated payments to find older website orders', async () => {
  const paymentArgs = [];
  stripeFactory = () => ({
    checkout: { sessions: { list: async () => ({ data: [], has_more: false }) } },
    paymentIntents: { list: async (args) => {
      paymentArgs.push(args);
      return args.starting_after
        ? { data: [paidPayment()], has_more: false }
        : { data: [paidPayment({ id: 'pi_unrelated', metadata: { product_id: 'OTHER_APP' } }), paidPayment({ id: 'pi_unpaid', status: 'requires_payment_method' })], has_more: true };
    } },
  });
  const res = response();
  const req = cookieRequest(auth.createPackingSessionValue());
  req.query = { limit: '1' };
  await queueHandler(req, res);
  assert.equal(res.statusCode, 200);
  assert.equal(paymentArgs.length, 2);
  assert.equal(paymentArgs[1].starting_after, 'pi_unpaid');
  assert.deepEqual(res.body.orders.map(order => order.paymentIntentId), ['pi_single']);
});

test('provider failures are visible to the browser without exposing provider error details', async () => {
  stripeFactory = () => ({
    checkout: { sessions: { list: async () => { throw new Error('secret-key and customer@example.test must stay private'); } } },
    paymentIntents: { list: async () => ({ data: [], has_more: false }) },
  });
  const res = response();
  const messages = [];
  const originalError = console.error;
  console.error = (...args) => messages.push(args.join(' '));
  try {
    await queueHandler(cookieRequest(auth.createPackingSessionValue()), res);
  } finally {
    console.error = originalError;
  }
  assert.equal(res.statusCode, 502);
  assert.equal(res.body.orders, undefined);
  assert.doesNotMatch(JSON.stringify({ response: res.body, logs: messages }), /secret-key|customer@example/);
});
