// The 7 pillar guides and which product/solution pages should link to them.
export const GUIDES = {
  dog: { href: '/blog/dog-urine-spot-repair-lawn-health', label: 'How to fix dog urine spots on your lawn' },
  clay: { href: '/blog/revive-compacted-clay-soil', label: 'How to fix compacted clay soil' },
  humic: { href: '/blog/humic-acid-kelp-lawn-health-recovery', label: 'What humic acid and kelp do for lawns' },
  biochar: { href: '/blog/liquid-biochar-water-retention-lawns', label: 'Liquid biochar: rates and results' },
  pasture: { href: '/blog/horse-pasture-recovery-solutions', label: 'Horse pasture recovery and safe fertilizing' },
  government: { href: '/blog/government-turf-care-solutions', label: 'Turf care for parks and public grounds' },
  compost: { href: '/blog/power-of-compost-and-worm-castings-for-soil', label: 'How much compost and worm castings to use' },
} as const;

export type GuideKey = keyof typeof GUIDES;

export const PRODUCT_GUIDE: Record<string, GuideKey> = {
  NWS_001: 'clay', NWS_002: 'biochar', NWS_003: 'compost', NWS_004: 'clay', NWS_006: 'humic', NWS_011: 'humic',
  NWS_012: 'compost', NWS_013: 'compost', NWS_014: 'dog', NWS_016: 'compost', NWS_018: 'humic', NWS_021: 'pasture',
  NWS_022: 'pasture', NWS_023: 'compost',
};

// Next step shown at the end of each guide.
export const GUIDE_CTA: Record<string, { href: string; button: string }> = {
  'dog-urine-spot-repair-lawn-health': { href: '/dog-urine-lawn-repair', button: 'See the dog spot lawn treatment' },
  'revive-compacted-clay-soil': { href: '/compacted-clay-soil', button: 'See clay soil conditioners' },
  'humic-acid-kelp-lawn-health-recovery': { href: '/product/NWS_011', button: 'See Liquid Humic & Fulvic Acid with Kelp' },
  'liquid-biochar-water-retention-lawns': { href: '/product/liquid-biochar-soil-conditioner', button: 'See Liquid Biochar Soil Conditioner' },
  'horse-pasture-recovery-solutions': { href: '/pasture-hay-farmers', button: 'See hay and pasture fertilizer' },
  'government-turf-care-solutions': { href: '/government', button: 'Request a government quote' },
  'power-of-compost-and-worm-castings-for-soil': { href: '/product/NWS_013', button: 'See Enhanced Living Compost' },
};

// Real product photos used until each guide has its own featured image.
export const GUIDE_IMAGE: Record<string, string> = {
  'dog-urine-spot-repair-lawn-health': '/images/products/NWS_014/main.jpg',
  'revive-compacted-clay-soil': '/images/products/NWS_001/main.jpg',
  'humic-acid-kelp-lawn-health-recovery': '/images/products/NWS_011/main.jpg',
  'liquid-biochar-water-retention-lawns': '/images/products/NWS_002/main.jpg',
  'horse-pasture-recovery-solutions': '/images/products/NWS_021/main.jpg',
  'government-turf-care-solutions': '/images/products/NWS_018/main.jpg',
  'power-of-compost-and-worm-castings-for-soil': '/images/products/NWS_013/main.jpg',
};
