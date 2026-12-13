const assert = require('node:assert/strict');
const test = require('node:test');
require('ts-node').register({
  transpileOnly: true,
  compilerOptions: { module: 'CommonJS', moduleResolution: 'node' },
});
const {
  normalizePackingLineItem, listPackingSessionItems, packingOrderFromSession,
  packingOrderFromPaymentIntent, loadPackingOrder,
} = require('../../lib/packingOrder.ts');
const { renderPackingSlip } = require('../../lib/packingSlipHtml.ts');

const cartMetadata = {
  product_id: 'CART', product_name: 'Multi-item order: 1x NWS_002, 1x NWS_013',
  sku: 'NWS-4q-ABC,WK-558E-QZUL', size_name: 'See packing slip', quantity: '2',
};
const line = (id, productId, sku, size, description, extra = {}) => ({
  id, object: 'item', description, quantity: 1, amount_subtotal: 2999,
  amount_total: 2549, amount_discount: 450, amount_tax: 0,
  price: { product: { object: 'product', id: `prod_${id}`, name: description,
    metadata: { productId, sku, sizeName: size } } }, ...extra,
});
const charcoal = line('li_charcoal', 'NWS_002', 'NWS-4q-ABC', '4 Quarts', 'Horticultural Activated Charcoal - 4 Quarts – 4 Quarts');
const compost = line('li_compost', 'NWS_013', 'WK-558E-QZUL', '10 lb', 'Enhanced Living Compost with Fermented Duckweed – 10 lb');
const session = (extra = {}) => ({
  id: 'cs_test_cart', payment_intent: 'pi_test_cart', created: 1796806800,
  payment_status: 'paid', currency: 'usd', metadata: cartMetadata,
  amount_subtotal: 5998, amount_total: 5098,
  total_details: { amount_discount: 900, amount_shipping: 0, amount_tax: 0 },
  customer_details: { name: 'Test Customer', email: 'test@example.com' },
  shipping_details: { name: 'Test Customer', address: { line1: 'Test street', city: 'Test city', state: 'NC', postal_code: '00000', country: 'US' } },
  ...extra,
});
const listClient = (items) => ({ checkout: { sessions: { listLineItems: async () => ({ data: items, has_more: false }) } } });

test('cart slip resolves two independent product names, sizes, SKUs, discount and total', async () => {
  const order = await packingOrderFromSession(listClient([charcoal, compost]), session());
  assert.equal(order.items.length, 2);
  assert.deepEqual(order.items.map(({ sku, sizeName }) => ({ sku, sizeName })), [
    { sku: 'NWS-4q-ABC', sizeName: '4 Quarts' }, { sku: 'WK-558E-QZUL', sizeName: '10 lb' },
  ]);
  assert.match(order.items[0].productName, /Horticultural Activated Charcoal/);
  assert.match(order.items[1].productName, /Enhanced Living Compost/);
  assert.equal(order.subtotal, 5998);
  assert.equal(order.discount, 900);
  assert.equal(order.total, 5098);
  assert.deepEqual(order.warnings, []);
  const html = renderPackingSlip(order);
  assert.equal((html.match(/<tbody>[\s\S]*?<\/tbody>/)[0].match(/<tr>/g) || []).length, 2);
  assert.match(html, /\$50\.98/);
  assert.doesNotMatch(html, /NWS-4q-ABC,WK-558E-QZUL|See packing slip|Multi-item order/);
});

test('PaymentIntent cart lookup uses its Checkout Session and paginates every line item', async () => {
  const calls = [];
  const stripe = {
    paymentIntents: { retrieve: async (id) => { assert.equal(id, 'pi_test_cart'); return { id }; } },
    checkout: { sessions: {
      list: async (options) => { assert.deepEqual(options, { payment_intent: 'pi_test_cart', limit: 1 }); return { data: [session()] }; },
      listLineItems: async (id, options) => {
        assert.equal(id, 'cs_test_cart');
        assert.deepEqual(options.expand, ['data.price.product']);
        calls.push(options.starting_after);
        return options.starting_after ? { data: [compost], has_more: false } : { data: [charcoal], has_more: true };
      },
    } },
  };
  const order = await loadPackingOrder(stripe, { type: 'payment', id: 'pi_test_cart' });
  assert.deepEqual(calls, [undefined, 'li_charcoal']);
  assert.equal(order.items.length, 2);
  assert.equal(order.sessionId, 'cs_test_cart');
  assert.equal(order.paymentIntentId, 'pi_test_cart');
});

test('pagination fails visibly when Stripe claims more items but gives no cursor', async () => {
  const stripe = { checkout: { sessions: { listLineItems: async () => ({ data: [], has_more: true }) } } };
  await assert.rejects(listPackingSessionItems(stripe, session()), /Incomplete Stripe line-item pagination/);
});

test('legacy product codes resolve only unambiguous catalog variants', () => {
  const activatedCharcoal = normalizePackingLineItem({ description: 'NWS_002', quantity: 1, amount_subtotal: 2999 }, cartMetadata);
  assert.match(activatedCharcoal.productName, /Activated Charcoal/);
  assert.equal(activatedCharcoal.sizeName, '4 Quarts');
  assert.equal(activatedCharcoal.sku, 'NWS-4q-ABC');
  const livingCompost = normalizePackingLineItem({ description: 'NWS_013', quantity: 1, amount_subtotal: 2999 }, cartMetadata);
  assert.match(livingCompost.productName, /Enhanced Living Compost/);
  assert.equal(livingCompost.sizeName, '10 lb');
  const ambiguous = normalizePackingLineItem({ description: 'NWS_012', quantity: 1, amount_subtotal: 2999 }, cartMetadata);
  assert.equal(ambiguous.sizeName, '');
  assert.equal(ambiguous.sku, 'NWS_012');
});

test('cart aggregate metadata is never falsely attached to an unidentified item', () => {
  const item = normalizePackingLineItem({ description: 'Unidentified product', quantity: 3, amount_subtotal: 6000 }, cartMetadata);
  assert.equal(item.productName, 'Unidentified product');
  assert.equal(item.sku, '');
  assert.equal(item.sizeName, '');
  assert.equal(item.quantity, 3);
});

test('legacy shipping line is removed from merchandise subtotal and counted exactly once', async () => {
  const shipping = line('li_ship', 'shipping', 'shipping', 'ground', 'Shipping (ground)', {
    amount_subtotal: 995, amount_total: 995, amount_discount: 0,
  });
  const order = await packingOrderFromSession(listClient([charcoal, shipping]), session({
    amount_subtotal: 3994, amount_total: 3544,
    total_details: { amount_discount: 450, amount_shipping: 0, amount_tax: 0 },
  }));
  assert.equal(order.subtotal, 2999);
  assert.equal(order.shipping, 995);
  assert.equal(order.subtotal - order.discount + order.shipping + order.tax, order.total);
  assert.equal(order.items.filter((item) => !item.isShipping).length, 1);
  assert.doesNotMatch(renderPackingSlip(order), /Shipping \(ground\)/);
});

test('separate Stripe shipping rate and tax reconcile with the discounted product subtotal', async () => {
  const order = await packingOrderFromSession(listClient([charcoal]), session({
    amount_subtotal: 2999, amount_total: 3792,
    total_details: { amount_discount: 450, amount_shipping: 995, amount_tax: 248 },
  }));
  assert.equal(order.subtotal, 2999);
  assert.equal(order.discount, 450);
  assert.equal(order.shipping, 995);
  assert.equal(order.tax, 248);
  assert.equal(order.total, 3792);
  assert.deepEqual(order.warnings, []);
});

test('direct PaymentIntent retains one recorded product without needing a Checkout Session', async () => {
  const pi = {
    id: 'pi_direct', created: 1796806800, currency: 'usd', status: 'succeeded', amount: 3544, amount_received: 3544,
    metadata: { product_id: 'NWS_002', product_name: 'Horticultural Activated Charcoal', size_name: '4 Quarts', sku: 'NWS-4q-ABC',
      quantity: '1', subtotal_cents: '2999', discount_cents: '450', shipping_cents: '995', tax_cents: '0' },
  };
  const stripe = { paymentIntents: { retrieve: async () => pi }, checkout: { sessions: { list: async () => ({ data: [] }) } } };
  const order = await loadPackingOrder(stripe, { type: 'payment', id: pi.id });
  assert.equal(order.items[0].sku, 'NWS-4q-ABC');
  assert.equal(order.items[0].quantity, 1);
  assert.equal(order.shipping, 995);
  assert.equal(order.total, 3544);
  assert.deepEqual(order.warnings, []);
});

test('cart-only PaymentIntent without Session shows a verification warning instead of guessing items', () => {
  const order = packingOrderFromPaymentIntent({ id: 'pi_missing_session', status: 'succeeded', currency: 'usd',
    created: 1796806800, amount: 5098, amount_received: 5098, metadata: cartMetadata });
  assert.match(order.warnings.join(' '), /no Checkout Session/);
  assert.match(order.items[0].productName, /Cart item details unavailable/);
  assert.equal(order.items[0].sku, '');
  assert.equal(order.items[0].sizeName, '');
  assert.equal(order.total, 5098);
});

test('embedded slip is safely escaped, marks readiness and never auto-prints or shows navigation', async () => {
  const order = await packingOrderFromSession(listClient([charcoal]), session());
  order.customerName = '<script>alert(1)</script>';
  order.items[0].productName = '<img src=x onerror=alert(2)>';
  const html = renderPackingSlip(order, { embed: true, autoPrint: true });
  assert.match(html, /data-packing-slip-ready="true"/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(html, /<script>|<img|<nav|onclick=|setTimeout/);
  const manual = renderPackingSlip(order);
  assert.match(manual, /Open Packing Station/);
  assert.doesNotMatch(manual, /setTimeout/);
  assert.match(renderPackingSlip(order, { autoPrint: true }), /setTimeout\(\(\)=>print\(\),500\)/);
});
