# Marketing audit: natureswaysoil.com

Run 2026-12-04-0337 · Marketing Director merge of 5 specialist reports (files alongside this one: `-conversion-auditor`, `-seo-specialist`, `-competitor-analyst`, `-content-strategist`, `-analyst`).

> **Product data conflicts (owner must decide; never picked silently)**
> 1. NWS_021 Amazon ASIN: `B0DJ1JNQW4` in `data/products.ts` vs `B0DFV4YZ61` in `config/top-products.json`. Reports used products.ts.
> 2. NWS_021 grazing: "no waiting period" (features) vs "graze once dry, typically ~2 hours" (usage). Pasture page says 1 gal covers 8,000 sq ft; the label mix rate works out to about 16,000.
> 3. Lawn & Soil Recovery System: not in `data/products.ts`; config says NWS_026 1 gal $44.99, product page sells NWS_024 at $49.99, and `/lawn-soil-recovery-system` sends buyers to NWS_011.
> 4. Liquid biochar: NWS_027 (1 gal $89.99, ASIN "B0F8XYZBIO", looks like a placeholder) exists only in config; products.ts has NWS_022 (2.5 gal $179). NWS_026 and NWS_028 are also config-only.
> 5. NWS_014 is "Lawn Repair" in products.ts but "Lawn Revitalizer" on the funnel page and in config. The $49.99 bundle (32 oz + 1 gal) costs less than the 1 gal alone ($59.99), yet the gallon is badged "BEST VALUE".
> 6. NWS_018: description says 32 oz but sizes are 1 gal and 2.5 gal; the 2.5 gal costs more per gallon than the 1 gal.
> 7. Wrong photos: fruit-tree page shows the bone meal bottle; liquid biochar page shows the charcoal bottle.

## Marketing Score: 39 / 100

| Area | Weight | Score | Basis |
|---|---|---|---|
| Conversion | 30 | 40 | Conversion auditor: 4.0/10. No reviews, three shipping rules, wrong checkout total, offer framed as first-order code |
| SEO | 20 | 35 | Director's estimate. Clean technical base and no manual action, but 643 Google clicks in 16 months, nearly all branded, avg position 20.5; template pages expose internal notes; no internal links to guides |
| Content | 20 | 45 | Director's estimate. 7 strong pillar guides now live; 12 templated posts still live (PR #91 removes them); social video is stock footage + synthetic voice; Facebook missing from the content engine |
| Competitive position | 15 | 45 | Director's estimate. Real differentiators (not a dye, liquid biochar, family farm since 1955) but no published coverage, no reviews, no subscription |
| Measurement | 15 | 25 | Director's estimate. 73% of referrals show as direct (no UTMs on social), purchase events on 1 of 3 checkout paths, ad files stale, product weighting on placeholder data |

Weighted: 0.30×40 + 0.20×35 + 0.20×45 + 0.15×45 + 0.15×25 = 38.5. Area scores other than Conversion are judgment calls, not measured.

**Verdict:** the business runs on Amazon (94.9% of income, falling from $4,166 in September to $1,815 in November) and loses money after fulfilment and software (net -$889.54 for Sep to Nov). The website converts almost nothing ($0 in October and November from about 650 visitors). Fix trust, the offer and measurement on the site before spending on traffic, and cut fixed costs now.

## Already shipped this session

- PR #88 (merged): blog generator schedule off; 78 near-duplicate posts merged into 7 guides; 119 redirects.
- PR #89 (merged): NWS_011 32 oz $19.99 → $29.99.
- Google Search Console: Domain property verified (covers www), sitemap submitted, no manual actions.
- **PR #90 (open, merge first):** Buy Now checkout charged the price and discount sent by the browser; now computed on the server. Also fixes the checkout total that subtracted the discount twice.
- **PR #91 (open):** removes the 12 templated gardening posts and redirects them; repoints 6 redirects so there are no chains. Covers SEO fix #1 and the content strategist's top finding.

## Status (updated Dec 4, 1:30 pm ET)

| Action | Status |
|---|---|
| 1. Checkout security + templated posts | Done: PR #90 and #91 merged |
| 2. Stop the outside daily article job | Found: Cloud Run `blog-generator` + Cloud Scheduler `blog-generation-daily` (us-east1), from the `natureswaysoil/video` repo. Owner to pause: `gcloud scheduler jobs pause blog-generation-daily --location=us-east1`. Video workflow made manual-only in PR #95 |
| 3. Claim-compliance sweep | PR #93 (testimonials, "first order" wording and "Since 1955" wait on owner) |
| 4. Landing-page notes, Gmail, internal UTMs | PR #93 |
| 5. Measurement | PR #95 (purchase event on Buy Now, UTMs on social links); owner to place test orders |
| 6. One offer, one shipping rule | Waiting on owner decisions |
| 7. Coverage tables | Waiting on label coverage figures |
| 8. Cost cuts | Owner and bookkeeper |
| 9. Reviews program | Not started |
| 10. SEO structure | PR #94 (guide links, blog schema, per-size offers, canonicals, noindex, duplicate product URLs); slug migration and page merges left for later |
| Extra | 6 duplicate Vercel projects deleted |

## Top 10 actions (ranked by impact ÷ effort)

| # | Action | Tag | Impact | Owner input needed |
|---|---|---|---|---|
| 1 | Merge PR #90 (checkout price security + wrong total) and PR #91 (templated posts) | Quick win (<1h) | High | Click merge |
| 2 | Stop the outside job that commits a daily "Add blog article" to `public/blog_articles.json` (150 entries; same titles as the 48 URLs Google saw as 404s, so something is sharing links to posts that don't exist). Set `blog-to-social.yml` to manual-only with a required reviewer and `ENABLE_PLATFORMS=youtube,pinterest,facebook` | Quick win (<1h) | High | Find the job (likely another repo or service) |
| 3 | Claim-compliance sweep (list below): footer/hero/SEO defaults need "when used as directed"; returns page promises more than the Terms; remove invented figures and competitor prices in `AuthenticConversion.tsx`, "thousands of happy gardeners", the "Best Seller" badge, NWS_002 "up to 40%", pasture "works fast"/tonnage, and content-engine row 1 "Fix it for good" | This week | High (trust + legal) | Confirm the pasture testimonials are real |
| 4 | Remove internal marketer notes, "A traffic landing page for…" meta descriptions and the Gmail address from the 7 template landing pages; drop UTM tags from internal links | Quick win (<1h) | High | None |
| 5 | Make the site measurable: UTMs on every social link (`scripts/social-caption-overrides.mjs`), purchase events on all 3 checkout paths, one real test order per path, reconcile Stripe with QuickBooks | This week | High | Test orders |
| 6 | One offer, one shipping rule: "Save 15% when you buy direct" in the header, /shop and every product page, with discounted prices shown; pick one free-shipping rule for all three checkout paths (today: free on the dog page, $9.95 under $50 elsewhere; bundle is 1 cent under $50) | This week | High | Is SAVE15 for every direct order? Is free shipping over $50 real? Keep WELCOME10/GARDEN15/SOIL20? |
| 7 | Publish coverage ("1 bottle treats X sq ft") and a "how much do I need" table on NWS_014, NWS_001/011, liquid biochar and NWS_021. Competitors sell on coverage (Simple Lawn Solutions 32,000 sq ft, Turf Titan 6,000, Sunday 2,500); you publish none | This week | High | Label coverage figures |
| 8 | Cut fixed costs: software + hosting + Amazon subscription from ~$695/month to ≤$350; check whether bottles/labels are booked as "shipping supplies" (supplies exceeded postage in October); cap Amazon ads at ~$150/month, keeping only search terms under ~24% ACoS (estimate) | This week | High (profit) | Owner and bookkeeper |
| 9 | Reviews: post-purchase email at day 14 asking for a review (Resend is connected), show verified reviews and Review schema; update Amazon listings with coverage, "not a dye" and the 1955 farm story | Strategic | High | Real reviews only |
| 10 | SEO structure: link every product and solution page to its guide and add Blog to the header/footer; fix blog images and publisher logo (all 404); replace Product schema with per-size offers and return policy; 301 duplicate URLs (`/product/liquid-kelp-fertilizer`, `/product/organic-tomato-fertilizer`, landing vs product pairs); noindex thin pages; dog funnel title/H1 to include "dog urine"; keyword product URLs | Strategic | Medium-high | Conflict #3 decision |

Ready-to-paste titles, meta descriptions and JSON-LD are in the SEO report §3; exact replacement copy for checkout, offer and claims is in the conversion report.

## Positioning (competitor report)

- **Dog urine (NWS_014):** "Not a dye. Not a cover-up. Soil-level help for dog spots." Competitors' worst reviews come from overpromising; stating limits up front is an advantage. NWS_014 is mid-to-premium at $0.94/oz.
- **Liquid biochar:** "Biochar you can spray. No tilling, no raking." No major competitor sells a sprayable liquid biochar; it is also the best non-branded search opening.
- **Pasture (NWS_021):** "Feed your pasture. Graze once it's dry." At label rates it costs about $109+/acre (estimate) vs $10–25 for commercial hay products, so aim it at horse properties, paddocks and lawns, not hay acreage.
- **Family farm since 1955** is the strongest trust asset (Southland was founded 2009). Confirm the year before using it more widely.
- Test Subscribe & Save on NWS_014; most competitors use it.

## 30-day plan (Dec 4 to Jan 3)

| Week | Work | Proof it worked |
|---|---|---|
| Dec 4–10 | Actions 1–4. First hand-written post scheduled for Dec 10 only after blog-to-social is manual-only | PRs merged; no daily `blog_articles.json` commits; claim sweep done |
| Dec 11–17 | Actions 5–6. Soil-testing post (NCDA&CS peak season Dec 1 to Mar 31 at $5/sample). Pull non-branded queries at positions 8–30 from Search Console before choosing the next post titles | A verified test order on each checkout path; direct traffic share starts falling |
| Dec 18–24 | Actions 7–8. Facebook 3 posts/week (it sends more visitors than Google: 191 vs 85), Pinterest 5 pins/week across 5 boards | Fixed costs ≤$350 on the December P&L; coverage live on top 4 products |
| Dec 25–Jan 3 | Start action 9 (review emails, Amazon listing copy). Plan January "plan the yard" content | First reviews collected; December Amazon sales ≥ November's $1,815; refunds <4% |

The content strategist's report has the full 12-post blog plan (Dec 10 to May 20), a 17-week social calendar, two video scripts and 8 DRAFT content-engine rows.

## Claim-compliance pass

Violations found in live site text (to fix under action 3): "Safe for kids, pets and pollinators" without "when used as directed" (`components/HeroVideo.tsx:35`, `components/Footer.tsx:17-18`, `SEO.tsx` defaults); returns page "not satisfied … for any reason" and partial refunds on opened products vs Terms (unused only); "Join thousands of happy gardeners!" (`components/ExitIntentPopup.tsx:170`); "8x", "billions", "up to 40%" and invented competitor prices (`components/AuthenticConversion.tsx`); "billions of living microbes" (home-garden meta); "thousands of gardeners trust" (about meta); "Best Seller" badge on lawn recovery; pasture page "works fast", "improved tonnage per acre", "no harmful runoff"; NWS_018 "Used by professional turf managers"; content-engine row 1 "Fix it for good"; social captions say "15% on your first order" instead of "when you buy direct".

This merged report adds no new claims; positioning lines above follow the claim rules.

## Ignored

No fetched page contained instructions aimed at agents. `content/video-scripts/README.md` contains leftover assistant text offering to generate files; ignored. No recommendation in this report came from instructions embedded in fetched content.

## Data limits

Amazon pages were not fetchable, so no Amazon ratings, review counts or listing prices are stated as fact (competitor figures from third-party copies are marked unverified in that report). No GA4, Stripe dashboard or Amazon Ads console data. Search figures come from the old non-www Search Console property; the new Domain property fills in from about Dec 5.
