<script setup lang="ts">
const route = useRoute()
// Read once here, not inside computed(): on the server a later re-run has no Nuxt context and gives a 500.
const site = useSite()
const policy = computed(() => getPolicies(site).find((p) => p.slug === route.params.slug))
if (!policy.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
// Summary first; policies without one use their first paragraph.
const policyText = computed(() => {
  const p = policy.value
  if (!p) return ''
  return [...(p.intro ?? []), ...p.summary, ...p.sections.flatMap((s) => s.body)]
    .flatMap(blockLines)
    .join(' ')
    .replaceAll('**', '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // links: keep only their words
})
// A policy still holding [PLACEHOLDERS] isn't shown to visitors either: they see a short "being written" note instead.
const ready = computed(() => !/\[[A-Z]/.test(policyText.value))
usePageSeo({
  title: () => policy.value?.title ?? 'Policy',
  description: () => clip(`${policy.value?.title ?? 'Policy'} for Paper Museum: ${policyText.value}`),
  path: () => `/policies/${policy.value?.slug ?? ''}`,
  // Kept out of Google while the text still has [PLACEHOLDERS] to fill in.
  noindex: !ready.value,
})
</script>

<template>
  <article v-if="policy" class="mx-auto max-w-[760px] px-5 pt-10 sm:px-8">
    <div class="eyebrow text-muted">Policies</div>
    <h1 class="mt-3 mb-8 text-5xl leading-none font-bold tracking-[-0.02em]">{{ policy.title }}</h1>
    <p v-if="!ready" class="rounded-box bg-soft p-6 text-body">
      We’re finishing this page before Rupee Ritual launches. Questions in the meantime? Message us on Instagram,
      <a :href="site.instagramUrl" target="_blank" rel="noreferrer" class="underline underline-offset-4">@{{ site.instagram }}</a>.
    </p>
    <template v-else>
    <div v-if="policy.intro" class="mb-8 flex flex-col gap-4">
      <PolicyText v-for="(b, i) in policy.intro" :key="i" :block="b" />
    </div>
    <ul v-if="policy.summary.length" class="mb-10 flex list-disc flex-col gap-1.5 rounded-box bg-soft py-6 pr-6 pl-10 text-sm text-body">
      <li v-for="s in policy.summary" :key="s">{{ s }}</li>
    </ul>
    <div class="flex flex-col gap-10">
      <section v-for="s in policy.sections" :key="s.heading" class="flex flex-col gap-4">
        <h2 class="text-2xl font-bold tracking-[-0.02em]">{{ s.heading }}</h2>
        <PolicyText v-for="(b, i) in s.body" :key="i" :block="b" />
      </section>
    </div>
    </template>
  </article>
</template>
