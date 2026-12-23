<script setup lang="ts">
const site = useSite()
usePageSeo({
  title: 'Corporate & Bulk Orders',
  description: 'Order Paper Museum stationery in bulk for your team, clients, events or corporate gifting. Email us for special bulk pricing.',
  path: '/bulk-orders',
})
const email = 'hello@papermuseum.in'
const link = 'text-ink underline underline-offset-4'
</script>

<template>
  <article class="mx-auto max-w-[760px] px-5 pt-10 sm:px-8">
    <div class="eyebrow text-muted">Work with us</div>
    <h1 class="mt-3 mb-8 text-5xl leading-none font-bold tracking-[-0.02em]">Corporate &amp; Bulk Orders</h1>
    <div class="flex flex-col gap-4 text-body">
      <p>Looking to order Paper Museum products in bulk for your team, clients, events, or corporate gifting?</p>
      <p>We offer special pricing for bulk and corporate orders. Get in touch with us to discuss your requirements.</p>
      <p>Email us at <a :href="`mailto:${email}`" :class="link">{{ email }}</a>, and we’ll be happy to help!</p>
      <p>You can also reach out to us on our <a :href="site.instagramUrl" target="_blank" rel="noreferrer" :class="link">Instagram account</a>.</p>

      <h2 class="mt-6 text-2xl font-bold tracking-[-0.02em] text-ink">Affiliate Programme</h2>
      <p>Love what we make? We’d love to collaborate!</p>
      <p>We’re working on launching our affiliate programme soon. You can share your interest on the same email above.</p>
    </div>
  </article>
</template>
