export function buildForcedSocialContent({ product, platform, baseUrl }) {
  const hook = process.env.SOCIAL_VARIATION_HOOK || '';
  const caption = process.env.SOCIAL_VARIATION_CAPTION || '';
  const angle = process.env.SOCIAL_VARIATION_ANGLE || '';
  const funnelUrl = process.env.PRODUCT_FUNNEL_URL || `/product/${product.id}`;
  const checkoutUrl = process.env.PRODUCT_CHECKOUT_URL || `/checkout?productId=${product.id}&coupon=SAVE15`;
  const absoluteUrl = (value) => {
    const candidate = String(value || '').trim();
    if (/^https?:\/\//i.test(candidate)) return candidate;
    return new URL(candidate || '/', `${String(baseUrl).replace(/\/+$/, '')}/`).toString();
  };
  // Tag links so GA4 credits the platform (bare links show up as "direct").
  const withUtm = (url, content) => {
    const tagged = new URL(url);
    if (!tagged.searchParams.has('utm_source')) {
      tagged.searchParams.set('utm_source', String(platform || 'social').toLowerCase());
      tagged.searchParams.set('utm_medium', 'social');
      tagged.searchParams.set('utm_campaign', `product_${String(product.id || 'video').toLowerCase()}`);
      tagged.searchParams.set('utm_content', content);
    }
    return tagged.toString();
  };
  const fullFunnelUrl = withUtm(absoluteUrl(funnelUrl), 'funnel');
  const fullCheckoutUrl = withUtm(absoluteUrl(checkoutUrl), 'checkout');

  if (!hook && !caption) return null;

  const hashtags = '#NaturesWaySoil #LawnCare #SoilHealth #OrganicGardening #GardenTips';
  const shortText = `${hook}\n\n${caption}\n\nShop direct and save 15% on your first order: ${fullFunnelUrl}`;

  return {
    instagram: {
      caption: `${hook}\n\n${caption}\n\nShop direct and save 15% on your first order:\n${fullFunnelUrl}\n\n${hashtags}`,
      alt_text: `${product.name} video: ${hook}`
    },
    twitter: {
      text: shortText.length > 270 ? `${hook}\n\nShop direct and save 15%: ${fullFunnelUrl}` : shortText,
      alt_text: `${product.name} video: ${hook}`
    },
    youtube: {
      title: hook.length > 95 ? `${hook.slice(0, 92)}...` : hook,
      description: `${hook}\n\n${caption}\n\nShop direct and save 15% on your first order:\n${fullFunnelUrl}\n\nQuick checkout:\n${fullCheckoutUrl}\n\nAngle: ${angle}\n\n${hashtags}`,
      tags: ['lawn care', 'soil health', 'organic gardening', 'Nature’s Way Soil', angle].filter(Boolean),
      category_id: '26'
    },
    facebook: {
      message: `${hook}\n\n${caption}\n\nShop direct and save 15% on your first order:\n${fullFunnelUrl}\n\n${hashtags}`,
      link: fullFunnelUrl
    },
    pinterest: {
      title: hook.length > 95 ? `${hook.slice(0, 92)}...` : hook,
      description: `${caption}\n\nShop direct and save 15% on your first order: ${fullFunnelUrl}\n\n${hashtags}`,
      link: fullFunnelUrl,
      alt_text: `${product.name} video: ${hook}`
    }
  }[platform];
}
