<script setup lang="ts">
useSeoMeta({ title: 'About' })
const site = useSite()
</script>

<template>
  <article class="mx-auto max-w-[760px] px-5 pt-10 sm:px-8">
    <div class="eyebrow text-muted">About the Museum</div>
    <h1 class="font-display mt-3 mb-8 text-5xl leading-[1.02] font-bold tracking-[-0.02em]">
      Every page, a <em class="font-medium text-bottle">small exhibit.</em>
    </h1>
    <div class="flex flex-col gap-5 text-body">
      <p>
        Paper Museum makes stationery the way a museum curates objects: slowly, with care, and made to last well beyond the year printed on it. Every piece
        carries its own exhibit number.
      </p>
      <p>Our first exhibit is Rupee Ritual, a money diary for anyone who wants a calmer, clearer relationship with what they earn, spend and save.</p>
      <p>[YOUR STORY — who you are, why you started Paper Museum, where it’s made.]</p>
    </div>
    <NuxtLink :to="`/products/${site.featuredHandle}`" class="mt-10 inline-flex h-[52px] items-center rounded-full bg-ink px-7 text-sm font-medium text-white">
      Meet Rupee Ritual
    </NuxtLink>
  </article>
</template>
