<script setup lang="ts">
const site = useSite()

// Phone top bar (notch area): banner green while the green strip is on screen, white once it scrolls away.
// Android Chrome and older iPhones read the theme-color tag. Safari on iOS 26 ignores it and colours the
// notch from the page's outer (html) background instead, so that follows the same rule. The body keeps its
// cream background, so the visible page doesn't change; the html colour only shows in the notch and overscroll.
const BANNER_GREEN = '#0c4a2b'
const banner = ref<HTMLElement | null>(null)
const bannerVisible = ref(true)
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (!banner.value || !('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(([entry]) => {
    bannerVisible.value = !!entry?.isIntersecting
  })
  observer.observe(banner.value)
})
onBeforeUnmount(() => observer?.disconnect())

const topColor = computed(() => (bannerVisible.value ? BANNER_GREEN : '#ffffff'))
useHead(() => ({
  htmlAttrs: { style: `background-color: ${topColor.value}` },
  meta: [{ name: 'theme-color', content: topColor.value }],
}))
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <!--
      Safari on iOS 26 ignores theme-color and tints the notch from the background-color of a fixed
      element at the top edge. This strip carries that colour and paints nothing (background-clip: text,
      no text), so it covers nothing and taps pass through. :key replaces it on every change, because
      Safari only re-reads a fresh element. At least 11px tall and full width, or Safari skips it.
    -->
    <div
      :key="topColor"
      aria-hidden="true"
      class="pointer-events-none fixed inset-x-0 top-0 z-[2147483647] h-[max(11px,env(safe-area-inset-top))] bg-clip-text text-transparent"
      :style="{ backgroundColor: topColor }"
    />
    <div ref="banner">
      <div v-if="site.salesOpen" class="relative isolate bg-[#0c4a2b] px-4 py-2.5 text-center text-xs font-medium tracking-wide text-white">
        <ChristmasBar />
        New Year offer: use code <strong class="font-semibold tracking-widest">{{ site.promo.code }}</strong> to get the diary at ₹{{ site.promo.price }}<span class="opacity-70"> (was ₹{{ site.promo.was }})</span>
      </div>
      <div v-else class="relative isolate bg-[#0c4a2b] px-4 py-2.5 text-center text-xs font-medium tracking-wide text-white">
        <ChristmasBar />
        Rupee Ritual, Exhibit No. 01, is coming soon · Follow
        <a :href="site.instagramUrl" target="_blank" rel="noreferrer" class="underline underline-offset-2">@{{ site.instagram }}</a> for the launch
      </div>
    </div>
    <!-- The header stays at the top while scrolling; the green strip above it scrolls away. Once it has, the header turns white. -->
    <div
      class="sticky top-0 z-40 border-b transition-colors duration-200"
      :class="bannerVisible ? 'border-black/5 bg-[#f5f3ee]/90 backdrop-blur-md' : 'border-black/10 bg-white shadow-[0_1px_8px_rgba(0,0,0,0.05)]'"
    >
      <SiteHeader />
    </div>
    <main class="flex-1">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
