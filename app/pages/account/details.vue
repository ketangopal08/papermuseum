<script setup lang="ts">
import type { AccountAddress, AccountDetails } from '#shared/types/shop'

const site = useSite()
if (!site.salesOpen) throw createError({ statusCode: 404, fatal: true })

usePageSeo({ title: 'My details', description: 'Your name, phone and delivery address at Paper Museum.', path: '/account/details', noindex: true })

const details = ref<AccountDetails | null>(null)
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    details.value = await $fetch<AccountDetails>('/api/account/details')
  } catch (e) {
    if ((e as { statusCode?: number }).statusCode === 401) {
      await navigateTo({ path: '/account/login', query: { next: '/account/details' } })
      return
    }
    error.value = 'We could not load your details right now. Please try again in a little while.'
  } finally {
    loading.value = false
  }
})

const sameAddress = (a: AccountAddress | null, b: AccountAddress | null) =>
  !!a && !!b && addressLines(a).join('|') === addressLines(b).join('|') && a.name === b.name
const hasAnyAddress = computed(() => !!details.value?.shipping || !!details.value?.billing)

const row = 'flex flex-col gap-1 rounded-2xl border border-black/5 bg-white px-6 py-4 sm:flex-row sm:items-center sm:gap-6'
const label = 'w-28 shrink-0 text-sm font-semibold'
const value = 'min-w-0 break-words text-sm text-muted'
</script>

<template>
  <AccountShell active="details">
    <h1 class="mb-8 text-[clamp(28px,3.2vw,36px)] font-semibold">/ My details</h1>

    <p v-if="loading" role="status" class="text-sm text-muted">Loading your details…</p>
    <p v-else-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>
    <template v-else-if="details">
      <div class="flex flex-col gap-3">
        <div :class="row"><span :class="label">Name</span><span :class="value">{{ details.name || '—' }}</span></div>
        <div :class="row"><span :class="label">Email</span><span :class="value">{{ details.email }}</span></div>
        <div :class="row"><span :class="label">Phone</span><span :class="value">{{ details.phone || '—' }}</span></div>
      </div>

      <h2 class="mt-12 mb-5 text-xl font-semibold">Addresses</h2>
      <p v-if="!hasAnyAddress" class="rounded-2xl border border-black/5 bg-white px-6 py-5 text-sm text-muted">
        Your delivery address will appear here after your first order.
      </p>
      <div v-else class="grid gap-3 sm:grid-cols-2">
        <div v-if="details.shipping" class="rounded-2xl border border-black/5 bg-white px-6 py-5">
          <p class="text-sm font-semibold">Delivery address</p>
          <p class="mt-2 text-sm text-ink">{{ details.shipping.name }}</p>
          <p v-for="(l, i) in addressLines(details.shipping)" :key="i" class="text-sm text-muted">{{ l }}</p>
          <p v-if="details.shipping.phone" class="mt-2 text-sm text-muted">{{ details.shipping.phone }}</p>
        </div>
        <div v-if="details.billing" class="rounded-2xl border border-black/5 bg-white px-6 py-5">
          <p class="text-sm font-semibold">Billing address</p>
          <p v-if="sameAddress(details.shipping, details.billing)" class="mt-2 text-sm text-muted">Same as delivery address</p>
          <template v-else>
            <p class="mt-2 text-sm text-ink">{{ details.billing.name }}</p>
            <p v-for="(l, i) in addressLines(details.billing)" :key="i" class="text-sm text-muted">{{ l }}</p>
          </template>
        </div>
      </div>

      <p class="mt-8 flex items-start gap-2 text-xs text-muted">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" class="mt-0.5 shrink-0" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
        <span>These come from your account and your latest order. You can enter a new address at checkout, or <NuxtLink to="/contact" class="underline underline-offset-2">write to us</NuxtLink> to change them.</span>
      </p>
    </template>
  </AccountShell>
</template>
