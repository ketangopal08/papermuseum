export interface WishItem {
  handle: string
  variantId: string
}

export const WISHLIST_KEY = 'pm-wishlist'

/**
 * Saved diaries, kept in this browser (localStorage). Shared by the header heart and every heart button.
 * plugins/wishlist.client.ts loads them after hydration, so server and client render the same first.
 */
export function useWishlist() {
  const items = useState<WishItem[]>('wishlist', () => [])
  const has = (variantId: string) => items.value.some((i) => i.variantId === variantId)

  function toggle(handle: string, variantId: string) {
    items.value = has(variantId) ? items.value.filter((i) => i.variantId !== variantId) : [...items.value, { handle, variantId }]
  }

  const count = computed(() => items.value.length)

  return { items, has, toggle, count }
}
