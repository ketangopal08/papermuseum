import type { Cart, CartLine, Money, Product, ShopImage, Variant } from '#shared/types/shop'
import { COLOUR_OPTION, type CommerceProvider } from './types'

export interface ShopifyConfig {
  /** e.g. your-store.myshopify.com */
  storeDomain: string
  /** Public Storefront API token from the Headless channel. */
  storefrontToken: string
  /** e.g. 2026-10 */
  apiVersion: string
}

/* ----------------------------------------------------------------- Queries */

const IMAGE_FIELDS = 'url altText width height'
const MONEY_FIELDS = 'amount currencyCode'

const PRODUCT_FIELDS = `
  id
  handle
  title
  description
  seo { title description }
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

const CART_FIELDS = `
  id
  checkoutUrl
  totalQuantity
  cost { subtotalAmount { ${MONEY_FIELDS} } }
  lines(first: 100) {
    nodes {
      id
      quantity
      cost { totalAmount { ${MONEY_FIELDS} } amountPerQuantity { ${MONEY_FIELDS} } }
      merchandise {
        ... on ProductVariant {
          id
          title
          image { ${IMAGE_FIELDS} }
          selectedOptions { name value }
          product { title handle featuredImage { ${IMAGE_FIELDS} } }
        }
      }
    }
  }
`
const GET_CART = `query GetCart($id: ID!) { cart(id: $id) { ${CART_FIELDS} } }`
const CREATE_CART = `mutation CreateCart($lines: [CartLineInput!]) {
  cartCreate(input: { lines: $lines }) { cart { ${CART_FIELDS} } userErrors { message } }
}`
const ADD_LINES = `mutation AddLines($cartId: ID!, $lines: [CartLineInput!]!) {
  cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ${CART_FIELDS} } userErrors { message } }
}`
const UPDATE_LINES = `mutation UpdateLines($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
  cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ${CART_FIELDS} } userErrors { message } }
}`
const REMOVE_LINES = `mutation RemoveLines($cartId: ID!, $lineIds: [ID!]!) {
  cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ${CART_FIELDS} } userErrors { message } }
}`

/* ------------------------------------------------------------- Raw shapes */

type Field = { value: string } | null
interface RawVariant {
  id: string
  title: string
  availableForSale: boolean
  price: Money
  image: ShopImage | null
  selectedOptions: { name: string; value: string }[]
  swatch: Field
}
interface RawProduct {
  id: string
  handle: string
  title: string
  description: string
  seo: { title: string | null; description: string | null } | null
  exhibitNumber: Field
  tagline: Field
  size: Field
  pages: Field
  paperGsm: Field
  binding: Field
  featuredImage: ShopImage | null
  variants: { nodes: RawVariant[] }
}
interface RawCart {
  id: string
  checkoutUrl: string
  totalQuantity: number
  cost: { subtotalAmount: Money }
  lines: {
    nodes: {
      id: string
      quantity: number
      cost: { totalAmount: Money; amountPerQuantity: Money }
      merchandise: {
        id: string
        title: string
        image: ShopImage | null
        selectedOptions: { name: string; value: string }[]
        product: { title: string; handle: string; featuredImage: ShopImage | null }
      }
    }[]
  }
}
interface CartPayload {
  cart: RawCart | null
  userErrors: { message: string }[]
}

/* ----------------------------------------------------------------- Mapping */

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
    seo: { title: p.seo?.title || null, description: p.seo?.description || null },
    specs: {
      size: p.size?.value ?? null,
      pages: p.pages?.value ?? null,
      paperGsm: p.paperGsm?.value ?? null,
      binding: p.binding?.value ?? null,
    },
    variants: p.variants.nodes.map((v) => toVariant(v, p.featuredImage)),
  }
}

function toCart(c: RawCart): Cart {
  return {
    id: c.id,
    checkoutUrl: c.checkoutUrl,
    totalQuantity: c.totalQuantity,
    subtotal: c.cost.subtotalAmount,
    lines: c.lines.nodes.map(
      (l): CartLine => ({
        id: l.id,
        quantity: l.quantity,
        variantId: l.merchandise.id,
        productTitle: l.merchandise.product.title,
        productHandle: l.merchandise.product.handle,
        colour: l.merchandise.selectedOptions.find((o) => COLOUR_OPTION.test(o.name))?.value ?? l.merchandise.title,
        image: l.merchandise.image ?? l.merchandise.product.featuredImage,
        unitPrice: l.cost.amountPerQuantity,
        lineTotal: l.cost.totalAmount,
      }),
    ),
  }
}

function unwrap(payload: CartPayload): Cart {
  if (payload.userErrors.length) {
    throw createError({ statusCode: 400, statusMessage: payload.userErrors.map((e) => e.message).join('; ') })
  }
  if (!payload.cart) throw createError({ statusCode: 502, statusMessage: 'Shopify returned no cart' })
  return toCart(payload.cart)
}

/* ---------------------------------------------------------------- Provider */

/** Shopify Storefront API (Headless channel). Checkout runs on Shopify via `cart.checkoutUrl`. */
export class ShopifyProvider implements CommerceProvider {
  readonly name = 'shopify'
  private readonly endpoint: string

  constructor(private readonly config: ShopifyConfig) {
    const domain = config.storeDomain.replace(/^https?:\/\//, '').replace(/\/$/, '')
    if (!domain || !config.storefrontToken) {
      throw new Error('Shopify needs SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN')
    }
    this.endpoint = `https://${domain}/api/${config.apiVersion}/graphql.json`
  }

  async getProducts(): Promise<Product[]> {
    const data = await this.query<{ products: { nodes: RawProduct[] } }>(GET_PRODUCTS, { first: 20 })
    return data.products.nodes.map(toProduct)
  }

  async getProduct(handle: string): Promise<Product | null> {
    const data = await this.query<{ product: RawProduct | null }>(GET_PRODUCT, { handle })
    return data.product ? toProduct(data.product) : null
  }

  async getCart(cartId: string): Promise<Cart | null> {
    const data = await this.query<{ cart: RawCart | null }>(GET_CART, { id: cartId })
    return data.cart ? toCart(data.cart) : null
  }

  async addLine(cartId: string | null, variantId: string, quantity: number): Promise<Cart> {
    const lines = [{ merchandiseId: variantId, quantity }]
    if (cartId) {
      try {
        const data = await this.query<{ cartLinesAdd: CartPayload }>(ADD_LINES, { cartId, lines })
        return unwrap(data.cartLinesAdd)
      } catch {
        // The saved cart may have expired or been checked out: start a new one below.
      }
    }
    const data = await this.query<{ cartCreate: CartPayload }>(CREATE_CART, { lines })
    return unwrap(data.cartCreate)
  }

  async updateLine(cartId: string, lineId: string, quantity: number): Promise<Cart> {
    if (quantity <= 0) {
      const data = await this.query<{ cartLinesRemove: CartPayload }>(REMOVE_LINES, { cartId, lineIds: [lineId] })
      return unwrap(data.cartLinesRemove)
    }
    const data = await this.query<{ cartLinesUpdate: CartPayload }>(UPDATE_LINES, {
      cartId,
      lines: [{ id: lineId, quantity }],
    })
    return unwrap(data.cartLinesUpdate)
  }

  /** POST a GraphQL query to the Storefront API. */
  private async query<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
    const res = await $fetch<{ data?: T; errors?: { message: string }[] }>(this.endpoint, {
      method: 'POST',
      headers: { 'X-Shopify-Storefront-Access-Token': this.config.storefrontToken },
      body: { query, variables },
    })
    if (res.errors?.length) {
      throw createError({ statusCode: 502, statusMessage: res.errors.map((e) => e.message).join('; ') })
    }
    if (!res.data) throw createError({ statusCode: 502, statusMessage: 'Shopify returned no data' })
    return res.data
  }
}
