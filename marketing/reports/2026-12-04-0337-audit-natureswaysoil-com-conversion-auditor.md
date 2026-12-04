# Conversion Audit: natureswaysoil.com

Run ID: 2026-12-04-0337-audit-natureswaysoil-com · Conversion Auditor · Audit date 2026-12-04
Scope: homepage, /shop, /dog-urine-lawn-repair, /product/NWS_014, /compacted-clay-soil, /cart, /checkout (+ the shared components and checkout APIs they use).
Sources: the repo working copy, plus live WebFetch of `/`, `/dog-urine-lawn-repair`, `/product/NWS_014`, `/product/NWS_011` and `/compacted-clay-soil`. The live copy matched the repo for every element I checked, with one exception (NWS_011, below). The Amazon listing (B0FG38YYJ5) could not be read because Amazon blocks automated fetches (robots_disallowed), so this report does not state Amazon's price, rating or review count.

## Updates since the brief (read first)

- **The working copy is behind origin/main.** `data/products.ts:242` in the working copy still prices the 32 oz NWS_011 at **$19.99**. On 2026-12-04 the live product page shows **32 oz $29.99 · 1 Gallon $39.99 · 2.5 Gallon $69.99**, with "Approx. after coupon: $25.49" on the 32 oz. That matches the price change the coordinator reported on main. This report uses the live/main price of $29.99. I had no shell, so I couldn't run `git show origin/main:<path>`. **Every `file:line` reference below is from the working copy, and line numbers may be off by a few on main.** Check them against main before editing.
- **What the NWS_011 change affects:** NWS_011 is the primary product on /compacted-clay-soil (`pages/compacted-clay-soil.tsx:11,29`). The 32 oz now costs the same as NWS_001 and NWS_004. That makes the FAQ advice to start with the 1 gal ($39.99) or 2.5 gal ($69.99) for whole-lawn work (`:53`) a stronger value message, and it should come with prices (Fix #4). The "BEST VALUE" badge on the 2.5 gal is correct for NWS_011 ($28.00/gal versus $39.99/gal).
- **PR #88 (blog merged into 7 guides, 119 redirects) is not audited here.** None of the audited pages link to a blog URL. The dog page's secondary CTA goes to `/guide?src=dog-urine-landing` (`pages/dog-urine-lawn-repair.tsx:46`), or to an environment-variable override. After PR #88, confirm that `/guide` still loads the Yellow Spot Lawn Recovery Guide and isn't redirected somewhere else. It is the soft-conversion path on the top-priority funnel.

## Data conflicts (flagged per product-precedence rule)

`data/products.ts` (main) is canonical. Where the files disagree, this report uses the products.ts value.

1. **NWS_014 name.** `data/products.ts:330` calls it "Dog Urine Neutralizer & Lawn **Repair**". `config/top-products.json:5`, `pages/dog-urine-lawn-repair.tsx:20,28` and `lib/checkoutCatalog.ts:14` call it "Lawn **Revitalizer**". Shoppers see one name on the landing page and another on the product page and in the cart. Pick one name and use it everywhere.
2. **NWS_014 bundle versus 1 Gallon price.** The landing page sells the "32 oz Hose-End Sprayer + 1 Gallon Refill" bundle for **$49.99** (`pages/dog-urine-lawn-repair.tsx:26-33`, `lib/checkoutCatalog.ts:12-18`). The bundle is not in products.ts. products.ts sells the **1 Gallon alone for $59.99** (`data/products.ts:355`). So the bundle gives more product for $10 less. The product page marks the $59.99 gallon "BEST VALUE" and never mentions the bundle. The owner needs to confirm both prices.
3. **NWS_021 Amazon ASIN.** `data/products.ts:403` has `B0DJ1JNQW4`. `config/top-products.json:68` has `B0DFV4YZ61`. This report uses the products.ts ASIN.
4. **NWS_026, NWS_027 and NWS_028** are in `config/top-products.json` but not in products.ts. NWS_027's `amazonUrl` `B0F8XYZBIO` (`top-products.json:97`) looks like a placeholder. `/product/[id]` returns a 404 for any ID missing from products.ts (`pages/product/[id].tsx:70-72`). So the `websiteUrl` values at `top-products.json:96` (`/product/liquid-biochar-soil-conditioner`) and `:126` (`/product/fruit-tree-fertilizer`) will 404 unless separate static pages exist. I confirmed that `/product/lawn-soil-recovery-system` exists as a static page. I could not list the directory, so check the other two before any social CTA uses them.
5. **NWS_018 "BEST VALUE" is wrong.** The 1 Gallon costs $19.99 and the 2.5 Gallon costs $55.97, which is $22.39 per gallon (`data/products.ts:429-430`). `components/ProductDetail.tsx:157` puts the badge on the highest price, so the 2.5 gal gets "BEST VALUE" while costing more per gallon. Line 154 also says "Larger sizes = better value per ounce". NWS_021 has the same problem in a smaller way ($39.99/gal versus $40.00/gal). The NWS_018 1 Gallon price may itself be a data error; the owner should confirm it.
6. **NWS_011 32 oz price:** $19.99 in the working copy versus $29.99 on main and live (see Updates). This report uses $29.99.

No prompt-injection or agent-directed instructions were found in any page or file I read.

---

## Overall conversion score: **4.0 / 10**

**Verdict:** Visitors get a clear dog-spot landing page, then hit missing social proof, inconsistent shipping, a checkout that shows the wrong total, and several claims the Terms don't support. Amazon is the safer-feeling choice.

Context from the brief (not new data): September–November 2026 website/Stripe product sales were $449.91, about 4.9% of combined web and Amazon sales ($449.91 of $9,160.91). Recorded web sales were $0 in October and November, against 388 and 262 site visitors.

| # | Area | Score | Key evidence |
|---|---|---|---|
| 1 | Above the fold | **5** | The dog page is strong: H1 "Fix Yellow Dog Spots From the Soil Up" (`pages/dog-urine-lawn-repair.tsx:156`) and the price is in the CTA, "Get the Bundle — $49.99" (`:162`). But the hero image is an Unsplash stock dog (`:176`) and the bottle doesn't appear until section 3 (`:234`). The homepage hero is a generic 92vh image (`components/HeroVideo.tsx:12`): "Natural Fertilizer for Greener Lawns, Healthier Gardens & Pastures" (`:32`), with three competing actions (Shop Now / Learn More / Watch Our Story, `:38-57`) and nothing aimed at dog owners. The clay page hero has no product and no price. |
| 2 | Offer & price clarity | **4** | The 15% is framed as a "first order code", not as "save when you buy direct": "15% off your first order: code SAVE15" (`pages/index.tsx:52`), "save 15% on your first order" (`pages/dog-urine-lawn-repair.tsx:302`). Every price is shown before the discount. Shipping has three different rules (see Friction). /shop shows no offer beyond "Prices shown before any checkout promotion." (`pages/shop.tsx:174`). /compacted-clay-soil shows no prices, no 15% offer and no returns line. One good point: a 15% and returns line sits under every dog-page checkout button (`pages/dog-urine-lawn-repair.tsx:128`). |
| 3 | Trust | **3** | No reviews or ratings anywhere. Stock hero photo. A static box on every product page reads "Just finished brewing this week's batch ... on Tuesday ... We'll ship it Thursday" (`components/AuthenticConversion.tsx:24`), and it looks invented. Internal SEO notes are visible to shoppers on the clay page (`components/SeoProblemLandingPage.tsx:140,159,180`). The quote button uses a Gmail address (`:45`). Four different contact emails. **/returns promises more than the Terms allow (must-fix, see #6).** Positives: the ingredient list on the dog page (`:36-44, 356-365`), plus a real phone number and farm address. |
| 4 | Objection handling | **5** | The dog FAQ covers dye, speed, pets and sprayer use (`:48-69`). It doesn't cover kids, how much product a lawn needs (no coverage figure anywhere on the landing page), why to buy here rather than Amazon, or delivery time. It also contradicts itself on application: "Hose-End Sprayer" (`:29`) versus "Dilute according to the product label" (`:282`) versus product usage "mix 4 ounces with 1 gallon" (`data/products.ts:359`). |
| 5 | Friction | **4** | There are three checkout paths with three shipping rules (below). "Buy Now" goes to a custom form with 8 fields, then a second Payment step (`pages/checkout.tsx:340-352, 373`). **The /checkout summary shows a total lower than the amount actually charged** (`pages/checkout.tsx:285`). An exit popup opens after 60 s on every page, cart and checkout included (`components/ExitIntentPopup.tsx:51-57`, mounted in `components/Layout.tsx:21`). On mobile the cart icon is hidden behind the hamburger menu (`components/Header.tsx:58, 140-149`). The 9:16 product video autoplays (`components/ProductDetail.tsx:54,122`). |
| 6 | Claim compliance | **3** | Must-fixes: "safe for kids, pets, and pollinators" in the hero (`components/HeroVideo.tsx:35`) and the footer (`components/Footer.tsx:17-18`). /returns says "not satisfied ... for any reason" and offers partial refunds on opened products (`pages/returns.tsx:25-32`), which contradicts `pages/terms.tsx:76-79`. "Join thousands of happy gardeners!" (`components/ExitIntentPopup.tsx:170`). Unsourced statistics: "8x faster", "billions", "up to 40%", "300+ square meters" (`components/AuthenticConversion.tsx:40-41,52-53`). Invented price comparisons (`:85-105`). Also in `data/products.ts`: "Pet-safe and chemical-free formula" (`:376`), and "no waiting period" (`:452`), which conflicts with "after 2 hours" (`:477`). |

---

## Why a visitor who lands here may still buy on Amazon

These are hypotheses from the evidence, not measured behaviour. The GA4 checks to confirm them are listed below.

1. **No social proof on the site.** No product page shows a review, rating or customer photo. A shopper who is unsure goes to the marketplace where they expect to find reviews.
2. **The site can cost more once shipping is added.** Example: a 32 oz NWS_014 through "Buy Now" is $29.99 − $4.50 (SAVE15) = $25.49. Shipping is then $9.95 by code default (`pages/api/create-payment-intent.ts:78`), because the free-shipping check uses the post-discount subtotal (`:218`). That is $35.44 plus any tax, shown only at the second checkout step. The page itself says "Standard shipping starts at $4.99" (`pages/checkout.tsx:359`). The site gives no delivery-date estimate anywhere. The new $29.99 price for 32 oz NWS_011 follows the same math.
3. **The 15% doesn't read as a reason to buy here.** It is presented as a one-time "first order" code, not as "15% less than Amazon every time you buy direct" (the brand-context offer). Prices are shown before the discount, so at a glance the site looks the same price as anywhere else. Note: I could not read the Amazon price, so confirm Amazon's current price before writing "vs Amazon" copy.
4. **Returns feel worse.** "30-day returns on unused products" with the customer paying return shipping is accurate and must stay as worded. Nothing on the site offsets it with a reason to buy direct: farm-direct batches, a phone line that answers, bundles only available here.
5. **Small signals that lower trust add up:** a stock dog photo, the "brewed Tuesday" box, internal SEO notes, a Gmail quote address, a checkout total that changes, and three contact emails (`support@` in `components/Header.tsx:33`, `sales@` in `components/Footer.tsx:127`, `natureswaysoil@gmail.com` in `components/SeoProblemLandingPage.tsx:45`).
6. **Checkout effort.** "Buy Now" is a hand-built 8-field form plus a separate payment step. Amazon is one tap for a logged-in customer. The dog page and cart both already use Stripe-hosted Checkout with Link, which is the low-friction path. Product pages don't use it.

### Is "save 15% direct" visible where it matters?

| Location | Visible? | Framing | Evidence |
|---|---|---|---|
| Header / promo bar (every page) | **No** | Only "Free shipping on orders over $50!" | `components/Header.tsx:37` |
| Homepage | Yes, 4 times | "first order: code SAVE15" | `pages/index.tsx:52,105,135,145` |
| /shop | **No** | "Prices shown before any checkout promotion." | `pages/shop.tsx:174` |
| /dog-urine-lawn-repair | Yes, under every CTA | "15% off when you buy direct" (good), then "save 15% on your first order" further down (contradicts it) | `:128` vs `:302` |
| /product/NWS_014 | Yes, near price and sticky bar | "first order: code SAVE15" with net estimate | `components/ProductDetail.tsx:148-151,178,197` |
| /compacted-clay-soil | **No** | none | `components/SeoProblemLandingPage.tsx` |
| /cart | Yes | "First-order savings" + net estimate | `pages/cart.tsx:72` |
| /checkout | Yes, but as a manual coupon box | "First purchase discount", "intended for first-time ... only" | `pages/checkout.tsx:363-369` |

The offer is visible on the dog funnel. It is missing from the site-wide bar, /shop and the clay page, and almost everywhere it appears it is worded as a first-order coupon instead of the brand offer, "Save 15% when you buy direct."

### Shipping: one product, three rules

| Path | Free-shipping rule | Under-$50 shipping | Evidence |
|---|---|---|---|
| Dog landing page, Stripe-hosted Checkout | none applied | **$0** (no `shipping_options` are sent) | `pages/api/create-checkout-session.ts:152-191` |
| Cart, Stripe-hosted Checkout | subtotal **before** discount ≥ $50 | $9.95 | `pages/api/create-cart-checkout-session.ts:29` |
| Product "Buy Now" → /checkout | subtotal **after** discount ≥ $50 | $9.95 by default (page says "starts at $4.99"; also mentions Expedited/Overnight options that don't exist in code) | `pages/api/create-payment-intent.ts:76-79,218`; `pages/checkout.tsx:359` |

The $49.99 bundle is 1 cent under the advertised $50 threshold. A shopper who reads the header will assume they pay shipping, even though the dog-page checkout charges none. Confirm with the owner that $0 shipping on dog-page orders is intended. If it is, say so on the page, because it's a strong reason to buy direct. (Shipping amounts are the code defaults. Environment variables can override them, and I didn't read env files.)

---

## Top 5 fixes (ordered by expected impact ÷ effort)

### 1. Fix the /checkout total so it matches what the card is charged (must-fix, ~10 min)
**File:** `pages/checkout.tsx:285` and `:359`
`breakdown.total` from `/api/create-payment-intent` already has the discount taken off (`pages/api/create-payment-intent.ts:217-220`). The page subtracts it a second time. Example with the 32 oz NWS_014, a non-NC address and default env values: the page shows about **$30.94** but the card is charged **$35.44**.

```tsx
// pages/checkout.tsx:285 — replace
const totalCentsValue = breakdown ? breakdown.total - discountCents : null;
// with
const totalCentsValue = breakdown ? breakdown.total : null;
```
Replace the shipping box copy at `:359` so it matches the code:
```tsx
<p><strong>Free standard shipping</strong> on orders of $50 or more after your discount.</p>
<p>Orders under $50: flat-rate standard shipping, shown before you pay.</p>
```
Remove the "Expedited ($8.99) and overnight ($19.99)" line. Those options don't exist in the code.

### 2. Clear the claim and Terms must-fixes (~45 min, protects every page)
- `components/HeroVideo.tsx:35` →
  `Microbe-rich fertilizers, biochar and compost from our family farm. Pet- and kid-friendly when used as directed.`
- `components/Footer.tsx:17-18` →
  `Family-owned farm making microbe-rich fertilizers, biochar and compost. Use as directed on the label.`
- `pages/returns.tsx:25-32`: replace both paragraphs with wording that matches `pages/terms.tsx:76-79`:
  `Unused products in their original packaging can be returned within 30 days of delivery. Return shipping is paid by the customer unless the item arrived damaged, defective or incorrect. Some products may not be eligible for return. See our Terms of Service for details.`
  (If the owner actually wants to offer partial refunds on opened products, change the Terms first, then the page.)
- `components/ExitIntentPopup.tsx:160-173`: delete "Join thousands of happy gardeners!" and use:
  heading `Save 15% when you buy direct`, subline `Get dog-spot, lawn and soil tips from our farm. Your 15% direct discount is applied automatically at checkout.`
- `components/AuthenticConversion.tsx:24`: remove the default text of `FarmTransparency`, or don't render the component unless a real, dated `weeklyUpdate` is passed in.
- `components/AuthenticConversion.tsx:40-41,52-53`: remove "8x faster", "within hours", "billions", "up to 40%", "300+ square meters". Example replacement for Fertilizer: `Liquid feeds mix into water and reach the root zone as you apply them, so roots can use them sooner than dry products that must break down first.`
- `components/AuthenticConversion.tsx:82-140` (`HonestValue`): stop rendering it. It assumes every fertilizer makes 64 gallons, which is wrong for NWS_021 at 8 oz/gal and NWS_012 at 3 oz/gal, and it invents competitor prices.
- `data/products.ts`: `:376` → `Pet-safe when used as directed`. `:452` → `Livestock may graze once the spray has dried (typically about 2 hours); use as directed`. Also remove or mark as needing evidence: `:76` "up to 40%", `:77` "Filters toxins and heavy metals", `:300` "billions", `:418` "Used by professional turf managers", `:224` "dramatically", `:263` "instant availability". (Make these edits on main, which has the new NWS_011 price.)

### 3. Present the 15% as the brand offer and show the price after discount on the dog funnel (~30 min)
- `pages/dog-urine-lawn-repair.tsx:162, 264, 307, 379`, CTA labels:
  `Get the Bundle — $42.49 direct` and `Order 32 oz — $25.49 direct`
  (Stripe takes 15% off $49.99 and $29.99, giving $42.49 and $25.49, matching the estimate already shown at `components/ProductDetail.tsx:150`.)
- `:128` sub-line → `Reg. $49.99 · 15% off when you buy direct, applied at checkout · 30-day returns on unused products (see Terms)`. Make the "Reg." price follow the product.
- `:302` → `Buy direct and save 15%, applied automatically at checkout. Ordering here supports our family farm and gets you the sprayer + gallon bundle.` (Remove "on your first order".) Add `Ships free from our farm.` only after the owner confirms that $0 shipping on this path is intended.
- `components/Header.tsx:37` →
  `Save 15% when you buy direct · Free shipping on orders over $50`
- `pages/index.tsx:52-53` →
  `Save 15% when you buy direct, applied automatically at checkout.` (Drop "first order" and the code chip. The code is applied automatically on every path.)
- Owner decision to record: copy says "first order", the code never enforces it (`pages/api/validate-coupon.ts:29-39`, `lib/firstOrderCoupon.ts`), and the brand context says "when you buy direct". Make all three say the same thing.

### 4. Remove internal notes and the Gmail address from the problem-page template, and add prices (~15 min, fixes /compacted-clay-soil and any page built from this template)
**File:** `components/SeoProblemLandingPage.tsx`
- `:140` → `If any of these sound like your lawn, the soil under it needs help, not just more fertilizer.`
- `:159` → `Work on the soil first, then keep it going with a simple maintenance routine.`
- `:180` → `Pick the size that matches your lawn. Larger concentrates cover more ground per dollar.` (Before publishing, check per-gallon prices: per products.ts this isn't true for NWS_018 or NWS_021. It is true for NWS_011: $29.99 for 32 oz, $39.99 per gallon, $69.99 for 2.5 gal.)
- `:45` → `mailto:sales@natureswaysoil.com?subject=Bulk%20Quote%20Request`
- `:208` "View next step" → `See sizes & prices`.
- Add the shared offer line under the hero CTA: `Save 15% when you buy direct · 30-day returns on unused products (see Terms)`.
- `pages/compacted-clay-soil.tsx:31`: add prices to the NWS_011 card description, e.g. `1 gallon $39.99 · 2.5 gallon $69.99 (32 oz $29.99 for spot use).` Better still, read them from `data/products.ts` so they can't go stale. The NWS_011 price change shows how easily hard-coded prices drift.
- `pages/compacted-clay-soil.tsx:35`: the biochar card sends homeowners to `/government#quote-request`. Point it at a buyable product page, or relabel the card "Bulk / commercial quote".

### 5. Route "Buy Now" through the same Stripe-hosted Checkout the dog page uses, and keep the popup off checkout pages (~1–2 h)
- `components/ProductDetail.tsx:91-104`: in place of `router.push('/checkout?coupon=SAVE15')`, POST to `/api/create-checkout-session` with `{ productId, productName, sizeName, sku, quantity, price, couponCode: 'SAVE15', cancelPath: \`/product/${product.id}\` }` and redirect to `data.url`, as `pages/dog-urine-lawn-repair.tsx:97-109` does. This removes the 8-field form, the second step and the bad total in one change. It also makes the purchase fire through `/order-success`, which already calls `trackPurchase` (`pages/order-success.tsx:37`). `/thank-you` doesn't call it (`pages/thank-you.tsx:60-63`). The server already looks up the real price from `data/products.ts` (`lib/checkoutCatalog.ts:34-50`), so the new NWS_011 price carries through automatically.
  Shipping then needs a decision: either pass `shipping_options` in `create-checkout-session.ts` using the same rule as the cart, or keep $0 and advertise it. Pick one rule for every path.
- `components/ExitIntentPopup.tsx:20`: return early when `router.pathname` is `/cart`, `/checkout`, `/order-success` or `/thank-you`. Drop the 60 s timer on touch devices (`:51-57`), because mobile has no exit intent and the timer only interrupts.

---

## Quick wins (each under 30 min)

1. **Real photo above the fold on the dog page:** `pages/dog-urine-lawn-repair.tsx:175-179`. Swap the Unsplash URL for `/images/products/NWS_014/main.jpg`, or better, a real photo of the bottle on a lawn, with alt `Nature's Way Soil Dog Urine Neutralizer 32 oz hose-end bottle on a backyard lawn`.
2. **Dog H1 using an approved hook** (`:156`): `Dog Spots? Fix the Root Cause, Not the Color.` The current "Fix Yellow Dog Spots" reads as an outcome promise.
3. **Add three FAQs** to `pages/dog-urine-lawn-repair.tsx:48-69`:
   - `Is it safe for my kids and dog?` → `Pet- and kid-safe when used as directed. Keep pets and children off treated areas until the product has dried or been watered in.`
   - `How much do I need?` → coverage per 32 oz and per gallon, taken from the label. **The owner must supply this figure.** It isn't in products.ts or on the page.
   - `Why buy here instead of Amazon?` → `Buying direct saves 15%, applied automatically at checkout. The sprayer + gallon bundle is only sold here, and you're ordering straight from the family farm that makes it.`
4. **Fix the hose-end versus dilute contradiction:** make `:29`, `:282` and `data/products.ts:358-361` describe the same application method. Also remove "activate neutralizing microbes" (`data/products.ts:358`). The ingredient list (`:36-44`) contains no microbes.
5. **Link the bundle from the product page:** add a line under the size picker in `components/ProductDetail.tsx` (around `:161`) when `product.id === 'NWS_014'`: `Want the sprayer + 1 gallon refill? Get the bundle → /dog-urine-lawn-repair`.
6. **Fix the "BEST VALUE" badge** at `components/ProductDetail.tsx:157`. Compute the lowest price per unit (needs a unit field per size), or remove the badge and line `:154` until that exists.
7. **Show the cart on mobile:** in `components/Header.tsx` render the cart icon outside the `hidden md:flex` block (`:58`), next to the hamburger button.
8. **Homepage hero:** in `components/HeroVideo.tsx:38-43` change the primary CTA to `Shop dog-spot lawn repair` → `/dog-urine-lawn-repair`, change the secondary to `Shop all products` → `/shop`, and remove "Learn More". Drop `h-[92vh]` to `h-[70vh]` (`:12`) so the problem selector starts to show on mobile.
9. **Remove buyer-facing internal copy** at `pages/index.tsx:116` ("strong customer intent") → `Good places to start, by the problem you're solving.`
10. **Unverified claims to confirm or remove:** "Family Farm Since 1955" (`components/Header.tsx:52`, `components/HeroVideo.tsx:30`, `components/Footer.tsx:14`) isn't in the brand context, so the owner must confirm it. "HARD TO FIND" and "few sellers offer" (`pages/index.tsx:90,95`) can't be substantiated.
11. **Post-PR #88 check:** open `/guide?src=dog-urine-landing` on production and confirm it returns the dog-spot guide, not a redirect to an unrelated guide.

## Other risks noticed (not conversion copy, pass to the developer)
- `pages/api/validate-coupon.ts:41-73` accepts `SOIL20` (20%), `WELCOME10`, `GARDEN15`, and any `SAVE15xx`. `pages/api/create-payment-intent.ts:176-217` trusts the price and `couponDiscount` the browser sends. Anyone can lower their own price on the /checkout path. Fix #5 avoids this path, and the endpoint should check prices against products.ts.
- Stripe's `duration: 'once'` (`lib/firstOrderCoupon.ts:14`) only matters for subscriptions. It doesn't limit SAVE15 to a first order.
- `pages/checkout.tsx:91-112` (the `?productId=` checkout link) reads prices from the bundled `data/products.ts`. Make sure the deploy that carries the NWS_011 price change rebuilds the site, so no cached page shows $19.99 while checkout charges $29.99.

## What to measure (no analytics numbers are invented here)
- **GA4 funnel exploration**, Sep 1 – Dec 3, broken down by `device_category` and `session_source`: `page_view` (/dog-urine-lawn-repair) → `product_cta_click` → `begin_checkout` → `purchase`. Do the same for `/product/*` → `add_to_cart` → `begin_checkout` → `purchase`. This shows whether visitors never click, or click and drop out at Stripe.
- **Check the purchase event fires on every path.** `/order-success` calls `trackPurchase`. `/thank-you` (the Buy Now path) doesn't appear to, so GA4 can under-count site sales.
- **Stripe dashboard:** Checkout Sessions created versus completed for Oct–Nov. A high abandonment rate points at shipping or the total at the payment step.
- **Vercel runtime logs** for `/api/create-checkout-session`, `/api/create-cart-checkout-session` and `/api/create-payment-intent` errors. Any 4xx/5xx on the primary CTA is a direct cause of $0 sales.
- **Facebook traffic (191 visits):** use a GA4 segment `session_source = facebook` × device to see whether mobile visitors reach a CTA, and track `generate_lead` from the exit popup.
- **After PR #88:** check GA4 `page_view` on `/guide` and the 7 guide pages for sessions that continue to `/dog-urine-lawn-repair`. Check Vercel logs for 404s on old blog URLs that the 119 redirects may have missed.
- **NWS_011 price change:** compare `add_to_cart` for the 32 oz versus the 1 gal before and after the change. The 1 gal is now only $10 more.
- **Amazon:** get the owner to supply NWS_014's current Amazon price, rating count and delivery promise so the "save 15% direct" comparison is accurate.
