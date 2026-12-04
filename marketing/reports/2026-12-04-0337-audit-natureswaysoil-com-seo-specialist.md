# SEO Audit, whole site: natureswaysoil.com

- **Run ID:** 2026-12-04-0337-audit-natureswaysoil-com · **Command:** audit · **Role:** SEO Specialist
- **Code audited:** `main` at `386ad98` (PR #88 merged at `aa32046`, then #89). I checked this through the GitHub REST API. The local `origin/main` ref is stale, but on `main` every file I cite has the same content as `seo/consolidate-blog`, except `data/products.ts:242`. Line numbers below are for `main`.
- **Live checks:** `curl` to natureswaysoil.com was blocked by the session proxy (HTTP 403, host not allowed). I fetched 3 live pages with WebFetch (`/`, `/product/NWS_014`, `/fruit-tree-fertilizer`) and `/sitemap.xml` before the tool quota ran out. WebFetch strips `<script>` tags, so **I could not confirm live JSON-LD**. Product JSON-LD is in code (`components/SEO.tsx:65-97` via `components/ProductSEO.tsx`). Check it in Rich Results Test after deploy.
- **Search data:** the only figures used are the ones the coordinator supplied (Vercel, plus the old URL-prefix GSC property: 643 clicks / 15.2K impressions / avg position 20.5 over 16 months, top queries branded). Keyword observations come from the WebSearch tool, which is **not Google**. No search volumes were observed, and every "opportunity" judgment is an **estimate**.
- **Prompt injection:** none found in any file, page or search result I read.

---

## 0. Data conflicts (brand-context precedence; flagged, not resolved silently)

| # | Field | `data/products.ts` (canonical) | Other source | What I used |
|---|---|---|---|---|
| 1 | NWS_021 ASIN | `B0DJ1JNQW4` (`products.ts:444`) | `config/top-products.json`: `B0DFV4YZ61` | products.ts. Owner to confirm the live listing. |
| 2 | NWS_014 name | "Dog Urine Neutralizer & Lawn Repair" (`:330`) | top-products.json and `pages/dog-urine-lawn-repair.tsx:20,28,141,159,235`: "…Lawn **Revitalizer**" | products.ts name in all schema. Still open from the 2026-10-08 report. |
| 3 | NWS_011 32 oz price | **$29.99** on `main` since PR #89 (`products.ts:242`) | Was $19.99 | JSON-LD below is generated from products.ts, so it follows automatically. |
| 4 | "Lawn & Soil Recovery System" 1 gal | Not in products.ts | top-products.json `NWS_026` **$44.99**, ASIN `B0F9V3K9L7`. The page `pages/product/lawn-soil-recovery-system.tsx:20-27` sells `NWS_024_1GAL` at **$49.99**. The landing `/lawn-soil-recovery-system` sends buyers to **NWS_011** (`pages/lawn-soil-recovery-system.tsx:11`). `homeowners-landscapers-government.tsx:79` captions the NWS_011 photo "Lawn Recovery System". | **Owner decision needed.** Which SKU is the "Lawn & Soil Recovery System", and at what price? Until then I give schema that matches the visible page and is marked pending. |
| 5 | NWS_027 / NWS_028 | Not in products.ts | top-products.json. NWS_027 ASIN `B0F8XYZBIO` looks like a placeholder. | Not used. |
| 6 | NWS_018 size | Description says "32 oz concentrate" (`:407`), but sizes are 1 Gallon / 2.5 Gallon (`:429-430`) | – | Meta copy avoids naming a size. Owner to fix the description. |
| 7 | Product photos | `/product/fruit-tree-fertilizer` uses the **NWS_012 bone meal** photo (`pages/product/fruit-tree-fertilizer.tsx:19-20`). `/product/liquid-biochar-soil-conditioner` uses the **NWS_002 charcoal** and NWS_011 photos (`pages/product/liquid-biochar-soil-conditioner.tsx:19-20`). | – | Both feed Product schema and og:image. They need real photos. |

**Claim-rule problems in SEO-visible text** (titles, meta, H1 area, schema descriptions). Each needs fixing or it will be repeated in snippets:
- `components/SEO.tsx:25-26` (the default title/description used by any page that passes none) says "Pet & Kid Safe" and "Safe for kids, pets & pollinators" without "when used as directed". It also says "Free shipping on orders $50+", which `pages/shipping.tsx:35-36` does not state ("rates are calculated at checkout"). `components/ProductDetail.tsx:133` and `FreeShippingProgress.tsx:11` also say $50. Owner to confirm the offer.
- `components/HeroVideo.tsx:35` (home hero, above the fold): "safe for kids, pets, and pollinators" without "when used as directed".
- `pages/home-garden-fertilizer.tsx:13` (meta): "billions of living microbes" (an unverified statistic) and "Safe for kids, pets, and pollinators".
- `pages/pasture-hay-farmers.tsx:13` (meta): "Safe for horses and livestock" without "when used as directed".
- `pages/about.tsx:10` (meta): "thousands of gardeners trust", an unverified statistic.
- `pages/soil-boost.tsx:8`: "pet- and kid-safe" without the qualifier.
- `data/products.ts`:
  - NWS_002 (`:73-78`) says "Improves water retention by up to 40%" (statistic) and "Filters toxins and heavy metals". Its description also says "filters toxins", and that description becomes the meta description.
  - NWS_018 says "Used by professional turf managers" (unverified).
  - NWS_021 says "Safe for horses and livestock - no waiting period", which contradicts its own usage line ("graze once the spray has dried, typically after 2 hours"). Extension guidance also says to keep horses off until rain (see §6).
- `pages/returns.tsx:25-27`: "not satisfied … for any reason" is broader than the Terms. This is not an SEO item. It is listed because brand context requires flagging Terms mismatches.

---

## 1. Context

- Search is still a small channel: 28 search visitors in November (Vercel), and 85 from Google between Sep 1 and Dec 3. The old GSC property shows mostly **branded** clicks ("natures way soil" 51, "nature's way soil" 47). "nature's way topsoil" (7 clicks / 327 impressions) is probably a different company. This has two consequences:
  1. URL changes are cheap right now. Little ranking equity is at risk, so this is the time to fix product URLs and duplicates. Waiting until non-branded traffic grows would cost more.
  2. Brand disambiguation is the fastest win: Organization schema, a consistent name, logo and location.
- PR #88 review (merged): **sound, with three loose ends** (rows 1, 5 and 6 below).
  - All 119 blog redirects resolve to a live URL. There are no chains and no duplicate sources, and no redirect source is still a live post (checked by script against `next.config.js` and `data/blog.ts`).
  - The schedule cron is gone from `.github/workflows/auto-generate-blog.yml`.
  - A **second generator still runs daily outside this repo**. Commits titled "Add blog article: …" from the `natureswaysoil` account (`e7fe9d4` Dec 3, `2d20c8b` Dec 4 09:07 ET) append to `public/blog_articles.json`, which now holds 150 articles. No page reads that file (grep of `pages/ lib/ components/ scripts/`), so it does not publish pages today. It is publicly served at `/blog_articles.json`, though, and one wiring change would revive the duplicate problem. Owner should find and stop that job.

---

## 2. Prioritized fix list

Impact: H = High, M = Medium, L = Low. Effort: XS under 15 min, S under 1 h, M half a day, L a day or more.

| # | Issue | Page / file:line | Impact | Effort | Fix |
|---|---|---|---|---|---|
| 1 | **12 boilerplate legacy posts survived the consolidation.** 5-word-shingle overlap between them is 78-96% (scripted). Each opens "Welcome to another comprehensive guide…", promotes a product that doesn't exist ("Premium Organic Soil Mix"), has **0 internal links**, and has a doubled-brand title ("…- Expert Guide \| Nature's Way Soil - Nature's Way Soil Blog"). Three have truncated slugs (`…-spri`, `…-wint`). They are now 12 of the 19 indexable posts. | `data/blog.ts:182-464` (slugs at 182, 202, 222, 242, 262, 282, 302, 322, 342, 362, 382, 402) | H | S | Remove them from `blog.ts` and 301 them (§3.8). **Also repoint the 6 PR #88 redirects** that target one of them (`next.config.js:60,66,81,89,91,99` → `/blog/building-healthy-soil-…`), otherwise they become chains. |
| 2 | **Internal notes are visible on all 7 template landing pages, and some meta descriptions describe the page to marketers.** Live text: "Searchers usually arrive with a problem. These pages move them from problem to product or quote request." and "It keeps the page useful for Google…". Meta examples: "A 32 oz concentrate landing page for…", "A traffic landing page for…", "A product-focused landing page for…". Confirmed live on `/fruit-tree-fertilizer`. | `components/SeoProblemLandingPage.tsx:140,159,180`; descriptions at `pages/fruit-tree-fertilizer.tsx:9`, `lawn-soil-recovery-system.tsx:9`, `liquid-biochar.tsx:9`, `pasture-lawn-recovery.tsx:9`, `pet-lawn-spot-odor-control.tsx:9` | H | XS | Replace the copy and add `seoTitle`/`seoDescription` props (§3.6). |
| 3 | **Internal links carry UTM tags** (`?utm_source=seo_problem_page&utm_medium=blog…`, seen live). Each one creates a parameter URL for crawlers. Worse, in GA4 it **overwrites the organic session source**, so a Google visitor who clicks through is re-attributed to "seo_problem_page / blog". That under-counts search in the very metric being tracked. | `components/SeoProblemLandingPage.tsx:54-61, 184-191` | H | XS | Use plain internal hrefs. Keep the `trackProductCtaClick` event (§3.6). |
| 4 | **Duplicate product pages with self-canonicals, both in the sitemap.** `/product/liquid-kelp-fertilizer` and `/product/NWS_006` are the same product (same SKUs). So are `/product/organic-tomato-fertilizer` and `/product/NWS_003`. The slug versions have 0 internal links. | `pages/product/liquid-kelp-fertilizer.tsx`, `organic-tomato-fertilizer.tsx`; `scripts/gen-sitemap.js:26` | H | S (as part of #10) | Make the slug URL canonical and 301 the ID URL (§3.7). |
| 5 | **Landing page and product page compete for the same transactional intent.** `/fruit-tree-fertilizer` vs `/product/fruit-tree-fertilizer`. `/liquid-biochar` vs `/product/liquid-biochar-soil-conditioner`. `/pasture-lawn-recovery` vs `/pasture-hay-farmers` (the brand-context funnel). `/lawn-soil-recovery-system` vs `/product/lawn-soil-recovery-system` (that product page has **no canonical and no schema**: `pages/product/lawn-soil-recovery-system.tsx:79-86`). | as listed | H | S | 301 the first three to the stronger page (§3.7). For lawn-soil-recovery, decide conflict #4 first, then 301 the landing to the product page. Add a canonical and schema to the product page now (§3.4). |
| 6 | **Blog structured data and social images are broken.** No blog featured image exists: `public/images/blog/` holds only `.placeholder` files, so all 19 `/images/blog/<slug>.jpg` URLs 404. The publisher logo `/images/logo.png` also 404s. `image` and `og:image` are relative paths. `og:url` is missing. The sitemap `<lastmod>` uses `publishedAt`, so the 7 rewritten guides advertise June-September dates instead of their Dec 4 `updatedAt`. | `pages/blog/[slug].tsx:79-125`; `scripts/gen-sitemap.js:80-86` | H | S (+ photos) | Patch in §3.5. Add real photos to `public/images/blog/` and a logo PNG of at least 112x112. Until then, fall back to the related product photo. |
| 7 | **Product schema can't be used for merchant listings and has wrong images.** It uses an `AggregateOffer` with no per-size SKU and no `hasMerchantReturnPolicy`. NWS_022 and NWS_023 have only SVG images, which `ProductSEO.tsx:37-40` filters out, so their Product `image` **falls back to the homepage hero** (`SEO.tsx:27`). Rows 7 of §0 cover the wrong photos. The funnel pages `/dog-urine-lawn-repair` and `/product/lawn-soil-recovery-system` have **no Product schema at all**. | `components/ProductSEO.tsx`, `components/SEO.tsx:62-97` | H | S | Replace ProductSEO with one `Offer` per size plus a return policy (§3.2). Add funnel JSON-LD (§3.3, §3.4). Add JPG/PNG renders for NWS_022, NWS_023 and NWS_024. |
| 8 | **Zero internal links from product or solution pages to the 7 guides.** A grep for `/blog/` outside the blog finds only `pages/blog.tsx` and `pages/sitemap.tsx`. The blog is in neither the header nor the footer. All four footer "Products" links go to `/shop`. The blog CTA "Shop Premium Soil Mixes" points at a product that doesn't exist. | `components/Header.tsx:12-19`, `Footer.tsx:86-105`, `components/ProductDetail.tsx:186`, `pages/blog/[slug].tsx:219-247` | H | M | Link map and code in §4. |
| 9 | **Primary keyword missing from the title and H1 of the top funnel** ("Fix Yellow Dog Spots From the Soil Up" has no "dog urine"). Still open from 2026-10-08. The funnel also has no FAQPage, Product or Organization JSON-LD, even though the FAQ is visible. | `pages/dog-urine-lawn-repair.tsx:138-144, 155-157` | H | XS | §3.1 and §3.3. |
| 10 | **ID-style product URLs** (`/product/NWS_014`) carry no keyword, and some products have two URLs. Traffic is low now, so migrating is cheap. | `pages/product/[id].tsx`, `data/products.ts`, `pages/index.tsx:123,133`, `pages/shop.tsx:228`, 32 hard-coded `/product/NWS_` links in pages/components, plus blog content | M | M | Add a `slug` field and 301 the IDs (§3.7). For NWS_014, set the canonical to `/dog-urine-lawn-repair` instead (one dog page). |
| 11 | **Thin, link-in-bio and post-purchase pages are indexable and in the sitemap.** `/bio` duplicates `/about` (same "About Our Family Farm" title), links to the `/lawn-repair` redirect and to a bare amazon.com. `/pasture-boost`, `/soil-boost` and `/living-compost` are each about 100 words of ad copy. `/guide` and `/soil-success-guide` are package-insert and Amazon-review pages, and `/guide` has no canonical but receives `?src=` links. | `scripts/gen-sitemap.js:15-22` | M | XS | Add to `noindexPaths` (`next.config.js:23-29`) and drop from `STATIC_ROUTES` (§3.8). Fix `/bio` → `/dog-urine-lawn-repair` (`pages/bio.tsx:14`). |
| 12 | **Organization schema is duplicated and incomplete.** Every page outputs both `Organization` and `LocalBusiness`, with different `sameAs` lists (Facebook from the footer is in neither). There is no `logo` and no `@id`. Nothing helps Google separate this brand from the "Nature's Way" supplement and topsoil brands. | `components/SEO.tsx:37-60, 100-127, 160-185` | M | S | One Organization with `@id`, `alternateName`, `logo`, address and return policy (§3.2). |
| 13 | **Titles and meta for the top pages.** They are generic ("Shop - Nature's Way Soil Products", "About Us"), carry claim issues (§0), or run past 60 characters: SeoProblemLandingPage appends " \| Nature's Way Soil" to H1-length titles (75-100 chars), and the blog template appends " - Nature's Way Soil Blog" (e.g. 86 chars). | see §3.1 | M | S | New title/meta table in §3.1. Blog template: `${seoTitle} \| Nature's Way Soil`. |
| 14 | **Missing canonicals** on `/about`, `/contact`, `/shop`, `/government`, `/returns`, `/shipping`, `/privacy`, `/terms`, `/soil-advisor` and `/product/lawn-soil-recovery-system`. Also, `SEO.tsx:28` defaults `url` to the homepage, so any future page that omits `url` will canonicalize to `/`. | listed pages; `components/SEO.tsx:28` | M | XS | One line each (§3.9). Make `url` required in `SEOProps`. |
| 15 | **Product H1 and alt text use full Amazon-style names.** NWS_001's H1 and image alt are about 160 characters. | `components/ProductDetail.tsx:131,141` | M | XS | Use `product.shortName ?? product.name` (the new `seoTitle` field from §3.7 works). Alt: `${shortName} ${firstSize} bottle`. |
| 16 | **Core Web Vitals risks.** Raw `<img>` from Unsplash with no width/height (CLS, external LCP) on `dog-urine-lawn-repair.tsx:175`, `home-garden-fertilizer.tsx:56`, `pasture-hay-farmers.tsx:54` and `about.tsx:60`. On product pages with a video, the JS-autoplayed `<video>` replaces the product photo, so LCP is an unprioritized poster and there is no product `<img>` for Google Images (`ProductDetail.tsx:53-55, 122-131`). Two render-blocking Google Fonts stylesheets (`pages/_document.tsx:11-18`). | as listed | M | M | `next/image` with `priority` and real farm photos. Render the product photo first and make the video click-to-play below it. Move fonts to `next/font`. |
| 17 | **Misleading or weak alt text.** `about.tsx:60` "Nature's Way Soil family farm" sits on an Unsplash stock photo. `homeowners-landscapers-government.tsx:79` labels the NWS_011 bottle "Lawn Recovery System". `dog-urine-lawn-repair.tsx:235` uses the non-canonical name. | as listed | L | XS | §5. |
| 18 | `gen-sitemap.js` keeps its own hand-written `REDIRECT_SOURCES` (`:32-39`), separate from `next.config.js`, so the two can drift. Static routes have no `<lastmod>`, and `<priority>` is ignored by Google. | `scripts/gen-sitemap.js` | L | S | Build the set from `require('../next.config.js').redirects()`. Remove `priority`. |
| 19 | 13 old blog redirects go to `/blog` (the index). Google usually treats a redirect to an unrelated index page as a soft 404. That's harmless, but they won't pass value. | `next.config.js` (PR #88 block) | L | – | No action needed. Use `410` only if GSC shows crawl noise. |

---

## 3. Exact code and meta changes

### 3.1 Titles and meta descriptions (all claim-checked, titles ≤61 chars, descriptions ≤152)

| Page | File:line | New `<title>` | New meta description |
|---|---|---|---|
| Home | `pages/index.tsx:41-42` | Nature's Way Soil \| Natural Lawn, Soil & Pasture Care | Family farm in Snow Hill, NC making liquid soil conditioners, biochar and living compost. Shop by problem: dog spots, clay soil, tired pastures. |
| Dog funnel | `pages/dog-urine-lawn-repair.tsx:138-141` | Dog Urine Lawn Spot Repair, No Green Dye \| Nature's Way Soil | Enzyme and humic-acid treatment that helps grass recover from dog urine spots over time. Not a dye, no green colorants. Save 15% when you buy direct. |
| Clay | `pages/compacted-clay-soil.tsx:8-9` (as `seoTitle`/`seoDescription` props) | Clay Soil Conditioner for Compacted Lawns \| Nature's Way Soil | Humic, fulvic and kelp conditioners that support water movement and roots in hard clay lawns. Works best alongside core aeration. Sizes to 2.5 gal. |
| Pasture | `pages/pasture-hay-farmers.tsx:10-13` | Horse Safe Hay & Pasture Fertilizer \| Nature's Way Soil | Microbial liquid fertilizer for hay fields, horse pastures and lawns. Graze once the spray has dried, as directed on the label. 1 and 2.5 gal sizes. |
| Garden | `pages/home-garden-fertilizer.tsx:10-13` | Natural Liquid Garden Fertilizer \| Nature's Way Soil | Liquid fertilizers and living compost for vegetables, tomatoes, fruit trees and flowers, made in small batches on our NC family farm. |
| About | `pages/about.tsx:9-10` | About Our Family Farm in Snow Hill, NC \| Nature's Way Soil | Nature's Way Soil is a family farm in Snow Hill, North Carolina making liquid fertilizers, biochar and living compost for lawns, gardens and pastures. |
| Shop | `pages/shop.tsx:89-90` | Shop Natural Lawn & Garden Products \| Nature's Way Soil | Liquid humic and kelp conditioners, dog spot lawn repair, biochar, living compost and pasture fertilizer. Save 15% when you buy direct. |
| Pet odor | `pages/pet-lawn-spot-odor-control.tsx:8-9` (props) | Outdoor Pet Odor & Lawn Spot Control \| Nature's Way Soil | Soil-level treatment for pet urine spots and odor on lawns, dog runs and kennel areas. Not a dye. Bulk sizes and quotes for facilities. |
| Biochar (public) | `pages/liquid-biochar-soil-restoration.tsx:8-9` (props) | Liquid Biochar for Parks & Public Grounds \| Nature's Way Soil | Where liquid biochar fits in turf and landscape programs for parks, schools and agencies: what it does, rates, sizes and how to request a quote. |
| Lawn & Soil Recovery (product) | `pages/product/lawn-soil-recovery-system.tsx:80-84` | keep current | Humic acid, fulvic acid and kelp concentrate that supports roots and soil structure in yellow, stressed or tired lawns. 32 oz to 2.5 gallon sizes. |
| SEO defaults | `components/SEO.tsx:25-26` | Nature's Way Soil \| Natural Lawn, Soil & Pasture Care | Natural liquid fertilizers, soil amendments, biochar and living compost from our family farm in Snow Hill, NC. Pet-safe when used as directed. |
| Blog template | `pages/blog/[slug].tsx:74` | `` {`${article.seoTitle \|\| article.title} \| Nature's Way Soil`} `` | (unchanged: uses `seoDescription`) |

**Dog funnel H1** (`dog-urine-lawn-repair.tsx:156`): `Repair Dog Urine Spots From the Soil Up`. The keyword phrase is now in the H1, and the existing first paragraph (`:159`) already has "dog urine" and "not a dye" within the first 100 words. Also change "Lawn Revitalizer" to "Lawn Repair" at `:20,28,141,159,235` (conflict #2).

**Product titles and descriptions.** Add optional `seoTitle` and `seoDescription` to `ProductData` (`data/products.ts:2-24`). `ProductSEO` uses them when present.

| ID | `seoTitle` (" \| Nature's Way Soil" is appended) | `seoDescription` |
|---|---|---|
| NWS_001 | Humic & Kelp Lawn Soil Conditioner, 32 oz | Humic acid and kelp conditioner for compacted lawns. Helps water move into hard soil and supports grass roots. Mix 2 oz per gallon. 32 oz concentrate. |
| NWS_002 | Horticultural Activated Charcoal, 4 Quarts | Horticultural activated charcoal (biochar) for potting mixes, terrariums and garden beds. Supports drainage and gives soil microbes a home. 4 quarts. |
| NWS_004 | Soil Booster & Loosener for Hard Soil | (use description) |
| NWS_006 | Liquid Kelp Fertilizer, Cold-Processed | Cold-processed liquid kelp for lawns, gardens and vegetables. Supports roots and recovery from heat, drought and transplant stress. 32 oz to 2.5 gal. |
| NWS_011 | Liquid Humic & Fulvic Acid with Kelp | Liquid humic acid, fulvic acid and kelp concentrate for lawns and gardens. Supports roots, soil structure and nutrient availability. 32 oz to 2.5 gal. |
| NWS_013 | Enhanced Living Compost, 10 lb | (use description) |
| NWS_014 | Dog Urine Neutralizer & Lawn Repair | Enzyme and humic-acid lawn treatment that helps grass recover from dog urine spots over time. Not a dye, no green colorants. 32 oz and 1 gallon. |
| NWS_018 | Seaweed & Humic Acid Lawn Treatment | 4.5% North Atlantic seaweed and 4.5% humic acid lawn treatment. 2 oz per gallon covers 1,000 sq ft. Supports roots and soil biology over time. |
| NWS_021 | Horse Safe Hay, Pasture & Lawn Fertilizer | Microbial nitrogen liquid fertilizer for hay fields, pastures and lawns. Horses may graze once the spray has dried, per label directions. 1 and 2.5 gal. |
| NWS_022 | Pasture & Lawn Recovery System with Liquid Biochar *(no suffix)* | Liquid biochar, humic and fulvic acids, kelp, BM-1 biology and yucca in one concentrate to support stressed hay fields, pastures and lawns. 2.5 gal. |
| NWS_023 | Living Soil Revitalizer | (use description) |

### 3.2 `components/ProductSEO.tsx`: full replacement (per-size Offers, return policy, no AggregateOffer)

```tsx
import Head from 'next/head';
import SEO from './SEO';

const SITE_URL = 'https://www.natureswaysoil.com';
const FALLBACK_IMAGE = `${SITE_URL}/images/hero-poster.jpg`;

// Matches pages/terms.tsx "Returns and Refunds": 30 days, unused items in original
// packaging, customer pays return shipping unless defective.
export const RETURN_POLICY = {
  '@type': 'MerchantReturnPolicy',
  '@id': `${SITE_URL}/#return-policy`,
  applicableCountry: 'US',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 30,
  returnMethod: 'https://schema.org/ReturnByMail',
  returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
  itemCondition: 'https://schema.org/NewCondition',
  merchantReturnLink: `${SITE_URL}/returns`,
};

type ProductSEOInput = {
  id: string; name: string; price: number; description: string; category: string;
  image: string; images?: string[]; inStock: boolean;
  sizes?: Array<{ name: string; price: number; sku?: string }>;
  seoTitle?: string; seoDescription?: string; gtin?: string;
};

const absoluteUrl = (src: string) => (src.startsWith('http') ? src : `${SITE_URL}${src.startsWith('/') ? '' : '/'}${src}`);
function metaDescription(text: string) {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length <= 158 ? clean : `${clean.slice(0, 155).replace(/\s+\S*$/, '')}…`;
}
function pageTitle(product: ProductSEOInput) {
  const short = product.seoTitle || product.name.split(/\s[–—-]\s/)[0].trim();
  return /nature'?s way soil/i.test(short) ? short : `${short} | Nature's Way Soil`;
}

/** `path` = canonical path of THIS product (e.g. /product/liquid-kelp-fertilizer).
 *  `canonicalPath` overrides it when another page is the preferred URL (e.g. NWS_014 → /dog-urine-lawn-repair). */
export default function ProductSEO({ product, path, canonicalPath }: { product: ProductSEOInput; path: string; canonicalPath?: string }) {
  const url = `${SITE_URL}${canonicalPath || path}`;
  const sizes = product.sizes?.length ? product.sizes : [{ name: 'Standard', price: product.price, sku: product.id }];
  const images = [...new Set([product.image, ...(product.images || [])].filter(Boolean))]
    .map((src) => src.split('?')[0])
    .filter((src) => !src.endsWith('.svg'))
    .map(absoluteUrl);
  if (!images.length && process.env.NODE_ENV !== 'production') {
    console.warn(`ProductSEO: ${product.id} has no JPG/PNG image; schema falls back to the site hero.`);
  }
  const description = metaDescription(product.seoDescription || product.description);

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${SITE_URL}${path}#product`,
    name: product.name,
    description,
    image: images.length ? images : [FALLBACK_IMAGE],
    url: `${SITE_URL}${path}`,
    sku: sizes[0].sku || product.id,
    ...(product.gtin && { gtin: product.gtin }),
    category: product.category,
    brand: { '@type': 'Brand', name: "Nature's Way Soil" },
    offers: sizes.map((s) => ({
      '@type': 'Offer',
      name: s.name,
      sku: s.sku || product.id,
      price: s.price.toFixed(2),
      priceCurrency: 'USD',
      availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      url: `${SITE_URL}${path}`,
      seller: { '@id': `${SITE_URL}/#organization` },
      hasMerchantReturnPolicy: { '@id': RETURN_POLICY['@id'] },
    })),
  };

  return (
    <>
      <SEO title={pageTitle(product)} description={description} url={url} type="product" image={images[0] || FALLBACK_IMAGE} />
      <Head>
        <script key="product-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      </Head>
    </>
  );
}
```

Notes:
- `shippingDetails` is deliberately left out. Shipping is "calculated at checkout" (`pages/shipping.tsx:35`) and the $50 free-shipping threshold isn't confirmed. Set shipping in Merchant Center, or add `OfferShippingDetails` once the rules are confirmed.
- `gtin`: only NWS_021 has one, in top-products.json (`00860015921628`). Add it to products.ts only after the owner confirms it matches the canonical ASIN (conflict #1).
- Do **not** add `Review` or `AggregateRating` until real, attributable reviews are on the page.

**`components/SEO.tsx`.** Replace `organizationSchema` and `websiteSchema` (`:37-60`). Delete `localBusinessSchema` (`:100-127`) and its script (`:180-185`). Delete the `productData` branch (`:62-97`, `:172-179`) now that ProductSEO emits its own. Also remove the `<meta name="keywords">` at `:133`, which Google ignores.

```ts
const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': 'https://www.natureswaysoil.com/#organization',
  name: "Nature's Way Soil",
  alternateName: 'Natures Way Soil',
  url: 'https://www.natureswaysoil.com/',
  logo: 'https://www.natureswaysoil.com/images/logo.png', // file must be added (currently 404), PNG ≥112x112
  description: 'Family farm in Snow Hill, North Carolina making natural liquid fertilizers, soil amendments, biochar and living compost.',
  telephone: '+1-252-560-7390',          // values already in SEO.tsx:105-114
  email: 'sales@natureswaysoil.com',
  address: { '@type': 'PostalAddress', streetAddress: '533 Eden Church Rd.', addressLocality: 'Snow Hill', addressRegion: 'NC', postalCode: '28580', addressCountry: 'US' },
  sameAs: [ // verify each profile resolves before shipping
    'https://www.facebook.com/natureswaysoil',
    'https://www.instagram.com/natureswaysoil',
    'https://www.youtube.com/@natureswaysoil',
    'https://www.pinterest.com/natureswaysoil',
    'https://twitter.com/natureswaysoil',
    'https://www.amazon.com/dp/B0FG38YYJ5',
  ],
  hasMerchantReturnPolicy: RETURN_POLICY, // import { RETURN_POLICY } from './ProductSEO'
};
const websiteSchema = {
  '@context': 'https://schema.org', '@type': 'WebSite',
  '@id': 'https://www.natureswaysoil.com/#website',
  name: "Nature's Way Soil", alternateName: 'Natures Way Soil',
  url: 'https://www.natureswaysoil.com/',
  publisher: { '@id': 'https://www.natureswaysoil.com/#organization' },
};
```
Also add `key="canonical"` to the canonical `<link>` at `SEO.tsx:136`, and make `url` required (`:7`).

> Pages that don't use `<SEO>` (dog funnel, blog posts, `/pasture-hay-farmers`, `/home-garden-fertilizer`, `/about`, `/shop`) emit no Organization schema. Either switch them to `<SEO>`, or render `organizationSchema` once in `components/Layout.tsx`.

### 3.3 `/dog-urine-lawn-repair`: JSON-LD (paste inside `<Head>`, `pages/dog-urine-lawn-repair.tsx:137-145`)

Generated from the page's own `faqs` array (`:48-69`), so the markup always matches the visible FAQ. The Offer covers only the size shown on the page that also exists in products.ts (32 oz, $29.99, `EG-PJ13-DA9T`). The $49.99 bundle isn't in products.ts, so it stays out until the owner adds it.

```tsx
<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Product',
      '@id': 'https://www.natureswaysoil.com/dog-urine-lawn-repair#product',
      name: 'Dog Urine Neutralizer & Lawn Repair',
      description: 'Enzyme and humic-acid lawn treatment for yellow spots caused by dog urine. Works at the soil level to help grass recover over time. Not a dye, no green colorants. Pet-safe when used as directed.',
      image: ['https://www.natureswaysoil.com/images/products/NWS_014/main.jpg'],
      sku: 'EG-PJ13-DA9T',
      category: 'Lawn Care',
      brand: { '@type': 'Brand', name: "Nature's Way Soil" },
      offers: [{
        '@type': 'Offer', name: '32 oz', sku: 'EG-PJ13-DA9T', price: '29.99', priceCurrency: 'USD',
        availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition',
        url: 'https://www.natureswaysoil.com/dog-urine-lawn-repair',
        seller: { '@id': 'https://www.natureswaysoil.com/#organization' },
        hasMerchantReturnPolicy: { '@id': 'https://www.natureswaysoil.com/#return-policy' },
      }],
    },
    {
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.natureswaysoil.com/' },
        { '@type': 'ListItem', position: 2, name: 'Dog Urine Lawn Repair', item: 'https://www.natureswaysoil.com/dog-urine-lawn-repair' },
      ],
    },
  ],
}) }} />
```
Since 2023, Google shows FAQ rich results only on authoritative government and health sites. FAQPage markup here helps machine understanding, not the snippet.

**`/product/NWS_014`.** Pass `canonicalPath="/dog-urine-lawn-repair"` to `ProductSEO` for NWS_014 (`pages/product/[id].tsx:44`) and leave NWS_014 out of the sitemap. Once the funnel also sells the canonical 1 Gallon ($59.99, `T0-MB9Q-JIKC`), upgrade this to a 301 and add that Offer above.

### 3.4 `/product/lawn-soil-recovery-system`: canonical + JSON-LD (pending owner decision #4)

Add at `pages/product/lawn-soil-recovery-system.tsx:85`:
```tsx
<link rel="canonical" href="https://www.natureswaysoil.com/product/lawn-soil-recovery-system" />
<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Product',
  name: "Nature's Way Soil Lawn & Soil Recovery System",
  description: 'Concentrated humic acid, fulvic acid and kelp soil conditioner that supports roots and soil structure in yellow, stressed or tired lawns.',
  image: ['https://www.natureswaysoil.com/images/products/NWS_024/main.jpg'], // add a JPG/PNG render; SVG is not eligible
  brand: { '@type': 'Brand', name: "Nature's Way Soil" },
  // PENDING: prices mirror the visible page (variants, :8-39). Owner must add this product to data/products.ts
  // and reconcile $49.99 (page) vs $44.99 (top-products.json NWS_026) before shipping this block.
  offers: variants.map((v) => ({
    '@type': 'Offer', name: v.sizeName, sku: v.sku, price: v.price.toFixed(2), priceCurrency: 'USD',
    availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition',
    url: 'https://www.natureswaysoil.com/product/lawn-soil-recovery-system',
    seller: { '@id': 'https://www.natureswaysoil.com/#organization' },
    hasMerchantReturnPolicy: { '@id': 'https://www.natureswaysoil.com/#return-policy' },
  })),
}) }} />
```
Also delete the `<meta name="keywords">` stuffing at `:74,85`, and remove the "Best Seller" badge (`:27`), which no sales data supports. Copy check: the subhead "Fix Yellow Grass" (`:106`) reads as an outcome promise. Suggested: "Support for yellow grass, weak roots and tired soil".

### 3.5 Blog post head (`pages/blog/[slug].tsx:74-125`)

```tsx
const SITE = 'https://www.natureswaysoil.com';
const url = `${SITE}/blog/${article.slug}`;
// Featured images don't exist yet (only .placeholder files). Fall back to a product photo per guide.
const FALLBACK_IMG: Record<string, string> = {
  'dog-urine-spot-repair-lawn-health': '/images/products/NWS_014/main.jpg',
  'revive-compacted-clay-soil': '/images/products/NWS_001/main.jpg',
  'humic-acid-kelp-lawn-health-recovery': '/images/products/NWS_011/main.jpg',
  'liquid-biochar-water-retention-lawns': '/images/products/NWS_002/main.jpg',
  'horse-pasture-recovery-solutions': '/images/products/NWS_021/main.jpg',
  'government-turf-care-solutions': '/images/products/NWS_018/main.jpg',
  'power-of-compost-and-worm-castings-for-soil': '/images/products/NWS_013/main.jpg',
};
const img = `${SITE}${FALLBACK_IMG[article.slug] ?? '/images/hero-poster.jpg'}`; // swap to article.featuredImage once the files exist
const modified = article.updatedAt || article.publishedAt;
```
- Replace `og:image` (`:81`), `twitter:image` (`:124`) and the JSON-LD `image` (`:99`) with `img`. Add `<meta property="og:url" content={url} />` and `<meta property="article:modified_time" content={modified} />`.
- JSON-LD: `author` → `{ '@id': 'https://www.natureswaysoil.com/#organization', '@type': 'Organization', name: "Nature's Way Soil" }`, `publisher` → `{ '@id': 'https://www.natureswaysoil.com/#organization' }` (the logo then comes from Organization, once `/images/logo.png` exists). Keep `dateModified: modified`.
- `twitter:site` (`:125`) `@NaturesWaySoil` → `@natureswaysoil`, to match `SEO.tsx:149`.
- Show "Updated {formatDate(modified)}" next to the published date (`:160-162`) when `updatedAt` exists.
- Add `BreadcrumbList` JSON-LD (Home › Blog › title). Link the category crumb (`:148`) or drop it.
- Pass `priority` to `BlogImage` (`:138`) only when a real image exists. Today it preloads a 404 on every post.

**Sitemap `lastmod`** (`scripts/gen-sitemap.js:80-86`):
```js
const articlePattern = /(?:^|\n)\s*(?:"slug"|slug):\s*(["'])([^"']+)\1,[\s\S]*?(?:"publishedAt"|publishedAt):\s*(["'])([^"']+)\3(?:,\s*(?:"updatedAt"|updatedAt):\s*(["'])([^"']+)\5)?/g;
const bySlug = new Map();
for (const match of src.matchAll(articlePattern)) {
  const [, , slug, , publishedAt, , updatedAt] = match;
  if (!bySlug.has(slug)) bySlug.set(slug, updatedAt || publishedAt);
}
```

### 3.6 `components/SeoProblemLandingPage.tsx`

1. Remove the UTM wrapping of internal links. At `:54-61`: `const primaryTrackedHref = primaryHref;`. At `:184-191`: `const trackedHref = product.href;`. The `trackProductCtaClick` calls (`:98-103`, `:200-205`) already record the click. Delete the now-unused imports at `:6`.
2. Replace the internal-note copy:
   - `:140` → `Common signs this is a soil problem, not just a grass problem.`
   - `:159` → `Work through these steps in order. Most lawns need several weeks of steady care, not a single application.`
   - `:180` → `Pick the product that fits the size of the job. Each link shows sizes, mixing rates and directions.`
3. Add props `seoTitle?: string; seoDescription?: string; guide?: { href: string; label: string }`. At `:78`: `<SEO title={seoTitle ?? `${title} | Nature's Way Soil`} description={seoDescription ?? description} url={pageUrl} type="website" />`. After the hero paragraph (`:94`):
```tsx
{guide && <p className="mb-8 text-gray-700">New to this? Start with our guide: <Link href={guide.href} className="font-semibold text-nature-green-700 underline">{guide.label}</Link></p>}
```
4. Remove the visible keyword-chip cloud (`:125-131`). It's keyword stuffing that shoppers can see.

### 3.7 Redirects, product slugs and consolidation (`next.config.js`, inside `redirects()` at `:55`)

**A. Landing → product/funnel consolidation.** Add these redirects, delete the page files, and remove the routes from `STATIC_ROUTES`. Move each page's FAQ onto its destination first (ProductDetail can take an optional `faqs` prop that renders the same `<details>` block plus FAQPage JSON-LD).
```js
{ source: '/fruit-tree-fertilizer', destination: '/product/fruit-tree-fertilizer', permanent: true },
{ source: '/liquid-biochar', destination: '/product/liquid-biochar-soil-conditioner', permanent: true },
{ source: '/pasture-lawn-recovery', destination: '/pasture-hay-farmers', permanent: true },
// After owner decision #4:
// { source: '/lawn-soil-recovery-system', destination: '/product/lawn-soil-recovery-system', permanent: true },
```
Update the links that point at these: `pages/sitemap.tsx:23`, the `/pasture-lawn-recovery` link in `data/blog.ts` (horse guide), and `config/top-products.json` funnel fields (marketing-owned). The `/lawn-soil-recovery-system` funnel named in `brand-context.md` will need updating once decision #4 lands.

**B. Product slugs.** Add `slug` to `ProductData` and to each product. Change `pages/product/[id].tsx` so that `getStaticPaths` maps `p.slug` and `getStaticProps` finds a product by `slug`. Canonical path: `/product/${product.slug}`. Delete `pages/product/liquid-kelp-fertilizer.tsx` and `organic-tomato-fertilizer.tsx` so the catalog entry renders those URLs; static files would win over the dynamic route. Update `pages/index.tsx:123,133` and `pages/shop.tsx:228` to `/product/${product.slug}`, and replace the 32 hard-coded `/product/NWS_0xx` links with a `productUrl(id)` helper.

| ID | New slug | Redirect |
|---|---|---|
| NWS_001 | `liquid-lawn-soil-conditioner` | `/product/NWS_001` → `/product/liquid-lawn-soil-conditioner` |
| NWS_002 | `horticultural-activated-charcoal` | same pattern |
| NWS_003 | `organic-tomato-fertilizer` | (merges the duplicate) |
| NWS_004 | `soil-booster-loosener` | |
| NWS_006 | `liquid-kelp-fertilizer` | (merges the duplicate) |
| NWS_011 | `liquid-humic-fulvic-acid-kelp` | |
| NWS_012 | `liquid-bone-meal-fertilizer` | |
| NWS_013 | `enhanced-living-compost` | |
| NWS_014 | `dog-urine-neutralizer-lawn-repair` | canonical → `/dog-urine-lawn-repair` (§3.3), not in sitemap |
| NWS_016 | `organic-hydroponic-fertilizer` | |
| NWS_018 | `seaweed-humic-acid-lawn-treatment` | |
| NWS_021 | `horse-safe-hay-pasture-fertilizer` | |
| NWS_022 | `hay-pasture-lawn-recovery-system` | |
| NWS_023 | `living-soil-revitalizer` | |

```js
// Product IDs → keyword slugs (Dec 2026). Next.js keeps query strings, so social UTMs survive.
...[['NWS_001','liquid-lawn-soil-conditioner'],['NWS_002','horticultural-activated-charcoal'],['NWS_003','organic-tomato-fertilizer'],
    ['NWS_004','soil-booster-loosener'],['NWS_006','liquid-kelp-fertilizer'],['NWS_011','liquid-humic-fulvic-acid-kelp'],
    ['NWS_012','liquid-bone-meal-fertilizer'],['NWS_013','enhanced-living-compost'],['NWS_014','dog-urine-neutralizer-lawn-repair'],
    ['NWS_016','organic-hydroponic-fertilizer'],['NWS_018','seaweed-humic-acid-lawn-treatment'],['NWS_021','horse-safe-hay-pasture-fertilizer'],
    ['NWS_022','hay-pasture-lawn-recovery-system'],['NWS_023','living-soil-revitalizer']]
  .map(([id, slug]) => ({ source: `/product/${id}`, destination: `/product/${slug}`, permanent: true })),
```
In the same change, **update the destinations in the PR #88 block** that point at `/product/NWS_016` (7 entries) and `/product/NWS_003` (1) so they don't chain. Also check `pages/api/create-checkout-session.ts:108`, which builds a cancel path `/product/${productId}`. It still works through the 301 but adds a hop.

**C. Retire the 12 boilerplate posts** (remove the objects from `data/blog.ts:180-464`):
```js
{ source: '/blog/building-healthy-soil-the-foundation-of-successful-gardening', destination: '/blog/power-of-compost-and-worm-castings-for-soil', permanent: true },
{ source: '/blog/the-science-of-soil-ph-understanding-your-gardens-foundation', destination: '/blog/power-of-compost-and-worm-castings-for-soil', permanent: true },
{ source: '/blog/seasonal-soil-preparation-getting-your-garden-ready-for-spri', destination: '/blog/power-of-compost-and-worm-castings-for-soil', permanent: true },
{ source: '/blog/seasonal-soil-preparation-getting-your-garden-ready-for-fall', destination: '/blog/power-of-compost-and-worm-castings-for-soil', permanent: true },
{ source: '/blog/seasonal-soil-preparation-getting-your-garden-ready-for-wint', destination: '/blog/power-of-compost-and-worm-castings-for-soil', permanent: true },
{ source: '/blog/mulching-magic-how-to-retain-moisture-and-suppress-weeds', destination: '/blog/power-of-compost-and-worm-castings-for-soil', permanent: true },
{ source: '/blog/container-gardening-mastery-growing-abundance-in-small-space', destination: '/blog/power-of-compost-and-worm-castings-for-soil', permanent: true },
{ source: '/blog/vertical-gardening-maximizing-your-growing-space', destination: '/blog', permanent: true },
{ source: '/blog/companion-planting-guide-plants-that-grow-better-together', destination: '/blog', permanent: true },
{ source: '/blog/organic-pest-control-natural-solutions-for-a-healthy-garden', destination: '/blog', permanent: true },
{ source: '/blog/seed-starting-success-from-germination-to-transplant', destination: '/blog', permanent: true },
{ source: '/blog/harvest-and-storage-preserving-your-gardens-bounty', destination: '/blog', permanent: true },
```
Then change the destination at `next.config.js:60,66,81,89,91,99` from `/blog/building-healthy-soil-the-foundation-of-successful-gardening` to `/blog/power-of-compost-and-worm-castings-for-soil`. (The pest-control post also brushes against the "no pesticide claims" rule, which is another reason to retire it.)

### 3.8 Noindex and sitemap scope

`next.config.js:23-29`. Append to `noindexPaths`:
```js
'/bio', '/guide', '/soil-success-guide', '/pasture-boost', '/soil-boost', '/living-compost',
```
`scripts/gen-sitemap.js:14-28`. The new `STATIC_ROUTES`:
```js
const STATIC_ROUTES = [
  '', 'shop', 'solutions', 'about', 'blog', 'contact',
  'government', 'homeowners-landscapers-government', 'pasture-hay-farmers',
  'soil-recovery-systems', 'liquid-biochar-soil-restoration',
  'dog-urine-lawn-repair', 'pet-lawn-spot-odor-control', 'home-garden-fertilizer',
  'compacted-clay-soil', 'soil-advisor', 'shipping', 'returns', 'privacy', 'terms',
  'product/fruit-tree-fertilizer', 'product/liquid-biochar-soil-conditioner',
  'product/lawn-soil-recovery-system',
  // 'lawn-soil-recovery-system' removed pending owner decision #4 (keep it until then if it stays live)
];
```
After the slug migration, build product URLs from `slug` (regex `slug:\s*'([^']+)'`) and skip NWS_014. The result is about 43 URLs: 23 static, 13 products (NWS_014 excluded), 7 guides, give or take decision #4. Today there are 68. The compost guide's link to `/living-compost` should move to the compost product URL.

### 3.9 Missing canonicals (one line each, inside the page's `<Head>`)

`pages/about.tsx:11`, `contact.tsx:34`, `shop.tsx:91`, `government.tsx:195`, `returns.tsx:9`, `shipping.tsx:9`, `privacy.tsx:9`, `terms.tsx:9`, `soil-advisor.tsx:20`:
```tsx
<link rel="canonical" href="https://www.natureswaysoil.com/<route>" />
```
Also delete the duplicate `<meta name="viewport">` tags on those pages (`about.tsx:11`, `shop.tsx:91`, `dog-urine-lawn-repair.tsx:143`, etc.). Next.js already injects one, and `SEO.tsx:156` adds another.

---

## 4. Internal linking: product/solution pages → the 7 guides

| Guide | Link it FROM (file) | Anchor text |
|---|---|---|
| `/blog/dog-urine-spot-repair-lawn-health` | `/dog-urine-lawn-repair` (in the "Dog Spots Are Usually More Than a Surface Problem" paragraph, `:195`), `/pet-lawn-spot-odor-control` (`guide` prop), NWS_014 product page | how to fix dog urine spots on your lawn |
| `/blog/revive-compacted-clay-soil` | `/compacted-clay-soil` (`guide` prop), NWS_001, NWS_004, `/product/lawn-soil-recovery-system` | how to fix compacted clay soil (core vs liquid aeration) |
| `/blog/humic-acid-kelp-lawn-health-recovery` | NWS_011, NWS_018, NWS_006, `/soil-recovery-systems` | what humic acid and kelp do for lawns |
| `/blog/liquid-biochar-water-retention-lawns` | `/product/liquid-biochar-soil-conditioner`, NWS_002, `/liquid-biochar-soil-restoration` | liquid biochar rates and results |
| `/blog/horse-pasture-recovery-solutions` | `/pasture-hay-farmers`, NWS_021, NWS_022 | horse pasture recovery and safe fertilizing |
| `/blog/government-turf-care-solutions` | `/government`, `/homeowners-landscapers-government` | turf care program for parks and public grounds |
| `/blog/power-of-compost-and-worm-castings-for-soil` | `/home-garden-fertilizer`, NWS_013, NWS_023, NWS_003, NWS_012, `/product/fruit-tree-fertilizer` | how much compost and worm castings to use |

**Code.** Create `data/guides.ts`:
```ts
export const GUIDES = {
  dog: { href: '/blog/dog-urine-spot-repair-lawn-health', label: 'How to fix dog urine spots on your lawn' },
  clay: { href: '/blog/revive-compacted-clay-soil', label: 'How to fix compacted clay soil' },
  humic: { href: '/blog/humic-acid-kelp-lawn-health-recovery', label: 'What humic acid and kelp do for lawns' },
  biochar: { href: '/blog/liquid-biochar-water-retention-lawns', label: 'Liquid biochar: rates and results' },
  pasture: { href: '/blog/horse-pasture-recovery-solutions', label: 'Horse pasture recovery and safe fertilizing' },
  government: { href: '/blog/government-turf-care-solutions', label: 'Turf care for parks and public grounds' },
  compost: { href: '/blog/power-of-compost-and-worm-castings-for-soil', label: 'How much compost and worm castings to use' },
} as const;
export const PRODUCT_GUIDE: Record<string, keyof typeof GUIDES> = {
  NWS_001: 'clay', NWS_002: 'biochar', NWS_003: 'compost', NWS_004: 'clay', NWS_006: 'humic', NWS_011: 'humic',
  NWS_012: 'compost', NWS_013: 'compost', NWS_014: 'dog', NWS_018: 'humic', NWS_021: 'pasture', NWS_022: 'pasture',
  NWS_023: 'compost', NWS_FRUIT_TREE_32OZ: 'compost', NWS_LIQUID_BIOCHAR_1GAL: 'biochar',
};
```
In `components/ProductDetail.tsx`, add `import Link from 'next/link';` and `import { GUIDES, PRODUCT_GUIDE } from '../data/guides';`. After `:186` add:
```tsx
{PRODUCT_GUIDE[product.id] && (() => { const g = GUIDES[PRODUCT_GUIDE[product.id]]; return (
  <p className="mb-8 text-gray-700">Want the background first? Read our guide: <Link href={g.href} className="font-semibold text-nature-green-700 underline">{g.label}</Link>.</p>
); })()}
```
**Blog CTA** (`pages/blog/[slug].tsx:219-247`). Replace the generic "Shop Premium Soil Mixes → /shop" with a per-guide CTA:
```ts
const GUIDE_CTA: Record<string, { href: string; button: string }> = {
  'dog-urine-spot-repair-lawn-health': { href: '/dog-urine-lawn-repair', button: 'See the dog spot lawn treatment' },
  'revive-compacted-clay-soil': { href: '/compacted-clay-soil', button: 'See clay soil conditioners' },
  'humic-acid-kelp-lawn-health-recovery': { href: '/product/NWS_011', button: 'See Liquid Humic & Fulvic Acid with Kelp' },
  'liquid-biochar-water-retention-lawns': { href: '/product/liquid-biochar-soil-conditioner', button: 'See Liquid Biochar Soil Conditioner' },
  'horse-pasture-recovery-solutions': { href: '/pasture-hay-farmers', button: 'See hay and pasture fertilizer' },
  'government-turf-care-solutions': { href: '/government', button: 'Request a government quote' },
  'power-of-compost-and-worm-castings-for-soil': { href: '/product/NWS_013', button: 'See Enhanced Living Compost' },
};
```
Heading: "Ready to put this into practice?". Body: "Save 15% when you buy direct." After §3.7B, swap the `/product/NWS_…` hrefs for slugs.

**Navigation.** In `components/Header.tsx:18`, add `{ name: 'Guides', href: '/blog' }`. In `components/Footer.tsx:86-105`, point the four "Products" items at real pages: "Dog Spot Lawn Repair" → `/dog-urine-lawn-repair`, "Clay Soil Conditioners" → `/compacted-clay-soil`, "Liquid Biochar" → `/product/liquid-biochar-soil-conditioner`, "Hay & Pasture" → `/pasture-hay-farmers`. Add "Guides" → `/blog`.

---

## 5. Image alt text

| File:line | Current | Recommended |
|---|---|---|
| `components/ProductDetail.tsx:131` | `{product.name}` (up to ~160 chars) | `` {`${product.seoTitle ?? product.name} ${explicitSizes[0].name} bottle`} `` |
| `pages/dog-urine-lawn-repair.tsx:175` | "Dog on healthy green lawn" (Unsplash stock) | Replace with a real NWS lawn photo, then describe it, e.g. "Dog on a backyard lawn being treated for urine spots" |
| `pages/dog-urine-lawn-repair.tsx:235` | "…Lawn Revitalizer" | "Nature's Way Soil Dog Urine Neutralizer & Lawn Repair 32 oz bottle" |
| `pages/about.tsx:60` | "Nature's Way Soil family farm" (on a stock photo) | Use a real farm photo. Until then: "Farm field at sunrise" (don't claim it's the NWS farm) |
| `pages/homeowners-landscapers-government.tsx:79` | "…Lawn Recovery System liquid humic fulvic acid with kelp" (the photo is NWS_011) | "Nature's Way Soil Liquid Humic & Fulvic Acid with Kelp bottle" |
| `pages/home-garden-fertilizer.tsx:56`, `pasture-hay-farmers.tsx:54` | stock images | Real photos. Keep descriptive alts. Add `width`/`height` or use `next/image`. |
| `components/HeroVideo.tsx:16` | "Nature's Way Soil - Living Soil" | Describe what the poster shows, e.g. "Hands holding dark garden soil on the Nature's Way Soil farm" (only if that's what it shows) |
| `pages/cart.tsx:69-70` | `alt=""` | Fine (decorative; the cart is noindexed) |

---

## 6. Keyword observations (WebSearch tool, Dec 4 2026; no volumes observed; not Google rankings)

| Query | What ranks (observed) | Gap / quick win (estimate) |
|---|---|---|
| dog urine lawn repair | How-to guides: [Pennington](https://pennington.com/all-products/grass-seed/resources/healthy-lawns-and-happy-dogs), [PSU Extension](https://extension.psu.edu/dogs-vs-lawns), [Lawn Love](https://lawnlove.com/blog/how-to-repair-dog-pee-spots-on-grass/), [Sod Solutions](https://sodsolutions.com/sod-university/repairing-dog-pee-spots-on-your-lawn/) (how-to + its own product + FAQ), Bob Vila, Tom's Guide | The format that wins is a how-to guide with a product inside it, which matches the pillar guide. Make sure the guide gets the internal links in §4. |
| dog urine neutralizer for lawn no dye | Retail listings: See Spot Run, Turf Titan K9 Correcter, [Southland Dog Spot](https://southlandorganics.com/products/dog-spot-for-lawns/) (humic acid, active carbon, microbes; 4 oz/gal), Sunday Pet Patch (humic + seaweed + iron "for extra greening"). [NaturVet Yellow to Green](https://www.tractorsupply.com/tsc/product/naturvet-yellow-to-green-lawn-spray-32-oz-1143618) lists "Tinted Dye" as an ingredient. | "Not a dye" is verifiable and rare, so put it in the title and meta (done in §3.1). Add an H2 to the dog guide: "Green dye sprays vs soil treatments". Southland is the closest same-mechanism competitor. |
| humic acid for lawns | [Southland Organics](https://shop.southlandorganics.com/blogs/humate-hub/the-benefits-of-humic-acid-for-lawns) holds several results (Humate Hub), plus Yard Mastery, Lawn Phix, DoMyOwn, Sod Solutions | Long-tail angle: "when to apply humic acid" by soil temperature. Southland cites 55–80°F. Add an NC-specific timing table to the humic guide in our own words. |
| liquid biochar for lawns | A USPTO patent, [Andersons BioChar DG](https://www.lowes.com/pd/The-Andersons-Biochar-DG-Organic-Granular-Soil-Amendment-10-lbs-10000-sq-ft/9304675) retail pages (1–2 lb/1,000 sq ft), [Wakefield](https://wakefieldbiochar.com/science-biochar/using-biochar-for-lawns-and-gardens/) (1 cu ft per 700 sq ft), PDFs | **Few editorial "liquid biochar" guides showed up**, which looks like the best non-branded opening (estimate). Add a "liquid vs granular biochar: rates per 1,000 sq ft" table to the biochar guide. |
| compacted clay soil fix / liquid vs core aeration | LawnStarter, Lawn Love, Clemson HGIC, Pennington, Ask Extension. Extension answers and [LawnStarter](https://www.lawnstarter.com/blog/lawn-care-2/does-liquid-lawn-aeration-work) say core aeration is the proven method and liquid aeration is unproven. | The clay guide's honest "core vs liquid" angle fits what ranks, so keep it. NWS_001's product name says "Liquid Aeration". Keep that copy at "helps / supports" and say it pairs with core aeration (done in the §3.1 meta). |
| horse safe pasture fertilizer | [PSU Extension](https://extension.psu.edu/liming-and-fertilizing-horse-pastures) advises keeping horses off treated fields until about ½ inch of rain. horses.extension.org, Tractor Supply listings. | Add the FAQ "How long should horses stay off pasture after fertilizing?" to the horse guide and `/pasture-hay-farmers`. Fix the NWS_021 "no waiting period" line (§0). |
| "Nature's Way Soil" fertilizer | The tool returned **no natureswaysoil.com result** (other brands only). GSC shows Google does send branded clicks, so this is a limitation of the tool. | Brand disambiguation: Organization `@id`, `alternateName`, `logo` and address on every page (§3.2), plus a consistent name on Amazon and socials. "nature's way topsoil" is another company, so don't target it. "nature's way compost" (8 clicks) is worth owning with the compost product title. |

**Long-tail terms to add as H2s or FAQs inside the existing guides**, not as new posts, so cannibalization doesn't come back: "will grass grow back after dog urine", "dog urine spots vs fungus", "green dye vs soil treatment for dog spots", "liquid biochar application rate per 1000 sq ft", "biochar vs compost for lawns", "when to apply humic acid soil temperature", "liquid aeration vs core aeration on clay", "how long to keep horses off pasture after fertilizing".

---

## 7. Search Console next steps (Domain property now connected)

1. Save a baseline now: Performance (16 months, filter out queries containing "nature" or "natures" for non-branded), Pages (indexed / not indexed reasons).
2. After §3.7 ships, watch "Page with redirect" (expected) and "Duplicate, Google chose different canonical" for `/product/*` and the landing pages.
3. Use URL Inspection → Request indexing for: `/dog-urine-lawn-repair`, the 7 guides, `/compacted-clay-soil`, `/pasture-hay-farmers`, and `/product/liquid-biochar-soil-conditioner`.
4. Enhancements: confirm that Product snippets and Merchant listings detect the §3.2 schema, and that the Breadcrumb and Organization logo validate.
5. Keep the old non-www URL-prefix property for its history. Confirm the apex → www redirect is a 301 (the `gen-sitemap.js:7-9` comment says Vercel does this).

---

## 8. Suggested order of work

1. **Same day (XS–S):** #2, #3, #9, #11, #13, #14 and the §0 claim fixes. No URL changes, low risk.
2. **This week (S):** #1 (retire 12 posts and repoint 6 redirects), #5 (A redirects), #6, #7, #8 and #12.
3. **Next (M):** #10 product slugs, together with the PR #88 destination updates. Then #16 (real photos, next/image, fonts).
4. **Owner decisions:** conflicts #1, #2, #4 and #6, the $50 free-shipping claim, the NWS_021 grazing wording, and stopping the external `blog_articles.json` generator.
