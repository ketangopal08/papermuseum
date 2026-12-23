<script setup lang="ts">
const site = useSite()
usePageSeo({
  title: 'Contact Us',
  description: 'Get in touch with Paper Museum about orders, partnerships or collaborations. We’re a small studio and try our best to reply within 24 hours.',
  path: '/contact',
  // Kept out of Google until the real email and phone number are filled in.
  noindex: [site.email, site.phone].some((v) => v.startsWith('[')),
})
// Rows still holding a [PLACEHOLDER] are left out until they're filled in.
const rows = [
  { label: 'Email', value: site.email, icon: 'mail', href: `mailto:${site.email}` },
  { label: 'Phone / WhatsApp', value: site.phone, icon: 'phone', href: `tel:${site.phone.replace(/[^\d+]/g, '')}` },
  { label: 'Instagram', value: `@${site.instagram}`, icon: 'instagram', href: site.instagramUrl },
  // The city shows until the full address is filled in.
  { label: 'Location', value: site.address.startsWith('[') ? `${site.city}, Maharashtra` : site.address, icon: 'pin', href: '' },
].filter((r) => !r.value.startsWith('['))
</script>

<template>
  <article class="mx-auto max-w-[760px] px-5 pt-10 sm:px-8">
    <div class="eyebrow text-muted">Help</div>
    <h1 class="mt-3 mb-8 text-5xl leading-none font-bold tracking-[-0.02em]">Contact Us</h1>
    <div class="mb-8 flex flex-col gap-4 text-body">
      <p class="text-xl text-muted">We’d love to hear from you!</p>
      <p>We’re open to partnerships, collaborations, and conversations with people who get what we’re building.</p>
      <p>We’re real people behind this little studio. No bots, just us!</p>
    </div>
    <dl class="border-t border-line">
      <div v-for="r in rows" :key="r.label" class="flex items-center justify-between gap-6 border-b border-line py-4">
        <dt class="flex items-center gap-3 text-muted">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0 text-bottle">
            <template v-if="r.icon === 'mail'"><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="M4 7.5l8 5.5 8-5.5" /></template>
            <template v-else-if="r.icon === 'instagram'"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" /></template>
            <path v-else-if="r.icon === 'phone'" d="M6 3.5h3l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.5-2 4.5 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.7a2 2 0 0 1 2-2.2z" />
            <template v-else><path d="M12 21s7-6 7-11.5a7 7 0 0 0-14 0C5 15 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></template>
          </svg>
          {{ r.label }}
        </dt>
        <dd class="min-w-0 text-right font-medium break-words">
          <a v-if="r.href" :href="r.href" :target="r.icon === 'instagram' ? '_blank' : undefined" :rel="r.icon === 'instagram' ? 'noreferrer' : undefined" class="underline-offset-4 hover:underline">{{ r.value }}</a>
          <template v-else>{{ r.value }}</template>
        </dd>
      </div>
    </dl>
    <div class="mt-10 flex flex-col gap-4 text-body">
      <h2 class="text-2xl font-bold tracking-[-0.02em] text-ink">When Can You Expect a Response?</h2>
      <p>Nobody likes slow responses. We’re one of them. We will try our best to get back to you within 24 hours. We appreciate your patience!</p>
      <p>
        In the meantime, you can explore our FAQs on the
        <NuxtLink :to="`/products/${site.featuredHandle}`" class="text-ink underline underline-offset-4">product page</NuxtLink> for quick answers.
      </p>
      <p class="font-semibold text-ink">Until then, enjoy the little rituals!</p>
      <p>Team Paper Museum</p>
    </div>
  </article>
</template>
