<script setup lang="ts">
// Load the visitor's cart once, during server rendering (cookie is forwarded).
const { loaded, load } = useCart()

useHead({
  titleTemplate: (title) => (title ? `${title} · Paper Museum` : 'Paper Museum — Paper objects for everyday rituals'),
})
if (!loaded.value) await load().catch(() => {})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
