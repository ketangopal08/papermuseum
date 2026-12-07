<script setup lang="ts">
import type { ShopImage } from '#shared/types/shop'

defineProps<{ image: ShopImage | null; alt: string; eager?: boolean }>()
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
    class="h-auto rounded-[2px_5px_5px_2px] shadow-[0_22px_36px_-18px_rgba(27,26,23,.55)]"
  />
  <div
    v-else
    class="flex aspect-[1118/1588] items-center justify-center rounded-[2px_5px_5px_2px] border-[1.5px] border-dashed border-[#b8b3a8] p-4 text-center text-xs text-muted"
  >
    Cover coming soon
  </div>
</template>
