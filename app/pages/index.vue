<script setup lang="ts">
import type { Product } from '#shared/types/shop'

const site = useSite()
const { data: product } = await useFetch<Product>(`/api/products/${site.featuredHandle}`)

const variants = computed(() => product.value?.variants ?? [])
const productHref = computed(() => `/products/${product.value?.handle ?? site.featuredHandle}`)
const countWord = computed(() => (['one', 'two', 'three', 'four', 'five'][variants.value.length - 1] ?? variants.value.length))

const { add, busy } = useCart()

// Featured product: start on the first colour that can be bought.
const picked = ref(Math.max(0, variants.value.findIndex((v) => v.availableForSale)))
const current = computed(() => variants.value[picked.value] ?? null)
const addError = ref('')

async function addToCart() {
  if (!current.value) return
  addError.value = ''
  try {
    await add(current.value.id, 1)
    await navigateTo('/cart')
  } catch {
    addError.value = 'Sorry, that didn’t work. Please try again.'
  }
}

const trust = [
  { title: 'Free shipping', text: 'On every order', icon: 'truck' },
  { title: 'Easy returns', text: 'See refund policy', icon: 'return' },
  { title: 'Secure payments', text: 'UPI, cards, net banking', icon: 'shield' },
]

// Top picks row: arrows scroll it when the cards overflow.
const rail = ref<HTMLElement | null>(null)
const canScroll = ref({ back: false, next: false })
function updateRail() {
  const el = rail.value
  if (!el) return
  canScroll.value = { back: el.scrollLeft > 4, next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 }
}
function slide(dir: 1 | -1) {
  rail.value?.scrollBy({ left: dir * rail.value.clientWidth * 0.8, behavior: 'smooth' })
}
onMounted(() => {
  updateRail()
  window.addEventListener('resize', updateRail)
})
onBeforeUnmount(() => window.removeEventListener('resize', updateRail))
</script>

<template>
  <div>
    <!-- Hero: 60% story, 40% photo -->
    <section class="grid grid-cols-1 bg-bottle text-white md:min-h-[640px] md:grid-cols-[3fr_2fr]">
      <div
        class="relative flex items-center overflow-hidden px-5 py-16 sm:px-8 md:py-[72px] md:pr-10 md:pl-[max(32px,calc((100vw-1216px)/2))]"
      >
        <div aria-hidden="true" class="blob -top-[140px] -left-[120px] h-[360px] w-[420px] -rotate-[18deg] rounded-[62%_38%_55%_45%/48%_60%_40%_52%] bg-bottle-dark" />
        <div aria-hidden="true" class="blob -top-20 -left-[60px] h-[200px] w-[220px] rounded-[55%_45%_60%_40%/50%_58%_42%_50%] bg-bottle-light" />
        <div aria-hidden="true" class="blob -right-[160px] -bottom-[180px] h-[380px] w-[460px] rotate-[22deg] rounded-[40%_60%_45%_55%/55%_42%_58%_45%] bg-bottle-dark" />

        <div class="relative flex flex-col gap-7">
          <div class="eyebrow">Exhibit No. {{ product?.exhibitNumber ?? '01' }} — {{ product?.title ?? 'Rupee Ritual' }}</div>
          <h1 class="max-w-[720px] text-[clamp(48px,5.6vw,84px)] leading-[1.05] font-semibold tracking-[-0.02em]">
            Diaries for <em class="font-hand text-[1.2em] leading-[0.8] font-semibold not-italic text-cream">everyday</em> rituals
          </h1>
          <p class="max-w-[480px] text-base text-mint">
            Rupee Ritual is our money diary, in {{ countWord }} colours. A calm place to track what you earn, spend and save, made to be kept for years.
          </p>
          <div>
            <NuxtLink :to="productHref" class="inline-flex h-[52px] items-center gap-2 rounded-full bg-cream px-7 text-sm font-semibold text-bottle-dark">
              Shop Rupee Ritual <IconArrowUpRight />
            </NuxtLink>
          </div>
        </div>
      </div>

      <div class="relative h-[440px] md:h-auto">
        <img
          src="/images/hero-notebooks-spread.jpg"
          alt="Colourful notebooks in green, orange, cream and teal scattered on a soft yellow surface"
          width="736"
          height="920"
          class="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    </section>

    <!-- Featured product -->
    <section v-if="product && current" class="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-5 pt-20 sm:px-8 md:grid-cols-[1.1fr_1fr] md:gap-12">
      <div class="relative flex aspect-[493/533] items-center justify-center overflow-hidden rounded-md bg-paper">
        <DiaryCover :key="current.id" :image="current.image" :alt="`${product.title} — ${current.colour}`" class="fade-in w-[52%]" />
        <div v-if="variants.length > 1" class="absolute top-1/2 right-5 flex -translate-y-1/2 flex-col gap-2.5">
          <button
            v-for="(v, i) in variants"
            :key="v.id"
            type="button"
            :aria-label="`Show ${v.colour}`"
            class="h-1.5 w-1.5 rounded-full transition"
            :class="i === picked ? 'scale-125 bg-ink' : 'bg-ink/25 hover:bg-ink/50'"
            @click="picked = i"
          />
        </div>
      </div>

      <div class="flex flex-col justify-center gap-5 md:py-6">
        <span class="w-fit rounded-full bg-[#e6e3dc] px-2.5 py-1 text-[10px] font-medium tracking-[0.08em] uppercase">New</span>
        <div>
          <h2 class="text-[clamp(30px,3.2vw,38px)] leading-tight font-semibold"><NuxtLink :to="{ path: productHref, query: { colour: current.colour } }" class="hover:underline">{{ product.title }}</NuxtLink></h2>
          <div class="mt-2 flex flex-wrap items-center gap-3">
            <span class="text-lg font-medium">{{ formatMoney(current.price) }}</span>
            <span class="rounded-full bg-bottle-dark px-2.5 py-1 text-[11px] font-medium text-white">
              ₹{{ site.promo.price }} with code {{ site.promo.code }}
            </span>
          </div>
        </div>
        <p class="max-w-[460px] text-sm leading-relaxed text-muted">{{ product.description }}</p>

        <div>
          <div class="mb-2.5 text-[13px] text-muted">
            Colour: <span class="text-ink">{{ current.colour }}</span><template v-if="!current.availableForSale"> · Coming soon</template>
          </div>
          <div role="radiogroup" aria-label="Colour" class="flex gap-3">
            <button
              v-for="(v, i) in variants"
              :key="v.id"
              type="button"
              role="radio"
              :aria-checked="i === picked"
              :aria-label="v.colour"
              class="h-7 w-7 rounded-full p-[3px] ring-1 transition"
              :class="i === picked ? 'ring-ink' : 'ring-transparent hover:ring-field'"
              @click="picked = i"
            >
              <span class="block h-full w-full rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,.15)]" :style="{ background: v.swatch }" />
            </button>
          </div>
        </div>

        <div class="flex gap-3">
          <button
            type="button"
            class="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-ink px-6 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="!current.availableForSale || busy"
            @click="addToCart"
          >
            <IconBag class="h-[18px] w-[18px]" />
            {{ busy ? 'Please wait…' : current.availableForSale ? 'Add to cart' : 'Coming soon' }}
          </button>
          <HeartButton
            :handle="product.handle"
            :variant-id="current.id"
            :label="`${product.title}, ${current.colour}`"
            class="h-12 w-12 rounded-md border border-field bg-white hover:border-ink"
          />
        </div>
        <p v-if="addError" role="alert" class="text-sm text-[#a3341f]">{{ addError }}</p>

        <ul class="mt-2 grid grid-cols-1 gap-4 border-t border-line pt-6 sm:grid-cols-3">
          <li v-for="t in trust" :key="t.title" class="flex items-center gap-3">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0">
              <template v-if="t.icon === 'truck'"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></template>
              <template v-else-if="t.icon === 'return'"><path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5" /><path d="M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5" /></template>
              <template v-else><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3z" /><path d="M9 12l2 2 4-4" /></template>
            </svg>
            <div class="leading-tight">
              <div class="text-xs font-medium">{{ t.title }}</div>
              <div class="text-[11px] text-muted">{{ t.text }}</div>
            </div>
          </li>
        </ul>
      </div>
    </section>

    <!-- Top picks -->
    <section id="new" class="mx-auto max-w-[1280px] px-5 pt-24 sm:px-8">
      <span class="inline-block rounded-full bg-[#e6e3dc] px-3 py-1 text-[11px] font-medium">Best Sellers</span>
      <div class="mt-3 mb-8 flex items-end justify-between gap-4">
        <h2 class="text-[clamp(28px,3.2vw,36px)] font-semibold">/ Top Picks <em class="font-normal">For You</em></h2>
        <div class="flex gap-2">
          <button
            type="button"
            aria-label="Previous"
            class="inline-flex h-9 w-9 items-center justify-center rounded-full transition disabled:opacity-30"
            :class="canScroll.back ? 'bg-white shadow-sm' : ''"
            :disabled="!canScroll.back"
            @click="slide(-1)"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          </button>
          <button
            type="button"
            aria-label="Next"
            class="inline-flex h-9 w-9 items-center justify-center rounded-full transition disabled:opacity-30"
            :class="canScroll.next ? 'bg-white shadow-sm' : ''"
            :disabled="!canScroll.next"
            @click="slide(1)"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        </div>
      </div>

      <div ref="rail" class="no-scrollbar -mx-5 flex snap-x gap-5 overflow-x-auto px-5 sm:mx-0 sm:px-0" @scroll.passive="updateRail">
        <NuxtLink
          v-for="v in variants"
          :key="v.id"
          :to="{ path: productHref, query: { colour: v.colour } }"
          class="group flex w-[72%] shrink-0 snap-start flex-col gap-3 sm:w-[calc((100%-40px)/3)]"
        >
          <div class="relative flex aspect-[1/0.9] items-center justify-center overflow-hidden rounded-md bg-paper">
            <span
              v-if="!v.availableForSale"
              class="absolute top-0 left-4 rounded-b-md bg-ink px-2 py-0.5 text-[10px] font-medium text-white"
            >Coming soon</span>
            <HeartButton
              v-if="product"
              :handle="product.handle"
              :variant-id="v.id"
              :label="`${product.title}, ${v.colour}`"
              class="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/70 [&_svg]:h-4 [&_svg]:w-4"
            />
            <DiaryCover :image="v.image" :alt="`${product?.title} — ${v.colour}`" class="w-[40%] transition duration-300 group-hover:-translate-y-1" />
          </div>
          <div>
            <div class="text-[13px]">{{ product?.title }} — {{ v.colour }}</div>
            <div class="mt-0.5 text-[13px] text-muted">{{ formatMoney(v.price) }}</div>
          </div>
          <div class="flex gap-2">
            <span
              v-for="o in variants"
              :key="o.id"
              aria-hidden="true"
              class="h-3.5 w-3.5 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,.15)]"
              :class="o.id === v.id ? 'ring-1 ring-ink ring-offset-2 ring-offset-[#f5f3ee]' : ''"
              :style="{ background: o.swatch }"
            />
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- Banner -->
    <section class="mx-auto max-w-[1280px] px-5 pt-24 sm:px-8">
      <div class="banner relative overflow-hidden rounded-md px-8 py-14 text-ink md:px-14 md:py-20">
        <div class="relative flex flex-col items-start gap-5">
          <div class="font-hand text-[26px] leading-none text-muted">Start small…</div>
          <h2 class="text-[clamp(36px,4.4vw,54px)] leading-[1.08] font-semibold">
            Begin Your First<br />Money Ritual
          </h2>
          <p class="max-w-[400px] text-[15px] text-muted">One diary, one month, one honest look at your money.</p>
          <NuxtLink
            :to="productHref"
            class="mt-2 inline-flex h-11 items-center gap-2.5 rounded-full bg-ink px-6 text-[13px] font-medium text-white transition hover:bg-black"
          >
            Shop Rupee Ritual
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Photo banner: the desk photo, softly faded into the page on the left so the text reads. */
.banner {
  background:
    linear-gradient(90deg, #f5f3ee 0%, #f5f3ee 30%, rgba(245, 243, 238, 0.85) 45%, rgba(245, 243, 238, 0.2) 65%, rgba(245, 243, 238, 0) 80%),
    url('/images/habit-tracker.jpg') right 62% / cover no-repeat;
}

.no-scrollbar {
  scrollbar-width: none;
}
.no-scrollbar::-webkit-scrollbar {
  display: none;
}

.fade-in {
  animation: fade-in 0.35s ease-out;
}
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .fade-in {
    animation: none;
  }
}
</style>
