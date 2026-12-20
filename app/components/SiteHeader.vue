<script setup lang="ts">
const site = useSite()
const { count } = useCart()
const { count: savedCount } = useWishlist()

const links = computed(() => [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: `/products/${site.featuredHandle}` },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
])

const iconBtn = 'relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-black/5'
</script>

<template>
  <header class="mx-auto flex w-full max-w-[1280px] flex-wrap items-center gap-x-14 gap-y-2 md:gap-x-24 px-5 py-3 sm:px-8">
    <BrandLogo />
    <nav aria-label="Main" class="order-3 flex w-full gap-7 text-[13px] sm:order-none sm:w-auto">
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
    </div>
  </header>
</template>
