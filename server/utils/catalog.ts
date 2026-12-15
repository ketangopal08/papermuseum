import type { Product } from '#shared/types/shop'
import { getCommerce } from '../commerce/factory'

/** Cache group cleared by the store webhook (server/api/revalidate.post.ts). */
export const PRODUCT_CACHE = { group: 'commerce', name: 'products' }

/**
 * Whether the shop is selling yet (NUXT_PUBLIC_SALES_OPEN=true).
 * Until then every product is shown as "Coming soon": no price, no specs, no
 * photos, and nothing can be added to the cart. Applied here, on the server, so no price reaches
 * the page source, the sitemap or search engines.
 */
export function salesOpen(): boolean {
  return Boolean(useRuntimeConfig().public.salesOpen)
}

function beforeLaunch(p: Product): Product {
  if (salesOpen()) return p
  return {
    ...p,
    // Specs are revealed at launch, so they are not sent before then.
    specs: { size: null, pages: null, paperGsm: null, binding: null },
    // No product photos before launch either: the site shows a "coming soon" envelope instead.
    variants: p.variants.map((v) => ({ ...v, price: null, availableForSale: false, image: null })),
  }
}

const cachedProduct = defineCachedFunction(
  (handle: string): Promise<Product | null> => getCommerce().getProduct(handle),
  {
    ...PRODUCT_CACHE,
    maxAge: 60 * 60,
    swr: true,
    getKey: (handle: string) => `${getCommerce().name}-product-${handle}`,
  },
)

const cachedProducts = defineCachedFunction((): Promise<Product[]> => getCommerce().getProducts(), {
  ...PRODUCT_CACHE,
  maxAge: 60 * 60,
  swr: true,
  getKey: () => `${getCommerce().name}-all`,
})

/** Product by handle from the configured store backend, cached for an hour. */
export async function getProduct(handle: string): Promise<Product | null> {
  const p = await cachedProduct(handle)
  return p ? beforeLaunch(p) : null
}

/** All products from the configured store backend, cached for an hour. */
export async function getProducts(): Promise<Product[]> {
  return (await cachedProducts()).map(beforeLaunch)
}
