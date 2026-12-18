import type { Cart, CartLine, Money, Product, ShopImage, Variant } from '#shared/types/shop'
import { COLOUR_OPTION, type CommerceProvider } from './types'

/**
 * WooCommerce through its public Store API (/wp-json/wc/store/v1): the same API
 * WooCommerce's own block checkout uses. No secret keys are needed.
 *
 * What goes where in wp-admin:
 * - Tagline: the product's Short description.
 * - Exhibit number and specs: product attributes named "Exhibit No.", "Size",
 *   "Pages", "Paper", "Binding" (any case).
 * - Colours: a "Colour" attribute used for variations. The dot colour comes
 *   from SWATCHES below (WooCommerce doesn't send one).
 *
 * The cart lives in WooCommerce. Its id is the Store API "Cart-Token" (valid
 * about 48 hours), kept in the visitor's cookie by server/utils/cart.ts.
 */

export interface WooCommerceConfig {
  /** e.g. https://admin.papermuseum.in */
  url: string
}

/** Colour name (lower case) → hex for the colour dot. Unknown colours show grey. */
export const SWATCHES: Record<string, string> = {
  // Fill in once colours are final, e.g. 'sage': '#9CAF88',
}
const DEFAULT_SWATCH = '#D6D2C9'

/** Cover photos are portrait 2:3; the Store API sends no height, so it's derived from the width. */
const IMAGE_RATIO = 3 / 2

/* ------------------------------------------------------------- Raw shapes */

interface Currency {
  currency_code: string
  currency_minor_unit: number
}
interface RawImage {
  id: number
  src: string
  thumbnail: string
  srcset: string
  alt: string
  name: string
}
interface RawAttribute {
  id: number
  name: string
  taxonomy?: string | null
  has_variations: boolean
  terms: { id: number; name: string; slug: string }[]
}
export interface RawProduct {
  id: number
  name: string
  slug: string
  type: string
  description: string
  short_description: string
  prices: Currency & { price: string; regular_price: string; sale_price: string }
  images: RawImage[]
  is_purchasable: boolean
  is_in_stock: boolean
  attributes: RawAttribute[]
  variations: { id: number; attributes: { name: string; value: string }[] }[]
}
interface RawCartItem {
  key: string
  id: number
  quantity: number
  name: string
  permalink: string
  images: RawImage[]
  variation: { attribute: string; value: string }[]
  prices: Currency & { price: string }
  totals: Currency & { line_subtotal: string; line_total: string }
}
export interface RawCart {
  items: RawCartItem[]
  items_count: number
  totals: Currency & { total_items: string; total_price: string }
}

/* ----------------------------------------------------------------- Mapping */

/** Store API prices are strings in minor units ("79900" = ₹799.00). */
export function toMoney(minor: string, c: Currency): Money {
  const unit = c.currency_minor_unit
  return { amount: (Number(minor) / 10 ** unit).toFixed(unit), currencyCode: c.currency_code }
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

/** HTML from WordPress → plain text, entities decoded. */
export function plainText(html: string): string {
  return html
    .replace(/<br\s*\/?>|<\/p>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
      if (e[0] === '#') {
        const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
        return Number.isFinite(code) ? String.fromCodePoint(code) : m
      }
      return ENTITIES[e.toLowerCase()] ?? m
    })
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim()
}

/** Lower case, letters and digits only: "Exhibit No." → "exhibitno". */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

/** First value of the attribute whose name matches any of `names` (case and punctuation ignored). */
function attr(p: RawProduct, ...names: string[]): string | null {
  const wanted = names.map(norm)
  const a = p.attributes.find((x) => wanted.includes(norm(x.name)))
  const value = a?.terms.map((t) => plainText(t.name)).join(', ')
  return value || null
}

function toImage(i: RawImage | undefined): ShopImage | null {
  if (!i) return null
  const widths = [...i.srcset.matchAll(/\s(\d+)w/g)].map((m) => Number(m[1]))
  const width = widths.length ? Math.max(...widths) : 800
  return { url: i.src, altText: i.alt || null, width, height: Math.round(width * IMAGE_RATIO) }
}

const swatchFor = (colour: string) => SWATCHES[colour.toLowerCase()] ?? DEFAULT_SWATCH

function toVariant(v: RawProduct, colour: string, fallbackImage: ShopImage | null): Variant {
  return {
    id: String(v.id),
    title: colour,
    colour,
    swatch: swatchFor(colour),
    availableForSale: v.is_purchasable && v.is_in_stock,
    price: toMoney(v.prices.price, v.prices),
    image: toImage(v.images[0]) ?? fallbackImage,
  }
}

/**
 * Store API product → site Product. `variations` are the full records of a
 * variable product's variations (each from GET /products/<id>); any missing
 * one is skipped.
 */
export function toProduct(p: RawProduct, variations: RawProduct[]): Product {
  const image = toImage(p.images[0])
  const colourAttr = p.attributes.find((a) => a.has_variations && COLOUR_OPTION.test(norm(a.name)))

  let variants: Variant[]
  if (p.type === 'variable') {
    const byId = new Map(variations.map((v) => [v.id, v]))
    variants = p.variations.flatMap((ref) => {
      const full = byId.get(ref.id)
      if (!full) return []
      // The variation names its colour by slug; the parent's attribute has the display name.
      const slug = ref.attributes.find((a) => COLOUR_OPTION.test(norm(a.name)))?.value ?? ref.attributes[0]?.value ?? ''
      const term = colourAttr?.terms.find((t) => t.slug === slug)
      const colour = term ? plainText(term.name) : slug || plainText(p.name)
      return [toVariant(full, colour, image)]
    })
  } else {
    variants = [toVariant(p, plainText(p.name), image)]
  }

  return {
    id: String(p.id),
    handle: p.slug,
    title: plainText(p.name),
    description: plainText(p.description),
    exhibitNumber: attr(p, 'Exhibit No', 'Exhibit Number', 'Exhibit'),
    tagline: plainText(p.short_description) || null,
    seo: { title: null, description: null },
    specs: {
      size: attr(p, 'Size'),
      pages: attr(p, 'Pages'),
      paperGsm: attr(p, 'Paper', 'Paper GSM', 'GSM'),
      binding: attr(p, 'Binding'),
    },
    variants,
  }
}

/** Product slug from a permalink like https://…/product/rupee-ritual/?attribute_pa_colour=sage */
function slugFromPermalink(url: string): string {
  try {
    return new URL(url).pathname.split('/').filter(Boolean).pop() ?? ''
  } catch {
    return ''
  }
}

export function toCart(c: RawCart, token: string): Cart {
  return {
    id: token,
    checkoutUrl: null, // Own checkout with Razorpay comes in the next step.
    totalQuantity: c.items_count,
    subtotal: toMoney(c.totals.total_items, c.totals),
    lines: c.items.map(
      (l): CartLine => ({
        id: l.key,
        quantity: l.quantity,
        variantId: String(l.id),
        productTitle: plainText(l.name),
        productHandle: slugFromPermalink(l.permalink),
        colour: plainText(l.variation.find((v) => COLOUR_OPTION.test(norm(v.attribute)))?.value ?? l.variation[0]?.value ?? ''),
        image: toImage(l.images[0]),
        unitPrice: toMoney(l.prices.price, l.prices),
        lineTotal: toMoney(l.totals.line_subtotal, l.totals),
      }),
    ),
  }
}

/* ---------------------------------------------------------------- Provider */

const statusOf = (e: unknown) => (e as { response?: { status?: number } })?.response?.status ?? 0

/**
 * The saved cart no longer works: expired or unknown. WooCommerce then treats the
 * call as coming from a browser without a token and asks for a nonce, so a nonce
 * error means the same thing.
 */
function cartGone(e: unknown): boolean {
  if ([401, 403, 404].includes(statusOf(e))) return true
  const code = (e as { data?: { code?: string } })?.data?.code ?? ''
  return /nonce|cart_token/i.test(code)
}

/** WooCommerce Store API. Checkout (Razorpay) is not wired yet, so `cart.checkoutUrl` is null. */
export class WooCommerceProvider implements CommerceProvider {
  readonly name = 'woocommerce'
  private readonly api: string

  constructor(config: WooCommerceConfig) {
    const url = config.url.replace(/\/+$/, '')
    if (!url) throw new Error('WooCommerce needs WOOCOMMERCE_URL, e.g. https://admin.papermuseum.in')
    this.api = `${url}/wp-json/wc/store/v1`
  }

  async getProducts(): Promise<Product[]> {
    const list = await $fetch<RawProduct[]>(`${this.api}/products`, {
      query: { per_page: 20, orderby: 'date', order: 'desc' },
    })
    return Promise.all(list.map((p) => this.withVariations(p)))
  }

  async getProduct(handle: string): Promise<Product | null> {
    const list = await $fetch<RawProduct[]>(`${this.api}/products`, { query: { slug: handle } })
    return list[0] ? this.withVariations(list[0]) : null
  }

  async getCart(cartId: string): Promise<Cart | null> {
    try {
      return await this.cartCall('GET', '/cart', cartId)
    } catch (e) {
      if (cartGone(e)) return null
      throw e
    }
  }

  async addLine(cartId: string | null, variantId: string, quantity: number): Promise<Cart> {
    const body = { id: Number(variantId), quantity }
    if (cartId) {
      try {
        return await this.cartCall('POST', '/cart/add-item', cartId, body)
      } catch (e) {
        // Expired or unknown cart: start a new one below. Other errors (out of stock…) go to the visitor.
        if (!cartGone(e)) throw this.friendly(e)
      }
    }
    const fresh = await this.cartCall('GET', '/cart', null)
    try {
      return await this.cartCall('POST', '/cart/add-item', fresh.id, body)
    } catch (e) {
      throw this.friendly(e)
    }
  }

  async updateLine(cartId: string, lineId: string, quantity: number): Promise<Cart> {
    try {
      return quantity <= 0
        ? await this.cartCall('POST', '/cart/remove-item', cartId, { key: lineId })
        : await this.cartCall('POST', '/cart/update-item', cartId, { key: lineId, quantity })
    } catch (e) {
      // The cart expired, so the line is gone too: hand back a fresh, empty cart.
      if (cartGone(e)) return this.cartCall('GET', '/cart', null)
      throw this.friendly(e)
    }
  }

  /** A variable product needs each variation's own record for its price, stock and photo. */
  private async withVariations(p: RawProduct): Promise<Product> {
    if (p.type !== 'variable') return toProduct(p, [])
    const variations = await Promise.all(
      p.variations.map((v) => $fetch<RawProduct>(`${this.api}/products/${v.id}`).catch(() => null)),
    )
    return toProduct(p, variations.filter((v): v is RawProduct => v !== null))
  }

  /**
   * Calls a cart endpoint with the visitor's Cart-Token (none = WooCommerce starts a new cart).
   * Sending the token is what lets the Store API skip its nonce check.
   */
  private async cartCall(method: 'GET' | 'POST', path: string, token: string | null, body?: object): Promise<Cart> {
    const res = await $fetch.raw<RawCart>(`${this.api}${path}`, {
      method,
      body,
      headers: token ? { 'Cart-Token': token } : {},
    })
    const newToken = res.headers.get('cart-token') || token
    if (!newToken || !res._data) throw createError({ statusCode: 502, statusMessage: 'WooCommerce returned no cart' })
    return toCart(res._data, newToken)
  }

  /** Store API errors carry a readable message (e.g. "only 2 in stock"); pass it on as a 400. */
  private friendly(e: unknown) {
    const message = (e as { data?: { message?: string } })?.data?.message
    const status = statusOf(e)
    if (message && status >= 400 && status < 500) {
      return createError({ statusCode: 400, statusMessage: plainText(message) })
    }
    return e
  }
}
