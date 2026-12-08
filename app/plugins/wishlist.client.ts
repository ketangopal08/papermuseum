import type { Ref } from 'vue'
import { WISHLIST_KEY, type WishItem } from '~/composables/useWishlist'

export default defineNuxtPlugin((nuxtApp) => {
  let loaded = false
  // Runs once the first page has fully hydrated, so the server and client markup match.
  nuxtApp.hook('app:suspense:resolve', () => {
    if (loaded) return
    loaded = true
    const items = nuxtApp.runWithContext(() => useState<WishItem[]>('wishlist', () => [])) as Ref<WishItem[]>
    try {
      const saved = JSON.parse(localStorage.getItem(WISHLIST_KEY) ?? '[]')
      if (Array.isArray(saved)) {
        items.value = saved.filter((i) => i && typeof i.variantId === 'string' && typeof i.handle === 'string')
      }
    } catch {
      /* ignore broken storage */
    }
    watch(items, (v) => localStorage.setItem(WISHLIST_KEY, JSON.stringify(v)), { deep: true })
  })
})
