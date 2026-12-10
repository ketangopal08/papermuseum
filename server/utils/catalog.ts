import type { Product } from '#shared/types/shop'
import { getCommerce } from '../commerce/factory'

/** Cache group cleared by the store webhook (server/api/revalidate.post.ts). */
export const PRODUCT_CACHE = { group: 'commerce', name: 'products' }

/** Product by handle from the configured store backend, cached for an hour. */
export const getProduct = defineCachedFunction(
  (handle: string): Promise<Product | null> => getCommerce().getProduct(handle),
  {
    ...PRODUCT_CACHE,
    maxAge: 60 * 60,
    swr: true,
    getKey: (handle: string) => `${getCommerce().name}-product-${handle}`,
  },
)

/** All products from the configured store backend, cached for an hour. */
export const getProducts = defineCachedFunction((): Promise<Product[]> => getCommerce().getProducts(), {
  ...PRODUCT_CACHE,
  maxAge: 60 * 60,
  swr: true,
  getKey: () => `${getCommerce().name}-all`,
})
