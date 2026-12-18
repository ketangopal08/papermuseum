<script setup lang="ts">
import type { AccountOrder } from '#shared/types/shop'

const site = useSite()
if (!site.salesOpen) throw createError({ statusCode: 404, fatal: true })

const route = useRoute()
const id = String(route.params.id ?? '')

usePageSeo({ title: 'Order details', description: 'Where your Paper Museum order is, step by step.', path: `/account/orders/${id}`, noindex: true })

const order = ref<AccountOrder | null>(null)
const loading = ref(true)
const error = ref('')
const notFound = ref(false)

onMounted(async () => {
  try {
    order.value = await $fetch<AccountOrder>(`/api/account/orders/${encodeURIComponent(id)}`)
  } catch (e) {
    const status = (e as { statusCode?: number }).statusCode
    if (status === 401) {
      await navigateTo({ path: '/account/login', query: { next: `/account/orders/${encodeURIComponent(id)}` } })
      return
    }
    if (status === 404) notFound.value = true
    else error.value = 'We could not load this order right now. Please try again in a little while.'
  } finally {
    loading.value = false
  }
})

const steps = computed(() => (order.value ? orderTimeline(order.value) : []))

const dot = (state: string) =>
  ({
    done: 'border-bottle bg-bottle',
    current: 'border-bottle bg-white ring-4 ring-mint',
    todo: 'border-field bg-white',
    stopped: 'border-red-700 bg-red-700',
  })[state]
/** The connector into the next step is green once that step has been reached. */
const line = (next: string) => (next === 'done' || next === 'current' ? 'bg-bottle' : 'bg-field')
const deliveryAddress = computed(() => order.value?.shipping ?? order.value?.billing ?? null)
const card = 'rounded-2xl border border-black/5 bg-white px-6 py-5'
</script>

<template>
  <AccountShell active="orders">
    <NuxtLink to="/account" class="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>
      All orders
    </NuxtLink>

    <h1 class="mb-8 flex flex-wrap items-center gap-3 text-[clamp(28px,3.2vw,36px)] font-semibold">
      / Order <template v-if="order">#{{ order.number }}</template>
      <span v-if="order" class="rounded-full px-3 py-1 text-xs font-medium" :class="statusTone(order.status)">{{ order.statusLabel }}</span>
    </h1>

    <p v-if="loading" role="status" class="text-sm text-muted">Loading your order…</p>
    <div v-else-if="notFound" :class="card" class="flex flex-col items-start gap-3">
      <p class="font-semibold">We couldn't find this order</p>
      <p class="text-sm text-muted">It may belong to another email address.</p>
      <NuxtLink to="/account" class="text-sm underline underline-offset-2">Back to my orders</NuxtLink>
    </div>
    <p v-else-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>

    <div v-else-if="order" class="grid gap-3 lg:grid-cols-[1fr_320px]">
      <div class="flex flex-col gap-3">
        <!-- Timeline -->
        <div :class="card">
          <h2 class="mb-5 text-sm font-semibold">Order timeline</h2>
          <ol>
            <li v-for="(s, i) in steps" :key="s.label" class="relative flex gap-4 pb-6 last:pb-0">
              <span v-if="i < steps.length - 1" class="absolute top-4 left-[7px] h-full w-0.5" :class="line(steps[i + 1]!.state)" aria-hidden="true" />
              <span class="relative mt-1 h-4 w-4 shrink-0 rounded-full border-2" :class="dot(s.state)" aria-hidden="true" />
              <div class="min-w-0">
                <p class="text-sm font-medium" :class="s.state === 'todo' ? 'text-muted' : s.state === 'stopped' ? 'text-red-800' : 'text-ink'">
                  {{ s.label }}<span v-if="s.state === 'current'" class="sr-only"> (current step)</span>
                </p>
                <p class="text-sm text-muted">
                  <template v-if="s.at">{{ formatDateTime(s.at) }}</template>
                  <template v-else-if="s.state === 'todo'">—</template>
                  <template v-if="s.note"><template v-if="s.at"> · </template>{{ s.note }}</template>
                </p>
              </div>
            </li>
          </ol>
        </div>

        <!-- Items -->
        <div :class="card">
          <h2 class="mb-4 text-sm font-semibold">Items</h2>
          <ul class="flex flex-col gap-3">
            <li v-for="(it, i) in order.items" :key="i" class="flex items-center gap-3 text-sm">
              <img v-if="it.image" :src="it.image.url" :alt="it.image.altText || it.name" width="48" height="48" class="h-12 w-12 rounded-md object-cover" />
              <span class="flex-1">{{ it.name }} <span class="text-muted">× {{ it.quantity }}</span></span>
              <span>{{ formatMoney(it.total) }}</span>
            </li>
          </ul>
          <p class="mt-4 flex justify-between border-t border-black/10 pt-3 text-sm font-semibold"><span>Total</span><span>{{ formatMoney(order.total) }}</span></p>
        </div>
      </div>

      <div class="flex flex-col gap-3">
        <div :class="card">
          <h2 class="text-sm font-semibold">Ordered on</h2>
          <p class="mt-1 text-sm text-muted">{{ formatDate(order.date) }}</p>
        </div>
        <div v-if="deliveryAddress" :class="card">
          <h2 class="text-sm font-semibold">Delivery address</h2>
          <p class="mt-2 text-sm text-ink">{{ deliveryAddress.name }}</p>
          <p v-for="(l, i) in addressLines(deliveryAddress)" :key="i" class="text-sm text-muted">{{ l }}</p>
          <p v-if="deliveryAddress.phone" class="mt-2 text-sm text-muted">{{ deliveryAddress.phone }}</p>
        </div>
      </div>
    </div>
  </AccountShell>
</template>
