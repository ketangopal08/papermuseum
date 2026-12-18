import { MockAccountStore } from './mock'
import type { AccountStore } from './types'
import { WooAccountStore } from './woocommerce'

let instance: AccountStore | null = null

/** The configured account store. COMMERCE_PROVIDER=woocommerce uses WooCommerce, anything else the mock. */
export function getAccounts(): AccountStore {
  if (instance) return instance

  const config = useRuntimeConfig()
  const name = (config.commerceProvider || 'mock').toLowerCase()
  if (name !== 'woocommerce' && !import.meta.dev) {
    // Never serve live customers from sample data. Not cached, so fixing the setting recovers.
    throw createError({ statusCode: 503, statusMessage: 'Accounts are not set up yet' })
  }
  instance =
    name === 'woocommerce'
      ? new WooAccountStore({
          url: config.woocommerceUrl,
          key: config.woocommerceConsumerKey,
          secret: config.woocommerceConsumerSecret,
        })
      : new MockAccountStore()
  return instance
}
