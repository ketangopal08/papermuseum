<script setup lang="ts">
const route = useRoute()
const policy = computed(() => getPolicies(useSite()).find((p) => p.slug === route.params.slug))
if (!policy.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
useSeoMeta({ title: () => policy.value?.title ?? 'Policy' })
</script>

<template>
  <article v-if="policy" class="mx-auto max-w-[760px] px-5 pt-10 sm:px-8">
    <div class="eyebrow text-muted">Policies</div>
    <h1 class="font-display mt-3 mb-8 text-5xl leading-none font-bold tracking-[-0.02em]">{{ policy.title }}</h1>
    <ul v-if="policy.summary.length" class="mb-10 flex list-disc flex-col gap-1.5 rounded-md bg-soft py-6 pr-6 pl-10 text-sm text-body">
      <li v-for="s in policy.summary" :key="s">{{ s }}</li>
    </ul>
    <div class="flex flex-col gap-8">
      <section v-for="s in policy.sections" :key="s.heading" class="flex flex-col gap-2">
        <h2 class="font-display text-2xl font-bold tracking-[-0.02em]">{{ s.heading }}</h2>
        <p v-for="b in s.body" :key="b" class="text-body">{{ b }}</p>
      </section>
    </div>
    <p class="mt-12 text-xs text-muted">Last updated: [DATE]</p>
  </article>
</template>
