<script setup lang="ts">
import type { AccountOrder } from '#shared/types/shop'

const site = useSite()
if (!site.salesOpen) throw createError({ statusCode: 404, fatal: true })

usePageSeo({ title: 'My orders', description: 'Your Paper Museum orders, in one place.', path: '/account', noindex: true })

const orders = ref<AccountOrder[]>([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    orders.value = await $fetch<AccountOrder[]>('/api/account/orders')
  } catch (e) {
    if ((e as { statusCode?: number }).statusCode === 401) {
      await navigateTo({ path: '/account/login', query: { next: '/account' } })
      return
    }
    error.value = 'We could not load your orders right now. Please try again in a little while.'
  } finally {
    loading.value = false
  }
})

const itemSummary = (o: AccountOrder) => o.items.map((it) => `${it.name} × ${it.quantity}`).join(', ')
</script>

<template>
  <AccountShell active="orders">
    <h1 class="mb-8 text-[clamp(28px,3.2vw,36px)] font-semibold">/ My orders</h1>

    <p v-if="loading" role="status" class="text-sm text-muted">Loading your orders…</p>
    <p v-else-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>
    <div v-else-if="!orders.length" class="flex flex-col items-start gap-4 rounded-2xl border border-black/5 bg-white p-8">
      <p class="text-lg font-semibold">No orders yet</p>
      <p class="text-muted">When you order a diary, it will show up here.</p>
      <NuxtLink :to="`/products/${site.featuredHandle}`" class="inline-flex h-11 items-center rounded-md bg-ink px-6 text-sm font-medium text-white">Browse diaries</NuxtLink>
    </div>
    <ul v-else class="flex flex-col gap-3">
      <li v-for="o in orders" :key="o.id">
        <NuxtLink
          :to="`/account/orders/${o.id}`"
          class="group flex items-center gap-4 rounded-2xl border border-black/5 bg-white p-5 transition-shadow hover:shadow-[0_2px_10px_rgba(0,0,0,0.06)] sm:p-6"
        >
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span class="font-semibold">Order #{{ o.number }}</span>
              <span class="rounded-full px-2.5 py-0.5 text-[11px] font-medium" :class="statusTone(o.status)">{{ o.statusLabel }}</span>
            </div>
            <p class="mt-1 truncate text-sm text-muted">{{ formatDate(o.date) }} · {{ itemSummary(o) }}</p>
          </div>
          <span class="text-sm font-semibold">{{ formatMoney(o.total) }}</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
        </NuxtLink>
      </li>
    </ul>
  </AccountShell>
</template>
