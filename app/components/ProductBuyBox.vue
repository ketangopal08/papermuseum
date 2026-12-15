<script setup lang="ts">
import type { Product } from '#shared/types/shop'

const props = defineProps<{ product: Product }>()

const route = useRoute()
const site = useSite()
const router = useRouter()
const { add, busy, checkout } = useCart()

// Colour comes from ?colour=… so links from the homepage open the right one.
const index = computed(() => {
  const wanted = String(route.query.colour ?? '').toLowerCase()
  return Math.max(0, props.product.variants.findIndex((v) => v.colour.toLowerCase() === wanted))
})
const variant = computed(() => props.product.variants[index.value]!)
const qty = ref(1)
const error = ref('')

function pick(i: number) {
  router.replace({ query: { ...route.query, colour: props.product.variants[i]!.colour } })
}

async function addToCart() {
  error.value = ''
  try {
    await add(variant.value.id, qty.value)
    await navigateTo('/cart')
  } catch {
    error.value = 'Sorry, that didn’t work. Please try again.'
  }
}

async function buyNow() {
  error.value = ''
  try {
    await add(variant.value.id, qty.value)
    await checkout()
  } catch {
    error.value = 'Sorry, that didn’t work. Please try again.'
  }
}

const btn = 'inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full px-7 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50'
</script>

<template>
  <div class="flex flex-wrap items-start gap-14">
    <!-- Gallery -->
    <div class="flex min-w-0 flex-[1.15_1_520px] flex-col gap-3.5">
      <div class="relative flex aspect-square items-center justify-center overflow-hidden rounded-box bg-paper">
        <DiaryCover :key="variant.id" :image="variant.image" :alt="productAlt(product, variant.colour)" eager fill />
      </div>
      <div v-if="site.salesOpen" class="grid grid-cols-4 gap-3.5">
        <div
          v-for="label in ['inside pages', 'in hand', 'binding', 'on desk']"
          :key="label"
          class="placeholder-stripes flex aspect-square items-end p-2.5 text-[11px] text-muted"
        >
          Photo: {{ label }}
        </div>
      </div>
    </div>

    <!-- Buy box -->
    <div class="flex min-w-0 flex-[1_1_400px] flex-col gap-[22px]">
      <div>
        <div class="eyebrow text-muted">
          Exhibit No. {{ product.exhibitNumber ?? '—' }}<template v-if="product.tagline"> · {{ product.tagline }}</template>
        </div>
        <h1 class="mt-2.5 mb-1.5 text-[56px] leading-none font-bold tracking-[-0.02em]">{{ product.title }}</h1>
        <div v-if="site.salesOpen" class="text-[22px] font-medium">{{ formatMoney(variant.price) }}</div>
      </div>

      <p class="text-body">{{ product.description }}</p>

      <div v-if="site.salesOpen">
        <div class="mb-2.5 text-[13px]">
          Colour: <strong>{{ variant.colour }}</strong>
          <span v-if="site.salesOpen && !variant.availableForSale" class="text-muted"> · Coming soon</span>
        </div>
        <div role="radiogroup" aria-label="Colour" class="flex gap-2.5">
          <button
            v-for="(v, i) in product.variants"
            :key="v.id"
            type="button"
            role="radio"
            :aria-checked="i === index"
            :aria-label="v.colour"
            class="h-11 w-11 rounded-full border-2 bg-white p-1 transition"
            :class="i === index ? 'border-ink' : 'border-transparent hover:border-field'"
            @click="pick(i)"
          >
            <span class="block h-full w-full rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,.15)]" :style="{ background: v.swatch }" />
          </button>
        </div>
      </div>

      <!-- Before launch: no price, no cart (NUXT_PUBLIC_SALES_OPEN) -->
      <div v-if="!site.salesOpen" class="flex flex-col gap-3 rounded-box bg-soft p-6">
        <div class="font-hand text-[26px] leading-none text-bottle">Coming soon</div>
        <p class="text-sm text-body">
          We’re putting the finishing touches on this exhibit. Follow us on Instagram to hear first when it opens.
        </p>
        <a
          :href="site.instagramUrl"
          target="_blank"
          rel="noreferrer"
          :class="[btn, 'bg-ink text-white hover:bg-black']"
        >
          Follow @{{ site.instagram }}
        </a>
      </div>

      <div v-else class="flex flex-col gap-3">
        <div class="flex flex-wrap items-center gap-3">
          <div class="inline-flex h-[52px] items-center rounded-full border border-field">
            <button type="button" aria-label="Decrease quantity" class="h-[50px] w-12 text-lg" @click="qty = Math.max(1, qty - 1)">−</button>
            <span aria-live="polite" class="min-w-7 text-center font-medium">{{ qty }}</span>
            <button type="button" aria-label="Increase quantity" class="h-[50px] w-12 text-lg" @click="qty = Math.min(20, qty + 1)">+</button>
          </div>
          <div class="flex-[1_1_200px]">
            <button type="button" :class="[btn, 'bg-ink text-white hover:bg-black']" :disabled="!variant.availableForSale || busy" @click="addToCart">
              {{ busy ? 'Please wait…' : variant.availableForSale ? 'Add to cart' : 'Coming soon' }}
            </button>
          </div>
        </div>
        <button type="button" :class="[btn, 'border border-ink bg-white text-ink hover:bg-soft']" :disabled="!variant.availableForSale || busy" @click="buyNow">
          Buy it now
        </button>
        <p v-if="error" role="alert" class="text-sm text-[#a3341f]">{{ error }}</p>
      </div>

      <!-- Delivery check comes back at launch, when dispatch times are set -->
      <DeliveryCheck v-if="site.salesOpen" />
    </div>
  </div>
</template>
