<script setup lang="ts">
import type { Product } from '#shared/types/shop'

usePageSeo({ title: 'Saved', description: 'Diaries you saved at Paper Museum.', path: '/wishlist', noindex: true })

const { items, toggle } = useWishlist()
const { add, busy } = useCart()

// Load each saved product once, then pair every saved item with its colour.
const products = ref<Record<string, Product | null>>({})
watch(
  () => [...new Set(items.value.map((i) => i.handle))],
  async (handles) => {
    for (const h of handles) {
      if (h in products.value) continue
      products.value[h] = await $fetch<Product>(`/api/products/${h}`).catch(() => null)
    }
  },
  { immediate: true },
)

const saved = computed(() =>
  items.value.flatMap((i) => {
    const p = products.value[i.handle]
    const v = p?.variants.find((x) => x.id === i.variantId)
    return p && v ? [{ product: p, variant: v }] : []
  }),
)
const loading = computed(() => items.value.some((i) => !(i.handle in products.value)))

const error = ref('')
async function moveToCart(variantId: string, handle: string) {
  error.value = ''
  try {
    await add(variantId, 1)
    toggle(handle, variantId)
    await navigateTo('/cart')
  } catch {
    error.value = 'Sorry, that didn’t work. Please try again.'
  }
}
</script>

<template>
  <section class="mx-auto max-w-[1280px] px-5 pt-10 sm:px-8">
    <span class="inline-block rounded-full bg-[#e6e3dc] px-3 py-1 text-[11px] font-medium">Saved</span>
    <h1 class="mt-3 mb-8 text-[clamp(28px,3.2vw,36px)] font-semibold">/ Your Saved Diaries</h1>

    <ClientOnly>
      <p v-if="loading" class="text-sm text-muted">Loading…</p>
      <div v-else-if="!saved.length" class="flex flex-col items-start gap-4 rounded-box bg-paper p-10">
        <p class="text-muted">Nothing saved yet. Tap the heart on any diary to keep it here.</p>
        <NuxtLink to="/" class="inline-flex h-11 items-center rounded-md bg-ink px-6 text-sm font-medium text-white">Browse diaries</NuxtLink>
      </div>
      <div v-else class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="{ product, variant } in saved" :key="variant.id" class="flex flex-col gap-3">
          <NuxtLink
            :to="{ path: `/products/${product.handle}`, query: { colour: variant.colour } }"
            class="relative flex aspect-[1/0.9] items-center justify-center overflow-hidden rounded-box bg-paper"
          >
            <HeartButton
              :handle="product.handle"
              :variant-id="variant.id"
              :label="`${product.title}, ${variant.colour}`"
              class="absolute top-3 right-3 z-10 h-8 w-8 rounded-full bg-white/80 [&_svg]:h-4 [&_svg]:w-4"
            />
            <DiaryCover :image="variant.image" :alt="productAlt(product, variant.colour)" fill sizes="xs:50vw md:25vw lg:320px" />
          </NuxtLink>
          <div class="flex items-baseline justify-between gap-3">
            <div class="text-[13px]">{{ product.title }} — {{ variant.colour }}</div>
            <div class="text-[13px] text-muted">{{ variant.price ? formatMoney(variant.price) : 'Coming soon' }}</div>
          </div>
          <button
            type="button"
            class="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="!variant.availableForSale || busy"
            @click="moveToCart(variant.id, product.handle)"
          >
            <IconBag class="h-[18px] w-[18px]" />
            {{ variant.availableForSale ? 'Move to cart' : 'Coming soon' }}
          </button>
        </div>
      </div>
      <p v-if="error" role="alert" class="mt-4 text-sm text-[#a3341f]">{{ error }}</p>
    </ClientOnly>
  </section>
</template>
