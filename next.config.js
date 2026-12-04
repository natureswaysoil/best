/** @type {import('next').NextConfig} */
const videoPublicBaseUrl = (
  process.env.VIDEO_PUBLIC_BASE_URL ||
  process.env.NEXT_PUBLIC_VIDEO_PUBLIC_BASE_URL ||
  'https://storage.googleapis.com/natureswaysoil-videos/seed-videos'
).replace(/\/$/, '')

const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'localhost' },
      { protocol: 'https', hostname: 'm.media-amazon.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'd3uryq9bhgb5qr.cloudfront.net' },
      { protocol: 'https', hostname: 'cdn.abacus.ai' },
      { protocol: 'https', hostname: 'storage.googleapis.com' },
    ],
    formats: ['image/webp', 'image/avif']
  },
  async headers() {
    // Internal, transactional and test pages must never appear in search results.
    const noindexPaths = [
      '/admin', '/admin/:path*', '/api/:path*',
      '/quickbooks-:slug', '/stripe-:slug', '/amazon-:slug',
      '/product-analysis', '/packing-slip', '/packing-slip/:path*',
      '/cart', '/checkout', '/enhanced-checkout', '/cart-success',
      '/order-success', '/thank-you', '/upsell',
    ];
    return [
      ...noindexPaths.map((source) => ({
        source,
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      })),
      {
        source: '/videos/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
          { key: 'Access-Control-Allow-Origin', value: '*' }
        ]
      }
    ]
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/videos/:path*',
          destination: `${videoPublicBaseUrl}/:path*`,
        },
      ],
    }
  },
  async redirects() {
    return [
      // Blog consolidation (Dec 2026): 71 near-duplicate auto-generated posts
      // merged into 7 pillar guides. Keep these permanent redirects so old
      // links, social posts and any search rankings pass to the new guides.
      { source: '/blog/conquer-compacted-clay-soil-lawn-conditioner', destination: '/blog/revive-compacted-clay-soil', permanent: true },
      { source: '/blog/natural-solutions-dog-urine-spots-odors', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/solve-north-carolina-clay-soil-problems', destination: '/blog/revive-compacted-clay-soil', permanent: true },
      { source: '/blog/eco-friendly-turf-care-government-grounds', destination: '/blog/government-turf-care-solutions', permanent: true },
      { source: '/blog/elevate-soil-quality-compost-biochar-solutions', destination: '/blog/power-of-compost-and-worm-castings-for-soil', permanent: true },
      { source: '/blog/recover-horse-pastures-hay-fields-strategies', destination: '/blog/horse-pasture-recovery-solutions', permanent: true },
      { source: '/blog/boost-lawn-roots-humic-acid-kelp-solutions', destination: '/blog/humic-acid-kelp-lawn-health-recovery', permanent: true },
      { source: '/blog/revitalize-soil-liquid-biochar-water-retention', destination: '/blog/liquid-biochar-water-retention-lawns', permanent: true },
      { source: '/blog/combat-compacted-clay-soil-lawn-conditioner', destination: '/blog/revive-compacted-clay-soil', permanent: true },
      { source: '/blog/dog-urine-spot-repair-odor-control-guide', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/tackling-north-carolina-clay-soil-challenges', destination: '/blog/revive-compacted-clay-soil', permanent: true },
      { source: '/blog/optimize-government-park-turf-care-solutions', destination: '/blog/government-turf-care-solutions', permanent: true },
      { source: '/blog/enhance-soil-quality-with-compost-worm-castings', destination: '/blog/power-of-compost-and-worm-castings-for-soil', permanent: true },
      { source: '/blog/reviving-horse-pastures-effective-recovery-strategies', destination: '/blog/horse-pasture-recovery-solutions', permanent: true },
      { source: '/blog/boost-lawn-health-humic-kelp-benefits', destination: '/blog/humic-acid-kelp-lawn-health-recovery', permanent: true },
      { source: '/blog/unlock-soil-restoration-liquid-biochar-benefits', destination: '/blog/liquid-biochar-water-retention-lawns', permanent: true },
      { source: '/blog/transform-compacted-clay-soil-lawn-conditioner', destination: '/blog/revive-compacted-clay-soil', permanent: true },
      { source: '/blog/eliminate-dog-urine-spots-natural-solutions', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/combat-nc-clay-soil-issues', destination: '/blog/revive-compacted-clay-soil', permanent: true },
      { source: '/blog/optimize-government-turf-care-eco-friendly-solutions', destination: '/blog/government-turf-care-solutions', permanent: true },
      { source: '/blog/elevate-soil-health-compost-worm-castings', destination: '/blog/power-of-compost-and-worm-castings-for-soil', permanent: true },
      { source: '/blog/effective-recovery-strategies-horse-pastures-hay-fields', destination: '/blog/horse-pasture-recovery-solutions', permanent: true },
      { source: '/blog/enhance-lawn-root-zones-humic-acid-kelp', destination: '/blog/humic-acid-kelp-lawn-health-recovery', permanent: true },
      { source: '/blog/revitalize-soil-health-liquid-biochar-water-retention', destination: '/blog/liquid-biochar-water-retention-lawns', permanent: true },
      { source: '/blog/boost-lawn-recovery-liquid-soil-conditioner-clay', destination: '/blog/revive-compacted-clay-soil', permanent: true },
      { source: '/blog/natural-odor-control-solutions-dog-areas-lawn', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/best-solutions-clay-soil-north-carolina', destination: '/blog/revive-compacted-clay-soil', permanent: true },
      { source: '/blog/revitalize-horse-pastures-hay-fields-naturally', destination: '/blog/horse-pasture-recovery-solutions', permanent: true },
      { source: '/blog/enhancing-lawn-root-zones-humic-kelp-solutions', destination: '/blog/humic-acid-kelp-lawn-health-recovery', permanent: true },
      { source: '/blog/enhance-soil-restoration-liquid-biochar-benefits', destination: '/blog/liquid-biochar-water-retention-lawns', permanent: true },
      { source: '/blog/transforming-compacted-clay-soil-lawn-conditioners', destination: '/blog/revive-compacted-clay-soil', permanent: true },
      { source: '/blog/eliminate-dog-urine-spots-odors-guide', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/tackle-north-carolina-clay-soil-issues', destination: '/blog/revive-compacted-clay-soil', permanent: true },
      { source: '/blog/eco-friendly-government-turf-care-solutions', destination: '/blog/government-turf-care-solutions', permanent: true },
      { source: '/blog/unlocking-soil-health-compost-biochar-products', destination: '/blog/power-of-compost-and-worm-castings-for-soil', permanent: true },
      { source: '/blog/revitalize-horse-pastures-soil-solutions', destination: '/blog/horse-pasture-recovery-solutions', permanent: true },
      { source: '/blog/optimize-lawn-root-zones-humic-acid-kelp-solutions', destination: '/blog/humic-acid-kelp-lawn-health-recovery', permanent: true },
      { source: '/blog/boost-soil-restoration-water-retention-biochar', destination: '/blog/liquid-biochar-water-retention-lawns', permanent: true },
      { source: '/blog/revitalize-compacted-clay-soil-lawn-conditioners', destination: '/blog/revive-compacted-clay-soil', permanent: true },
      { source: '/blog/eliminate-dog-urine-spots-odors-natural-solutions', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/reducing-dog-urine-lawn-spots-naturally', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/control-pet-odors-lawn-naturally', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/best-dog-area-odor-control-lawn', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/dog-urine-lawn-spot-repair-nc', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/reduce-dog-lawn-spot-odors-naturally', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/combat-lawn-damage-dog-spots-recovery-solutions', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/dog-urine-spots-lawn-recovery-solutions', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/eliminate-lawn-odors-near-dog-areas', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/combat-dog-urine-spots-lawn-care-solutions', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/transform-lawn-liquid-biochar-recovery', destination: '/blog/liquid-biochar-water-retention-lawns', permanent: true },
      { source: '/blog/revitalize-lawn-natural-solutions-dog-spot-damage', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/maximize-lawn-health-kelp-humic-acid-benefits', destination: '/blog/humic-acid-kelp-lawn-health-recovery', permanent: true },
      { source: '/blog/managing-dog-lawn-spots-biochar', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/handle-dog-urine-spots-greener-lawn', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/restore-nc-lawn-liquid-soil-conditioners', destination: '/blog/revive-compacted-clay-soil', permanent: true },
      { source: '/blog/restoring-dog-areas-in-your-lawn', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/repair-dog-urine-spots-liquid-soil-conditioner', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/outdoor-pet-odor-control-solutions', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/liquid-biochar-north-carolina-lawn-recovery', destination: '/blog/liquid-biochar-water-retention-lawns', permanent: true },
      { source: '/blog/overcoming-compacted-clay-soil-north-carolina', destination: '/blog/revive-compacted-clay-soil', permanent: true },
      { source: '/blog/dog-urine-lawn-spot-management', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/revive-lawn-combat-dog-urine-spots', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/revitalize-north-carolina-pastures', destination: '/blog/horse-pasture-recovery-solutions', permanent: true },
      { source: '/blog/odor-control-dog-areas-lawn', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/restoring-compacted-clay-pastures', destination: '/blog/horse-pasture-recovery-solutions', permanent: true },
      { source: '/blog/effective-recovery-compacted-clay-pastures-lawns', destination: '/blog/horse-pasture-recovery-solutions', permanent: true },
      { source: '/blog/fix-north-carolina-lawn-soil-issues', destination: '/blog/revive-compacted-clay-soil', permanent: true },
      { source: '/blog/dog-urine-spots-lawn-solutions', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/eliminate-outdoor-pet-odors-lawn-care', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },
      { source: '/blog/liquid-biochar-lawn-transformation', destination: '/blog/liquid-biochar-water-retention-lawns', permanent: true },
      { source: '/blog/eliminate-dog-urine-spots-lawn-solutions', destination: '/blog/dog-urine-spot-repair-lawn-health', permanent: true },

      // Canonical consumer dog-urine funnel. Next.js preserves UTM query strings.
      { source: '/lawn-repair', destination: '/dog-urine-lawn-repair', permanent: true },
      { source: '/dog-urine-neutralizer-bundle', destination: '/dog-urine-lawn-repair', permanent: true },

      // Product landing page aliases
      { source: '/products/lawn-soil-recovery-system', destination: '/product/lawn-soil-recovery-system', permanent: true },
      { source: '/products/lawn-and-soil-recovery-system', destination: '/product/lawn-soil-recovery-system', permanent: true },
      { source: '/products/hay-pasture-lawn-recovery-system', destination: '/product/lawn-soil-recovery-system', permanent: true },
      { source: '/products/soil-recovery-system', destination: '/product/lawn-soil-recovery-system', permanent: true },
      { source: '/products/soil-recovery-systems', destination: '/soil-recovery-systems', permanent: true },

      // Old product slugs
      { source: '/products/nws-128-tom', destination: '/shop', permanent: true },
      { source: '/products/nws-128-worm', destination: '/shop', permanent: true },
      { source: '/products/nws-32-root', destination: '/shop', permanent: true },
      { source: '/products/nws-128-kelp', destination: '/shop', permanent: true },
      { source: '/products/liquid-bone', destination: '/shop', permanent: true },
      { source: '/products/nws-cf2-prem', destination: '/shop', permanent: true },
      { source: '/products/nws-128-org', destination: '/shop', permanent: true },
      { source: '/products/nws-garden-house-1gal', destination: '/shop', permanent: true },
      { source: '/products/nws-liq-bone-1gal', destination: '/shop', permanent: true },
      { source: '/products/nws-hay-pasture-25gal', destination: '/shop', permanent: true },
      { source: '/products/nws-humic-fulvic-kelp-25gal', destination: '/shop', permanent: true },
      { source: '/products/nws-dog-urine-32oz', destination: '/shop', permanent: true },
      { source: '/products/nws-living-compost', destination: '/shop', permanent: true },
      { source: '/products/nws-128-tea', destination: '/shop', permanent: true },
      { source: '/products/nws-seaweed-humic-32oz', destination: '/shop', permanent: true },
      { source: '/products/nws-256-lawn', destination: '/shop', permanent: true },
      { source: '/products/nws-tomato-1gal', destination: '/shop', permanent: true },
      { source: '/products/nws-hydro-32oz', destination: '/shop', permanent: true },
      { source: '/products/nws-16-ph', destination: '/shop', permanent: true },
      { source: '/products/nws-kit-strt', destination: '/shop', permanent: true },
      { source: '/products/hay-pasture-1gal', destination: '/shop', permanent: true },
      { source: '/products/sku', destination: '/shop', permanent: true },
      { source: '/products/nws-liq-kelp-32oz', destination: '/shop', permanent: true },
      
      // Named products
      { source: '/products/organic-tomato-fertilizer', destination: '/shop', permanent: true },
      { source: '/products/humic-fulvic', destination: '/shop', permanent: true },
      { source: '/products/organic-hydroponic', destination: '/shop', permanent: true },
      { source: '/products/liquid-kelp', destination: '/shop', permanent: true },
      { source: '/products/living-compost', destination: '/shop', permanent: true },
      { source: '/products/hay-fertilizer', destination: '/shop', permanent: true },
      { source: '/products/liquid-biochar', destination: '/shop', permanent: true },
      { source: '/products/dog-urine-neutralizer', destination: '/shop', permanent: true },
      { source: '/products/liquid-kelp-32oz', destination: '/shop', permanent: true },
      { source: '/products/liquid-bone-meal-32oz', destination: '/shop', permanent: true },
      { source: '/products/liquid-bone-meal', destination: '/shop', permanent: true },
      { source: '/products/nature-s-way-soil-liquid-bone-meal-fertilizer-organic-phosphorus-calcium-for-healthy-roots-flowers-fruits-fast-absorbing-liquid-plant-food-for-vegetables-flowers-trees-and-shrubs-1-gallon', destination: '/shop', permanent: true },
      
      // Numbered products
      { source: '/products/1', destination: '/shop', permanent: true },
      { source: '/products/2', destination: '/shop', permanent: true },
      { source: '/products/3', destination: '/shop', permanent: true },
      { source: '/products/4', destination: '/shop', permanent: true },
      { source: '/products/5', destination: '/shop', permanent: true },
      { source: '/products/6', destination: '/shop', permanent: true },
      { source: '/products/7', destination: '/shop', permanent: true },
      { source: '/products/8', destination: '/shop', permanent: true },
      { source: '/products/9', destination: '/shop', permanent: true },
      
      // Base products URL
      { source: '/products', destination: '/shop', permanent: true },
      
      // Policy pages
      { source: '/policies/privacy', destination: '/privacy', permanent: true },
      { source: '/privacy-policy', destination: '/privacy', permanent: true },
      { source: '/refund-policy', destination: '/returns', permanent: true },

      // Products promoted by the social automation that live on dedicated pages
      // rather than in data/products.ts. Temporary so a future catalog entry can take over.
      { source: '/product/NWS_027', destination: '/product/liquid-biochar-soil-conditioner', permanent: false },
      { source: '/product/NWS_028', destination: '/product/fruit-tree-fertilizer', permanent: false },

      // Government page legacy typo
      { source: '/governement', destination: '/government', permanent: true },
    ];
  },
}

module.exports = nextConfig
