<script setup lang="ts">
import type { Product } from '#shared/types/shop'

const site = useSite()

usePageSeo({
  title: `Thoughtful stationery products. Made in India | ${site.name}`,
  fullTitle: true,
  description: 'Discover Paper Museum, an Indian stationery studio making paper products to help you slow down and live more intentionally.',
  path: '/',
})

const { data: product } = await useFetch<Product>(`/api/products/${site.featuredHandle}`)

const variants = computed(() => product.value?.variants ?? [])
const productHref = computed(() => `/products/${product.value?.handle ?? site.featuredHandle}`)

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

const trust: { title: string; text: string; icon: string; to?: string }[] = [
  { title: 'Damaged on arrival?', text: 'See our exchange policy', icon: 'return', to: '/policies/exchange' },
  { title: 'Secure payments', text: 'UPI, cards, net banking', icon: 'shield' },
]

// "As Seen on Social": photo (or video) posts, each tied to a colour of the diary.
// Add `video: '/videos/….mp4'` to a post to play a muted, looping clip instead of the photo.
// Add `reel: 'CODE'` (from instagram.com/reel/CODE/) to show Instagram's own player instead; no photo needed.
// Add `embed: 'CODE'` (from instagram.com/p/CODE/) for a 4:5 image post, with `edges`: its top and bottom colours, which fill the space around it.
const socialPosts: { media?: string; video?: string; reel?: string; embed?: string; edges?: [string, string]; alt: string; colour: number }[] = [
  { reel: 'Dg7EmmNC4jH', alt: 'Instagram Reel from Paper Museum', colour: 0 },
  { embed: 'Dg99i8HokYR', edges: ['#a85c2e', '#a85c2e'], alt: 'Paper Museum post: Less scrolling, more feeling, more intention, more rituals', colour: 1 },
  { embed: 'DhF40E5Oiax', edges: ['#221e18', '#3b2f1c'], alt: 'Paper Museum post: Your hard-earned money deserves a plan', colour: 0 },
  { embed: 'DhBDep2AuHT', edges: ['#f6eed9', '#f6eed9'], alt: 'Paper Museum post: Who we make products for', colour: 2 },
  { embed: 'DgzMNWnNlyN', edges: ['#1d6844', '#095637'], alt: 'Paper Museum post: A little corner for things made with thought, purpose and meaning', colour: 0 },
]
// Before launch, posts showing the diary itself are left out (it is revealed at launch).
const productPhotos = ['/images/diary-journal-in-hand.jpg']
const social = computed(() =>
  socialPosts
    .filter((post) => site.salesOpen || !post.media || !productPhotos.includes(post.media))
    .map((post, i) => ({ ...post, key: i, variant: variants.value[post.colour % Math.max(1, variants.value.length)] ?? null })),
)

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
            A little more <em class="mr-[0.08em] font-hand text-[1.2em] leading-[0.8] font-semibold not-italic text-cream">thought</em>, on paper
          </h1>
          <p class="max-w-[480px] text-base text-mint">
            Some things deserve more than a quick glance at a screen. Our first release, Rupee Ritual, is an invitation to slow down, pay attention and build
            a better relationship with your money.<template v-if="!site.salesOpen"> Coming soon.</template>
          </p>
          <div>
            <NuxtLink :to="productHref" class="inline-flex h-[52px] items-center gap-2 rounded-full bg-cream px-7 text-sm font-semibold text-bottle-dark">
              Shop Rupee Ritual <IconArrowUpRight />
            </NuxtLink>
          </div>
        </div>
      </div>

      <div class="relative h-[440px] md:h-auto">
        <!-- Largest image on the first screen: loaded first, never lazy -->
        <NuxtImg
          src="/images/hero-notebooks-spread.jpg"
          alt="A hand writing a handwritten note inside a book on a desk"
          width="736"
          height="920"
          sizes="xs:100vw md:50vw lg:640px"
          loading="eager"
          fetchpriority="high"
          :preload="{ fetchPriority: 'high' }"
          class="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    </section>

    <!-- Featured product -->
    <section v-if="product && current" class="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-5 pt-20 sm:px-8 md:grid-cols-[1.1fr_1fr] md:gap-12">
      <div class="relative flex aspect-[493/533] items-center justify-center overflow-hidden rounded-box bg-paper">
        <DiaryCover :key="current.id" :image="current.image" :alt="productAlt(product, current.colour)" fill class="fade-in" />
        <div v-if="site.salesOpen && variants.length > 1" class="absolute top-1/2 right-5 z-10 flex -translate-y-1/2 flex-col gap-2.5">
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
          <h2 class="text-[clamp(30px,3.2vw,38px)] leading-tight font-semibold"><NuxtLink :to="site.salesOpen ? { path: productHref, query: { colour: current.colour } } : productHref" class="hover:underline">{{ product.title }}</NuxtLink></h2>
          <div class="mt-2 flex flex-wrap items-center gap-3">
            <span v-if="current.price" class="text-lg font-medium">{{ formatMoney(current.price) }}</span>
            <span v-if="site.salesOpen" class="rounded-full bg-bottle-dark px-2.5 py-1 text-[11px] font-medium text-white">
              ₹{{ site.promo.price }} with code {{ site.promo.code }}
            </span>
          </div>
        </div>
        <p class="max-w-[460px] text-sm leading-relaxed text-muted">{{ product.description }}</p>

        <div v-if="site.salesOpen">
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

        <ul v-if="site.salesOpen" class="mt-2 grid grid-cols-1 gap-4 border-t border-line pt-6 sm:grid-cols-2">
          <li v-for="t in trust" :key="t.title" class="flex items-center gap-3">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0">
              <template v-if="t.icon === 'return'"><path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5" /><path d="M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5" /></template>
              <template v-else><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3z" /><path d="M9 12l2 2 4-4" /></template>
            </svg>
            <div class="leading-tight">
              <div class="text-xs font-medium">{{ t.title }}</div>
              <NuxtLink v-if="t.to" :to="t.to" class="text-[11px] text-muted underline underline-offset-2 hover:text-ink">{{ t.text }}</NuxtLink>
              <div v-else class="text-[11px] text-muted">{{ t.text }}</div>
            </div>
          </li>
        </ul>
      </div>
    </section>

    <!-- Top picks -->
    <section v-if="site.salesOpen" id="new" class="mx-auto max-w-[1280px] px-5 pt-24 sm:px-8">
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

      <div ref="rail" class="no-scrollbar -mx-5 flex snap-x gap-6 overflow-x-auto px-5 sm:mx-0 sm:px-0" @scroll.passive="updateRail">
        <NuxtLink
          v-for="v in variants"
          :key="v.id"
          :to="{ path: productHref, query: { colour: v.colour } }"
          class="group flex w-[80%] shrink-0 snap-start flex-col border-b border-field pb-6 sm:w-[calc((100%-48px)/3)]"
        >
          <div class="relative flex aspect-square items-center justify-center overflow-hidden rounded-box bg-paper">
            <span class="absolute top-5 left-5 z-10 rounded-md bg-white px-2.5 py-1 text-[13px] font-medium shadow-[0_1px_2px_rgba(0,0,0,.06)]">
              {{ v.availableForSale ? 'New' : 'Coming soon' }}
            </span>
            <HeartButton
              v-if="product"
              :handle="product.handle"
              :variant-id="v.id"
              :label="`${product.title}, ${v.colour}`"
              class="absolute top-5 right-5 z-10 h-8 w-8 [&_svg]:h-[22px] [&_svg]:w-[22px]"
            />
            <DiaryCover :image="v.image" :alt="product ? productAlt(product, v.colour) : v.colour" fill class="transition duration-500 group-hover:scale-[1.03]" />
          </div>
          <h3 class="mt-7 text-xl font-medium tracking-[-0.01em]">{{ product?.title }} — {{ v.colour }}</h3>
          <div class="mt-4 flex items-baseline gap-2.5">
            <span v-if="v.price" class="text-[17px] font-medium">{{ formatMoney(v.price) }}</span>
            <span v-else class="text-[15px] text-muted">Coming soon</span>
            <span v-if="v.availableForSale && site.salesOpen" class="text-[13px] text-muted">₹{{ site.promo.price }} with {{ site.promo.code }}</span>
          </div>
          <p class="mt-3 text-[15px] text-muted">{{ product?.tagline ?? 'Money diary' }} · Track, save, keep for years</p>
        </NuxtLink>
      </div>
    </section>

    <!-- About the brand: tells people (and search engines) what Paper Museum makes -->
    <section aria-labelledby="about-brand" class="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-5 pt-24 sm:px-8 md:grid-cols-[1fr_1.2fr] md:gap-14">
      <div>
        <div class="eyebrow text-muted">About Paper Museum</div>
        <h2 id="about-brand" class="mt-3 text-[clamp(28px,3.2vw,36px)] leading-tight font-semibold">
          Stationery, <em class="font-normal">made to be kept</em>
        </h2>
      </div>
      <div class="flex flex-col gap-4 text-[15px] leading-relaxed text-body">
        <p>
          Somewhere along the way, we’ve started doing almost everything digitally, including things that deserve a little more of our attention. A screen
          can hold almost anything about your life. It can’t make you sit with it the way a pen does—your hand remembers what your eyes just scroll past.
        </p>
        <p>
          Paper Museum is a small Indian stationery studio built on one simple belief: slowing down with a pen changes how you see your own life.
        </p>
        <p>
          We started with a memory, not a business plan. We don’t believe in making things just for the sake of making them. We create paper goods that
          serve a purpose, solve everyday headaches, and find a place in your routine. Things you reach for not because you have to, but because they make
          life a little more intentional.
        </p>
        <NuxtLink to="/about" class="w-fit text-[13px] font-medium text-ink underline underline-offset-2">Read our story</NuxtLink>
      </div>
    </section>

    <!-- As seen on social -->
    <section class="mt-24 bg-[#efece6] py-16">
      <div class="mx-auto mb-10 flex max-w-[1280px] items-end justify-between gap-4 px-5 sm:px-8">
        <h2 class="text-[clamp(26px,3vw,34px)] font-semibold">As Seen on <span class="font-hand text-[1.25em] font-semibold text-bottle">Social</span></h2>
        <a :href="site.instagramUrl" target="_blank" rel="noreferrer" class="text-[13px] font-medium underline underline-offset-4">
          @{{ site.instagram }}
        </a>
      </div>

      <div class="no-scrollbar flex snap-x gap-6 overflow-x-auto scroll-pl-5 pr-5 pl-5 sm:scroll-pl-8 sm:pl-8 md:scroll-pl-[max(32px,calc((100vw-1216px)/2))] md:pl-[max(32px,calc((100vw-1216px)/2))]">
        <article
          v-for="post in social"
          :key="post.key"
          class="flex w-[72%] shrink-0 snap-start flex-col overflow-hidden rounded-box bg-white sm:w-[44%] md:w-[30%] lg:w-[23%]"
        >
          <!-- Zoomed so only the video fills the card: Instagram's 54px name bar, black sides and footer fall outside and are cropped -->
          <div v-if="post.reel" class="relative aspect-[9/14] overflow-hidden bg-paper">
            <iframe
              :src="`https://www.instagram.com/reel/${post.reel}/embed/`"
              :title="post.alt"
              scrolling="no"
              loading="lazy"
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              class="absolute top-[calc(-54px-7.86%)] -left-[22%] h-[calc(116%+120px)] w-[144%] max-w-none border-0"
            />
          </div>
          <!-- Image post: the 4:5 window shows only the picture; Instagram's name bar and footer are cropped -->
          <div
            v-else-if="post.embed"
            class="flex aspect-[9/14] items-center"
            :style="post.edges && { background: `linear-gradient(${post.edges[0]} 50%, ${post.edges[1]} 50%)` }"
          >
            <div class="relative aspect-[4/5] w-full overflow-hidden">
              <iframe
                :src="`https://www.instagram.com/p/${post.embed}/embed/`"
                :title="post.alt"
                scrolling="no"
                loading="lazy"
                class="absolute -top-[54px] left-0 h-[calc(100%+200px)] w-full border-0"
              />
            </div>
          </div>
          <a v-else :href="site.instagramUrl" target="_blank" rel="noreferrer" class="group relative block aspect-[9/14] overflow-hidden bg-paper" :aria-label="`${post.alt} — see it on Instagram`">
            <video
              v-if="post.video"
              :src="post.video"
              :poster="post.media"
              autoplay
              muted
              loop
              playsinline
              class="absolute inset-0 h-full w-full object-cover"
            />
            <NuxtImg v-else :src="post.media" :alt="post.alt" sizes="xs:72vw sm:44vw md:30vw lg:300px" loading="lazy" decoding="async" class="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
          </a>
          <div v-if="site.salesOpen && post.variant && product" class="flex items-center gap-4 px-5 py-4">
            <div class="relative h-14 w-10 shrink-0 overflow-hidden rounded-[4px] bg-paper">
              <DiaryCover :image="post.variant.image" :alt="productAlt(product, post.variant.colour)" fill sizes="xs:80px" />
            </div>
            <div class="min-w-0">
              <div class="truncate text-[14px] font-medium">{{ product.title }} — {{ post.variant.colour }}</div>
              <NuxtLink
                :to="{ path: productHref, query: { colour: post.variant.colour } }"
                class="mt-1 inline-block text-[13px] font-semibold underline underline-offset-4"
              >
                Shop Now
              </NuxtLink>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- Banner -->
    <section class="mx-auto max-w-[1280px] px-5 pt-24 sm:px-8">
      <div class="banner relative overflow-hidden rounded-box px-8 py-14 text-ink md:px-14 md:py-20">
        <div class="relative flex flex-col items-start gap-5">
          <h2 class="text-[clamp(36px,4.4vw,54px)] leading-[1.08] font-semibold">
            Start with a<br />little hisaab
          </h2>
          <p class="max-w-[400px] text-[15px] text-body">Less guessing. More knowing.<template v-if="!site.salesOpen"><br />A new ritual is on its way.</template></p>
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
/* Photo banner: an open journal and a framed print, faded into the page on the left so the text reads. */
.banner {
  background:
    linear-gradient(90deg, rgba(245, 243, 238, 0.96) 0%, rgba(245, 243, 238, 0.88) 35%, rgba(245, 243, 238, 0.25) 62%, rgba(245, 243, 238, 0) 80%),
    url('/images/banner-journal-and-print.jpg') 60% 45% / cover no-repeat;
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
