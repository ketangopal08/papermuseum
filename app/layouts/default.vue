<script setup lang="ts">
const site = useSite()
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <div v-if="site.salesOpen" class="bg-[#0c4a2b] px-4 py-2.5 text-center text-xs font-medium tracking-wide text-white">
      New Year offer: use code <strong class="font-semibold tracking-widest">{{ site.promo.code }}</strong> to get the diary at ₹{{ site.promo.price }}<span class="opacity-70"> (was ₹{{ site.promo.was }})</span> · Free shipping on all orders
    </div>
    <div v-else class="bg-[#0c4a2b] px-4 py-2.5 text-center text-xs font-medium tracking-wide text-white">
      Rupee Ritual, Exhibit No. 01, is coming soon · Follow
      <a :href="site.instagramUrl" target="_blank" rel="noreferrer" class="underline underline-offset-2">@{{ site.instagram }}</a> for the launch
    </div>
    <SiteHeader />
    <main class="flex-1">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
