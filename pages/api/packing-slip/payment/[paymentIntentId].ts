import type { NextApiRequest, NextApiResponse } from 'next';
import Stripe from 'stripe';
import { authorizePackingSlip, applyPackingHeaders } from '../../../../lib/packingAuth';
import { loadPackingOrder } from '../../../../lib/packingOrder';
import { renderPackingSlip } from '../../../../lib/packingSlipHtml';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  applyPackingHeaders(res);
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).send('Method Not Allowed');
  }
  if (!authorizePackingSlip(req, res)) return res.status(401).send('Unauthorized');
  const id = Array.isArray(req.query.paymentIntentId) ? req.query.paymentIntentId[0] : req.query.paymentIntentId;
  if (!id || !/^pi_[A-Za-z0-9_]+$/.test(id)) return res.status(400).send('Invalid payment ID');
  if (!process.env.STRIPE_SECRET_KEY?.trim()) return res.status(503).send('Packing slips are not configured');
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY.trim(), { apiVersion: '2023-10-16' });
    const order = await loadPackingOrder(stripe, { type: 'payment', id });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(renderPackingSlip(order, {
      embed: req.query.embed === '1', autoPrint: req.query.auto === '1',
    }));
  } catch {
    console.error('Packing slip could not be loaded');
    return res.status(500).send('Unable to generate packing slip. Please try again.');
  }
}
