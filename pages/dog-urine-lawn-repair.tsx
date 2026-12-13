import Head from 'next/head';
import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle, Shield, Droplets, Sprout } from 'lucide-react';
import Layout from '../components/Layout';
import { trackCheckoutStart, trackProductCtaClick } from '../lib/ga4';

type CheckoutProduct = {
  productId: string;
  productName: string;
  sizeName: string;
  quantity: number;
  price: number;
  sku: string;
};

const dogProducts = {
  small: {
    productId: 'NWS_014',
    productName: 'Dog Urine Neutralizer & Lawn Revitalizer',
    sizeName: '32 oz',
    quantity: 1,
    price: 29.99,
    sku: 'EG-PJ13-DA9T',
  },
  bundle: {
    productId: 'NWS_014_BUNDLE',
    productName: "Nature's Way Soil Dog Urine Neutralizer & Lawn Revitalizer Bundle",
    sizeName: '32 oz Hose-End Sprayer + 1 Gallon Refill',
    quantity: 1,
    price: 49.99,
    sku: 'NWS-DUN-32OZ-1GAL-BUNDLE',
  },
};

const ingredients = [
  'Purified water',
  'Hydrogen peroxide 3%',
  'Protease and amylase enzymes',
  'Natural odor neutralizer',
  'Humic and fulvic acids',
  'Citric acid',
  'Xanthan stabilizer',
];

const guideLink = process.env.NEXT_PUBLIC_LAWN_RECOVERY_GUIDE_URL || '/guide?src=dog-urine-landing';

const faqs = [
  {
    q: 'Is this a green dye?',
    a: 'No. This is not a temporary green color spray. It is designed to support the lawn and soil environment where dog urine has stressed the grass.',
  },
  {
    q: 'How fast will I see results?',
    a: 'Recovery depends on grass type, severity, soil condition, watering, and weather. Some stressed areas improve with routine care, while severely dead patches may need reseeding.',
  },
  {
    q: 'Is it safe around pets?',
    a: 'Use according to label directions. Keep pets off treated areas until the product has dried or watered in as directed.',
  },
  {
    q: 'Can I use it with a sprayer?',
    a: 'Yes. It can be applied with a pump sprayer, watering can, or compatible lawn sprayer when mixed according to label directions.',
  },
  {
    q: 'Will it stop my dog from peeing in the same spot?',
    a: 'No. This product is for lawn and soil recovery. It is not a behavioral training product.',
  },
];

const SITE = 'https://www.natureswaysoil.com';
const dogPageSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Product',
      '@id': `${SITE}/dog-urine-lawn-repair#product`,
      name: "Nature's Way Soil Dog Urine Neutralizer & Lawn Repair",
      description: 'Enzyme and humic-acid lawn treatment for yellow spots caused by dog urine. Works at the soil level to help grass recover over time. Not a dye, no green colorants. Pet-safe when used as directed.',
      image: [`${SITE}/images/products/NWS_014/main.jpg`],
      sku: dogProducts.small.sku,
      category: 'Lawn Care',
      brand: { '@type': 'Brand', name: "Nature's Way Soil" },
      offers: [{
        '@type': 'Offer',
        name: dogProducts.small.sizeName,
        sku: dogProducts.small.sku,
        price: dogProducts.small.price.toFixed(2),
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/NewCondition',
        url: `${SITE}/dog-urine-lawn-repair`,
        seller: { '@type': 'Organization', name: "Nature's Way Soil" },
      }],
    },
    {
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Dog Urine Lawn Repair', item: `${SITE}/dog-urine-lawn-repair` },
      ],
    },
  ],
};

function GuideButton({ children, secondary = false }: { children: React.ReactNode; secondary?: boolean }) {
  return (
    <Link
      href={guideLink}
      className={secondary
        ? 'inline-flex w-full sm:w-auto items-center justify-center rounded-xl border-2 border-nature-green-700 bg-white px-6 py-4 text-base font-extrabold text-nature-green-700 shadow-sm hover:bg-nature-green-50'
        : 'inline-flex w-full sm:w-auto items-center justify-center rounded-xl bg-nature-green-600 px-6 py-4 text-base font-extrabold text-white shadow-lg shadow-green-900/20 hover:bg-nature-green-700'}
    >
      {children}
    </Link>
  );
}

function CheckoutButton({ product, children, secondary = false }: { product: CheckoutProduct; children: React.ReactNode; secondary?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startCheckout() {
    setLoading(true);
    setError(null);

    try {
      const search = new URLSearchParams(window.location.search);
      const attribution = { source: search.get('utm_source') || 'direct', medium: search.get('utm_medium') || 'none', campaign: search.get('utm_campaign') || 'dog_urine_lawn_repair', content: search.get('utm_content') || '' };
      trackProductCtaClick({ cta_label: String(children), page_path: '/dog-urine-lawn-repair', destination: '/api/create-checkout-session', product_id: product.productId, campaign_id: attribution.campaign });
      trackCheckoutStart({ value: product.price, items: [{ item_id: product.productId, item_name: product.productName, item_variant: product.sizeName, item_category: 'Pet Lawn Care', price: product.price, quantity: product.quantity }] });
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...product, attribution, couponCode: 'SAVE15', cancelPath: '/dog-urine-lawn-repair' }),
      });

      const data = await response.json();

      if (!response.ok || !data?.url) {
        throw new Error(data?.error || 'Unable to start checkout.');
      }

      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start checkout.');
      setLoading(false);
    }
  }

  return (
    <span className="inline-flex w-full flex-col sm:w-auto">
      <button
        type="button"
        onClick={startCheckout}
        disabled={loading}
        className={secondary
          ? 'inline-flex w-full sm:w-auto items-center justify-center rounded-xl border-2 border-nature-green-700 bg-white px-6 py-4 text-base font-extrabold text-nature-green-700 shadow-sm hover:bg-nature-green-50 disabled:opacity-60'
          : 'inline-flex w-full sm:w-auto items-center justify-center rounded-xl bg-nature-green-600 px-6 py-4 text-base font-extrabold text-white shadow-lg shadow-green-900/20 hover:bg-nature-green-700 disabled:opacity-60'}
      >
        {loading ? 'Opening secure checkout…' : children}
      </button>
      <span className="mt-2 text-xs opacity-80">15% off when you buy direct, applied at checkout · 30-day returns on unused products (<Link href="/terms" className="underline">see Terms</Link>)</span>
      {error && <span className="mt-2 text-sm font-semibold text-red-700">{error}</span>}
    </span>
  );
}

export default function DogUrineLawnRepair() {
  return (
    <Layout>
      <Head>
        <title>Dog Urine Lawn Spot Repair, No Green Dye | Nature&apos;s Way Soil</title>
        <meta
          name="description"
          content="Enzyme and humic-acid treatment that helps grass recover from dog urine spots over time. Not a dye, no green colorants. 15% off your first direct order."
        />
        <link rel="canonical" href="https://www.natureswaysoil.com/dog-urine-lawn-repair" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(dogPageSchema) }}
        />
      </Head>

      <main className="bg-stone-50 text-gray-900">
        <section className="bg-gradient-to-br from-nature-green-900 via-nature-green-800 to-green-700 py-20 text-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <span className="inline-block bg-white/15 text-nature-green-50 text-sm font-bold px-4 py-1.5 rounded-full mb-4 border border-white/20">
                  Dog Lawn Recovery • Soil-First Formula
                </span>
                <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight">
                  Repair Dog Urine Spots From the Soil Up
                </h1>
                <p className="text-xl text-nature-green-50 mb-8 leading-relaxed">
                  Nature&apos;s Way Soil Dog Urine Neutralizer & Lawn Revitalizer helps support lawn recovery where dog urine has stressed the grass and soil — without relying on temporary green dye.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <CheckoutButton product={dogProducts.bundle}>Get the Bundle — $49.99</CheckoutButton>
                  <GuideButton secondary>Get Free Lawn Recovery Guide</GuideButton>
                </div>
                <div className="mt-6 flex flex-wrap gap-4">
                  {['Soil-level support', 'Not a green dye', 'Easy spot treatment'].map((benefit) => (
                    <span key={benefit} className="flex items-center gap-1 text-sm text-nature-green-50">
                      <CheckCircle className="w-4 h-4" />
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80"
                  alt="Dog on healthy green lawn"
                  className="w-full rounded-2xl shadow-xl object-cover"
                />
                <div className="absolute -bottom-5 -left-5 bg-white rounded-xl shadow-lg p-4 text-gray-900">
                  <p className="text-2xl font-black text-nature-green-600">Best Value</p>
                  <p className="text-sm text-gray-600">sprayer + gallon refill</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section-padding bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4">
                Dog Spots Are Usually More Than a Surface Problem
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                When dog urine hits the same area repeatedly, grass can yellow, thin out, or stop growing well. The visible spot is only part of the issue. The soil underneath also needs support so the lawn has a better chance to recover.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: <Sprout className="w-8 h-8 text-nature-green-600" />,
                  title: 'Soil-Level Support',
                  body: 'Supports the soil and root-zone environment where repeated dog urine stress can affect lawn recovery.',
                },
                {
                  icon: <Droplets className="w-8 h-8 text-nature-green-600" />,
                  title: 'Easy Spot Treatment',
                  body: 'Apply to affected areas with a sprayer or watering can according to label directions as part of your regular lawn care routine.',
                },
                {
                  icon: <Shield className="w-8 h-8 text-nature-green-600" />,
                  title: 'Not a Temporary Dye',
                  body: 'Built for soil-first lawn care instead of simply covering yellow spots with temporary color.',
                },
              ].map((item) => (
                <div key={item.title} className="bg-gray-50 rounded-2xl p-8 text-center border border-gray-100">
                  <div className="w-16 h-16 bg-nature-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
                    {item.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section-padding bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
              <div>
                <img
                  src="/images/products/NWS_014/main.jpg"
                  alt="Nature's Way Soil Dog Urine Neutralizer & Lawn Revitalizer"
                  className="w-full rounded-2xl shadow-xl object-cover bg-white"
                />
              </div>
              <div>
                <span className="inline-block bg-nature-green-100 text-nature-green-700 text-sm font-bold px-4 py-1.5 rounded-full mb-4">
                  Direct-Order Lawn Recovery
                </span>
                <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-6">
                  Dog Urine Neutralizer &amp; Lawn Revitalizer
                </h2>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Choose the 32 oz hose-end sprayer for $29.99 or the $49.99 bundle with a 32 oz hose-end sprayer and 1 gallon refill. Order direct through secure Stripe checkout with Link.
                </p>
                <ul className="space-y-3 mb-8">
                  {[
                    'Supports recovery of dog urine-stressed lawn areas',
                    'Helps support soil and root-zone conditions',
                    'Designed for spot treatment and routine lawn care',
                    'Useful for repeat dog areas and larger lawns',
                    'Order direct through secure Stripe checkout with Link',
                  ].map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-nature-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col sm:flex-row gap-4">
                  <CheckoutButton product={dogProducts.bundle}>Get the Bundle — $49.99</CheckoutButton>
                  <CheckoutButton product={dogProducts.small} secondary>Order 32 oz — $29.99</CheckoutButton>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section-padding bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4">
                Simple Spot Treatment
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { step: '1', title: 'Shake Well', body: 'Shake before use so the formula is evenly mixed.' },
                { step: '2', title: 'Mix by Label', body: 'Dilute according to the product label for your application method.' },
                { step: '3', title: 'Apply to Spots', body: 'Treat the yellow or stressed area and surrounding soil.' },
                { step: '4', title: 'Repeat as Needed', body: 'Use as part of your lawn recovery routine. Severely dead areas may need reseeding.' },
              ].map((item) => (
                <div key={item.step} className="text-center">
                  <div className="w-12 h-12 bg-nature-green-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                    {item.step}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section-padding bg-nature-green-50">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4">Order Direct and Save on Lawn Recovery</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Buy direct and save 15% on your first order, applied automatically at checkout. Ordering here supports our family farm and gives you access to bundles and lawn recovery resources.
            </p>
            <div className="mx-auto grid max-w-4xl grid-cols-1 md:grid-cols-2 gap-8 mt-10 text-left">
              {[
                { title: '32 oz Hose-End Sprayer', copy: 'A ready-to-connect sprayer for small yards and first-time use.', product: dogProducts.small, button: 'Order 32 oz — $29.99' },
                { title: '1 Gallon + 32 oz Sprayer Bundle', copy: 'Includes one 1-gallon refill and one 32 oz hose-end spray bottle.', product: dogProducts.bundle, button: 'Get the Bundle — $49.99', badge: 'Best Value' },
              ].map((offer) => (
                <div key={offer.title} className={`relative rounded-2xl bg-white p-8 shadow-sm border ${offer.badge ? 'border-nature-green-600 ring-2 ring-nature-green-600' : 'border-gray-100'}`}>
                  {offer.badge && <span className="absolute -top-4 left-6 rounded-full bg-nature-green-600 px-4 py-2 text-xs font-black uppercase tracking-wide text-white">{offer.badge}</span>}
                  <h3 className="text-2xl font-black text-gray-900">{offer.title}</h3>
                  <p className="mt-3 text-gray-600">{offer.copy}</p>
                  <div className="mt-6">
                    <CheckoutButton product={offer.product}>{offer.button}</CheckoutButton>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section-padding bg-white">
          <div className="max-w-5xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-black text-gray-900 mb-4">Not Ready to Order Yet?</h2>
            <p className="text-lg text-gray-600 mb-8">
              Get the free Yellow Spot Lawn Recovery Guide and learn how to support grass recovery from the soil up.
            </p>
            <GuideButton>Get Free Lawn Recovery Guide</GuideButton>
          </div>
        </section>

        <section className="section-padding bg-gray-50">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-center text-3xl font-black text-gray-900 mb-8">Questions Before You Order?</h2>
            <div className="space-y-4">
              {faqs.map((faq) => (
                <details key={faq.q} className="rounded-2xl bg-white p-5 shadow-sm border border-gray-100">
                  <summary className="cursor-pointer text-lg font-bold text-gray-900">{faq.q}</summary>
                  <p className="mt-3 leading-7 text-gray-700">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section-padding bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-black text-gray-900 mb-4">Built by a Soil-Focused Small Business</h2>
              <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                Nature&apos;s Way Soil is a family-run farm business. We make this formula in small batches in the USA to work on the
                soil under the spot, not to paint the grass green.
              </p>
            </div>
            <div className="mx-auto max-w-3xl rounded-2xl bg-gray-50 p-8 shadow-sm border border-gray-100">
              <h3 className="text-xl font-black text-gray-900 mb-4">What&apos;s in the bottle</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ingredients.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-gray-700">
                    <CheckCircle className="w-5 h-5 text-nature-green-600 flex-none mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-sm text-gray-600">No green dyes or colorants. Pet-safe when used as directed.</p>
            </div>
          </div>
        </section>

        <section className="section-padding bg-nature-green-600 text-white">
          <div className="max-w-3xl mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-black mb-6">
              Start Lawn Recovery From the Soil Up
            </h2>
            <p className="text-xl text-nature-green-100 mb-8">
              Order direct from Nature&apos;s Way Soil and give your lawn soil-level support after dog urine stress.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <CheckoutButton product={dogProducts.bundle}>Get the Bundle — $49.99</CheckoutButton>
              <GuideButton secondary>Get Free Guide</GuideButton>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
