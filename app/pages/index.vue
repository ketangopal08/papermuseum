<script setup lang="ts">
import type { Product } from '#shared/types/shop'

const site = useSite()
const { data: product } = await useFetch<Product>(`/api/products/${site.featuredHandle}`)

const variants = computed(() => product.value?.variants ?? [])
const front = computed(() => variants.value[0]?.image ?? null)
const back = computed(() => variants.value[1]?.image ?? null)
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
    <!-- Hero -->
    <section
      class="relative grid min-h-[640px] grid-cols-1 items-center gap-12 overflow-hidden bg-bottle px-5 py-16 text-white sm:px-8 md:grid-cols-2 md:px-[max(32px,calc((100%-1216px)/2))] md:py-[72px]"
    >
      <div aria-hidden="true" class="blob -top-[140px] -left-[120px] h-[360px] w-[420px] -rotate-[18deg] rounded-[62%_38%_55%_45%/48%_60%_40%_52%] bg-bottle-dark" />
      <div aria-hidden="true" class="blob -top-20 -left-[60px] h-[200px] w-[220px] rounded-[55%_45%_60%_40%/50%_58%_42%_50%] bg-bottle-light" />
      <div aria-hidden="true" class="blob -right-[140px] -bottom-[160px] h-[420px] w-[520px] rotate-[22deg] rounded-[40%_60%_45%_55%/55%_42%_58%_45%] bg-bottle-dark" />
      <div aria-hidden="true" class="blob -right-10 -bottom-[90px] h-[220px] w-[260px] rounded-[58%_42%_50%_50%/45%_55%_45%_55%] bg-bottle-mid" />

      <div class="relative flex flex-col gap-7">
        <div class="eyebrow">Exhibit No. {{ product?.exhibitNumber ?? '01' }} — {{ product?.title ?? 'Rupee Ritual' }}</div>
        <h1 class="font-display text-[clamp(50px,6vw,86px)] leading-none font-bold tracking-[-0.025em]">
          Paper objects for <em class="font-medium">everyday</em> rituals
        </h1>
        <p class="max-w-[460px] text-base text-mint">
          Rupee Ritual is our money diary, in {{ countWord }} colours. A calm place to track what you earn, spend and save, made to be kept for years.
        </p>
        <div>
          <NuxtLink :to="productHref" class="inline-flex h-[52px] items-center gap-2 rounded-full bg-cream px-7 text-sm font-semibold text-bottle-dark">
            Shop Rupee Ritual <IconArrowUpRight />
          </NuxtLink>
        </div>
      </div>

      <div class="relative h-[420px] md:h-[520px]">
        <img
          v-if="back"
          :src="back.url"
          :alt="back.altText ?? ''"
          :width="back.width"
          :height="back.height"
          class="absolute top-3.5 left-1/2 ml-[-40px] w-[240px] rotate-[8deg] rounded-[2px_6px_6px_2px] shadow-[0_30px_50px_-20px_rgba(0,0,0,.55)] md:ml-[-60px] md:w-[300px]"
        />
        <img
          v-if="front"
          :src="front.url"
          :alt="front.altText ?? ''"
          :width="front.width"
          :height="front.height"
          class="absolute top-10 left-1/2 ml-[-170px] w-[260px] -rotate-[4deg] rounded-[2px_6px_6px_2px] shadow-[0_40px_70px_-22px_rgba(0,0,0,.75)] md:ml-[-210px] md:w-[320px]"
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
          <h2 class="text-[clamp(28px,3vw,34px)] leading-tight font-medium tracking-[-0.02em]">{{ product.title }}</h2>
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
          <NuxtLink
            :to="{ path: productHref, query: { colour: current.colour } }"
            aria-label="View product details"
            class="inline-flex h-12 w-12 items-center justify-center rounded-md border border-field bg-white transition hover:border-ink"
          >
            <IconArrowUpRight />
          </NuxtLink>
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
        <h2 class="text-[clamp(26px,3vw,32px)] font-medium tracking-[-0.02em]">/ Top Picks For You</h2>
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
      <div class="banner relative grid grid-cols-1 items-center gap-10 overflow-hidden rounded-md px-8 py-14 text-white md:grid-cols-[1.2fr_1fr] md:px-14 md:py-16">
        <div class="relative flex flex-col items-start gap-5">
          <div class="text-[11px] font-medium tracking-[0.22em] text-white/80 uppercase">Start small</div>
          <h2 class="text-[clamp(36px,4.4vw,52px)] leading-[1.08] font-medium tracking-[-0.02em]">
            Begin Your First<br />Money Ritual
          </h2>
          <p class="max-w-[400px] text-[15px] text-white/85">One diary, one month, one honest look at your money.</p>
          <NuxtLink
            :to="productHref"
            class="mt-2 inline-flex h-11 items-center gap-2.5 rounded-full bg-white px-6 text-[13px] font-medium text-ink transition hover:bg-cream"
          >
            Shop Rupee Ritual
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </NuxtLink>
        </div>
        <div aria-hidden="true" class="relative h-[280px] md:h-[320px]">
          <img v-if="back" :src="back.url" alt="" class="absolute top-[30px] left-1/2 ml-[-180px] w-[190px] -rotate-[9deg] rounded-[2px_6px_6px_2px] shadow-[0_24px_40px_-18px_rgba(0,0,0,.6)]" />
          <img v-if="front" :src="front.url" alt="" class="absolute top-4 left-1/2 ml-[-10px] w-[200px] rotate-[6deg] rounded-[2px_6px_6px_2px] shadow-[0_30px_50px_-18px_rgba(0,0,0,.7)]" />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Soft, out-of-focus greens with a dark wash on the left for the text. */
.banner {
  background:
    linear-gradient(90deg, rgba(12, 30, 20, 0.92) 0%, rgba(12, 30, 20, 0.7) 45%, rgba(12, 30, 20, 0.15) 100%),
    radial-gradient(60% 80% at 20% 70%, #4e7a4a 0%, transparent 70%),
    radial-gradient(50% 70% at 75% 30%, #6d8f5a 0%, transparent 70%),
    radial-gradient(70% 90% at 90% 90%, #2f4a2c 0%, transparent 70%),
    #3b5a36;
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
