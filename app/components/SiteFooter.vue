<script setup lang="ts">
const site = useSite()
const shopHref = computed(() => `/products/${site.featuredHandle}`)

const heading = 'mb-3 text-[15px] font-semibold text-ink'
const link = 'text-[13px] text-body transition hover:text-ink'
</script>

<template>
  <footer class="mt-24 border-t border-[#e2dfd8] bg-[#ebe9e4]">
    <div class="mx-auto grid max-w-[1280px] grid-cols-2 gap-x-8 gap-y-12 px-5 pt-16 pb-10 sm:px-8 lg:grid-cols-[1.1fr_0.9fr_1fr_0.9fr]">
      <!-- Brand (unchanged) -->
      <div class="col-span-2 flex flex-col gap-4 lg:col-span-1">
        <BrandLogo size="lg" />
        <p class="font-hand text-[22px] leading-tight text-ink">Stationery for everyday rituals.</p>
        <div class="flex gap-1">
          <a :href="site.instagramUrl" target="_blank" rel="noreferrer" aria-label="Instagram" class="inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-black/5">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" /></svg>
          </a>
          <a :href="site.youtubeUrl" target="_blank" rel="noreferrer" aria-label="YouTube" class="inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-black/5">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10 9.2v5.6l4.8-2.8L10 9.2z" fill="currentColor" /></svg>
          </a>
          <a v-if="site.whatsappUrl !== '#'" :href="site.whatsappUrl" aria-label="WhatsApp" class="inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-black/5">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8L4 20z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2L9 9.5z" /></svg>
          </a>
        </div>
      </div>

      <!-- Company -->
      <nav aria-label="Company" class="flex flex-col gap-2">
        <div :class="heading">Company</div>
        <NuxtLink to="/" :class="link">Home</NuxtLink>
        <NuxtLink to="/about" :class="link">About Us</NuxtLink>
        <NuxtLink :to="shopHref" :class="link">Shop Rupee Ritual</NuxtLink>
        <NuxtLink to="/wishlist" :class="link">Saved Diaries</NuxtLink>
        <NuxtLink to="/bulk-orders" :class="link">Corporate &amp; Bulk Orders</NuxtLink>
        <NuxtLink to="/contact" :class="link">Contact Us</NuxtLink>
      </nav>

      <!-- Customer care -->
      <nav aria-label="Customer care" class="flex flex-col gap-2">
        <div :class="heading">Customer Care</div>
        <NuxtLink to="/policies/shipping" :class="link">Shipping &amp; Delivery</NuxtLink>
        <NuxtLink to="/policies/refund" :class="link">Return Policy</NuxtLink>
        <NuxtLink to="/policies/exchange" :class="link">Exchange Policy</NuxtLink>
        <NuxtLink to="/policies/refund" :class="link">Cancellations</NuxtLink>
        <NuxtLink to="/policies/payment" :class="link">Payment Policy</NuxtLink>
        <NuxtLink v-if="site.salesOpen" to="/policies/terms" :class="link">Promotion Terms &amp; Conditions</NuxtLink>
      </nav>

      <!-- Contact -->
      <nav aria-label="Contact" class="col-span-2 flex flex-col gap-2 sm:col-span-1">
        <div :class="heading">Contact Us</div>
        <NuxtLink v-if="site.salesOpen" to="/policies/exchange" :class="link">Request An Exchange</NuxtLink>
        <NuxtLink to="/contact" :class="link">Write To Us</NuxtLink>
        <a v-if="site.whatsappUrl !== '#'" :href="site.whatsappUrl" :class="link">WhatsApp Us</a>
        <NuxtLink to="/cart" :class="link">Your Cart</NuxtLink>
      </nav>

      <!-- Location -->
      <div class="col-span-2 lg:col-span-4 lg:col-start-1">
        <div :class="heading" class="!mb-3">Location</div>
        <div class="flex items-center gap-2 text-[14px]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" /></svg>
          <span class="font-semibold tracking-wide">{{ site.city }}, Maharashtra</span>
          <span class="text-muted">· Delivering Pan India</span>
        </div>
        <address v-if="!site.address.startsWith('[')" class="mt-2 pl-[26px] text-[13px] text-muted not-italic">{{ site.address }}</address>
      </div>
    </div>

    <div class="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-[#dedad2] px-5 pt-5 pb-8 text-[13px] text-muted sm:px-8">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span>© 2026 Paper Museum. All rights reserved.</span>
        <NuxtLink to="/policies/terms" class="transition hover:text-ink">Terms &amp; Conditions</NuxtLink>
        <span aria-hidden="true">•</span>
        <NuxtLink to="/policies/privacy" class="transition hover:text-ink">Privacy Policy</NuxtLink>
        <span aria-hidden="true">•</span>
        <NuxtLink to="/policies/shipping" class="transition hover:text-ink">Shipping Policy</NuxtLink>
      </div>
      <p>Made in India by Paper Museum</p>
    </div>
  </footer>
</template>
