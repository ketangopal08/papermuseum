<script setup lang="ts">
import type { ShopImage } from '#shared/types/shop'

/**
 * A diary photo. With `fill`, the photo covers its parent tile (the parent needs
 * `relative overflow-hidden`); without it, it sits at its natural shape, like a thumbnail.
 * Served as AVIF/WebP in the size the screen needs (@nuxt/image).
 * `eager` is for the main photo at the top of a page: loaded first, never lazy.
 * `sizes` says how wide the photo shows on screen, so small tiles get small files.
 */
withDefaults(defineProps<{ image: ShopImage | null; alt: string; eager?: boolean; fill?: boolean; sizes?: string }>(), {
  sizes: 'xs:100vw md:50vw lg:640px',
})
</script>

<template>
  <NuxtImg
    v-if="image"
    :src="image.url"
    :alt="image.altText ?? alt"
    :width="image.width"
    :height="image.height"
    :sizes="sizes"
    :loading="eager ? 'eager' : 'lazy'"
    :fetchpriority="eager ? 'high' : 'auto'"
    :preload="eager ? { fetchPriority: 'high' } : undefined"
    decoding="async"
    :class="fill ? 'absolute inset-0 h-full w-full object-cover' : 'h-auto rounded-[3px] object-cover'"
  />
  <!-- No photo (before launch, or not uploaded yet): the "coming soon" envelope -->
  <ComingSoonCard v-else :fill="fill" />
</template>
