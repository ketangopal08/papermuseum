import type { Product, ShopImage, Variant } from '#shared/types/shop'
import { MOCK_PRODUCTS } from './mock'

/* ------------------------------------------------------------------ Client */

export function shopifyConnected() {
  const c = useRuntimeConfig()
  return Boolean(c.shopifyStoreDomain && c.shopifyStorefrontToken)
}

/** POST a GraphQL query to the Shopify Storefront API. */
export async function shopifyFetch<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const c = useRuntimeConfig()
  const domain = c.shopifyStoreDomain.replace(/^https?:\/\//, '').replace(/\/$/, '')
  if (!domain || !c.shopifyStorefrontToken) {
    throw createError({ statusCode: 500, statusMessage: 'Shopify is not connected' })
  }

  const res = await $fetch<{ data?: T; errors?: { message: string }[] }>(
    `https://${domain}/api/${c.shopifyApiVersion}/graphql.json`,
    {
      method: 'POST',
      headers: { 'X-Shopify-Storefront-Access-Token': c.shopifyStorefrontToken },
      body: { query, variables },
    },
  )
  if (res.errors?.length) {
    throw createError({ statusCode: 502, statusMessage: res.errors.map((e) => e.message).join('; ') })
  }
  if (!res.data) throw createError({ statusCode: 502, statusMessage: 'Shopify returned no data' })
  return res.data
}

/* ----------------------------------------------------------------- Queries */

export const IMAGE_FIELDS = 'url altText width height'
export const MONEY_FIELDS = 'amount currencyCode'

const PRODUCT_FIELDS = `
  id
  handle
  title
  description
  exhibitNumber: metafield(namespace: "custom", key: "exhibit_number") { value }
  tagline: metafield(namespace: "custom", key: "tagline") { value }
  size: metafield(namespace: "custom", key: "size") { value }
  pages: metafield(namespace: "custom", key: "pages") { value }
  paperGsm: metafield(namespace: "custom", key: "paper_gsm") { value }
  binding: metafield(namespace: "custom", key: "binding") { value }
  featuredImage { ${IMAGE_FIELDS} }
  variants(first: 20) {
    nodes {
      id
      title
      availableForSale
      price { ${MONEY_FIELDS} }
      image { ${IMAGE_FIELDS} }
      selectedOptions { name value }
      swatch: metafield(namespace: "custom", key: "swatch_hex") { value }
    }
  }
`

const GET_PRODUCT = `query GetProduct($handle: String!) { product(handle: $handle) { ${PRODUCT_FIELDS} } }`
const GET_PRODUCTS = `query GetProducts($first: Int!) {
  products(first: $first, sortKey: CREATED_AT, reverse: true) { nodes { ${PRODUCT_FIELDS} } }
}`

/* ----------------------------------------------------------------- Mapping */

type Field = { value: string } | null
interface RawVariant {
  id: string
  title: string
  availableForSale: boolean
  price: { amount: string; currencyCode: string }
  image: ShopImage | null
  selectedOptions: { name: string; value: string }[]
  swatch: Field
}
interface RawProduct {
  id: string
  handle: string
  title: string
  description: string
  exhibitNumber: Field
  tagline: Field
  size: Field
  pages: Field
  paperGsm: Field
  binding: Field
  featuredImage: ShopImage | null
  variants: { nodes: RawVariant[] }
}

export const COLOUR_OPTION = /^colou?r$/i

function toVariant(v: RawVariant, fallbackImage: ShopImage | null): Variant {
  return {
    id: v.id,
    title: v.title,
    colour: v.selectedOptions.find((o) => COLOUR_OPTION.test(o.name))?.value ?? v.title,
    swatch: v.swatch?.value ?? '#D6D2C9',
    availableForSale: v.availableForSale,
    price: v.price,
    image: v.image ?? fallbackImage,
  }
}

function toProduct(p: RawProduct): Product {
  return {
    id: p.id,
    handle: p.handle,
    title: p.title,
    description: p.description,
    exhibitNumber: p.exhibitNumber?.value ?? null,
    tagline: p.tagline?.value ?? null,
    specs: {
      size: p.size?.value ?? null,
      pages: p.pages?.value ?? null,
      paperGsm: p.paperGsm?.value ?? null,
      binding: p.binding?.value ?? null,
    },
    variants: p.variants.nodes.map((v) => toVariant(v, p.featuredImage)),
  }
}

/* -------------------------------------------------------------- Public API */

/** Cache group cleared by the Shopify webhook (server/api/revalidate.post.ts). */
export const PRODUCT_CACHE = { group: 'shopify', name: 'products' }

export const getProduct = defineCachedFunction(
  async (handle: string): Promise<Product | null> => {
    if (!shopifyConnected()) return MOCK_PRODUCTS.find((p) => p.handle === handle) ?? null
    const data = await shopifyFetch<{ product: RawProduct | null }>(GET_PRODUCT, { handle })
    return data.product ? toProduct(data.product) : null
  },
  { ...PRODUCT_CACHE, maxAge: 60 * 60, swr: true, getKey: (handle: string) => `product-${handle}` },
)

export const getProducts = defineCachedFunction(
  async (): Promise<Product[]> => {
    if (!shopifyConnected()) return MOCK_PRODUCTS
    const data = await shopifyFetch<{ products: { nodes: RawProduct[] } }>(GET_PRODUCTS, { first: 20 })
    return data.products.nodes.map(toProduct)
  },
  { ...PRODUCT_CACHE, maxAge: 60 * 60, swr: true, getKey: () => 'all' },
)
