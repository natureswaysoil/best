import type { NextApiRequest, NextApiResponse } from 'next';
import Stripe from 'stripe';
import { applyPackingHeaders, hasPackingAccess, hasPackingSession } from '../../lib/packingAuth';
import { loadPackingQueue, packingQueueLimit } from '../../lib/packingQueue';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  applyPackingHeaders(res);
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!hasPackingAccess(req)) return res.status(401).json({ error: 'Unlock your packing station to view orders.' });
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return res.status(503).json({ error: 'Order lookup is not configured.' });
  const browser = req.query.browser === '1' || hasPackingSession(req);
  try {
    const stripe = new Stripe(key, { apiVersion: '2023-10-16', timeout: 15000, maxNetworkRetries: 1 });
    const orders = await loadPackingQueue(stripe, packingQueueLimit(req.query.limit), browser);
    return res.status(200).json({ orders, checkedAt: new Date().toISOString() });
  } catch {
    // Do not log URLs, access keys, addresses, or Stripe's request/response payloads.
    console.error('Packing station order lookup failed');
    return res.status(502).json({ error: 'Unable to check orders right now. Please try again.' });
  }
}
