# Competitor Analysis: Nature's Way Soil core categories

- **Run ID:** 2026-12-04-0337-audit-natureswaysoil-com
- **Agent:** Competitor Analyst
- **Date:** 2026-12-04
- **Scope:** (1) dog urine lawn repair, (2) liquid soil conditioner / liquid aeration for compacted clay, (3) liquid biochar, (4) horse-safe pasture and hay fertilizer
- **Inputs:** `marketing/brand-context.md` (binding rules), `data/products.ts` (canonical product data), `config/top-products.json` (marketing fields only), live competitor and retailer pages (fetched 2026-12-03/04)

---

## 0. Read this first: data conflicts and compliance flags

### 0.1 Product data conflicts (`data/products.ts` is canonical, so its values are used throughout)

| # | Item | `data/products.ts` | Other source | Action |
|---|------|--------------------|--------------|--------|
| 1 | NWS_011 Humic & Fulvic + Kelp, 32 oz | **$29.99** (1 gal $39.99, 2.5 gal $69.99) | Coordinator update mid-run said the same. Earlier read of the file this run showed $19.99. | Confirmed in file. Report uses $29.99. Make sure Amazon ASIN B0F9V46JPP matches. |
| 2 | NWS_021 Horse Safe Hay/Pasture, ASIN | `B0DJ1JNQW4` | `top-products.json`: `B0DFV4YZ61` | **Conflict.** Owner needs to confirm the live ASIN. |
| 3 | NWS_021 formula description | "microbial nitrogen fertilizer blend" | `top-products.json`: "worm castings, kelp, humic acid, yucca, and beneficial microbes" | Ingredient story differs between files. Confirm the label. |
| 4 | Liquid biochar SKU | Only NWS_022 (Hay, Pasture & Lawn Recovery System with Liquid Biochar, 2.5 gal, $179.00, no ASIN) | `top-products.json` has NWS_027 Liquid Biochar Soil Conditioner 1 gal $89.99, ASIN `B0F8XYZBIO`. NWS_027 is not in `products.ts`. | NWS_027 is not canonical. The ASIN `B0F8XYZBIO` looks like a placeholder. **Do not use it until it is verified.** `/compacted-clay-soil` also names a "Liquid Biochar Soil Amendment" with no price. |
| 5 | NWS_026 Lawn & Soil Recovery System, NWS_028 Fruit Tree w/ Liquid Biochar | Not present | Present in `top-products.json` | Not canonical. Left out of the price comparison. |
| 6 | NWS_014 bundle | 32 oz $29.99; 1 gal $59.99. No bundle SKU. | Live `/dog-urine-lawn-repair` shows a "Best Value" bundle (32 oz hose-end + 1 gal refill) for **$49.99** | The bundle costs less than the gallon alone. Confirm the bundle is intended and add it to `products.ts`. |
| 7 | NWS_018 Seaweed & Humic | 1 gal $19.99; 2.5 gal $55.97 | n/a | The 2.5 gal works out to $22.39/gal, which is more per gallon than the 1 gal. This looks like a pricing error. |
| 8 | NWS_021 coverage | Usage: 8 oz per gallon of water, ~1,000 sq ft per gallon of solution. That implies **~16,000 sq ft per gallon** of concentrate. | `/pasture-hay-farmers` says "One gallon covers up to 8,000 sq ft" | Inconsistent. Pick one figure and use it on every channel. |
| 9 | NWS_021 grazing | Feature: "no waiting period". Usage: "may graze once the spray has dried, typically after 2 hours". | Site: "Graze after 2 hours" and also "no waiting period". `top-products.json`: "no withdrawal period". | These contradict each other. Recommend saying "Graze once spray has dried (about 2 hours), when used as directed" everywhere. |

### 0.2 Claim-rule flags on our own pages/data (found while benchmarking; not edited)
- **`/pasture-hay-farmers`** shows three named testimonials (Dale W., Rachel F., Stan M.). One mentions "improved tonnage per acre", another "works fast", and the page says "no harmful runoff". Brand rules forbid invented testimonials and instant or fast-result framing. **The owner should confirm these are real, attributable customers**, or remove them. The yield and "works fast" wording also breaks the "over time" rule.
- **Site footer:** "Safe for kids, pets, and pollinators" lacks the required "when used as directed".
- **`data/products.ts` feature bullets that are unsourced or hype:** NWS_002 "Improves water retention by up to 40%" and "Filters toxins and heavy metals" (an unsourced statistic and a remediation claim); NWS_011 "Enhances nutrient uptake dramatically"; NWS_018 "Used by professional turf managers" and "Creates greener lawns naturally"; NWS_021 "Creates greener lawns and pastures". These flow to listings, so they should be reviewed.
- **Returns wording on `/dog-urine-lawn-repair`** ("30-day returns on unused products" with a Terms link) is **compliant**. `/pasture-hay-farmers` and `/compacted-clay-soil` show no returns wording.

### 0.3 Fetch limitations (I did not guess at these pages)
- **Amazon product pages could not be fetched** (`amazon.com/dp/B0FG38YYJ5` was blocked by robots). Amazon star ratings and review counts below come from **third-party mirror listings (desertcart)** that reproduce Amazon data. Treat them as approximate and check them in Seller Central or a browser.
- **seespotrunlawnprotection.com was not fetched.** The fetch needed a permission approval that was not granted. See Spot Run data comes from Chewy, Walmart and retailer pages.
- **DoMyOwn's Hay-Now product page failed to load.** Hay-Now data comes from DoMyOwn search snippets and Q&A pages.
- **The PetiGreen official site was not fetched.** PetiGreen data comes from a reseller listing of its Amazon item and a LawnStarter price comparison.
- **The Turf Titan official site was not fetched.** K9 Correcter data comes from Ace, True Value, Zoro and Walmart pages.
- **Prompt-injection check:** no fetched page contained instructions aimed at AI agents.

---

## 1. Nature's Way Soil baseline (from `data/products.ts` unless noted)

| Category | SKU | Sizes / price | $ per fl oz | Published coverage | Key differentiator |
|---|---|---|---|---|---|
| Dog urine | NWS_014 | 32 oz $29.99; 1 gal $59.99 (site bundle 32 oz + 1 gal $49.99, see flag 6) | $0.94 (32 oz); $0.47 (gal) | **None published.** Usage gives only 4 oz/gal for fresh spots, or undiluted for burn spots. | Enzymes + humic/fulvic; **not a dye, no green colorants**; family farm |
| Compaction | NWS_001 Liquid Lawn Soil Conditioner | 32 oz $29.99 | $0.94 | None in sq ft (2 oz/gal of water) | Humic + kelp "liquid aeration" |
| Compaction | NWS_011 Humic & Fulvic + Kelp | 32 oz $29.99; 1 gal $39.99; 2.5 gal $69.99 | $0.94 / $0.31 / $0.22 | 2 oz per 1,000 sq ft, so 32 oz ≈ 16,000 sq ft and 1 gal ≈ 64,000 sq ft (calculated) | Humic + fulvic + kelp |
| Compaction | NWS_018 Seaweed & Humic | 1 gal $19.99; 2.5 gal $55.97 | $0.16 / $0.17 | 2 oz per 1,000 sq ft, so 1 gal ≈ 64,000 sq ft (calculated) | 4.5% Ascophyllum + 4.5% humic (leonardite) |
| Compaction | NWS_004 Soil Booster & Loosener | Quart $29.99 | $0.94 | 4 oz/gal over up to 500 sq ft, so a quart ≈ 4,000 sq ft (calculated) | Organic loosener |
| Liquid biochar | NWS_022 Hay/Pasture/Lawn Recovery System | 2.5 gal $179.00 | $0.56 | None published | Liquid biochar + humic/fulvic + kelp + BM-1 biology + yucca |
| Pasture | NWS_021 Horse Safe Hay, Pasture & Lawn | 1 gal $39.99; 2.5 gal $99.99 | $0.31 | Usage implies ~16,000 sq ft/gal; site says 8,000 (flag 8) | Horse-safe, graze after spray dries (~2 hrs) |

Shared NWS offers (brand context and live site): 15% off when buying direct; 30-day returns on unused products in original packaging; free shipping over $50 (site banner).

---

## 2. Competitor profiles

### 2.1 Dog urine lawn repair

#### Southland Organics: Dog Spot
- **Positioning:** A soil-health fix "at the source". Humic acid, active carbon and beneficial microbes **encapsulate excess nitrogen**. [Product page](https://www.southlandorganics.com/products/dog-spot-for-lawns)
- **Hero/price:** Quart concentrate **$18.50** ($0.58/oz), sold direct. No larger Dog Spot size. Genesis is suggested for large lawns. [Turf collection data](https://shop.southlandorganics.com/collections/turf.oembed)
- **Usage/honesty:** 4 oz per gallon; soak spots; "Dead grass will not green back up — rake it out and reseed"; pets and kids can return once dry. The FAQ says healthy grass fills in "over the growing season". (The search snippet of the page also claims spots are helped "in 7–10 days".) [Dog Spot page](https://www.southlandorganics.com/dog-spot-solution)
- **Offers:** No Dog Spot subscription or bundle. Site-wide there are lawn bundles ($85–$274), lawn programs/subscriptions, and a loyalty program. [Homeowners collection](https://shop.southlandorganics.com/collections/homeowners)
- **Proof:** On-site 3.9 stars / 13 reviews. Praise: spots recovering, winter or snow-plow damage. Complaints: no change after a week, repeat applications failed, "somewhat expensive", still had to reseed. Some reviews are 4–10 years old. Trust badges: A+ BBB, founded 2009, "1,000+ farms helped".
- **Tools:** **Application-rate calculator ("Calculate Exact Quantity for My Area")** and a 5-question FAQ.
- **Channels:** Own Shopify store. No Amazon presence seen on the page (Amazon not checked directly).

#### See Spot Run (Turf Perk)
- **Positioning:** Living microbes that "work in the soil, not on the plant"; "Treat the problem, not your pet!"; safer than pH pills and chews. [Walmart listing](https://www.walmart.com/ip/583815409), [garden-center listing](https://shop.bathgardencenter.com/item/850434002503/See-Spot-Run-Lawn-Repair-32-oz)
- **Hero/price (Chewy):** 32 oz $35.99 ($1.13/oz); 64 oz $59.99 ($0.94/oz); 128 oz $79.99 ($0.63/oz). A hose-end application covers 5,000 sq ft. Reapply every 8 weeks. [Chewy](https://www.chewy.com/see-spot-run-dog-urine-grass-saver/dp/179900)
- **Offers:** Chewy Autoship takes 35% off the first order and 5% after; free 365-day returns (Chewy policy).
- **Honesty line:** Its Walmart copy says it "can't bring dead grass back to life" and tells buyers to remove dead grass and reseed. The listing title still uses "Cures" and "works miracles". [Walmart](https://www.walmart.com/ip/See-Spot-Run-Lawn-Protectant-Cures-Prevents-Dog-Urine-Spots-Safe-Effective-Natural-Lawn-Care-Product-Excellent-Grass-Saver-Pets-Aid-Lawn-Fertilizer-1/583815409)
- **Proof:** Chewy 3.5 stars / 207 ratings (23% one-star). Praise: fewer burn spots; preferred over dosing the dog. Complaints: no change; takes 2–4 weeks and repeat applications; doesn't revive dead grass; cost; marketing overstates results. Amazon: about 3.6 stars / 3,070 ratings per a [mirror listing](https://www.desertcart.nz/products/40811368) (unverified).
- **Channels:** Amazon, Chewy, Walmart, Lowe's, independent garden centers.

#### Turf Titan: K9 Correcter
- **Positioning:** Beneficial bacteria + enzymes + surfactants + humates; "neutralizes the soil's high nitrogen levels"; also an **odor eliminator**. Family owned, non-GMO, made in USA. [Ace](https://www.acehardware.com/p/7040585), [True Value](https://www.truevalue.com/product/744574/turf-titan-k9-correcter-32-oz-6000-sq-ft-coverage-yellow-lawn-spot-repair-744574/), [press release](https://theoutdoorwire.com/releases/9c9600ac-b5da-4dfb-90e2-18d73b8c8e27)
- **Hero/price:** 32 oz hose-end, **$23.99** at Ace ($0.75/oz); **6,000 sq ft** coverage (Ace/True Value). Amazon-derived listings say 8,000 sq ft, so the coverage claims are inconsistent. Zoro lists $24.39; Walmart lists $35.23.
- **Messaging hooks:** "with weekly use, patience brings great results"; "enjoy the lawn immediately" after a 15-minute absorb; "15 seconds of application per spot". [Walmart](https://www.walmart.com/ip/seort/15302161886)
- **Proof:** Amazon ASIN B0BMSQ6B7G at about 3.8–3.9 stars / ~470–490 ratings per [mirror](https://www.desertcart.sg/products/519610237-k9-correcter) (unverified). Review themes: works if expectations are managed (it neutralizes, it doesn't regrow dead grass); hose-adapter fit problems.
- **Channels:** Amazon, Walmart, Ace, True Value / Do it Best, Home Depot (other SKUs), Zoro.

#### Sunday: Pet Patch
- **Positioning:** "Plant science instead of brute force". Humic acid + seaweed + **iron "for extra greening"**. 0-0-0.10. No pesticides. States plainly that it "will not prevent all pet spots". [PetSmart](https://www.petsmart.com/5374933.html)
- **Hero/price:** 42.3 oz ready-to-spray pouch with universal sprayer; covers **50 large spots or 2,500 sq ft**. Prices: $24.99 at PetSmart ($0.59/oz), $17.96 at Walmart ($0.42/oz) [Walmart](https://www.walmart.com/ip/seort/7633866441), $17.99 at Target [Target](https://www.target.com/p/sunday-pet-patch-spot-fertilizer-42fl-oz/-/A-91241831).
- **Offers:** PetSmart promo codes (20% off) and 35% off the first Autoship. Sunday's core model is a lawn-plan subscription with Pet Patch as an add-on ([HelloSubscription](https://hellosubscription.com/?p=748545)). Pet Lawn Bare Repair seed kit claims "Results in just 14 days" ([Ace](https://www.acehardware.com/p/7038636)).
- **Proof:** Target 4.6 stars / 264 ratings; PetSmart 260 reviews. The brand answers negative reviews publicly and routes them to a "Yard Advisor".
- **Channels:** getsunday.com subscription, Target, Walmart, PetSmart, Ace, Lowe's, Shipt. TikTok buzz was reported by [House Digest](https://housedigest.com/1401447/tiktok-dog-lawn-boost-health-sunday).
- **Note for NWS:** The iron is a greening input. It is not a dye, but it gives NWS a fair contrast: NWS_014 has no colorant and no greening agent.

#### PetiGreen
- **Positioning:** A patented soil amendment that restores the soil's **nitrogen cycle** so it can metabolize urine nitrogen. It is explicitly a long game: lawn improvement "after a couple of months" and prevention in "4 to 6 months"; apply every 6 weeks. [Reseller copy of Amazon listing B01EVNEAZW](https://www.importitall.co.za/PetiGreen-Stop-Dog-Urine-Damage-to-Your-Lawn-16-oz-ap-B01EVNEAZW.html)
- **Hero/price:** 16 oz, covers 4,500 sq ft; **$39.95** ($2.50/oz) per [LawnStarter](https://www.lawnstarter.com/blog/reviews/sunday-review/).
- **Related:** LawnMutt (Sound Soil) uses nearly identical nitrogen-cycle copy and sells packs sized to lawn area: small 400–800 sq ft $19.95, medium $39.95, large bottles $69.95 ([LawnMutt](https://reach.dog/shop/soundsoilcom/products/lawnmutt)). I could not confirm whether LawnMutt is a rebrand of PetiGreen.
- **Channels:** Amazon, own site (not fetched), Sunday was once a reseller.

### 2.2 Liquid soil conditioner / liquid aeration (compacted clay)

#### Simple Lawn Solutions: Liquid Soil Loosener (category leader on Amazon)
- **Positioning:** Conditions compacted soil and helps water move vertically. Use it alone or alongside core aeration. Made in USA; family-owned with 25+ years in turf (per the Amazon-derived listing). [Product page](https://simplelawnsolutions.com/products/liquid-soil-loosener-32oz)
- **Hero/price:** 32 oz **$34.99** ($1.09/oz) at **1 fl oz per 1,000 sq ft, so 32,000 sq ft** (about $1.09 per 1,000 sq ft). 64 oz, 1 gal and 2.5 gal also sold.
- **Offers:** Subscribe & Save (10% off the first order, 5% after); free shipping over $50; a "Satisfaction Guaranteed" banner with no terms given.
- **Proof:** Amazon ASIN B071VWCRBD at about 4.2 stars / **~9,185 ratings**; its Root Hume humic/fulvic is about 4.4 / ~3,227 (both per [mirror](https://www.desertcart.co/products/43379165-liquid-soil-loosener-soil-conditioner-use-alone-or-when-aerating), unverified). Review themes: big coverage per bottle; the brand answers soil-test questions through Amazon messaging; one complaint about the product gelling after 2+ years of storage.
- **Tools:** Clear per-1,000 sq ft rates and hose-end dial settings on the page. FAQs are on separate pages. No calculator.

#### Southland Organics: Jump Start / Revival / Genesis
- **Jump Start** (liquid soil conditioner, organic acids, loosens clay): quart $16, 1 gal $31, 2.5 gal $73.
- **Revival** (liquid aerator + microbial dethatcher, fall): quart $19, 1 gal $61, 2.5 gal $124.
- **Genesis** (soil microbes + activated carbon; root growth, germination, "aerate compacted clay"): quart $19, 1 gal $46, 2.5 gal $92.
- Case packs (2×2.5 gal, 4×1 gal) and 9 seasonal bundles ($85–$274). [Turf collection](https://shop.southlandorganics.com/collections/turf.oembed), [Homeowners](https://shop.southlandorganics.com/collections/homeowners)
- **Positioning:** A complete four-step **seasonal biological program** (Genesis, then Omega, then FertALive, then Revival) organized by turf zone and lawn size. This is the strongest "system" competitor to NWS's soil-recovery story.

#### Other notable: Yard Mastery Compaction Cure
- 32 oz $29.99; 6–12 oz per 1,000 sq ft, so 32 oz covers 2,666–5,333 sq ft (about $5.60–$11.25 per 1,000 sq ft). Contains potassium hydroxide, humic/fulvic, kelp and a wetting agent. Coverage is published per pack size. [Walmart](https://www.walmart.com/ip/Compaction-Cure-N-Ext/15468607069)

### 2.3 Biochar (NWS sells liquid; the named competitors sell granular or dry)

#### The Andersons: BioChar DG / HumiChar
- **Positioning:** Patented **Dispersible Granule** technology lets the biochar "bypass the thatch layer" with no raking or tilling. Low dust; stays active for years. **OMRI listed.** [Andersons](https://andersonslawn.com/products/biochar-dg)
- **Price/coverage:** 10 lb **$44.88** for 10,000 sq ft (about $4.49 per 1,000 sq ft); 30 lb **$94.88** for 30,000 sq ft (about $3.16 per 1,000 sq ft). About 15% off with subscription. **Free shipping on all orders.** Not sold in CA or OR.
- **HumiChar:** 30% humic acid + 43% biochar; 12 lb covers 12,000 sq ft (Walmart $59.87); 40 lb covers 40,000 sq ft ($104.88). [Walmart](https://www.walmart.com/ip/362088447), [Target](https://www.target.com/p/the-andersons-humichar/-/A-1004907714)
- **Proof:** About 4.94 stars / 63 reviews on its own site. Downloadable spreader-settings chart, labels and SDS. Q&A covers pets, pH and "do I need to charge it?".
- **Channels:** Own site, Walmart, Target, Lowe's, DoMyOwn, Rachio store.

#### Wakefield BioChar
- **Positioning:** 100% pine-wood biochar; **OMRI listed**; carbon-removal story ("For every 1 pound of biochar, about 2 pounds of CO2 are removed", citing USGS). [Wakefield](https://wakefieldbiochar.com/?p=6060)
- **Price:** 4 qt $14.99 (Tractor Supply); 1 cu ft roughly $34.97–$69.99 at Walmart depending on blend (prices vary widely). Bulk 2-cu-yd super sack suggested at $375. CarbonBoost blends add mycorrhizae and humic acid. [Walmart biochar](https://www.walmart.com/c/kp/biochar), [Tractor Supply](https://www.tractorsupply.com/tsc/product/wakefield-biochar-4-qt-biochar-with-carbonboost-2550690)
- **Lawn use:** Aerate first, then spread and rake in, at about 1 cu ft per 375 sq ft. This is labor-heavy, which is the opening for a liquid biochar.
- **Tools:** An on-page **"Calculate Recommended Bags" calculator** and a downloadable product guide with application-rate tables per 1,000 sq ft and per acre.
- **Channels:** Walmart, Lowe's, Home Depot, Tractor Supply, Amazon (Dealnews mentions Amazon pricing), and bulk/NRCS-grant farm sales.

#### Liquid-carbon adjacent
- Monty's Liquid Carbon (activated humic, not biochar), $84.98 ([DoMyOwn](https://www.domyown.com/montys-liquid-carbon-p-19353.html)), and Southland's "activated carbon" liquids are the nearest *liquid* carbon offers. **No major competitor surfaced in this search sells a sprayable liquid biochar for lawns.**

### 2.4 Horse-safe pasture and hay fertilizer

| Product | Price | Coverage | Est. $/acre | Grazing statement | Proof |
|---|---|---|---|---|---|
| Monty's Hay-Now (N-P-K + S, Fe, Zn) | 2.5 gal $104.89 (DoMyOwn) | 1–2 qt/acre, so 5–10 acres | **~$10–$21** | "safe to apply to fields where animals are present when diluted in water" | DoMyOwn 3.8 / 15 reviews, 31 Q&A ([search snippet](https://www.domyown.com/hay-now-liquid-fertilizer-p-19379.html); page fetch failed) |
| Organic Labs Hay Maker 18-3-4 | 2.5 gal $74.99; 5% off with subscription | up to 3 acres | **~$25** | Wait **24 hours** before grazing; up to 14 days before baling | TSC 4.2 / 35. Complaint: settles out and leaves sprayer residue. [TSC](https://www.tractorsupply.com/tsc/product/organic-labs-hay-maker-18-3-4-25-gal-1013109) |
| Ike's Pasture Booster Prime 30-0-0 | 2.5 gal $99.99 | 218,000 sq ft (~5 acres) | **~$20** | Q&A: safe with cows "once it has dried" | [TSC](https://www.tractorsupply.com/tsc/product/ikes-pasture-booster-prime-30-0-0-60-srn-114259) |
| Gordon's Liquid Lawn & Pasture 20-0-0 | 2.5 gal $52.99 | 15,000 sq ft | ~$154 | n/a | [True Value](https://truevalue.com/product/liquid-lawn-pasture-fertilizer-20-0-0-formula-2-5-gal) |
| **NWS_021 Horse Safe Hay, Pasture & Lawn** | 1 gal $39.99; 2.5 gal $99.99 | ~16,000 sq ft/gal (from usage); site says 8,000 | **~$109 (usage) to ~$218 (site figure)** (estimate) | Graze once spray dries (~2 hrs) | No third-party reviews seen. Site testimonials unverified (see 0.2). |

Context: Extension guidance notes that "60 pounds or less of nitrogen applied per acre of pasture is considered safe" ([horses.extension.org](https://horses.extension.org/?p=940)). Rutgers advises applying ideally after horses have been moved off ([Rutgers](https://extension.rutgers.edu/horse-pasture-management/soil-fertility)). Horse owners are actively asking which pasture fertilizer is safe with animals present; DoMyOwn's Q&A says Hay-Now is the only one it carries for that ([DoMyOwn Q&A](https://www.domyown.com/can-be-used-in-horse-pastures-with-horses-present-qa-94103.html)).

---

## 3. Comparison table: dog urine repair (primary funnel)

| Brand / product | Size / price | $/oz | Coverage (published) | Est. $ per 1,000 sq ft | Mechanism / key claim | Greening input? | Proof (rating / count) | Calculator | FAQ | Channels |
|---|---|---|---|---|---|---|---|---|---|---|
| **NWS_014** | 32 oz $29.99; gal $59.99 | 0.94 / 0.47 | **Not published** | n/a | Enzymes + humic/fulvic, works at the soil level, helps over time | **None, not a dye** | None shown on site; Amazon not fetchable | No | Yes (5 Qs) | Site, Amazon |
| Southland Dog Spot | Quart $18.50 | 0.58 | Not stated (4 oz/gal spot) | n/a | Humic + active carbon + microbes encapsulate N | None stated | 3.9 / 13 (own site) | **Yes** | Yes (5) | Own site |
| See Spot Run | 32 oz $35.99; 128 oz $79.99 | 1.13 / 0.63 | 5,000 sq ft per hose-end app | ~$7.20 (32 oz) | Living microbes neutralize N | None stated | Chewy 3.5 / 207; Amazon ~3.6 / ~3,070* | No (not seen) | Chewy Q&A (26) | Amazon, Chewy, Walmart, Lowe's |
| Turf Titan K9 Correcter | 32 oz $23.99 (Ace) | 0.75 | 6,000 sq ft (8,000 on some listings) | ~$4.00 | Bacteria + enzymes + humates + surfactants; odor | None stated | Amazon ~3.8–3.9 / ~480* | No | No | Amazon, Walmart, Ace, True Value |
| Sunday Pet Patch | 42.3 oz $17.96–$24.99 | 0.42–0.59 | 50 spots / 2,500 sq ft | ~$7.18–$10.00 | Humic + seaweed + **iron "for extra greening"** | **Yes (iron)** | Target 4.6 / 264 | No | Retail Q&A | Subscription, Target, Walmart, PetSmart, Ace |
| PetiGreen | 16 oz $39.95 | 2.50 | 4,500 sq ft | ~$8.88 | Restores the soil nitrogen cycle; slow (months) | None stated | Amazon (not verified) | No | No | Amazon, own site |

\*Amazon figures come from third-party mirror listings and are unverified.

## 4. Comparison table: compaction, biochar and soil conditioners

| Brand / product | Form | Size / price | $/oz | Coverage | Est. $ per 1,000 sq ft | Key claim | Proof | Offers |
|---|---|---|---|---|---|---|---|---|
| **NWS_011** Humic/Fulvic + Kelp | Liquid | 32 oz $29.99; gal $39.99; 2.5 gal $69.99 | 0.94 / 0.31 / 0.22 | 2 oz per 1,000 sq ft (calc. 16k / 64k / 160k sq ft) | ~$1.87 / $0.62 / $0.44 (calc.) | Nutrient availability, soil structure | None on site | 15% direct |
| **NWS_018** Seaweed & Humic | Liquid | gal $19.99; 2.5 gal $55.97 | 0.16 / 0.17 | 2 oz per 1,000 sq ft (calc. 64k sq ft/gal) | ~$0.31 (calc.) | 4.5% Ascophyllum + 4.5% humic | None on site | 15% direct |
| **NWS_001** Liquid Lawn Soil Conditioner | Liquid | 32 oz $29.99 | 0.94 | Not published (2 oz/gal) | n/a | Humic + kelp liquid aeration | None on site | 15% direct |
| **NWS_022** Recovery System w/ Liquid Biochar | Liquid | 2.5 gal $179 | 0.56 | Not published | n/a | Liquid biochar + humic/fulvic + kelp + BM-1 + yucca | None | 15% direct |
| Simple Lawn Solutions Soil Loosener | Liquid | 32 oz $34.99 | 1.09 | 32,000 sq ft | ~$1.09 | Vertical water movement; pairs with core aeration | Amazon ~4.2 / ~9,185* | S&S 10%/5%; free ship $50; "Satisfaction Guaranteed" |
| Southland Jump Start | Liquid | qt $16; gal $31; 2.5 gal $73 | 0.50 / 0.24 / 0.23 | Not fetched | n/a | Loosens clay with organic acids | Not fetched | Bundles, programs, loyalty |
| Southland Revival | Liquid | qt $19; gal $61; 2.5 gal $124 | 0.59 / 0.48 / 0.39 | Not fetched | n/a | Liquid aerator + dethatcher | Not fetched | Same |
| Yard Mastery Compaction Cure | Liquid | 32 oz $29.99 | 0.94 | 2,666–5,333 sq ft | ~$5.62–$11.25 | KOH + humic/fulvic + kelp + wetting agent | 4.2 / 113 (reseller) | n/a |
| Andersons BioChar DG | Granule | 10 lb $44.88; 30 lb $94.88 | n/a | 10k / 30k sq ft | ~$4.49 / $3.16 | Gets past thatch with no raking; OMRI | 4.94 / 63 (own site) | Free shipping; ~15% subscription |
| Wakefield BioChar | Dry | 4 qt $14.99; 1 cu ft ~$35–$70 | n/a | Lawn patch: 1 cu ft per 375 sq ft | High (it is incorporated) | OMRI; carbon removal | Walmart listings vary | Bulk/NRCS program |

---

## 5. How competitors handle reviews, calculators and FAQs

**Reviews**
- **Volume is the moat on Amazon.** Simple Lawn Solutions (~9k ratings on its loosener) and See Spot Run (~3k) dominate social proof. NWS shows **no reviews on-site** and its Amazon listing could not be checked.
- **Honest-expectation reviews win.** In both Southland's and See Spot Run's reviews, the most common complaint is "no change after a week" or "didn't revive dead grass". Brands that state the limits up front (Southland: "Dead grass will not green back up"; Sunday: "will not prevent all pet spots") take the sting out of that objection. NWS's FAQ already does this. Keep it and push it onto Amazon.
- **Sunday answers negative reviews publicly** and routes them to a "Yard Advisor". Simple Lawn Solutions answers soil-test questions through Amazon messaging, which buyers mention in reviews. Both are cheap to copy.
- Southland shows old reviews (4–10 years). NWS can beat that with *recent*, verified reviews (Amazon Vine / Request-a-Review; post-purchase email via Resend). **Never seed or invent reviews.**

**Application-rate calculators**
- **Southland** (Dog Spot) and **Wakefield** (bags needed) have on-page calculators. **Andersons** publishes spreader-settings charts. **Simple Lawn Solutions** and **Yard Mastery** publish per-1,000 sq ft rates and coverage for each size.
- **NWS publishes no square-foot coverage** for NWS_014, NWS_001 or NWS_022, and the NWS_021 figures conflict. In this category, coverage is how shoppers compare price. A simple "enter lawn size, get ounces and bottles" calculator is a clear, low-effort win, and the coverage figures should go in Amazon bullets.

**FAQs**
- Southland: 5 FAQs on the product page. Chewy: 26 Q&As on See Spot Run. Andersons: detailed Q&A (pets, pH, charging biochar). NWS's dog-urine page has 5 good FAQs. The compacted-clay page has an FAQ but no rates. The pasture page has **no FAQ**, even though "Can my horses stay on the field?" is the category's top question.

---

## 6. White space Nature's Way Soil can own

1. **"Not a dye, no greening agent" in dog-urine repair.** Of the brands reviewed, Sunday adds iron "for extra greening", and green lawn paints sit next to these products on Walmart. NWS_014 has no colorant. Combined with soil-level enzymes and humic/fulvic acids, that is a clean, provable contrast. Avoid implying competitors use dye unless they do.
2. **Enzymes + humic/fulvic + odor in one bottle.** Turf Titan claims odor. See Spot Run and PetiGreen claim microbes. Southland claims humic + carbon. None of the competitors reviewed pairs **enzymes, humic/fulvic acids and odor neutralizing** in a dog-specific formula sold with "not a dye" positioning.
3. **Liquid biochar you can spray.** Andersons sells granules and Wakefield sells dry biochar that has to be raked in at about 1 cu ft per 375 sq ft. No competitor surfaced here sells a sprayable liquid biochar blend for lawns and pastures. NWS can own "biochar without the raking", but it **must first settle the SKU** (NWS_022 vs NWS_027, flag 4) and publish coverage. Don't claim OMRI (none on our pages).
4. **A horse-property fertilizer from a family farm, with a clear grazing interval.** Commodity hay fertilizers (Hay-Now, Hay Maker, Ike's) are synthetic N-P-K sold per acre at about $10–$25 per acre, with grazing waits from "when diluted" to 24 hours. NWS's "graze once spray has dried (~2 hours), when used as directed" is a sharp, horse-owner-friendly message for **small-acreage horse properties and lawns**. It is not a fit for 50-acre hay operations on price.
5. **Family farm since 1955 (Snow Hill, NC).** Southland (founded 2009, Georgia), Turf Titan ("family owned") and Simple Lawn Solutions (family-owned per its Amazon listing) all make heritage or family claims. None can claim a **1955 farm**. This is NWS's most defensible trust asset; use it on Amazon A+ content and in images.
6. **A soil-recovery system for small lawns.** Southland's bundles are aimed at whole-season programs from $85. NWS can offer a starter system (NWS_011 + NWS_018, or NWS_014 + NWS_011) under $60 for dog owners with compacted clay. That ties funnels 1 and 3 together.
7. **Transparent "what it won't do" copy.** Competitors' worst reviews come from overpromising ("Cures", "works miracles", "restores lawn health within 10 days"). NWS's claim rules already require "over time" language. Turn that into a feature: "What to expect in weeks 1, 2–4, 4–8."

---

## 7. Three positioning angles (claim-compliant)

**Angle A: "Fix the soil, not the color" (dog urine, NWS_014)**
- Headline: **"Not a dye. Not a cover-up. Soil-level help for dog spots."**
- Support: Enzymes, humic and fulvic acids work where urine does the damage, in the soil. No green colorants. Results come over time as roots recover; badly dead spots may need reseeding. Pet-safe when used as directed.
- Proof to add: published coverage per bottle; recent verified reviews; real-lawn photos at 0, 2, 4 and 8 weeks (no fake before/afters).

**Angle B: "Biochar without the rake" (liquid biochar / soil recovery, NWS_022 once the SKU is confirmed)**
- Headline: **"Biochar you can spray. No tilling, no raking."**
- Support: Liquid biochar with humic and fulvic acids, kelp and beneficial biology goes on with a sprayer and is watered into the root zone. It supports water holding and soil biology over the season, especially on hard clay and sandy soils. Pairs with core aeration; it doesn't replace it.
- Proof to add: coverage per gallon, mix rate, and a calculator.

**Angle C: "From our farm to your pasture since 1955" (horse-safe pasture, NWS_021)**
- Headline: **"Feed your pasture. Graze once it's dry."**
- Support: A microbial fertilizer for horse pastures, hay and lawns from a family farm in Snow Hill, NC since 1955. Horses can return once the spray has dried (about 2 hours) when used as directed. Supports grass and soil biology over the season.
- Proof to add: one consistent coverage figure, a per-acre rate, verified customer stories only.

(Existing hooks stay in rotation: "Dog pee killing your grass?", "Your dog is not the problem.", "Fix the root cause instead of covering the spot.")

---

## 8. Pricing observations

- **Dog urine (NWS_014, 32 oz $29.99 = $0.94/oz):** Mid-to-premium. Cheaper per oz than See Spot Run 32 oz ($1.13) and PetiGreen ($2.50). Pricier than Turf Titan ($0.75), Sunday ($0.42–$0.59) and Southland Dog Spot ($0.58). Because **NWS publishes no coverage**, shoppers can't see value per sq ft, while Turf Titan advertises 6,000 sq ft for $23.99. *Justify* the premium with the ingredient stack (enzymes + humic/fulvic + odor), no colorants, and small-batch family-farm production, and **publish coverage**. The gallon ($0.47/oz) and the $49.99 site bundle are strong values once coverage is shown.
- **Compaction:** NWS is **cheap** at the gallon. NWS_011 1 gal at $39.99 and NWS_018 1 gal at $19.99 work out to roughly $0.31–$0.62 per 1,000 sq ft at label rates (calculated), against Simple Lawn Solutions at ~$1.09. But NWS's 32 oz sizes ($29.99) are priced the same as products that publish far more coverage. Lead with the gallon on Amazon and say "covers up to X sq ft". Fix the NWS_018 2.5 gal price anomaly (flag 7).
- **Liquid biochar (NWS_022, $179 / 2.5 gal):** Premium with no published coverage. Shoppers will anchor on Andersons at ~$3–$4.50 per 1,000 sq ft with free shipping. Publish cost per 1,000 sq ft, or offer a smaller trial size, before running ads.
- **Pasture (NWS_021):** At label rates NWS works out to about **$109+/acre** (estimate) against **$10–$25/acre** for commodity liquid hay fertilizers. NWS will lose head-to-head with hay producers on price. **Position NWS_021 for horse properties, small paddocks and lawns**, where the grazing interval and family-farm trust matter more than cost per acre. Don't target commercial hay acreage.
- **Direct vs Amazon:** The 15% direct discount and free shipping over $50 match or beat competitors' site offers (Simple Lawn Solutions: free ship $50 plus 10% subscription; Andersons: free shipping plus ~15% subscription). NWS has **no subscription**. Seasonal products like Dog Spot, Pet Patch, Soil Loosener and BioChar DG all lean on subscribe or autoship. Consider Amazon Subscribe & Save on NWS_014.

### Amazon context (from the brief, QuickBooks)
Amazon is about 98% of revenue: $8,711 for Sep–Nov 2026, falling from $4,166 in September to $1,815 in November (website $450). Part of the drop is likely seasonal, since lawn products slow into winter. That is an inference; this audit cannot tell seasonality apart from listing or price causes. Competitors with the highest Amazon review counts publish coverage, rates and hose-end instructions in their listings. NWS's Amazon listings should get the same: coverage, "not a dye", family farm since 1955, and verified reviews. Re-check the live listings by hand, because they could not be fetched (0.3).

---

## 9. Recommended next actions (priority order)
1. Resolve the data flags in section 0.1: NWS_021 ASIN; the liquid biochar SKU (NWS_022 vs NWS_027); the NWS_014 bundle; the NWS_018 2.5 gal price; the NWS_021 coverage and grazing wording.
2. Publish **sq ft coverage per size** for NWS_014, NWS_001, NWS_011, NWS_018, NWS_021 and NWS_022 on the site and in Amazon bullets. Add a simple application-rate calculator.
3. Review the `/pasture-hay-farmers` testimonials and yield/"works fast" wording, the footer pet-safety line, and the hype bullets in `products.ts` against the claim rules.
4. Add a pasture FAQ (grazing interval, horses on the field, rates per acre, rain timing).
5. Start a compliant review engine: Amazon Request-a-Review and Vine, plus a post-purchase email. Reply publicly to critical reviews.
6. Test Subscribe & Save on NWS_014 and a dog-spot + soil-recovery starter bundle.

---

## 10. Sources
- Southland Dog Spot: https://www.southlandorganics.com/products/dog-spot-for-lawns · https://www.southlandorganics.com/dog-spot-solution
- Southland collections: https://shop.southlandorganics.com/collections/turf.oembed · https://shop.southlandorganics.com/collections/homeowners
- See Spot Run: https://www.chewy.com/see-spot-run-dog-urine-grass-saver/dp/179900 · https://www.walmart.com/ip/583815409 · https://www.walmart.com/ip/See-Spot-Run-Lawn-Protectant-Cures-Prevents-Dog-Urine-Spots-Safe-Effective-Natural-Lawn-Care-Product-Excellent-Grass-Saver-Pets-Aid-Lawn-Fertilizer-1/583815409 · https://shop.bathgardencenter.com/item/850434002503/See-Spot-Run-Lawn-Repair-32-oz · https://www.desertcart.nz/products/40811368 (mirror)
- Turf Titan: https://www.acehardware.com/p/7040585 · https://www.truevalue.com/product/744574/turf-titan-k9-correcter-32-oz-6000-sq-ft-coverage-yellow-lawn-spot-repair-744574/ · https://www.walmart.com/ip/seort/15302161886 · https://www.zoro.com/turf-titan-k9-correcter-soil-amendment-6000-sq-ft-32-fl-oz-tt32k9her/i/G321728390/ · https://theoutdoorwire.com/releases/9c9600ac-b5da-4dfb-90e2-18d73b8c8e27 · https://www.desertcart.sg/products/519610237-k9-correcter (mirror)
- Sunday: https://www.petsmart.com/5374933.html · https://www.walmart.com/ip/seort/7633866441 · https://www.target.com/p/sunday-pet-patch-spot-fertilizer-42fl-oz/-/A-91241831 · https://www.acehardware.com/p/7038634 · https://www.acehardware.com/p/7038636 · https://hellosubscription.com/?p=748545 · https://housedigest.com/1401447/tiktok-dog-lawn-boost-health-sunday
- PetiGreen / LawnMutt: https://www.importitall.co.za/PetiGreen-Stop-Dog-Urine-Damage-to-Your-Lawn-16-oz-ap-B01EVNEAZW.html · https://www.lawnstarter.com/blog/reviews/sunday-review/ · https://reach.dog/shop/soundsoilcom/products/lawnmutt
- Simple Lawn Solutions: https://simplelawnsolutions.com/products/liquid-soil-loosener-32oz · https://www.desertcart.co/products/43379165-liquid-soil-loosener-soil-conditioner-use-alone-or-when-aerating (mirror) · https://www.desertcart.com.cy/products/129657588-root-hume-1-gallon (mirror)
- Yard Mastery: https://www.walmart.com/ip/Compaction-Cure-N-Ext/15468607069
- Andersons: https://andersonslawn.com/products/biochar-dg · https://www.walmart.com/ip/362088447 · https://www.target.com/p/the-andersons-humichar/-/A-1004907714
- Wakefield: https://wakefieldbiochar.com/?p=6060 · https://www.walmart.com/c/kp/biochar · https://www.tractorsupply.com/tsc/product/wakefield-biochar-4-qt-biochar-with-carbonboost-2550690 · https://wakefieldbiochar.com/wp-content/uploads/2023/06/Wakefield-BioChar-Product-Guide-2023.pdf
- Monty's: https://www.domyown.com/hay-now-liquid-fertilizer-p-19379.html (snippet only) · https://www.domyown.com/how-many-acre-will-the-25-gallon-hay-now-liquid-fertilizer-cover-qa-93529.html · https://www.domyown.com/montys-liquid-carbon-p-19353.html · https://www.domyown.com/can-be-used-in-horse-pastures-with-horses-present-qa-94103.html
- Organic Labs Hay Maker: https://www.tractorsupply.com/tsc/product/organic-labs-hay-maker-18-3-4-25-gal-1013109
- Ike's: https://www.tractorsupply.com/tsc/product/ikes-pasture-booster-prime-30-0-0-60-srn-114259
- Gordon's: https://truevalue.com/product/liquid-lawn-pasture-fertilizer-20-0-0-formula-2-5-gal
- Extension: https://horses.extension.org/?p=940 · https://extension.rutgers.edu/horse-pasture-management/soil-fertility
- NWS live pages: https://www.natureswaysoil.com/dog-urine-lawn-repair · https://www.natureswaysoil.com/pasture-hay-farmers · https://www.natureswaysoil.com/compacted-clay-soil
- Not fetched: https://www.amazon.com/dp/B0FG38YYJ5 (robots blocked) · seespotrunlawnprotection.com (needed approval) · PetiGreen and Turf Titan official sites
