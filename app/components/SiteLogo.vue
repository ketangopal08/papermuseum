<script setup lang="ts">
withDefaults(defineProps<{ tone?: 'ink' | 'light'; size?: 'sm' | 'lg' }>(), { tone: 'ink', size: 'sm' })
</script>

<template>
  <NuxtLink
    to="/"
    aria-label="Paper Museum home"
    class="font-display inline-flex items-start gap-0.5 leading-[0.92] font-extrabold tracking-[-0.02em]"
    :class="[tone === 'ink' ? 'text-ink' : 'text-[#f4f1ea]', size === 'sm' ? 'text-[20px]' : 'text-[40px]']"
  >
    <span>Paper<br />Museum</span>
    <span class="font-sans text-[8px] leading-none font-medium">®</span>
  </NuxtLink>
</template>
