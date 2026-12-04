import Head from 'next/head';
import SEO from './SEO';

const SITE_URL = 'https://www.natureswaysoil.com';
const FALLBACK_IMAGE = `${SITE_URL}/images/hero-poster.jpg`;

// Matches pages/terms.tsx "Returns and Refunds": 30 days, unused items in original
// packaging, customer pays return shipping unless the item is defective.
export const RETURN_POLICY = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'US',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 30,
  returnMethod: 'https://schema.org/ReturnByMail',
  returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
  itemCondition: 'https://schema.org/NewCondition',
  merchantReturnLink: `${SITE_URL}/returns`,
};

type ProductSEOInput = {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  image: string;
  images?: string[];
  inStock: boolean;
  sizes?: Array<{ name: string; price: number; sku?: string }>;
};

const absoluteUrl = (src: string) => (src.startsWith('http') ? src : `${SITE_URL}${src.startsWith('/') ? '' : '/'}${src}`);

function metaDescription(text: string) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= 158) return clean;
  return `${clean.slice(0, 155).replace(/\s+\S*$/, '')}…`;
}

function pageTitle(name: string) {
  // Amazon-style names are very long; keep the part before the first dash for the <title>.
  const short = name.split(/\s[–—-]\s/)[0].trim();
  return /^nature'?s way soil/i.test(short) ? short : `${short} | Nature's Way Soil`;
}

/**
 * Canonical URL, Open Graph tags and Product structured data for a product page.
 * `path` is the canonical path, e.g. `/product/NWS_014`.
 * One Offer per size (with its own SKU and price) plus the store return policy.
 * No Review/AggregateRating until real, attributable reviews are shown on the page.
 */
export default function ProductSEO({ product, path }: { product: ProductSEOInput; path: string }) {
  const url = `${SITE_URL}${path}`;
  const sizes = product.sizes?.length ? product.sizes : [{ name: 'Standard', price: product.price, sku: product.id }];
  const images = [...new Set([product.image, ...(product.images || [])].filter(Boolean))]
    .map((src) => src.split('?')[0])
    .filter((src) => !src.endsWith('.svg'))
    .map(absoluteUrl);
  const description = metaDescription(product.description);

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    description,
    image: images.length ? images : [FALLBACK_IMAGE],
    url,
    sku: sizes[0].sku || product.id,
    category: product.category,
    brand: { '@type': 'Brand', name: "Nature's Way Soil" },
    offers: sizes.map((size) => ({
      '@type': 'Offer',
      name: size.name,
      sku: size.sku || product.id,
      price: size.price.toFixed(2),
      priceCurrency: 'USD',
      availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      url,
      seller: { '@type': 'Organization', name: "Nature's Way Soil" },
      hasMerchantReturnPolicy: RETURN_POLICY,
    })),
  };

  return (
    <>
      <SEO
        title={pageTitle(product.name)}
        description={description}
        url={url}
        type="product"
        {...(images[0] && { image: images[0] })}
      />
      <Head>
        <script
          key="product-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
        />
      </Head>
    </>
  );
}
