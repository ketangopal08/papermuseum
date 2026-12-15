<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)
useHead({ title: () => (notFound.value ? 'Page not found' : 'Something went wrong') })
useSeoMeta({ robots: 'noindex, follow' })
</script>

<template>
  <NuxtLayout>
    <section class="mx-auto flex max-w-[640px] flex-col items-center gap-5 px-5 pt-20 text-center">
      <div class="eyebrow text-muted">{{ notFound ? 'Exhibit missing' : 'Something went wrong' }}</div>
      <h1 class="text-5xl font-bold tracking-[-0.02em]">
        {{ notFound ? 'This page isn’t on display.' : 'Please try again in a moment.' }}
      </h1>
      <button class="inline-flex h-[52px] items-center rounded-full bg-ink px-7 text-sm font-medium text-white" @click="clearError({ redirect: '/' })">
        Back to home
      </button>
    </section>
  </NuxtLayout>
</template>
