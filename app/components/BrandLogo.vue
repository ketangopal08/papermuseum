<script setup lang="ts">
/**
 * The Paper Museum wordmark in brand black, linking home. Header: sm. Footer: lg.
 * File is the brand's own (public/brand/).
 */
withDefaults(defineProps<{ size?: 'sm' | 'lg' }>(), { size: 'sm' })
</script>

<template>
  <NuxtLink to="/" aria-label="Paper Museum home" class="inline-flex items-center self-start">
    <img
      src="/brand/wordmark-black.svg"
      alt="Paper Museum"
      width="89"
      height="36"
      :class="size === 'lg' ? 'h-[72px] w-auto' : 'h-9 w-auto'"
    />
  </NuxtLink>
</template>
