import type { NextApiRequest, NextApiResponse } from 'next';
import { applyPackingHeaders, clearPackingSession, isPackingKey, isSameOriginPackingPost, setPackingSession } from '../../lib/packingAuth';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  applyPackingHeaders(res);
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!isSameOriginPackingPost(req)) return res.status(403).json({ error: 'Please sign in from this website.' });
  if (req.query.action === 'logout') {
    clearPackingSession(res);
    return res.redirect(303, '/admin/packing-station');
  }
  if (!isPackingKey(req.body?.token)) return res.redirect(303, '/admin/packing-station?access=invalid');
  setPackingSession(res);
  return res.redirect(303, '/admin/packing-station');
}
