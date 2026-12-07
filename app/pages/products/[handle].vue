<script setup lang="ts">
import type { Product } from '#shared/types/shop'

const route = useRoute()
const site = useSite()
const handle = computed(() => String(route.params.handle))

const { data: product } = await useFetch<Product>(() => `/api/products/${handle.value}`)
if (!product.value) {
  throw createError({ statusCode: 404, statusMessage: 'Product not found', fatal: true })
}

useSeoMeta({
  title: () => product.value?.title ?? 'Product',
  description: () => product.value?.description ?? '',
})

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

    <!-- About -->
    <section class="mx-auto flex max-w-[1280px] flex-wrap gap-14 px-5 pt-28 sm:px-8">
      <div class="flex min-w-0 flex-[1_1_420px] flex-col gap-[18px]">
        <div class="eyebrow text-muted">About this diary</div>
        <h2 class="font-display text-[44px] leading-[1.05] font-bold tracking-[-0.02em]">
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
        <details class="mt-2 border-t border-line pt-4">
          <summary class="flex cursor-pointer items-center justify-between text-sm font-semibold">
            What’s inside <IconChevronDown class="chev transition" />
          </summary>
          <p class="pt-3 text-sm text-body">[WHAT’S INSIDE — e.g. yearly overview, monthly budget pages, expense log, savings goals]</p>
        </details>
      </div>
      <div class="grid min-w-0 flex-[1_1_420px] grid-cols-1 content-start gap-4 sm:grid-cols-2">
        <div v-for="([title, text], i) in steps" :key="title" class="flex flex-col gap-2 rounded-md bg-soft p-6">
          <div class="font-display text-[40px] leading-none font-bold text-bottle">0{{ i + 1 }}</div>
          <div class="font-semibold">{{ title }}</div>
          <div class="text-sm text-muted">{{ text }}</div>
        </div>
      </div>
    </section>

    <!-- Specs -->
    <section class="mx-auto max-w-[1280px] px-5 pt-24 sm:px-8">
      <div class="eyebrow mb-4 text-muted">Specifications</div>
      <dl class="grid grid-cols-2 border-t border-line md:grid-cols-3 lg:grid-cols-6">
        <div v-for="[k, v] in specs" :key="k" class="border-b border-line py-[18px]">
          <dt class="text-xs tracking-[0.1em] text-muted uppercase">{{ k }}</dt>
          <dd class="mt-1 font-medium">{{ v }}</dd>
        </div>
      </dl>
    </section>

    <!-- Policies -->
    <section class="mx-auto max-w-[1280px] px-5 pt-24 sm:px-8">
      <div class="eyebrow mb-4 text-muted">Policies</div>
      <div class="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div v-for="c in policyCards" :key="c.title" class="flex flex-col gap-2.5 rounded-md border border-line p-7">
          <h3 class="font-display text-2xl font-bold tracking-[-0.02em]">{{ c.title }}</h3>
          <ul class="flex list-disc flex-col gap-1.5 pl-[18px] text-sm text-body">
            <li v-for="i in c.items" :key="i">{{ i }}</li>
          </ul>
          <NuxtLink :to="c.to" class="mt-auto pt-2 text-[13px] underline">Read the full policy</NuxtLink>
        </div>
      </div>
    </section>

    <!-- Also in -->
    <section class="mx-auto max-w-[1280px] px-5 pt-24 sm:px-8">
      <h2 class="font-display mb-7 text-4xl font-bold tracking-[-0.02em]">Also in</h2>
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <NuxtLink
          v-for="v in product.variants"
          :key="v.id"
          :to="{ query: { colour: v.colour } }"
          class="flex flex-col gap-2.5"
          @click="scrollToTop"
        >
          <div class="flex aspect-[1/0.9] items-center justify-center bg-paper">
            <DiaryCover :image="v.image" :alt="`${product.title} — ${v.colour}`" class="w-[42%]" />
          </div>
          <div class="flex justify-between font-medium">
            <span>{{ v.colour }}</span><span>{{ formatMoney(v.price) }}</span>
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
