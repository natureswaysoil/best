import type Stripe from 'stripe';
import { getPackingSlipUrl } from './packingAuth';
import { normalizePackingLineItem, packingOrderFromPaymentIntent } from './packingOrder';

export type PackingQueueRow = {
  sessionId: string;
  paymentIntentId: string | null;
  created: number;
  customerName: string | null;
  customerEmail: string | null;
  productName: string;
  sizeName: string;
  sku: string;
  quantity: number;
  amountTotal: number;
  printableUrl: string;
};

/** The Stripe account can also contain payments for the owner's other businesses. */
export function isWebsitePackingOrder(metadata: Stripe.Metadata | null | undefined): boolean {
  if (!metadata) return false;
  const source = (metadata.source || '').trim().toLowerCase();
  const productId = metadata.productId || metadata.product_id || '';
  return ['natureswaysoil.com', 'www.natureswaysoil.com', 'website-cart'].includes(source)
    || /^NWS_[A-Za-z0-9_]+$/.test(productId);
}

export function packingQueueLimit(value: unknown): number {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return 20;
  return Math.max(1, Math.min(50, Number(value)));
}

function slipUrl(type: 'session' | 'payment', id: string, browser: boolean): string {
  if (browser) return `/api/packing-slip/${type === 'payment' ? 'payment/' : ''}${encodeURIComponent(id)}`;
  return getPackingSlipUrl(type, id, true);
}

export function sessionPackingQueueRow(session: Stripe.Checkout.Session, browser: boolean): PackingQueueRow {
  const metadata = session.metadata || {};
  const items = (session.line_items?.data || []).map(item => normalizePackingLineItem(item, metadata))
    .filter(item => !item.isShipping);
  const description = items.map(item => `${item.quantity} × ${item.productName}${item.sizeName ? ` — ${item.sizeName}` : ''}`).join('; ');
  const paymentIntentId = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id || null;
  return {
    sessionId: session.id,
    paymentIntentId,
    created: session.created,
    customerName: session.shipping_details?.name || session.customer_details?.name || null,
    customerEmail: session.customer_details?.email || session.customer_email || null,
    productName: description || metadata.productName || metadata.product_name || 'Open packing slip for item details',
    sizeName: items.length === 1 ? items[0].sizeName : '',
    sku: items.map(item => item.sku).filter(Boolean).join(', '),
    quantity: Number(metadata.quantity) || items.reduce((sum, item) => sum + item.quantity, 0) || 1,
    amountTotal: (session.amount_total || 0) / 100,
    printableUrl: slipUrl('session', session.id, browser),
  };
}

export function paymentPackingQueueRow(pi: Stripe.PaymentIntent, browser: boolean): PackingQueueRow {
  const order = packingOrderFromPaymentIntent(pi);
  const items = order.items.filter(item => !item.isShipping);
  const cart = pi.metadata.product_id === 'CART' || pi.metadata.source === 'website-cart';
  return {
    sessionId: pi.id,
    paymentIntentId: pi.id,
    created: pi.created,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    productName: cart ? 'Cart order — open packing slip for individual products'
      : items.map(item => `${item.quantity} × ${item.productName}${item.sizeName ? ` — ${item.sizeName}` : ''}`).join('; '),
    sizeName: items.length === 1 ? items[0].sizeName : '',
    sku: items.map(item => item.sku).filter(Boolean).join(', '),
    quantity: items.reduce((sum, item) => sum + item.quantity, 0),
    amountTotal: order.total / 100,
    printableUrl: slipUrl('payment', pi.id, browser),
  };
}

/** Prefer a Checkout Session, and never alert twice for its PaymentIntent. */
export function mergePackingQueueRows(sessions: PackingQueueRow[], payments: PackingQueueRow[], limit: number): PackingQueueRow[] {
  const unique = new Map<string, PackingQueueRow>();
  for (const row of [...sessions, ...payments]) {
    const key = row.paymentIntentId || row.sessionId;
    if (!unique.has(key)) unique.set(key, row);
  }
  return Array.from(unique.values()).sort((a, b) => b.created - a.created).slice(0, limit);
}

/** Scan past abandoned/non-website payments instead of filtering just the latest 20. */
export async function loadPackingQueue(stripe: Stripe, limit: number, browser: boolean): Promise<PackingQueueRow[]> {
  const sessionRows: PackingQueueRow[] = [];
  const paymentRows: PackingQueueRow[] = [];
  await Promise.all([
    (async () => {
      let startingAfter: string | undefined;
      for (let pageNumber = 0; pageNumber < 5; pageNumber += 1) {
        const page = await stripe.checkout.sessions.list({
          status: 'complete', limit: 100, expand: ['data.line_items'],
          ...(startingAfter ? { starting_after: startingAfter } : {}),
        });
        sessionRows.push(...page.data
          .filter(session => session.payment_status === 'paid' && isWebsitePackingOrder(session.metadata))
          .map(session => sessionPackingQueueRow(session, browser)));
        if (sessionRows.length >= limit || !page.has_more) break;
        const next = page.data[page.data.length - 1]?.id;
        if (!next || next === startingAfter) throw new Error('Incomplete order pagination');
        startingAfter = next;
      }
    })(),
    (async () => {
      let startingAfter: string | undefined;
      for (let pageNumber = 0; pageNumber < 5; pageNumber += 1) {
        const page = await stripe.paymentIntents.list({ limit: 100, ...(startingAfter ? { starting_after: startingAfter } : {}) });
        paymentRows.push(...page.data
          .filter(pi => pi.status === 'succeeded' && isWebsitePackingOrder(pi.metadata))
          .map(pi => paymentPackingQueueRow(pi, browser)));
        if (paymentRows.length >= limit || !page.has_more) break;
        const next = page.data[page.data.length - 1]?.id;
        if (!next || next === startingAfter) throw new Error('Incomplete payment pagination');
        startingAfter = next;
      }
    })(),
  ]);
  return mergePackingQueueRows(sessionRows, paymentRows, limit);
}
