import type Stripe from 'stripe';
import { allProducts } from '../data/products';

/** Monetary values in the packing model are integer cents from Stripe. */
export type PackingOrderItem = {
  productName: string;
  sizeName: string;
  sku: string;
  quantity: number;
  amountSubtotal: number;
  amountTotal: number;
  isShipping: boolean;
};

export type PackingOrder = {
  id: string;
  paymentIntentId: string;
  sessionId?: string;
  created: number;
  status: string;
  currency: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Stripe.Address | null;
  items: PackingOrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  warnings: string[];
};

type Metadata = Record<string, string>;
const text = (value: unknown): string => typeof value === 'string' ? value.trim() : '';
const cents = (value: unknown, fallback = 0): number => {
  if (value === null || value === undefined || value === '') return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number) : fallback;
};
const quantity = (value: unknown): number => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.max(1, Math.floor(number)) : 1;
};

function isCart(metadata: Metadata): boolean {
  return metadata.product_id === 'CART' || metadata.productId === 'CART'
    || metadata.source === 'website-cart' || /^Multi-item order:/i.test(metadata.product_name || '')
    || (metadata.sku || '').includes(',');
}

function usefulSize(value: unknown): string {
  const size = text(value);
  return /^see packing slip$/i.test(size) ? '' : size;
}

function removeSizeSuffix(name: string, size: string): string {
  if (!size) return name;
  for (const separator of [' – ', ' — ', ' - ']) {
    if (name.toLowerCase().endsWith((separator + size).toLowerCase())) {
      return name.slice(0, -(separator.length + size.length)).trim();
    }
  }
  return name;
}

/** Use each Stripe product's metadata, never a cart's combined SKU/size summary. */
export function normalizePackingLineItem(
  item: Partial<Stripe.LineItem>,
  sessionMetadata: Metadata = {},
): PackingOrderItem {
  const expandedProduct = item.price?.product && typeof item.price.product === 'object'
    && !item.price.product.deleted ? item.price.product as Stripe.Product : undefined;
  const metadata = expandedProduct?.metadata || {};
  const single = isCart(sessionMetadata) ? {} : sessionMetadata;
  const description = text(item.description) || text(expandedProduct?.name);
  const productId = text(metadata.productId || metadata.product_id || single.productId || single.product_id);
  let sku = text(metadata.sku || single.sku);
  let sizeName = usefulSize(metadata.sizeName || metadata.size_name || single.sizeName || single.size_name);
  const isShipping = productId.toLowerCase() === 'shipping' || sku.toLowerCase() === 'shipping'
    || /^(?:standard |express |ground )?shipping(?:\s*\([^)]*\))?$/i.test(description);
  const exactCode = /^NWS_\d+$/.test(description) ? description : '';
  const product = allProducts.find((entry) => entry.sizes?.some((size) => size.sku === sku))
    || allProducts.find((entry) => entry.id === productId || entry.id === sku || entry.id === exactCode);
  const size = product?.sizes?.find((entry) => entry.sku === sku)
    || product?.sizes?.find((entry) => sizeName && entry.name.toLowerCase() === sizeName.toLowerCase())
    || (product?.sizes?.length === 1 ? product.sizes[0] : undefined);
  if (!sizeName && size) sizeName = size.name;
  if ((!sku || sku === product?.id) && size) sku = size.sku;
  if (!sku && product) sku = product.id;

  const rawRecordedName = text(metadata.productName || metadata.product_name || single.productName || single.product_name);
  const recordedName = /^NWS_\d+$/.test(rawRecordedName) ? '' : rawRecordedName;
  const describedName = /^NWS_\d+$/.test(description) ? '' : description;
  const productName = isShipping ? (description || 'Shipping')
    : removeSizeSuffix(recordedName || describedName || product?.name || sku || 'Product details unavailable', sizeName);
  const amountSubtotal = cents(item.amount_subtotal);
  return {
    productName,
    sizeName: isShipping ? '' : sizeName,
    sku: isShipping ? 'shipping' : sku,
    quantity: quantity(item.quantity),
    amountSubtotal,
    amountTotal: cents(item.amount_total, amountSubtotal - cents(item.amount_discount) + cents(item.amount_tax)),
    isShipping,
  };
}

/** Fetch every page; Checkout's expanded line_items can contain only the first page. */
export async function listPackingSessionItems(
  stripe: Stripe,
  session: Stripe.Checkout.Session,
): Promise<PackingOrderItem[]> {
  const result: PackingOrderItem[] = [];
  let startingAfter: string | undefined;
  do {
    const page = await stripe.checkout.sessions.listLineItems(session.id, {
      limit: 100,
      expand: ['data.price.product'],
      ...(startingAfter ? { starting_after: startingAfter } : {}),
    });
    result.push(...page.data.map((item) => normalizePackingLineItem(item, session.metadata || {})));
    if (!page.has_more) break;
    const next = page.data[page.data.length - 1]?.id;
    if (!next || next === startingAfter) throw new Error('Incomplete Stripe line-item pagination');
    startingAfter = next;
  } while (true);
  return result;
}

export async function packingOrderFromSession(
  stripe: Stripe,
  session: Stripe.Checkout.Session,
): Promise<PackingOrder> {
  const items = await listPackingSessionItems(stripe, session);
  const shippingItems = items.filter((item) => item.isShipping);
  const shippingLineSubtotal = shippingItems.reduce((sum, item) => sum + item.amountSubtotal, 0);
  // Legacy Checkout used a shipping line; current carts use a Stripe shipping rate.
  // Move a legacy shipping line out of merchandise subtotal, counting it only here.
  const subtotal = cents(session.amount_subtotal,
    items.reduce((sum, item) => sum + item.amountSubtotal, 0)) - shippingLineSubtotal;
  const shipping = cents(session.total_details?.amount_shipping) + shippingLineSubtotal;
  const discount = cents(session.total_details?.amount_discount);
  const tax = cents(session.total_details?.amount_tax);
  const total = cents(session.amount_total, subtotal - discount + shipping + tax);
  const warnings: string[] = [];
  if (!items.some((item) => !item.isShipping)) warnings.push('No merchandise items were returned by Stripe. Verify this order before packing.');
  if (subtotal - discount + shipping + tax !== total) {
    warnings.push('Stripe reports an adjustment in this order. The total paid below is the verified Stripe total.');
  }
  return {
    id: session.id,
    sessionId: session.id,
    paymentIntentId: typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id || '',
    created: session.created,
    status: session.payment_status,
    currency: session.currency || 'usd',
    customerName: session.shipping_details?.name || session.customer_details?.name || 'Customer',
    customerEmail: session.customer_details?.email || session.customer_email || '',
    customerPhone: session.customer_details?.phone || '',
    shippingAddress: session.shipping_details?.address || session.customer_details?.address || null,
    items,
    subtotal,
    discount,
    shipping,
    tax,
    total,
    warnings,
  };
}

/** Direct Buy Now payments have one recorded item and no Checkout Session. */
export function packingOrderFromPaymentIntent(pi: Stripe.PaymentIntent): PackingOrder {
  const metadata = pi.metadata || {};
  const total = cents(pi.status === 'succeeded' ? pi.amount_received : pi.amount, pi.amount);
  const discount = cents(metadata.discount_cents);
  const shipping = cents(metadata.shipping_cents);
  const tax = cents(metadata.tax_cents);
  const subtotal = cents(metadata.subtotal_cents, total + discount - shipping - tax);
  const cart = isCart(metadata);
  const item = normalizePackingLineItem({
    description: cart ? 'Cart item details unavailable — verify the Stripe order' : metadata.product_name || pi.description || '',
    quantity: quantity(metadata.quantity),
    amount_subtotal: subtotal,
    amount_total: subtotal - discount,
  }, metadata);
  const warnings = cart
    ? ['This payment references a cart, but no Checkout Session was found. Do not pack from the combined product codes; verify the individual items in Stripe.']
    : [];
  if (subtotal - discount + shipping + tax !== total) {
    warnings.push('Recorded charges do not reconcile with this payment. The total paid below is the verified Stripe total.');
  }
  return {
    id: pi.id,
    paymentIntentId: pi.id,
    created: pi.created,
    status: pi.status,
    currency: pi.currency,
    customerName: pi.shipping?.name || 'Customer',
    customerEmail: pi.receipt_email || '',
    customerPhone: pi.shipping?.phone || '',
    shippingAddress: pi.shipping?.address || null,
    items: [item],
    subtotal,
    discount,
    shipping,
    tax,
    total,
    warnings,
  };
}

export async function loadPackingOrder(
  stripe: Stripe,
  reference: { type: 'session' | 'payment'; id: string },
): Promise<PackingOrder> {
  if (reference.type === 'session') {
    return packingOrderFromSession(stripe, await stripe.checkout.sessions.retrieve(reference.id));
  }
  const pi = await stripe.paymentIntents.retrieve(reference.id);
  const sessions = await stripe.checkout.sessions.list({ payment_intent: pi.id, limit: 1 });
  if (sessions.data[0]) return packingOrderFromSession(stripe, sessions.data[0]);
  return packingOrderFromPaymentIntent(pi);
}
