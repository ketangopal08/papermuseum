<script setup lang="ts">
/** The account area's frame: menu on the left (tabs on phones), page content on the right. */
const props = defineProps<{ active: 'orders' | 'details' }>()

const loggingOut = ref(false)
async function logout() {
  if (loggingOut.value) return
  loggingOut.value = true
  try {
    await $fetch('/api/account/logout', { method: 'POST', body: {} })
  } catch {
    // Even if this fails, send them to the login page.
  }
  await navigateTo('/account/login')
}

const items = [
  { key: 'orders', label: 'My orders', to: '/account' },
  { key: 'details', label: 'My details', to: '/account/details' },
] as const

const itemClass = (key: string) =>
  [
    'flex items-center gap-3 rounded-xl px-4 py-3 text-sm whitespace-nowrap transition-colors',
    props.active === key ? 'bg-white font-medium text-ink shadow-[0_1px_3px_rgba(0,0,0,0.06)]' : 'text-body hover:bg-white/60',
  ]
</script>

<template>
  <section class="mx-auto max-w-[1280px] px-5 pt-10 pb-16 sm:px-8">
    <div class="grid gap-8 md:grid-cols-[220px_1fr] md:gap-12">
      <nav aria-label="Account" class="min-w-0 md:pt-14">
        <ul class="flex gap-2 overflow-x-auto p-1 md:flex-col md:gap-1 md:p-0">
          <li v-for="it in items" :key="it.key">
            <NuxtLink :to="it.to" :class="itemClass(it.key)" :aria-current="active === it.key ? 'true' : undefined">
              <svg v-if="it.key === 'orders'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" /><path d="M3 7.5 12 12l9-4.5M12 12v9" /></svg>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
              {{ it.label }}
            </NuxtLink>
          </li>
          <li>
            <button type="button" :disabled="loggingOut" :class="itemClass('logout')" class="w-full disabled:opacity-60" @click="logout">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" /></svg>
              {{ loggingOut ? 'Logging out…' : 'Log out' }}
            </button>
          </li>
        </ul>
      </nav>

      <div class="min-w-0">
        <slot />
      </div>
    </div>
  </section>
</template>
