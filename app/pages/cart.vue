<script setup lang="ts">
usePageSeo({ title: 'Your cart', description: 'Your Paper Museum cart.', path: '/cart', noindex: true })

const route = useRoute()
const site = useSite()
const { cart, busy, update, checkout } = useCart()
const lines = computed(() => cart.value?.lines ?? [])
const preview = computed(() => route.query.preview === 'checkout' || (cart.value !== null && !cart.value.checkoutUrl))

const qtyBtn = 'h-[42px] w-11 text-[17px] disabled:opacity-40'
</script>

<template>
  <section class="mx-auto max-w-[1120px] px-5 pt-6 sm:px-8">
    <h1 class="mb-7 text-5xl leading-none font-bold tracking-[-0.02em]">Your cart</h1>

    <div v-if="lines.length === 0" class="flex flex-col items-start gap-5 py-10">
      <p class="text-body">Your cart is empty.</p>
      <NuxtLink :to="`/products/${site.featuredHandle}`" class="inline-flex h-[52px] items-center rounded-full bg-ink px-7 text-sm font-medium text-white">
        Shop Rupee Ritual
      </NuxtLink>
    </div>

    <div v-else class="flex flex-wrap items-start gap-12">
      <div class="min-w-0 flex-[1.6_1_480px]">
        <div class="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-line pb-3 text-xs tracking-[0.1em] text-muted uppercase">
          <span>Product</span><span>Quantity</span><span class="min-w-[90px] text-right">Total</span>
        </div>

        <div v-for="line in lines" :key="line.id" class="grid grid-cols-[1fr_auto_auto] items-center gap-4 border-b border-line py-6">
          <div class="flex min-w-0 items-center gap-[18px]">
            <div class="relative flex h-[120px] w-[110px] flex-none items-center justify-center overflow-hidden rounded-box bg-paper">
              <DiaryCover :image="line.image" :alt="`${line.productTitle} — ${line.colour}`" fill sizes="xs:160px" />
            </div>
            <div class="min-w-0">
              <NuxtLink :to="{ path: `/products/${line.productHandle}`, query: { colour: line.colour } }" class="text-base font-medium">
                {{ line.productTitle }}
              </NuxtLink>
              <div class="text-[13px] text-muted">Colour: {{ line.colour }}</div>
              <div class="text-[13px] text-muted">{{ formatMoney(line.unitPrice) }}</div>
              <button class="mt-2 text-[13px] text-muted underline" :disabled="busy" @click="update(line.id, 0)">Remove</button>
            </div>
          </div>

          <div class="inline-flex h-11 items-center rounded-full border border-field">
            <button aria-label="Decrease quantity" :class="qtyBtn" :disabled="busy" @click="update(line.id, line.quantity - 1)">−</button>
            <span aria-live="polite" class="min-w-6 text-center font-medium">{{ line.quantity }}</span>
            <button aria-label="Increase quantity" :class="qtyBtn" :disabled="busy || line.quantity >= 20" @click="update(line.id, line.quantity + 1)">+</button>
          </div>

          <div class="min-w-[90px] text-right font-medium">{{ formatMoney(line.lineTotal ?? line.unitPrice) }}</div>
        </div>

        <NuxtLink to="/" class="mt-5 inline-block text-sm underline">← Continue shopping</NuxtLink>
      </div>

      <aside class="flex flex-[1_1_300px] flex-col gap-3.5 rounded-box bg-soft p-7">
        <div class="flex justify-between text-sm"><span class="text-muted">Subtotal</span><span>{{ formatMoney(cart?.subtotal) }}</span></div>
        <div class="flex justify-between text-sm"><span class="text-muted">Shipping</span><span>Free</span></div>
        <div class="flex items-baseline justify-between border-t border-[#e4e1d9] pt-3.5">
          <span class="font-semibold">Estimated total</span>
          <span class="text-[26px] font-bold">{{ formatMoney(cart?.subtotal) }}</span>
        </div>
        <div class="rounded-md bg-white px-3 py-2.5 text-xs text-muted">Free shipping on all orders. New Year offer: enter code {{ site.promo.code }} at checkout.</div>
        <p v-if="preview" role="status" class="rounded-md border border-dashed border-[#b8b3a8] px-3 py-2.5 text-xs text-body">
          Preview mode: checkout opens once a store is connected (see README).
        </p>
        <button class="inline-flex h-[52px] w-full items-center justify-center rounded-full bg-ink px-7 text-sm font-medium text-white" :disabled="busy" @click="checkout">
          Checkout
        </button>
        <div class="text-center text-xs text-muted">Delivering within {{ site.deliveryState }} · UPI, cards &amp; net banking</div>
      </aside>
    </div>
  </section>
</template>
