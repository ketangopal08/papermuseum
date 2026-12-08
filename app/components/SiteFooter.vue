<script setup lang="ts">
const site = useSite()
const heading = 'mb-1 text-sm font-medium text-ink'
const link = 'text-[13px] text-muted transition hover:text-ink'
const shopHref = computed(() => `/products/${site.featuredHandle}`)
</script>

<template>
  <footer class="mt-24 border-t border-[#e2dfd8] bg-[#ebe9e4]">
    <div class="mx-auto grid max-w-[1280px] grid-cols-2 gap-10 px-5 pt-14 pb-10 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1.5fr]">
      <div class="col-span-2 flex flex-col gap-4 md:col-span-1">
        <SiteLogo size="lg" />
        <p class="font-hand text-[22px] leading-tight text-ink">Diaries for everyday rituals.</p>
        <div class="flex gap-1">
          <a :href="site.instagramUrl" target="_blank" rel="noreferrer" aria-label="Instagram" class="inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-black/5">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" /></svg>
          </a>
          <a :href="site.whatsappUrl" aria-label="WhatsApp" class="inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-black/5">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8L4 20z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2L9 9.5z" /></svg>
          </a>
        </div>
      </div>

      <div class="flex flex-col gap-2.5">
        <div :class="heading">Shop</div>
        <NuxtLink :to="shopHref" :class="link">Rupee Ritual</NuxtLink>
        <NuxtLink :to="{ path: shopHref, query: { colour: 'Bottle green' } }" :class="link">Bottle green</NuxtLink>
        <NuxtLink :to="{ path: shopHref, query: { colour: 'Cream' } }" :class="link">Cream</NuxtLink>
        <NuxtLink to="/about" :class="link">About us</NuxtLink>
      </div>

      <div class="flex flex-col gap-2.5">
        <div :class="heading">Customer Care</div>
        <NuxtLink to="/contact" :class="link">Contact Us</NuxtLink>
        <NuxtLink to="/policies/shipping" :class="link">Shipping &amp; Delivery</NuxtLink>
        <NuxtLink to="/policies/refund" :class="link">Returns &amp; Refunds</NuxtLink>
        <NuxtLink to="/cart" :class="link">Your Cart</NuxtLink>
      </div>

      <div class="col-span-2 flex flex-col gap-3 md:col-span-1">
        <div :class="heading">Write to Us</div>
        <p class="text-[13px] text-muted">Questions about an order, or just want to say hello? We reply within a day.</p>
        <NuxtLink
          to="/contact"
          class="group flex h-12 items-stretch overflow-hidden rounded-md border border-field bg-white/60 text-[13px]"
        >
          <span class="flex flex-1 items-center px-4 text-muted">{{ site.email }}</span>
          <span class="flex w-12 items-center justify-center bg-ink text-white transition group-hover:bg-black">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </span>
        </NuxtLink>
      </div>
    </div>

    <div class="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-8 text-xs text-muted sm:px-8">
      <span>© 2026 Paper Museum. All rights reserved.</span>
      <div class="flex gap-6">
        <NuxtLink to="/policies/privacy" class="transition hover:text-ink">Privacy Policy</NuxtLink>
        <NuxtLink to="/policies/terms" class="transition hover:text-ink">Terms &amp; Conditions</NuxtLink>
      </div>
    </div>
  </footer>
</template>
