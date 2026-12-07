<script setup lang="ts">
const site = useSite()
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <div class="bg-[#0c4a2b] px-4 py-2.5 text-center text-xs font-medium tracking-wide text-white">
      New Year offer: use code <strong class="font-semibold tracking-widest">{{ site.promo.code }}</strong> to get the diary at ₹{{ site.promo.price }}<span class="opacity-70"> (was ₹{{ site.promo.was }})</span> · Free shipping on all orders
    </div>
    <SiteHeader />
    <main class="flex-1">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
