# Content Engine Audit: natureswaysoil.com (Content Strategist)

Run ID: 2026-12-04-0337-audit-natureswaysoil-com · Prepared 2026-12-04

**Status update (Dec 4).** PR #88 is merged and live. The 7 pillar guides, the 71 redirects and the disabled blog generator are now on `main`.

I checked the live `/blog` index (page 1 only). It says "9 of 19 articles". That is the 7 pillars plus the **12 templated posts that PR #88 didn't remove**. "Vertical Gardening" and "Companion Planting" are visible on page 1, so those templated posts are now live on production (see 1.1).

Search Console shows Google clicks are almost all branded, with an average position of 20.5 over 16 months. So every blog post below targets a non-branded problem question (see section 2).

---

## 0. Product data conflicts (flagged per brand-context precedence)

`data/products.ts` is canonical for shared fields. Everything in this plan uses the products.ts value.

| Product | Field | `config/top-products.json` | `data/products.ts` (used) |
|---|---|---|---|
| NWS_021 | Amazon ASIN | `B0DFV4YZ61` | **`B0DJ1JNQW4`** |
| NWS_021 | Name | "Hay, Pasture & Lawn Fertilizer - 2.5 Gallon" | "Horse Safe Hay, Pasture & Lawn Fertilizer" (1 gal $39.99, 2.5 gal $99.99) |
| NWS_014 | Name | "Dog Urine Neutralizer & Lawn Revitalizer - 32 oz" | "Dog Urine Neutralizer & Lawn Repair" (32 oz $29.99, 1 gal $59.99). ASIN `B0FG38YYJ5` matches in both files. |
| NWS_026, NWS_027, NWS_028 | All shared fields | Priority products 2, 4 and 5 | **Not in products.ts.** There is no canonical price, size or ASIN for them. The NWS_027 Amazon URL `B0F8XYZBIO` looks like a placeholder. This plan uses only their funnel pages and **no Amazon links** until the owner confirms the listings. |

Inconsistencies inside products.ts that affect copy:
- **NWS_021:** the features say "no waiting period", but the usage says "graze once the spray has dried, typically after 2 hours". top-products.json says "no withdrawal period". **All content uses the usage wording.**
- **NWS_018:** the description says "32 oz concentrate", but the only sizes are 1 gal ($19.99) and 2.5 gal. Don't state a size until this is fixed.
- Some unsupported claims in products.ts feature lists must not be reused in content: NWS_002 "Improves water retention by up to 40%" / "Filters toxins and heavy metals", NWS_013 "billions of beneficial microbes", NWS_018 "Used by professional turf managers", NWS_011 "dramatically". `content/video-scripts/NWS_002-activated-charcoal.md` already repeats "filters toxins".

Untrusted-content note: no prompt-injection attempts were found. `content/video-scripts/README.md` ends with leftover assistant boilerplate offering to generate TTS files and CSVs. I treated it as data and didn't act on it.

---

## 1. Assessment

### Context
- **Facebook is the best referral channel right now.** It sent 191 site visits (Sep 1 to Dec 3) against Google's 85.
- **Google sends almost no non-branded traffic.** Clicks are nearly all branded searches, with an average position of 20.5 over 16 months. People who already know the brand find the site. People with a dog-spot or clay problem don't. The blog drew about 475 visits from June to December across roughly 78 posts, an *estimated* average of about 6 visits per post.
- **Amazon is about 98% of revenue.** It fell from $4,166 (Sep) to $1,815 (Nov). Lawn demand peaks from March to May, so the drop is probably largely seasonal. That's an estimate: there's no prior-year data here. Content running from December to February won't bring winter revenue back. Its job is to build audience and non-branded search footholds (Pinterest, YouTube, blog) before March.

### What the engine does well
1. **The 7 pillar guides are strong.**
   - They give label rates from products.ts and cite extension sources (Rutgers, Extension Horses, NCDA&CS).
   - They state limits honestly ("core aeration is the strongest fix", "not an overnight color change") and include FAQs.
   - They link to the funnel pages and follow the claim rules.
   - They are also written around problems, which suits the non-branded goal.
2. **The consolidation was done properly.** 71 old slugs are 301-redirected to the pillars. The pillars kept their original `publishedAt` and got a new `updatedAt`, so old social links still resolve and the video workflow doesn't re-trigger.
3. **The blog generator is off.** `auto-generate-blog.yml` now runs on `workflow_dispatch` only.
4. **The blog-to-social pipeline is well built.**
   - A regex claim gate (`scripts/blog-social/claims.mjs`) blocks bad claims, and the brand context goes into the prompt.
   - Render and post are split, with an approval-gate option.
   - UTMs come from code, not the model.
   - Posting state lives in GCS, so retries don't double-post, and it checks that the URL is live before posting.
5. **The content-engine hooks fit the audience.** "Dog pee killing your grass?", "Your dog is not the problem.", "Stop reseeding your lawn." and "Fix the root cause instead of covering the spot." are problem-first, and they lead with the top-priority funnel (NWS_014).

### What the engine does badly
1. **12 templated AI posts are live on production.** PR #88 didn't remove them:
   - `vertical-gardening-…`, `companion-planting-…`, `seasonal-soil-preparation-…-spri` / `-wint` / `-fall`, `organic-pest-control-…`, `the-science-of-soil-ph-…`, `seed-starting-success-…`, `container-gardening-mastery-…`, `building-healthy-soil-…`, `harvest-and-storage-…`, `mulching-magic-…`.
   - All 12 share the same body text word for word, the same scaled-content pattern PR #88 was meant to fix.
   - Every one promotes a **"Premium Organic Soil Mix" that doesn't exist in `data/products.ts`**, so a nonexistent product is shown to buyers.
   - "Organic Pest Control" sits close to the no-pesticide rule.
   - `getRelatedArticles()` will show them as "related" under the Compost and Biochar pillars (both are "Soil Health").
   - **Recommendation: a follow-up PR now, the highest-priority content fix.** Remove them from `blog.ts` and 301 them as follows:
     - Container gardening, building healthy soil, seasonal prep (spring/winter/fall), companion planting, vertical gardening, harvest & storage, organic pest control → `/blog/power-of-compost-and-worm-castings-for-soil`
     - Mulching → `/blog/liquid-biochar-water-retention-lawns`
     - Soil pH → `/blog/revive-compacted-clay-soil`, and later the Dec 17 soil-test post
     - Seed starting → the compost pillar now, and the Feb 4 post once it's live
   - This is a dev change for the owner. I didn't edit any site files.
2. **The social engine and the revenue sit in different places.**
   - The CSV's 16 rows all target `TT/IG/YT`, with **no Facebook or Pinterest**, even though Facebook is the top referrer.
   - `CTA_Web` holds slogans, not URLs, so nothing is UTM-tagged.
   - Brand-context's "Channels in use" leaves out Facebook. The owner may want to add it.
3. **The CSV has claim and quality issues** (it was not edited; fixes are recommended):
   - Row 1 caption "Fix it for good" breaks the outcome-guarantee rule. The repo's own `claims.mjs` would block it.
   - Row 2 "Before and after lawn shot" is only allowed with real, dated footage of the same spot.
   - Row 10 "Small bag big results" is hype.
   - Rows 15 and 16 push the pasture product (NWS_021) to "Patchy yard?" / "Dull lawn color?" audiences. That's a mixed audience, and "green-up" sits close to the instant-green-up rule.
   - All 16 rows are `READY` with no `Render_URL`, no dates and no seasonality.
4. **The video style contradicts the brand voice.** The renderer builds every video from **Pexels stock b-roll + TTS voiceover + a product image**, with scripts from `gpt-4o-mini`. Brand-context asks for "real lawns, real bottles… no robotic stock". `content/video-scripts/README.md` recommends 16:9 and generic "Shop Now" end cards, which is the wrong format for vertical Shorts.
5. **The social videos point to the blog, not to a purchase.** The pipeline's CTA is "read the full guide", two clicks from a cart. 98% of revenue is on Amazon.
6. **The pipeline posts to six platforms, including X.** X isn't in the brand's channel list, and every platform gets the same video.

### 1.3 Should the blog-to-social workflow keep running now that the generator is off?

**Recommendation: keep it, but change it from automatic to on-demand.** The workflow is on `main` now, so this applies today.

What will happen on `main` if nothing changes:
- `workflow_run` only fires if someone runs the generator by hand.
- The daily `cron: '30 15 * * *'` fallback runs **every day**. Each run does `npm ci`, installs ffmpeg, authenticates to GCP, runs tests and loads secrets. It then almost always logs "No unhandled blog post from the last 14 days". `choosePost()` keys on `publishedAt`, and the newest remaining post is dated 2026-09-23. So it renders nothing, but it burns about 365 runner sessions a year and pulls secrets daily for no output.
- **Real risks:**
  - When a hand-written post ships (2 a month under section 2), the cron will turn it into a stock-footage video within 24 hours. If the `blog-social` environment has no required reviewer, it will auto-post to six platforms. I can't see that setting from the repo; please check Settings → Environments → blog-social.
  - Changing a pillar's `publishedAt` instead of `updatedAt` would also re-trigger it.
- **Check before deciding:** much of Facebook's 191 referrals may have come from this pipeline while the generator was publishing every two days. In GA4, filter `session source = facebook` and `utm_campaign = blog_video`. If that's most of the 191, the hand-posted Facebook cadence in section 3 has to replace it.

**Changes (engineering ask, for owner approval):**
1. Remove the `schedule` and `workflow_run` triggers. Keep `workflow_dispatch` with `slug`, and run it by hand per new post once the post is live.
2. Require a reviewer on the `blog-social` environment.
3. Set `ENABLE_PLATFORMS=youtube,pinterest,facebook`. Drop X. Post IG and TikTok by hand from real footage.
4. Longer term: let the job accept owner-shot clips instead of Pexels. Add a funnel-page end card (e.g. `/dog-urine-lawn-repair`) for March to May.

---

## 2. Hand-written blog plan: 2 posts per month, Dec 2026 to May 2027 (non-branded problem queries)

**SEO principle (from the Search Console data).** The brand already ranks for its own name. The gap is problem searches, and an average position of 20.5 means most pages sit on page 2 or 3 for anything non-branded. So:
- **No brand or product names in titles, H1s or target queries.** The product appears in the body as one option, after the cause is explained.
- **Each post targets one long-tail question** a stuck homeowner, gardener or pasture owner would type, plus 2 or 3 close variants used as H2s and FAQs.
- **Before writing each post, check GSC.**
  - Filter Queries to exclude "nature's way" / "natures way", then sort by impressions.
  - Look at the target page's pillar. Questions already getting impressions at positions 8 to 30 are the quickest wins. Use them as the post's H2s and FAQ wording, and update the target question in the table if GSC shows a better phrasing.
  - The table's questions are hypotheses until checked this way. I haven't seen the query-level data.
- **Internal links concentrate authority.** Each post links up to its pillar with descriptive, problem-phrased anchor text (e.g. "how to fix dog urine spots"). Add a link back from the pillar. That supports the 7 pillars, which now absorb the 71 redirects.
- **Success metric: non-branded clicks and impressions** for the pillar and its supporting post, tracked monthly in GSC. Total traffic is the wrong measure here.

Rules for every post:
- One question, one audience, one product, one CTA. 900 to 1,400 words, written and fact-checked by hand.
- Publish on Thursdays with the real `publishedAt`. Don't run the video job until the post is reviewed.
- Repurpose each post into 3 Shorts, 5 pins and 1 email.

Pillar key:
- **P1** Dog urine: `/blog/dog-urine-spot-repair-lawn-health` → `/dog-urine-lawn-repair` (NWS_014)
- **P2** Clay: `/blog/revive-compacted-clay-soil` → `/compacted-clay-soil`
- **P3** Humic & kelp: `/blog/humic-acid-kelp-lawn-health-recovery` → `/product/NWS_018`, `/product/NWS_011`
- **P4** Biochar: `/blog/liquid-biochar-water-retention-lawns` → `/product/liquid-biochar-soil-conditioner`
- **P5** Compost: `/blog/power-of-compost-and-worm-castings-for-soil` → `/living-compost`, NWS_013, NWS_023
- **P6** Pasture: `/blog/horse-pasture-recovery-solutions` → `/pasture-hay-farmers` (NWS_021)
- **P7** Public grounds: `/blog/government-turf-care-solutions` → `/government`

| # | Publish | Working title (no brand terms) | Target problem question | Variant queries for H2/FAQ (verify in GSC) | Audience | Pillar | Funnel / product | Notes |
|---|---|---|---|---|---|---|---|---|
| 1 | Thu Dec 10 | Dog Spots in Winter: What to Do Now So the Lawn Comes Back in Spring | "Can you fix dog urine spots in winter?" | "dog pee spots dormant grass", "does dog urine kill grass in winter" | Dog owners | P1 | `/dog-urine-lawn-repair` · NWS_014 | Cover flushing, dormant vs. dead, and setting up a potty area now. Treat the soil when the ground isn't frozen, but **confirm with the owner whether the label gives a temperature guideline before stating one.** Recovery shows in spring growth. |
| 2 | Thu Dec 17 | Soil Testing in Winter: Test Now or Wait Until April? | "When is the best time to test lawn soil?" | "NC soil test cost", "how to take a soil sample for lawn" | Lawn owners on clay | P2 (also link P3) | `/compacted-clay-soil` | NCDA&CS peak season runs Dec 1, 2026 to Mar 31, 2027 at $5 per sample, and testing is free for NC residents outside it ([NCDA&CS, Sep 16 2026](https://www.ncagr.gov/news/press-releases/2026/09/16/submit-soil-samples-nov-30-avoid-peak-season-fees)). Replaces the templated soil-pH post. |
| 3 | Thu Jan 7 | Lime or Soil Conditioner? How to Read Your Soil Test | "Soil test says low pH: do I need lime?" | "how to read soil test results lawn", "humic acid vs lime" | Lawn owners, gardeners | P3 | `/product/NWS_018` | Make clear that humic acid doesn't replace lime. pH comes first. |
| 4 | Thu Jan 21 | How to Build a Dog Potty Area That Saves the Rest of the Lawn | "How do I get my dog to pee in one spot?" | "dog potty area ideas backyard", "pea gravel dog area" | Dog owners | P1 | `/dog-urine-lawn-repair` | Use the "Your dog is not the problem" angle. Give no advice on diet or supplements. |
| 5 | Thu Feb 4 | What to Add to Seed-Starting Mix for Strong Transplants | "What should I add to seed starting mix?" | "worm castings in seed starting mix", "how to prevent transplant shock" | Home gardeners | P5 | `/living-compost` · NWS_023, NWS_006 | Kelp label rate 1 to 2 oz/gal. Replaces the templated seed-starting post. |
| 6 | Thu Feb 18 | Late-Winter Pasture Checklist: Mud, Sacrifice Areas and First Feeding | "How do I protect my horse pasture from winter mud?" | "sacrifice area for horses", "when to fertilize horse pasture in spring" | Pasture/horse owners | P6 | `/pasture-hay-farmers` · NWS_021 | Say "graze once the spray has dried, typically about 2 hours". Amazon ASIN `B0DJ1JNQW4`. |
| 7 | Thu Mar 4 | Spring Fescue Lawn Care in North Carolina, Week by Week | "What should I do to my fescue lawn in spring?" | "when to fertilize fescue in spring NC", "can I seed fescue in spring" | NC lawn owners | P3 (also link P2) | `/product/NWS_018` | Give no herbicide or pre-emergent product advice; point to NC State Extension for that. |
| 8 | Thu Mar 18 | Dead or Dormant? How to Tell if Brown Lawn Spots Will Come Back | "Will dog urine spots grow back on their own?" | "is my grass dead or dormant", "brown spots in lawn after winter" | Dog owners | P1 | `/dog-urine-lawn-repair` · NWS_014 | Peak-season anchor post. Cover the crown test and "Stop reseeding your lawn". Bundle CTA. |
| 9 | Thu Apr 1 | How Much Compost to Add to Raised Beds Each Spring | "Do I need to replace raised bed soil every year?" | "how to refresh raised bed soil", "best soil for tomato raised bed" | Home gardeners | P5 | `/living-compost` · NWS_013, NWS_003 | Use label rates only. Replaces the templated container and spring-prep posts. |
| 10 | Thu Apr 15 | Getting Park and School Fields Ready for Spring Play | "How do you prepare a sports field for spring?" | "athletic field aeration schedule", "low-input turf for schools" | Grounds managers, government buyers | P7 | `/government` | Include the procurement CTA. |
| 11 | Thu May 6 | When to Aerate a Bermuda or Zoysia Lawn (and What to Do After) | "When should I aerate Bermuda grass?" | "what to do after core aeration", "aerating clay soil bermuda" | Warm-season lawns on clay | P2 | `/compacted-clay-soil` · NWS_001 | Late May to July timing. Follow up at the NWS_001 label rate. |
| 12 | Thu May 20 | How to Keep a Lawn Alive in Sandy Soil Through Summer | "How do I keep my lawn green in sandy soil in summer?" | "sandy soil won't hold water", "does biochar help sandy soil" | Coastal Plain lawns and gardens | P4 | `/product/liquid-biochar-soil-conditioner` | Replaces the templated mulching post. **Confirm NWS_027's listing before naming a price.** |

Coverage: P1 ×3 (the priority funnel), P2 ×2, P3 ×2, P5 ×2, P4, P6 and P7 ×1 each.

Brief template for each post:
- Target query and variants (from GSC)
- Intent
- H2s: why it happens at the soil level → how to check → step by step → when it won't work → FAQ
- Pillar link with problem-phrased anchor text
- One funnel link
- Label rate from products.ts
- A claim-rule check before publishing

---

## 3. Seasonal social plan, December to March (building toward spring)

### Strategy
- **December: "Winter is soil season."** Teach, don't sell. Seed Pinterest early so pins are indexed by March.
- **January: "Plan the yard."** Potty areas, reading soil tests, seed starting.
- **February: "Get ready."** Pasture mud, transplants, the fescue calendar. Begin "Stop reseeding your lawn" pre-sell content.
- **March: "Go."** The full dog-spot push with all four proven hooks. The 15%-direct offer and the Amazon link go in every NWS_014 post.

Social posts also feed the non-branded SEO goal. Pinterest and YouTube are search engines too, so pin titles and Short titles use the same problem questions as the blog (e.g. "Dog pee spots in winter: dead or dormant?") with no brand names.

### Cadence
- **Facebook: 3 posts a week, posted by hand.**
  - Mon: real-footage video.
  - Wed: a question or tip post.
  - Fri: a link post with UTMs.
  - In March, go to 4 a week. Boost only if the owner approves a budget; this plan assumes organic only.
- **YouTube Shorts, also cross-posted to IG Reels and TikTok: 2 a week.** 9:16, 15 to 30 seconds, real lawn and real bottle, question titles.
- **Pinterest: 5 pins a week, batched.** Ask engineering to split the single `PINTEREST_BOARD_ID` into 5 boards:
  - Dog-Friendly Lawn
  - Clay Soil Fixes
  - Raised Beds & Compost
  - Pasture & Hay
  - NC Spring Lawn Calendar
- **Email (Resend): 1 a month in Dec and Jan, 2 a month in Feb and Mar.** Each repurposes that month's blog post.

UTM format: `?utm_source={facebook|youtube|pinterest|instagram|tiktok}&utm_medium=social&utm_campaign={2027q1_dogspots|2027q1_soil|2027q1_garden|2027q1_pasture}&utm_content={csv_id}`. The funnel redirects keep query strings.

Amazon links: NWS_014 → `https://www.amazon.com/dp/B0FG38YYJ5` (never B0FG38PQQX). NWS_021 → `https://www.amazon.com/dp/B0DJ1JNQW4`. None for NWS_026, NWS_027 or NWS_028 until confirmed. Offer wording: "Save 15% when you buy direct" / "Also on Amazon". Returns, if mentioned: "30-day returns on unused products (see Terms)".

### Week-by-week plan (17 weeks)

| Week of | Theme | Facebook (Mon video / Wed tip / Fri link) | Shorts + Reels + TikTok (2) | Pinterest (5) | Primary CTA |
|---|---|---|---|---|---|
| Dec 7 | Winter dog spots | "Your dog is not the problem." winter edition / Q: "Dog spots showing even now?" / Link: blog #1 | "Your dog is not the problem." · "Brown in December: dead or dormant?" | 5 → P1 | `/blog/dog-urine-spot-repair-lawn-health` |
| Dec 14 | Soil testing | "$5 now or free in April? Soil test math" / Tip: pulling a sample / Link: blog #2 | "How to take a soil sample in 60 seconds" · "Why fertilizer stops working" | 5 → P2/P3 | `/compacted-clay-soil` |
| Dec 21 | Light holiday week | Farm photo + "What's your yard goal for spring?" | "Is your compost actually ready?" | 5 → P5 | `/living-compost` |
| Dec 28 | Look-back + plan | "Fix the root cause instead of covering the spot." / Grass-type poll / Link: P1 | "Why green dyes don't fix dog spots" · real bottle demo | 5 → P1 | `/dog-urine-lawn-repair` |
| Jan 4 | Reading the soil test | "Low pH? Lime first." / Reading an NCDA report / Link: blog #3 | "Lime or soil conditioner?" · "Humic acid is not fertilizer" | 5 → P3 | `/product/NWS_018` |
| Jan 11 | Clay | "Screwdriver test for compaction" / "Puddles after rain?" / Link: P2 | "Is your lawn compacted? 1 tool test" · "Don't add sand to clay" | 5 → P2 | `/compacted-clay-soil` |
| Jan 18 | Potty area | "Your dog is not the problem. The spot is." / Gravel vs. mulch / Link: blog #4 | "Build a dog potty area this weekend" · "Train one spot, save the lawn" | 5 → P1 | `/dog-urine-lawn-repair` |
| Jan 25 | Pasture prep | "Broomsedge is telling you something" / "When do you lime?" / Link: P6 | "Pasture soil test: every 2 to 3 years" · "Rotate before you reseed" | 5 → P6 | `/pasture-hay-farmers` |
| Feb 1 | Seed starting | "Transplant shock?" / Castings ratio / Link: blog #5 | "What to add to seed-starting mix" · "Kelp for transplants: label rate" | 5 → P5 | `/living-compost` |
| Feb 8 | Spring dog-spot pre-sell | "Stop reseeding your lawn." / "Reseeded the same spot twice?" / Link: P1 | "Stop reseeding your lawn." · "Why spots come back in the same place" | 5 → P1 (funnel pins start) | `/dog-urine-lawn-repair` |
| Feb 15 | Pasture mud | "Sacrifice area = saved pasture" / Drag manure / Link: blog #6 | "Winter mud is killing your pasture" · "Graze once dry: about 2 hours" | 5 → P6 | `/pasture-hay-farmers` |
| Feb 22 | Fescue teaser | "Spring fescue: what NOT to do in March" / Region check / Link: P3 | "Why you seed fescue in fall, not spring" · "Fescue mow height: 3 to 4 inches" | 5 → NC calendar | `/blog/humic-acid-kelp-lawn-health-recovery` |
| Mar 1 | Season launch | "Dog pee killing your grass?" / Flush within minutes / Link: blog #7 | "Dog pee killing your grass?" · "Spring fescue calendar, week 1" | 5 → P1 + calendar | `/dog-urine-lawn-repair` |
| Mar 8 | Soil-level repair | "Your dog is not the problem." spring edition / "Show us your spot" (real user photos with permission only) / Link: funnel + Amazon | "Not a dye. Here's what's in the bottle." · "Fresh vs. old spot: two label rates" | 5 → P1 | `/dog-urine-lawn-repair` |
| Mar 15 | Dead or dormant | "Dead or dormant? Crown test" / Warm- vs. cool-season / Link: blog #8 | "Dead or dormant? 10-second test" · "Stop reseeding your lawn." (new footage) | 5 → P1 | `/dog-urine-lawn-repair` |
| Mar 22 | Clay + aeration | "Aerate fescue now? Here's the window" / "Clay or sand?" / Link: P2 | "Core vs. liquid aeration: honest answer" · "Puddles mean compaction" | 5 → P2 | `/compacted-clay-soil` |
| Mar 29 | Garden start | "Raised bed refresh: how much compost?" / 1 to 2 inches worked in / Link: blog #9 | "Raised bed refresh in 30 seconds" · "Fix the root cause instead of covering the spot." | 5 → P5 + P1 | `/living-compost` |

### Detailed first 30 days (Dec 7 to Jan 5)

| Date | Channel | Audience | Product | Hook | Format | CTA URL |
|---|---|---|---|---|---|---|
| Mon Dec 7 | Facebook + Shorts/Reels/TT | Dog owners | NWS_014 | "Your dog is not the problem." | 20s video, real yard | `https://www.natureswaysoil.com/dog-urine-lawn-repair?utm_source=facebook&utm_medium=social&utm_campaign=2027q1_dogspots&utm_content=17` |
| Wed Dec 9 | Facebook | Dog owners | NWS_014 | "Dog spots showing even in December?" | Photo + question | (comment-driven) |
| Thu Dec 10 | Shorts/Reels/TT | Dog owners | NWS_014 | "Brown in December: dead or dormant?" | 15s video | blog #1 (slug TBD) + UTM |
| Fri Dec 11 | Facebook | Dog owners | NWS_014 | "What to do about dog spots in winter" | Link post → blog #1 | blog #1 + UTM |
| Dec 7–11 | Pinterest ×5 | Dog owners | NWS_014 | "Why dog urine burns grass" / "Dog spot or fungus? 3 tests" / "Potty area ideas" / "Winter dog lawn care" / "Not a dye: soil-level repair" | Static pins 2:3 | P1 + UTM |
| Mon Dec 14 | Facebook + Shorts | Clay-lawn owners | NWS_001 | "$5 now or free in April?" | 20s video | blog #2 + UTM |
| Wed Dec 16 | Facebook | Lawn owners | – | "How to pull a soil sample" | 3-photo carousel | `/compacted-clay-soil` + UTM |
| Thu Dec 17 | Shorts/Reels/TT | Gardeners | NWS_011 | "Why fertilizers stop working" | 20s video | `/product/NWS_011` + UTM |
| Fri Dec 18 | Facebook | Lawn owners | NWS_001 | "Test now or wait?" | Link post → blog #2 | blog #2 + UTM |
| Dec 14–18 | Pinterest ×5 | Lawn owners | NWS_001/018 | Soil sampling how-to, pH explainer, screwdriver test, clay vs. sand, NC soil-test calendar | Static pins | P2/P3 + UTM |
| Mon Dec 21 | Facebook | All | – | "What's your yard goal for spring?" | Farm photo | (comment-driven) |
| Wed Dec 23 | Shorts/Reels/TT | Gardeners | NWS_013 | "Is your compost actually ready?" | 15s video | `/living-compost` + UTM |
| Dec 21–23 | Pinterest ×5 | Gardeners | NWS_013/023 | Compost-ready checklist, castings vs. compost, raised-bed rates, compost ratio, "charge your biochar" | Static pins | P5/P4 + UTM |
| Mon Dec 28 | Facebook + Shorts | Dog owners | NWS_014 | "Fix the root cause instead of covering the spot." | 20s video | `/dog-urine-lawn-repair` + UTM |
| Wed Dec 30 | Facebook | Lawn owners | – | "Fescue, Bermuda, zoysia or centipede?" | Poll | (comment-driven) |
| Thu Dec 31 | Shorts/Reels/TT | Dog owners | NWS_014 | "Shake, mix, water in." | 15s bottle demo | `/dog-urine-lawn-repair` + UTM |
| Fri Jan 1 | Facebook | Dog owners | NWS_014 | "New year, new potty spot" | Link post → P1 | P1 + UTM |
| Dec 28–Jan 1 | Pinterest ×5 | Dog owners | NWS_014 | "Green dye vs. soil repair", fresh vs. old spot rates, flush tip, mow-high tip, tougher grasses | Static pins | P1 + UTM |
| Mon Jan 4 | Facebook + Shorts | Lawn owners | NWS_018 | "Low pH? Lime first." | 20s video | blog #3 + UTM |

### Two ready-to-shoot video scripts ("real lawn, real bottle")

**Script A: "Your dog is not the problem." (winter, 20s, 9:16, NWS_014)**

| Time | Shot (real footage, natural light) | On-screen text | VO |
|---|---|---|---|
| 0–3s | Dog trots onto a winter lawn, then a push-in to one brown spot | "Your dog is not the problem." | "Your dog is not the problem." |
| 3–8s | Hand parts the grass at the spot's edge, close-up of soil | "Urine = nitrogen + salts in one spot" | "Urine drops nitrogen and salts in one spot. The soil holds onto them." |
| 8–14s | Real bottle shaken, 4 oz into a watering can, poured on the spot | "Treat the soil. Not a dye." | "We treat the soil, with enzymes and humic acid. No green dye." |
| 14–17s | Hose rinse on a fresh spot | "Flush fresh spots with water" | "Flush fresh spots, and expect recovery over time as the grass grows." |
| 17–20s | Bottle on a fence post, lawn behind | "Save 15% direct · Also on Amazon" + URL | "Pet-safe when used as directed. Link below." |

**Script B: "Stop reseeding your lawn." (March, 25s, 9:16, NWS_014)**

| Time | Shot | On-screen text | VO |
|---|---|---|---|
| 0–3s | Hand scatters seed on an old bare spot, then freeze | "Stop reseeding your lawn." | "Stop reseeding the same spot." |
| 3–9s | Crown test close-up | "Green at the base = alive" | "First check the crown. Green at the base means it's alive." |
| 9–15s | Spot edge: dark green ring, dead center | "Salts stay in the soil" | "If the soil still holds urine salts, new seed struggles to root." |
| 15–21s | Wet the soil, apply undiluted until runoff (label: stubborn spots) | "Old spot: wet soil, apply, water in" | "On old spots, wet the soil, apply, and water it in. Reseed after if the crown is dead." |
| 21–25s | Wide shot of the real yard with the dog | "natureswaysoil.com/dog-urine-lawn-repair" | "Fix the root cause. Save 15% when you buy direct." |

B-roll rule: use only footage the farm shoots itself. No Pexels for the product or dog-spot scenes. Use a before/after only if it's the same spot, filmed on dated days, with no color edits.

### Draft content-engine rows (Status = DRAFT, for review before appending)

The column order matches the CSV exactly. The rows weren't appended because this run may only write this report.

```csv
ID,Product,Hook,Problem,Solution,Demo,CTA_Web,CTA_Amazon,Caption,Hashtags,Status,Render_URL,Post_Time,Platform
17,Dog Urine Neutralizer,Your dog is not the problem,Winter spots still hold urine salts in the soil,Treat the soil now and flush fresh spots,Real bottle shake and pour on a winter spot,https://www.natureswaysoil.com/dog-urine-lawn-repair?utm_source=facebook&utm_medium=social&utm_campaign=2027q1_dogspots&utm_content=17,https://www.amazon.com/dp/B0FG38YYJ5,Not a dye. Soil-level help for dog spots. Recovery shows over time as grass grows.,#dogowners #lawncare #petfriendlyyard,DRAFT,,12:00,FB/IG/YT/TT
18,Dog Urine Neutralizer,Brown in December: dead or dormant?,Owners reseed spots that are only dormant,Crown test first then treat the soil,Fingers parting grass at the crown,https://www.natureswaysoil.com/dog-urine-lawn-repair?utm_source=youtube&utm_medium=social&utm_campaign=2027q1_dogspots&utm_content=18,https://www.amazon.com/dp/B0FG38YYJ5,Check the crown before you reseed. Green at the base means it is alive.,#lawntips #dogspots #wintergrass,DRAFT,,17:00,YT/IG/TT
19,Dog Urine Neutralizer,Fix the root cause instead of covering the spot,Green dyes hide damage without treating soil,Enzymes plus humic acid at the soil level,Label close-up and water-in shot,https://www.natureswaysoil.com/dog-urine-lawn-repair?utm_source=facebook&utm_medium=social&utm_campaign=2027q1_dogspots&utm_content=19,https://www.amazon.com/dp/B0FG38YYJ5,No green colorants. No cover-up. Pet-safe when used as directed.,#dogowners #yardcare #lawnhelp,DRAFT,,12:00,FB/IG/YT
20,Dog Urine Neutralizer,Stop reseeding your lawn,Seed fails where urine salts remain,Treat the soil first then reseed dead spots,Crown test then undiluted application on a pre-wet old spot,https://www.natureswaysoil.com/dog-urine-lawn-repair?utm_source=facebook&utm_medium=social&utm_campaign=2027q1_dogspots&utm_content=20,https://www.amazon.com/dp/B0FG38YYJ5,Treat the soil before you buy more seed. Save 15% when you buy direct.,#lawnfix #dogmom #springlawn,DRAFT,,12:00,FB/IG/YT/TT
21,Dog Urine Neutralizer,Dog pee killing your grass?,Nitrogen and salts concentrate in one spot,Flush fresh spots and treat the soil,Hose flush then watering-can application,https://www.natureswaysoil.com/dog-urine-lawn-repair?utm_source=youtube&utm_medium=social&utm_campaign=2027q1_dogspots&utm_content=21,https://www.amazon.com/dp/B0FG38YYJ5,Dog spots are a soil problem first. Treat the cause and let the grass recover over time.,#lawncare #dogowners #grassrepair,DRAFT,,08:30,YT/IG/TT
22,Lawn Soil Conditioner,Is your lawn compacted?,Clay compaction keeps roots shallow,Core aerate then use a liquid conditioner between aerations,Screwdriver test in a real yard,https://www.natureswaysoil.com/compacted-clay-soil?utm_source=youtube&utm_medium=social&utm_campaign=2027q1_soil&utm_content=22,https://www.amazon.com/dp/B0822RH5L3,One screwdriver tells you if your soil is compacted. Then here is the honest fix.,#claysoil #lawncaretips #soilhealth,DRAFT,,17:00,YT/IG/FB
23,Living Compost,Transplant shock?,New transplants stall in thin potting mix,A small handful of living compost in the planting hole,Hand mixing compost into a planting hole,https://www.natureswaysoil.com/living-compost?utm_source=facebook&utm_medium=social&utm_campaign=2027q1_garden&utm_content=23,https://www.amazon.com/dp/B0DDCPYLG1,Worm castings and biochar in the planting hole. Start transplants in living soil.,#seedstarting #transplanting #gardensoil,DRAFT,,12:00,FB/IG/YT/PIN
24,Hay Pasture Lawn,Winter mud is wrecking your pasture,Wet-season grazing compacts soil and kills stands,Sacrifice area now and feed in spring per soil test,Real pasture gate and sacrifice-area footage,https://www.natureswaysoil.com/pasture-hay-farmers?utm_source=facebook&utm_medium=social&utm_campaign=2027q1_pasture&utm_content=24,https://www.amazon.com/dp/B0DJ1JNQW4,Protect the stand this winter. In spring graze once the spray has dried (typically about 2 hours).,#pasturecare #horsepasture #hayfield,DRAFT,,12:00,FB/YT
```

The ASINs all come from products.ts.

### What to measure (no targets invented)
- **GSC, monthly:** non-branded clicks, impressions and average position per pillar and per supporting post, with brand terms excluded.
- **GA4:** sessions and key events by `utm_campaign` and `utm_source` on funnel pages. Confirm what share of Facebook's 191 came from `blog_video`.
- **Amazon:** if the brand is in Brand Registry, use Amazon Attribution tags on Amazon CTAs. Check eligibility first.
- **Review:** every Friday, keep the top hook and retire the bottom one.

---

## Owner decisions needed
1. **Now:** a follow-up PR to remove the 12 templated posts and add their redirects. They're live on production and promote a product that isn't in the catalog.
2. **Now:** change the blog-social workflow to dispatch-only, require a reviewer and set `ENABLE_PLATFORMS=youtube,pinterest,facebook`. It's on `main`, and the first hand-written post (Dec 10) would otherwise be auto-rendered.
3. Confirm the NWS_021 ASIN and the NWS_026/027/028 catalog entries. Fix the NWS_021 "no waiting period" and NWS_018 size inconsistencies.
4. Confirm whether the NWS_014 label gives a temperature or season guideline for winter application.
5. Share the GSC non-branded query export, so the target questions in section 2 can be confirmed before each post is drafted.
6. Decide whether March includes a Facebook boost budget. This plan assumes organic only.
