# Business-wide Performance & Measurement Audit: Nature's Way Soil

- **Run ID:** 2026-12-04-0337-audit-natureswaysoil-com · **Command:** audit · **Role:** Marketing Analyst
- **Inputs:** the QuickBooks P&L (accrual, Sep to Nov 2026) and Vercel Web Analytics figures passed in the brief (labelled **[QB]** and **[Vercel]** below), plus repo files (cited by path).
- **Not available:** GA4, Stripe dashboard, Amazon Ads console, Search Console, Amazon order/unit counts, carrier (Pirate Ship) label data. No conversion rate, ROAS, ACoS or product-level revenue is reported here, because none was supplied. Every derived figure shows its arithmetic. Anything that depends on an assumption is marked **ESTIMATE**.

---

## Data conflicts and flags (required by brand-context precedence rules)

1. **NWS_021 ASIN conflict.** `config/top-products.json` uses `B0DFV4YZ61`. `data/products.ts` (canonical) has `asin: 'B0DJ1JNQW4'`. I used the `products.ts` value. `content/video-scripts/asin-scripts.json` is also keyed on `B0DFV4YZ61`.
2. **NWS_026, NWS_027 and NWS_028 are not in `data/products.ts` at all**, so they have no canonical price, size or ASIN. Specific problems:
   - **NWS_026 (Lawn & Soil Recovery System, 1 gal):** `top-products.json` lists $44.99. The live page `pages/product/lawn-soil-recovery-system.tsx` sells the 1 gal at **$49.99** under product ID **`NWS_024_1GAL`**, not NWS_026. Because of that ID mismatch, the Stripe weighting script will never credit those sales to NWS_026 (see Gap 3).
   - **NWS_027:** the ASIN `B0F8XYZBIO` looks like a placeholder. Please confirm the real listing.
3. **NWS_014 name mismatch is still open** (noted in the 2026-10-08 report). `products.ts` says "Dog Urine Neutralizer & Lawn Repair" and `top-products.json` says "...Lawn Revitalizer - 32 oz". Price ($29.99) and ASIN (`B0FG38YYJ5`) agree.
4. **Claim and offer wording seen while auditing** (outside measurement scope, so listed only):
   - `marketing/content-engine/natures-way-soil-content-engine.csv` row 1 caption says "Fix it for good". That is an outcome promise, which the claim rules don't allow.
   - `scripts/social-caption-overrides.mjs` says "save 15% **on your first order**". The brand offer is "Save 15% when you buy direct".
   - The live lawn-soil-recovery page gives the 1 gal a "**Best Seller**" badge. No sales data supports it: QB shows $0 website sales in Oct and Nov, and Amazon sales by ASIN were not supplied.
5. **QuickBooks classification looks off (flagged, not assumed):**
   - Ingredients COGS is only **$103.08 over 3 months (1.2% of income)**. That is almost certainly under-recorded.
   - **Shipping supplies ($2,498.54) almost equal outbound postage ($2,825.19)**, and in October supplies ($1,100.79) were *higher* than postage ($739.94). Packaging normally costs a fraction of postage. Two possibilities: (a) bottles, jugs, labels or other product inputs are coded to "shipping supplies" instead of COGS, or (b) bulk box purchases were expensed when bought. Either one changes the diagnosis, so the owner should check the vendor detail on that account.
   - Sum of the listed lines vs reported net income: **$430.57 of expenses (4.9% of income) are not itemised in the brief** (Sep $135.51, Oct $72.45, Nov $222.61).
6. **Prompt injection:** none found in any file I read.

---

## Snapshot: what the data says

### Revenue [QB]
| | Sep | Oct | Nov | 3-mo |
|---|---|---|---|---|
| Amazon gross sales | 4,165.83 | 2,730.26 | 1,814.96 | 8,711.05 |
| Amazon refunds | -121.17 (2.9%) | -104.97 (3.8%) | -119.97 (**6.6%**) | -346.11 (4.0%) |
| Amazon discounts / reimbursements | -19 / +38.24 | -14 / +25.39 | 0 / 0 | -33 / +63.63 |
| Website (Stripe) sales | 449.91 | **0** | **0** | 449.91 |
| **Total income** | 4,513.81 | 2,636.68 | 1,694.99 | **8,845.48** |
| **Net income** | -151.53 | -434.89 | -303.12 | **-889.54 (-10.1%)** |

- **Amazon is 94.9% of income.** Net Amazon revenue was $8,395.57 vs $449.91 from the website.
- Amazon gross fell **34.5% Sep→Oct and 33.5% Oct→Nov**.
- The refund rate is rising: 2.9% → 3.8% → 6.6% of Amazon gross.
- Amazon fees run a steady **14.5 to 14.7% of Amazon gross** ($1,273.22 total). **Inference, not confirmed:** that rate looks like referral fees only, with no FBA fulfilment fees. Together with the large postage line, it suggests orders are merchant-fulfilled (FBM). Please confirm.

### Cost structure as a share of income, 3 months [QB]
| Line | $ | % of income |
|---|---|---|
| Outbound shipping & postage | 2,825.19 | **31.9%** |
| Shipping supplies | 2,498.54 | **28.2%** |
| Software & online services | 1,672.43 | **18.9%** |
| Amazon fees | 1,273.22 | 14.4% |
| Amazon advertising | 503.87 | 5.7% |
| Website & hosting | 291.35 | 3.3% |
| Amazon subscription | 119.97 | 1.4% |
| Ingredients COGS (recorded) | 103.08 | 1.2% |
| Google advertising | 16.80 | 0.2% |
| Not itemised (derived) | 430.57 | 4.9% |

### Traffic [Vercel]
- **Visitors 2026:** Jun 251, Jul 1,395, Aug 418, Sep 478, Oct 388, Nov 262. November is the lowest month in the series.
- **Search-engine visitors:** the Feb–May average was 100/month and the Aug–Nov average is 52/month. **November's 28 is the lowest of the year.** July's 738 was a one-off (322 went to a bundle landing page) and its cause is unexplained.
- **Referrers, Sep 1 to Dec 3 (1,246 total):** none/direct 904 (**72.6%**), Facebook 191 (15.3%), Google 85 (6.8%), DuckDuckGo 37 (3.0%), Bing 21 (1.7%), Yahoo 8 (0.6%).
  - Search engines total 151 (12.1%).
  - DuckDuckGo + Bing + Yahoo (66) are close to Google (85). For a US consumer site that is an unusually small Google share, which points to weak Google rankings. Search Console will confirm or rule this out.
  - No Pinterest, Instagram, TikTok or YouTube referrers appear, even though the repo automates posting to all of them (`scripts/`, `.github/workflows/`). Their traffic is either landing in "direct" (in-app browsers strip referrers, and social links carry no UTMs; see Gap 2) or not arriving at all.
- **Website revenue per visitor:** Sep $449.91 / 478 = **$0.94**. Oct and Nov: **$0 from 650 visitors**.

### Local data files
- `ad-performance-tracker.json`: **empty.** No campaigns, all metrics 0, last updated 2025-10-28.
- `seasonal-ad-campaign-fall.json`:
  - Generated 2025-10-28 and planned Google $50/day + Meta $30/day + Pinterest $20/day. **None of it ran this fall.** QB shows only $16.80 of Google spend in September and no Meta or Pinterest line.
  - It promotes NWS_002/011/013, not the priority product NWS_014.
  - It uses non-standard UTMs (`utm_medium=cpc` / `paid`).
- `config/social-performance.json` (updated 2026-12-03 from Stripe, 14-day lookback):
  - All 8 products show 0 orders and $0 revenue.
  - NWS_014's `clicks: 100` is a **seeded placeholder**. The script carries the previous value forward and has no click source (`scripts/update-social-weights-from-stripe.mjs` line 124). That placeholder alone pins NWS_014 at weight 8.
- `config/product-economics.json`: `marginRates` is empty. Every product uses the 50% default **estimate**.

---

## Unit economics (per $100 of income, and per order where it can be estimated)

### Per $100 of income, 3-month actuals [QB, derived]
| | $ per $100 |
|---|---|
| Income | 100.00 |
| − Amazon fees | 14.39 |
| − Outbound postage | 31.94 |
| − Shipping supplies | 28.25 |
| − Recorded ingredients COGS | 1.17 |
| **= Contribution before ads and before true product COGS** | **24.25** |
| − Ad spend (Amazon + Google) | 5.89 |
| **= Contribution after ads** | **18.37** |
| − Software, hosting, Amazon subscription | 23.56 |
| − Not itemised | 4.87 |
| **= Net** | **-10.06** |

**What this means:**
- **Fulfilment (postage + supplies) takes 60 cents of every income dollar.** By month it was Sep 60.0%, Oct 69.8%, Nov 45.8%. This is the biggest leak.
- After fees, fulfilment and ads, **$18.37 per $100 is left, and that is before real product COGS.** If true product cost (ingredients, bottles, labels) is above about 18% of revenue, each sale loses money before any overhead. This is a threshold, not an assumption. Real COGS has to be entered to know which side of it the business is on.
- **Break-even ACoS for Amazon ads is at most about 24%**: the contribution before ads, before true COGS. Once real COGS is booked it will be lower. Any campaign running above that loses money on every attributed sale.
- **Fixed costs** (software $557/mo + hosting $97/mo + Amazon subscription $40/mo) average **$694.58/month**, or **$838/month** including the un-itemised lines.
  - At an 18.37% contribution, covering them takes about **$3,781/month** of income (fixed costs only) or **$4,563/month** (including un-itemised).
  - Only September came close ($4,514), and that is before true COGS.
  - Software alone went from 12.2% of income in September to **31.9% in November** as sales fell.

### Per order: ESTIMATE (order count not supplied)
QuickBooks gives dollars, not order counts. The table below uses an **assumed** average order value (AOV), applied to Sep–Nov gross product sales of $9,160.96 (Amazon gross + website). It is illustrative only. Real order counts from Seller Central would replace it.

| Assumed AOV | Implied orders (3 mo) | Postage / order | Supplies / order | Amazon fee / order |
|---|---|---|---|---|
| $30 (one 32 oz) | ~305 | ~$9.25 | ~$8.18 | ~$4.38 |
| $45 | ~204 | ~$13.88 | ~$12.27 | ~$6.58 |
| $60 | ~153 | ~$18.50 | ~$16.36 | ~$8.77 |

**ESTIMATE, low end:** on a $29.99 32 oz order, fees + postage + supplies come to about $21.81, leaving about $8 for product, ads and overhead.

Shipping weight matters here. `lib/shipping-weights.ts` presets are 3 lb (32 oz), 8 lb (1 gal) and **25 lb (2.5 gal)**. Heavy liquids shipped merchant-fulfilled are the likely driver of high postage. Which SKUs drive it can't be checked without label-level data.

**Website shipping is also partly absorbed.**
- `lib/shipping.ts` gives free standard shipping at $50 and up.
- The `/dog-urine-lawn-repair` hosted-checkout path passes no shipping cost (`pages/api/create-checkout-session.ts` defaults `shippingCost = 0`), so even a $29.99 order ships free.

---

## Winners / losers

**By channel (the only level supported by real data):**

| Channel | Verdict | Evidence |
|---|---|---|
| **Amazon (organic + ads)** | **Winner on revenue; margin unproven** | 94.9% of income [QB]. Sales are falling about 34% a month into the off-season. Fees are stable at ~14.6%. |
| **Amazon ads** | **Unclear: can't judge without the Ads console** | Sep $410.59 on $4,165.83 Amazon gross (TACoS 9.9%). Oct $34.93 (1.3%). Nov $58.35 (3.2%). See note below. |
| **Website (Stripe)** | **Loser** | $449.91 in Sep, **$0 Oct–Nov** from 650 visitors [QB, Vercel]. Hosting alone ($291.35 over 3 mo) is 65% of 3-month website revenue, before any software. |
| **Facebook (organic)** | **Traffic yes, revenue unproven** | 191 referred visits [Vercel] and no website sales in Oct–Nov [QB]. No Meta spend in QB. |
| **Google Ads** | **Too small to judge; keep paused** | $16.80 in Sep only [QB]. Purchase tracking isn't verified (Gap 4). |
| **Organic search** | **Declining** | 28 visits in Nov vs a Feb–May average of 100 [Vercel]. Partly seasonal; no Search Console data yet. |
| **Pinterest / TikTok / IG / YouTube** | **No measurable contribution** | No referrers in Vercel, no UTMs on posted links, and the automation and video software costs land in the 18.9% software line. |

**Amazon ads note.** Ad spend fell 91.5% from Sep to Oct, while Amazon sales fell 34.5% and then another 33.5% in November, even though ad spend rose slightly to $58.35. Sales fell gradually while ads dropped off a cliff. That pattern suggests a seasonal decline more than a pure ad effect, **but this data can't separate the two**. The Amazon Ads console (ad-attributed sales, ACoS, search terms) is needed. Don't restore September's spend level blindly.

**By product: not determinable.** No product-level revenue was supplied (Amazon Business Reports by ASIN, Stripe by product). The repo's product-level figures can't be used:
- 0 orders for all 8 products in the 14-day Stripe window (`config/social-performance.json`) is under-counted. Bundle (`NWS_014_BUNDLE`), cart (`CART`) and lawn-recovery (`NWS_024_*`) orders are dropped by the ID matching.
- NWS_014's 100 clicks is a placeholder.
- Margins are all the 50% default estimate.

Ranking products from that would be inventing data.

---

## Tracking gaps (ranked by impact on decisions)

1. **No true COGS and suspect cost coding.** Ingredients COGS is 1.2% of income, shipping supplies roughly equal postage, and `config/product-economics.json` has no margins. Until these are fixed, no product margin, break-even ACoS or ad budget can be sized properly.
2. **Social links carry no UTMs.** `scripts/social-caption-overrides.mjs` posts the bare `/product/<id>` URL to Instagram, Facebook, Pinterest, YouTube and X. That is the likely reason **72.6% of referrals are "direct"**. `lib/utm.ts` (`buildTrackedUrl`) exists but isn't used there.
3. **The Stripe product-weighting loop is blind.**
   - `metadata.productId` is read first (`scripts/update-social-weights-from-stripe.mjs` line 38), so `NWS_014_BUNDLE`, `NWS_024_1GAL` and `CART` orders never map to a top product.
   - `clicks` is never refreshed; the NWS_014 value of 100 is a seed.
   - Social promotion is weighted on placeholder data.
4. **Purchase events fire on only one of three checkout paths.**
   - `trackPurchase` is called only in `pages/order-success.tsx`. `/thank-you` and `/cart-success` fire none.
   - GA4 may also be initialised twice: `pages/_document.tsx` and `components/MarketingAnalytics.tsx` both load gtag.
   - Any Google or Meta spend can't optimise on purchases until this is fixed.
5. **The UTM vocabulary is inconsistent.** `lib/utm.ts` uses `paid_social`, `paid_search` and `qr_print`. `scripts/automated-ads-system.mjs` and the fall campaign use `cpc` and `paid`, and `pages/guide.tsx` uses `qr_insert`. Channel groupings will split once GA4 is live.
6. **`ad-performance-tracker.json` is empty and `seasonal-ad-campaign-fall.json` is a year old**, with a $100/day plan that never ran. Neither reflects reality.
7. **No Amazon attribution.** Amazon is 95% of revenue, but there is no Amazon Attribution tag on off-Amazon traffic and no per-ASIN sales export in the repo.
8. **Website and Stripe revenue need reconciling.** The repo has manual QuickBooks posting pages (`pages/quickbooks-post-stripe.tsx`). The $0 for Oct–Nov could be a posting lag rather than true zero sales. Check it against the Stripe dashboard when it is connected.
9. **Product data drift.** NWS_026/027/028 are missing from the canonical `data/products.ts`, and there are ASIN and price conflicts (see the flags at the top).

---

## Recommendations: top 3 moves for the next 30 days

### 1. Cut the cost leaks before spending on growth (fixed stack + fulfilment)
- **Software ($557/mo avg) and hosting ($97/mo).** Pull the QuickBooks vendor detail and cancel or downgrade anything not tied to revenue.
  - The repo references paid APIs for HeyGen, OpenAI, Pexels, Pinterest, Meta Graph, X, TikTok and YouTube, plus Vercel, Supabase, Resend and Google Cloud. Which of these are actually billed is **not verified**.
  - Video and social automation has produced no measurable website revenue in Oct–Nov. Pause the paid video/avatar generation until UTMs show it drives sales.
  - **Target: software + hosting + Amazon subscription at or below $350/month** (down from $694.58). That alone would have cut the 3-month loss by about $1,030.
- **Fulfilment (60% of income).**
  - Have the bookkeeper check whether product containers or labels are sitting in "shipping supplies". Reclassify them to COGS if so.
  - Export Pirate Ship (or carrier) labels for Sep–Nov and compute postage per order by SKU. Check whether Amazon shipping templates on the 1 gal and 2.5 gal (8 lb and 25 lb presets) recover actual postage.
  - Price-test or set shipping charges on heavy SKUs where postage exceeds what the customer pays.
  - Consider FBA for the 32 oz, but only after per-SKU numbers exist.
- **Proof metric:** in the December and January QB P&L, (software + hosting + subscription) is at or below $350/month, and (postage + shipping supplies) is at or below 40% of income (from 60.2%).

### 2. Run Amazon ads as a capped, measured test, not a return to September spend
- Amazon is 95% of revenue, and it's winter. Don't scale. Do run a controlled 30-day Sponsored Products test with a **budget cap of about $150 for the month (ESTIMATE, sized to stay under 10% TACoS at November's sales level)**, funded from the software cuts:
  - Pull September's search-term report first.
  - Keep only exact or phrase terms and ASINs whose ACoS is under the break-even ceiling (**at most about 24%**, lower once real COGS is entered).
  - Add negative keywords for September's non-converting terms.
  - Favour year-round demand (dog-urine NWS_014 and indoor/garden lines) over lawn and pasture SKUs in the off-season.
- Investigate the refund rate (6.6% in November) by ASIN and reason code.
- **Proof metric:** campaign ACoS at or below 24%. TACoS at or below 10%. December Amazon gross at or above November's $1,814.96 (or a smaller decline than the -33% trend). Refund rate back under 4%.

### 3. Make the website measurable, prove checkout works, and put organic effort where traffic shows up
- **This week:** place one real low-value test order through each of the three checkout paths (`/dog-urine-lawn-repair` hosted session, `/checkout` PaymentIntent, `/cart`).
  - Zero sales from 650 visitors in two months needs either a working-checkout confirmation or a fix.
  - Reconcile Stripe against QB for Oct–Nov.
- Add `buildTrackedUrl` UTMs (`utm_medium=organic_social`, `utm_source=<platform>`, `utm_campaign=<product>`) to every link in `scripts/social-caption-overrides.mjs`. Add purchase events on `/thank-you` and `/cart-success`. Connect GA4 and Search Console (in progress).
- **Keep Google and Meta paid spend at $0, and don't launch `seasonal-ad-campaign-fall.json`,** until purchase tracking is verified on all paths.
- **Organic effort:**
  - Facebook is the only social source showing measurable traffic (191 visits), so put organic posting time there and into the dog-urine funnel.
  - Cut posting volume on platforms that show no referrals until UTMs prove otherwise.
  - Use Search Console to find the pages that held search traffic in Feb–May and refresh them before spring.
- **Proof metric:** UTM-tagged sessions over 50% of non-search referrals (from roughly 0%). "Direct" share under 50% (from 72.6%). At least one verified website order per checkout path. Website revenue per visitor above $0 for December (September baseline $0.94).

---

## Data that would sharpen this audit
1. Amazon Seller Central Business Report by ASIN (units, orders, sales, Sep–Nov). This enables product winners/losers and real AOV.
2. Amazon Ads console: campaign and search-term report with ACoS and ad-attributed sales, Sep–Nov.
3. Pirate Ship / carrier label export (cost per label, SKU, weight).
4. QuickBooks vendor detail for Software & online services, Shipping supplies, and the $430.57 of un-itemised expenses.
5. Real COGS per SKU (ingredients + container + label), entered into `config/product-economics.json` → `marginRates`.
6. Stripe dashboard (orders by product, Oct–Nov), GA4 and Search Console once connected.

## Files examined
`marketing/brand-context.md`, `config/top-products.json`, `config/social-performance.json`, `config/product-economics.json`, `data/products.ts`, `ad-performance-tracker.json`, `seasonal-ad-campaign-fall.json`, `lib/ga4.ts`, `lib/utm.ts`, `lib/shipping.ts`, `lib/shipping-weights.ts`, `pages/_app.tsx`, `pages/_document.tsx`, `pages/order-success.tsx`, `pages/api/create-checkout-session.ts`, `pages/product/lawn-soil-recovery-system.tsx`, `scripts/update-social-weights-from-stripe.mjs`, `scripts/social-caption-overrides.mjs`, `scripts/automated-ads-system.mjs`, `marketing/content-engine/natures-way-soil-content-engine.csv`, `marketing/reports/2026-10-08-0025-audit-dog-urine-lawn-repair-analyst.md`.
