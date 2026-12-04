import { NextApiRequest, NextApiResponse } from 'next';
import { couponDiscountCents, findCoupon } from '../../lib/coupons';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { code, subtotal } = req.body;

    if (!code || typeof code !== 'string') {
      return res.status(400).json({ 
        valid: false, 
        error: 'Coupon code is required' 
      });
    }

    if (!subtotal || typeof subtotal !== 'number' || subtotal <= 0) {
      return res.status(400).json({ 
        valid: false, 
        error: 'Valid subtotal is required' 
      });
    }

    const coupon = findCoupon(code);
    if (coupon) {
      return res.status(200).json({
        valid: true,
        discount: couponDiscountCents(coupon.code, subtotal),
        discountPercent: coupon.percent,
        code: coupon.code,
        description: coupon.description
      });
    }

    // Invalid coupon code
    return res.status(200).json({
      valid: false,
      error: 'Invalid coupon code'
    });

  } catch (error) {
    console.error('Error validating coupon:', error);
    return res.status(500).json({ 
      valid: false, 
      error: 'Unable to validate coupon. Please try again.' 
    });
  }
}
