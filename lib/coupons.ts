// Single source of truth for coupon codes. Used by /api/validate-coupon (to show
// the discount) and by /api/create-payment-intent (to charge it), so the amount
// charged never depends on a discount figure sent from the browser.

export type CouponRule = { percent: number; description: string };

const fixedCoupons: Record<string, CouponRule> = {
  SAVE15: { percent: 15, description: '15% off when you shop direct' },
  WELCOME10: { percent: 10, description: '10% off your first order' },
  GARDEN15: { percent: 15, description: '15% off garden products' },
  SOIL20: { percent: 20, description: '20% off soil products' },
};

export function normalizeCouponCode(code: unknown): string {
  return typeof code === 'string' ? code.toUpperCase().trim() : '';
}

export function findCoupon(code: unknown): (CouponRule & { code: string }) | null {
  const couponCode = normalizeCouponCode(code);
  if (!couponCode) return null;
  const fixed = fixedCoupons[couponCode];
  if (fixed) return { ...fixed, code: couponCode };
  // Exit-intent popup codes look like SAVE15XXXX.
  if (couponCode.startsWith('SAVE15') && couponCode.length >= 8) {
    return { percent: 15, description: '15% off your order', code: couponCode };
  }
  return null;
}

/** Discount in cents for a subtotal in cents (0 when the code is not valid). */
export function couponDiscountCents(code: unknown, subtotalCents: number): number {
  const coupon = findCoupon(code);
  if (!coupon || !Number.isFinite(subtotalCents) || subtotalCents <= 0) return 0;
  return Math.round(subtotalCents * (coupon.percent / 100));
}
