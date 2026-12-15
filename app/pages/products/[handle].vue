<script setup lang="ts">
import type { Product } from '#shared/types/shop'

const route = useRoute()
const site = useSite()
const handle = computed(() => String(route.params.handle))

const { data: product } = await useFetch<Product>(() => `/api/products/${handle.value}`)
if (!product.value) {
  throw createError({ statusCode: 404, statusMessage: 'Product not found', fatal: true })
}

// Search listing: Shopify's "Search engine listing" fields win when filled in.
// The store's own SEO fields win when filled in; otherwise these keyword-led defaults.
const seoTitle = computed(() => {
  const p = product.value!
  // No size or binding before launch: specs are revealed then.
  return p.seo.title || (site.salesOpen ? `${p.title}: A5 Money Journal & Budget Diary` : `${p.title} — Money Journal & Budget Diary`)
})
const seoDescription = computed(() => {
  const p = product.value!
  return clip(
    p.seo.description ||
      (site.salesOpen
        ? `${p.title} is an A5 hardbound money journal and budget diary. Track income, expenses, bills and savings by hand, one month at a time. Made in India.`
        : `${p.title} is a money journal and budget diary by Paper Museum. Track income, expenses, bills and savings by hand, one month at a time. Coming soon.`),
  )
})
const firstImage = computed(() => product.value?.variants.find((v) => v.image)?.image ?? null)

usePageSeo({
  title: seoTitle,
  description: seoDescription,
  path: () => `/products/${handle.value}`,
  image: () => firstImage.value?.url,
  imageAlt: () => (product.value ? productAlt(product.value) : null),
  type: 'product',
  // Kept out of Google until price and colours are final (NUXT_PUBLIC_SALES_OPEN).
  noindex: !site.salesOpen,
})

// Product details for Google Shopping-style results (price, stock, free delivery).
const abs = useAbsoluteUrl()
const filled = (v: string) => Boolean(v) && !v.startsWith('[')
useJsonLd('product', () => {
  const p = product.value
  if (!p || !site.salesOpen) return null
  const url = abs(`/products/${p.handle}`)
  const range = site.deliveryDays.match(/(\d+)\D+(\d+)/)
  const dispatch = Number(site.dispatchDays)
  const returnDays = Number(site.returnDays)
  const shipping = {
    '@type': 'OfferShippingDetails',
    shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'INR' },
    // Free shipping only where we deliver: Maharashtra for now (see useSite).
    shippingDestination: {
      '@type': 'DefinedRegion',
      addressCountry: 'IN',
      ...(site.deliveryRegionCode ? { addressRegion: site.deliveryRegionCode } : {}),
    },
    ...(range && filled(site.dispatchDays)
      ? {
          deliveryTime: {
            '@type': 'ShippingDeliveryTime',
            handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: dispatch, unitCode: 'DAY' },
            transitTime: { '@type': 'QuantitativeValue', minValue: Number(range[1]), maxValue: Number(range[2]), unitCode: 'DAY' },
          },
        }
      : {}),
  }
  const returns = filled(site.returnDays)
    ? {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'IN',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: returnDays,
        returnMethod: 'https://schema.org/ReturnByMail',
      }
    : null
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: p.title,
    description: p.seo.description || p.description,
    url,
    sku: p.handle,
    category: 'Office Supplies > Paper Products > Notebooks & Notepads',
    brand: { '@type': 'Brand', name: site.name },
    manufacturer: { '@id': `${site.url}/#organization` },
    countryOfOrigin: 'IN',
    image: p.variants.map((v) => v.image?.url).filter((u): u is string => Boolean(u)).map(abs),
    offers: p.variants
      .filter((v) => v.price)
      .map((v) => ({
        '@type': 'Offer',
        name: `${p.title}, ${v.colour}`,
        sku: v.id.split('/').pop(),
        color: v.colour,
        url: `${url}?colour=${encodeURIComponent(v.colour)}`,
        price: Number(v.price!.amount).toFixed(2),
        priceCurrency: v.price!.currencyCode || 'INR',
        availability: v.availableForSale ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@id': `${site.url}/#organization` },
        shippingDetails: shipping,
        ...(returns ? { hasMerchantReturnPolicy: returns } : {}),
      })),
  }
})
useJsonLd('breadcrumb', () =>
  product.value
    ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` },
          { '@type': 'ListItem', position: 2, name: product.value.title, item: abs(`/products/${product.value.handle}`) },
        ],
      }
    : null,
)

const steps = [
  ['Plan the month', 'Write down what’s coming in and what you want to save.'],
  ['Log as you go', 'A line a day for what you spend. It takes a minute.'],
  ['Look back', 'At month’s end, see where your money really went.'],
  ['Keep it', 'A year of your money story, on your shelf.'],
]

const specs = computed(() => {
  const s = product.value!.specs
  return [
    ['Size', s.size ?? '[SIZE]'],
    ['Pages', s.pages ?? '[PAGES]'],
    ['Paper', s.paperGsm ? `${s.paperGsm} gsm` : '[GSM] gsm'],
    ['Binding', s.binding ?? '[BINDING]'],
    ['Cover', 'Textured, gold lettering'],
    ['Made in', 'India'],
  ]
})

const policies = getPolicies(site)
const policyCards = [
  { title: 'Shipping', items: policies[0]!.summary, to: '/policies/shipping' },
  { title: 'Returns & refunds', items: policies[1]!.summary, to: '/policies/refund' },
  {
    title: 'Cancellation',
    items: [
      'Cancel any time before your order is dispatched for a full refund.',
      'Once shipped, orders can’t be cancelled, but can be returned.',
    ],
    to: '/policies/refund',
  },
]
// Policy cards show only once their text is final (no [X] placeholders left).
const policiesReady = computed(() => !policyCards.some((c) => c.items.some((i) => /\[[A-Z]/.test(i))))

function scrollToTop() {
  nextTick(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
}

const colourList = computed(() => product.value!.variants.map((v) => v.colour.toLowerCase()).join(', '))
</script>

<template>
  <div v-if="product">
    <nav aria-label="Breadcrumb" class="mx-auto max-w-[1280px] px-5 pt-2 pb-6 text-[13px] text-muted sm:px-8">
      <NuxtLink to="/">Home</NuxtLink> / <span class="text-ink">{{ product.title }}</span>
    </nav>

    <section class="mx-auto max-w-[1280px] px-5 sm:px-8">
      <ProductBuyBox :product="product" />
    </section>

    <!-- About (revealed at launch, with the specs) -->
    <section v-if="site.salesOpen" class="mx-auto flex max-w-[1280px] flex-wrap gap-14 px-5 pt-28 sm:px-8">
      <div class="flex min-w-0 flex-[1_1_420px] flex-col gap-[18px]">
        <div class="eyebrow text-muted">About this diary</div>
        <h2 class="text-[44px] leading-[1.05] font-bold tracking-[-0.02em]">
          A quiet place for <em class="font-medium text-bottle">your money.</em>
        </h2>
        <p class="text-body">
          Most of us know roughly what we earn, but not where it goes. {{ product.title }} gives every month a few calm pages: set a plan at the start, note
          what you spend as you go, and look back at the end. No apps, no notifications, just pen and paper.
        </p>
        <p class="text-body">
          It comes in a textured cover in {{ colourList }}, with gold lettering and “Crafted by Paper Museum” on the front. Made to sit on your desk for a
          full year and stay on your shelf long after.
        </p>
        <details v-if="site.salesOpen" class="mt-2 border-t border-line pt-4">
          <summary class="flex cursor-pointer items-center justify-between text-sm font-semibold">
            What’s inside <IconChevronDown class="chev transition" />
          </summary>
          <ul class="flex list-disc flex-col gap-1.5 pt-3 pl-5 text-sm text-body">
            <li>A 12-month cash flow statement</li>
            <li>A bills &amp; due dates tracker, for rent, EMIs and subscriptions</li>
            <li>Monthly expense spreads: fixed costs, plus a weekly spending log</li>
            <li>No-spend month pages for May and September, with a No-Spend Jar</li>
            <li>Extra dot-grid pages and a maker’s note</li>
          </ul>
        </details>
      </div>
      <div class="grid min-w-0 flex-[1_1_420px] grid-cols-1 content-start gap-4 sm:grid-cols-2">
        <div v-for="([title, text], i) in steps" :key="title" class="flex flex-col gap-2 rounded-box bg-soft p-6">
          <div class="text-[40px] leading-none font-bold text-bottle">0{{ i + 1 }}</div>
          <div class="font-semibold">{{ title }}</div>
          <div class="text-sm text-muted">{{ text }}</div>
        </div>
      </div>
    </section>

    <!-- Specs (revealed at launch) -->
    <section v-if="site.salesOpen" class="mx-auto max-w-[1280px] px-5 pt-24 sm:px-8">
      <div class="eyebrow mb-4 text-muted">Specifications</div>
      <dl class="grid grid-cols-2 border-t border-line md:grid-cols-3 lg:grid-cols-6">
        <div v-for="[k, v] in specs" :key="k" class="border-b border-line py-[18px]">
          <dt class="text-xs tracking-[0.1em] text-muted uppercase">{{ k }}</dt>
          <dd class="mt-1 font-medium">{{ v }}</dd>
        </div>
      </dl>
    </section>

    <!-- Policies (hidden while the text still has placeholders to fill in) -->
    <section v-if="policiesReady" class="mx-auto max-w-[1280px] px-5 pt-24 sm:px-8">
      <div class="eyebrow mb-4 text-muted">Policies</div>
      <div class="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div v-for="c in policyCards" :key="c.title" class="flex flex-col gap-2.5 rounded-box border border-line p-7">
          <h3 class="text-2xl font-bold tracking-[-0.02em]">{{ c.title }}</h3>
          <ul class="flex list-disc flex-col gap-1.5 pl-[18px] text-sm text-body">
            <li v-for="i in c.items" :key="i">{{ i }}</li>
          </ul>
          <NuxtLink :to="c.to" class="mt-auto pt-2 text-[13px] underline">Read the full policy</NuxtLink>
        </div>
      </div>
    </section>

    <!-- Also in (other colours): only once colours are final -->
    <section v-if="site.salesOpen" class="mx-auto max-w-[1280px] px-5 pt-24 sm:px-8">
      <h2 class="mb-7 text-4xl font-bold tracking-[-0.02em]">Also in</h2>
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <NuxtLink
          v-for="v in product.variants"
          :key="v.id"
          :to="{ query: { colour: v.colour } }"
          class="flex flex-col gap-2.5"
          @click="scrollToTop"
        >
          <div class="relative flex aspect-[1/0.9] items-center justify-center overflow-hidden rounded-box bg-paper">
            <DiaryCover :image="v.image" :alt="productAlt(product, v.colour)" fill sizes="xs:100vw md:33vw lg:420px" />
          </div>
          <div class="flex justify-between font-medium">
            <span>{{ v.colour }}</span><span v-if="v.price">{{ formatMoney(v.price) }}</span><span v-else class="text-muted">Coming soon</span>
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
