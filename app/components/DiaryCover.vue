<script setup lang="ts">
import type { ShopImage } from '#shared/types/shop'

/**
 * A diary photo. With `fill`, the photo covers its parent tile (the parent needs
 * `relative overflow-hidden`); without it, it sits at its natural shape, like a thumbnail.
 */
defineProps<{ image: ShopImage | null; alt: string; eager?: boolean; fill?: boolean }>()
</script>

<template>
  <img
    v-if="image"
    :src="image.url"
    :alt="image.altText ?? alt"
    :width="image.width"
    :height="image.height"
    :loading="eager ? 'eager' : 'lazy'"
    decoding="async"
    :class="fill ? 'absolute inset-0 h-full w-full object-cover' : 'h-auto rounded-[3px] object-cover'"
  />
  <div
    v-else
    class="flex aspect-[1118/1588] items-center justify-center rounded-[2px_5px_5px_2px] border-[1.5px] border-dashed border-[#b8b3a8] p-4 text-center text-xs text-muted"
    :class="fill ? 'w-[40%]' : ''"
  >
    Cover coming soon
  </div>
</template>
