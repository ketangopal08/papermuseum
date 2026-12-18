import { MockProvider } from './mock'
import { ShopifyProvider } from './shopify'
import type { CommerceProvider } from './types'
import { WooCommerceProvider } from './woocommerce'

/**
 * The one place that decides which store backend the site uses.
 * Set COMMERCE_PROVIDER in .env (NUXT_COMMERCE_PROVIDER in production).
 * To add a backend, add its class here.
 */
const PROVIDERS: Record<string, (config: ReturnType<typeof useRuntimeConfig>) => CommerceProvider> = {
  mock: () => new MockProvider(),
  shopify: (c) =>
    new ShopifyProvider({
      storeDomain: c.shopifyStoreDomain,
      storefrontToken: c.shopifyStorefrontToken,
      apiVersion: c.shopifyApiVersion,
    }),
  woocommerce: (c) => new WooCommerceProvider({ url: c.woocommerceUrl }),
}

let instance: CommerceProvider | null = null

/** The configured store backend. Created once, then reused. */
export function getCommerce(): CommerceProvider {
  if (instance) return instance

  const config = useRuntimeConfig()
  const name = (config.commerceProvider || 'mock').toLowerCase()
  const create = PROVIDERS[name]
  if (!create) {
    throw new Error(`Unknown COMMERCE_PROVIDER "${name}". Use one of: ${Object.keys(PROVIDERS).join(', ')}`)
  }
  instance = create(config)
  return instance
}
