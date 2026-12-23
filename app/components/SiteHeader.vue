<script setup lang="ts">
const site = useSite()
const { count } = useCart()
const { count: savedCount } = useWishlist()

// `icon`: SVG path(s) for the phone sidebar, drawn in the same line style as the header icons.
const links = computed(() => [
  { label: 'Home', to: '/', icon: ['M4 11l8-7 8 7', 'M6 9.5V20h12V9.5', 'M10 20v-5h4v5'] },
  { label: 'Shop', to: `/products/${site.featuredHandle}`, icon: ['M5 8h14l-1.2 12H6.2L5 8z', 'M9 8V6a3 3 0 0 1 6 0v2'] },
  { label: 'About', to: '/about', icon: ['M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5V5.5z', 'M12 6v13.5'] },
  { label: 'Corporate & Bulk', to: '/bulk-orders', icon: ['M4 8l8-4 8 4v8l-8 4-8-4V8z', 'M4 8l8 4 8-4', 'M12 12v8'] },
  { label: 'Contact', to: '/contact', icon: ['M3.5 6.5h17v11h-17z', 'M4 7l8 6 8-6'] },
])

const iconBtn = 'relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-black/5'

// Phones: the links sit behind a burger that opens a sidebar. The desktop <nav>
// stays in the HTML (hidden by CSS on phones), so Google sees the same links.
const menuOpen = ref(false)
const route = useRoute()
watch(() => route.fullPath, () => { menuOpen.value = false })
// Stop the page behind from scrolling while the sidebar is open.
watch(menuOpen, (open) => { document.documentElement.style.overflow = open ? 'hidden' : '' })
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') menuOpen.value = false
}
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  document.documentElement.style.overflow = ''
})
</script>

<template>
  <header class="mx-auto flex w-full max-w-[1280px] flex-wrap items-center gap-x-14 gap-y-2 px-5 sm:gap-x-6 md:gap-x-10 lg:gap-x-24 py-3 sm:px-8">
    <BrandLogo />
    <nav aria-label="Main" class="hidden gap-3 text-[13px] whitespace-nowrap sm:flex md:gap-7">
      <NuxtLink
        v-for="l in links"
        :key="l.label"
        :to="l.to"
        class="py-1 text-muted transition hover:text-ink"
        active-class=""
        exact-active-class="!text-ink font-medium"
      >
        {{ l.label }}
      </NuxtLink>
    </nav>
    <div class="ml-auto flex items-center gap-0.5">
      <NuxtLink v-if="site.salesOpen" to="/account" :class="iconBtn">
        <IconUser />
        <span class="sr-only">Account</span>
      </NuxtLink>
      <NuxtLink to="/wishlist" :class="iconBtn">
        <IconHeart />
        <span class="sr-only">Saved, {{ savedCount }} items</span>
        <span
          v-if="savedCount"
          aria-hidden="true"
          class="absolute top-1 right-[3px] min-w-4 rounded-full bg-ink px-1 text-center text-[10px] leading-4 font-semibold text-white"
        >{{ savedCount }}</span>
      </NuxtLink>
      <NuxtLink to="/cart" :class="iconBtn">
        <IconBag />
        <span class="sr-only">Cart, {{ count }} items</span>
        <span
          aria-hidden="true"
          class="absolute top-1 right-[3px] min-w-4 rounded-full bg-ink px-1 text-center text-[10px] leading-4 font-semibold text-white"
        >{{ count }}</span>
      </NuxtLink>
      <button
        type="button"
        :class="[iconBtn, 'sm:hidden']"
        :aria-expanded="menuOpen"
        aria-controls="mobile-menu"
        @click="menuOpen = true"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        <span class="sr-only">Open menu</span>
      </button>
    </div>

    <!-- Phone sidebar. Teleported to <body> so it covers the whole screen, above the sticky header. -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-300 ease-out motion-reduce:transition-none"
        leave-active-class="transition-opacity duration-200 ease-in motion-reduce:transition-none"
        enter-from-class="opacity-0"
        leave-to-class="opacity-0"
      >
        <div v-if="menuOpen" class="fixed inset-0 z-[60] bg-black/15 sm:hidden" aria-hidden="true" @click="menuOpen = false" />
      </Transition>
      <Transition
        enter-active-class="transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1.2,0.36,1)] motion-reduce:transition-none"
        leave-active-class="transition-[transform,opacity] duration-250 ease-in motion-reduce:transition-none"
        enter-from-class="translate-x-[110%] opacity-60"
        leave-to-class="translate-x-[110%] opacity-60"
      >
        <aside
          v-if="menuOpen"
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          class="liquid-glass fixed top-[max(0.5rem,env(safe-area-inset-top))] right-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-[61] flex w-[min(80vw,310px)] flex-col overflow-hidden rounded-[28px] sm:hidden"
        >
          <div class="flex items-center justify-end px-6 py-3">
            <button type="button" :class="iconBtn" @click="menuOpen = false">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              <span class="sr-only">Close menu</span>
            </button>
          </div>
          <nav aria-label="Mobile" class="mt-4 flex flex-col px-6">
            <NuxtLink
              v-for="(l, i) in links"
              :key="l.label"
              :to="l.to"
              class="menu-link flex items-center gap-4 border-b border-black/10 py-4 text-[22px] font-semibold text-ink/80 transition-colors hover:text-ink"
              :style="{ animationDelay: `${120 + i * 60}ms` }"
              active-class=""
              exact-active-class="!text-ink"
              @click="menuOpen = false"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0"><path v-for="d in l.icon" :key="d" :d="d" /></svg>
              {{ l.label }}
            </NuxtLink>
          </nav>
          <p class="menu-link mt-auto px-6 pb-8 font-hand text-[20px] text-ink" :style="{ animationDelay: '380ms' }">
            Stationery for everyday rituals.
          </p>
        </aside>
      </Transition>
    </Teleport>
  </header>
</template>

<style scoped>
/* Liquid glass: see-through, blurred and brightened, with a light rim and a soft sheen. */
.liquid-glass {
  background:
    linear-gradient(135deg, rgb(255 255 255 / 0.72) 0%, rgb(255 255 255 / 0.5) 45%, rgb(255 255 255 / 0.62) 100%);
  -webkit-backdrop-filter: blur(22px) saturate(180%);
  backdrop-filter: blur(22px) saturate(180%);
  border: 1px solid rgb(255 255 255 / 0.6);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.8),
    inset 0 -1px 0 rgb(255 255 255 / 0.25),
    inset 1px 0 0 rgb(255 255 255 / 0.35),
    0 20px 50px rgb(0 0 0 / 0.18);
}
/* Fallback where blur isn't supported: a nearly solid panel so text stays readable. */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .liquid-glass { background: rgb(245 243 238 / 0.97); }
}

/* Sidebar links slide in one after another. */
.menu-link {
  animation: menu-link-in 380ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
}
@keyframes menu-link-in {
  from { opacity: 0; transform: translateX(24px); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .menu-link { animation: none; }
}
</style>
