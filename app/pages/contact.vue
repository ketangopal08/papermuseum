<script setup lang="ts">
useSeoMeta({ title: 'Contact Us' })
const site = useSite()
const rows = [
  ['Email', site.email],
  ['Phone / WhatsApp', site.phone],
  ['Instagram', `@${site.instagram}`],
  ['Address', `${site.city}, ${site.deliveryState}, India`],
]
</script>

<template>
  <article class="mx-auto max-w-[760px] px-5 pt-10 sm:px-8">
    <div class="eyebrow text-muted">Help</div>
    <h1 class="font-display mt-3 mb-4 text-5xl leading-none font-bold tracking-[-0.02em]">Contact us</h1>
    <p class="mb-8 text-body">Questions about an order or a product? We usually reply within one working day.</p>
    <dl class="border-t border-line">
      <div v-for="[k, v] in rows" :key="k" class="flex justify-between gap-6 border-b border-line py-4">
        <dt class="text-muted">{{ k }}</dt>
        <dd class="text-right font-medium">{{ v }}</dd>
      </div>
    </dl>
  </article>
</template>
