import type { Cart } from '#shared/types/shop'

/** The visitor's cart, shared across the header badge, product page and cart page. */
export function useCart() {
  const cart = useState<Cart | null>('cart', () => null)
  const loaded = useState('cart-loaded', () => false)
  const busy = useState('cart-busy', () => false)

  async function load() {
    // Forwards the visitor's cookie during server rendering.
    cart.value = await useRequestFetch()<Cart | null>('/api/cart')
    loaded.value = true
  }

  async function add(variantId: string, quantity = 1) {
    busy.value = true
    try {
      cart.value = await $fetch<Cart>('/api/cart/add', { method: 'POST', body: { variantId, quantity } })
      return cart.value
    } finally {
      busy.value = false
    }
  }

  async function update(lineId: string, quantity: number) {
    busy.value = true
    try {
      cart.value = await $fetch<Cart | null>('/api/cart/update', { method: 'POST', body: { lineId, quantity } })
    } finally {
      busy.value = false
    }
  }

  /** Shipping, payment and the order confirmation run on Shopify's checkout. */
  async function checkout() {
    if (cart.value?.checkoutUrl) {
      await navigateTo(cart.value.checkoutUrl, { external: true })
    } else {
      await navigateTo({ path: '/cart', query: { preview: 'checkout' } })
    }
  }

  const count = computed(() => cart.value?.totalQuantity ?? 0)

  return { cart, loaded, busy, count, load, add, update, checkout }
}
