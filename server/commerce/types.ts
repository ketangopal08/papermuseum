import type { Cart, Product } from '#shared/types/shop'

/** Most of one item a customer can put in the cart. */
export const MAX_LINE_QTY = 20

/**
 * Everything the site needs from a store backend (Shopify, WooCommerce, sample data…).
 *
 * To support a new backend: write a class that implements this interface and
 * register it in `factory.ts`. Nothing else in the site needs to change: pages
 * and API routes only ever talk to this interface, through `getCommerce()`.
 *
 * Providers know nothing about cookies or requests. The cart id they return
 * (`cart.id`) is stored in the visitor's cookie by `server/utils/cart.ts` and
 * passed back in on the next call.
 */
export interface CommerceProvider {
  /** Short name, e.g. "shopify". Used in cache keys and logs. */
  readonly name: string

  /** Newest first. */
  getProducts(): Promise<Product[]>
  /** Null when no product has this handle. */
  getProduct(handle: string): Promise<Product | null>

  /** Null when the cart no longer exists (expired, already checked out…). */
  getCart(cartId: string): Promise<Cart | null>
  /**
   * Adds a variant to the cart. Starts a new cart when `cartId` is null or no
   * longer valid, so always remember the returned `cart.id`.
   */
  addLine(cartId: string | null, variantId: string, quantity: number): Promise<Cart>
  /** Sets a line's quantity; 0 removes the line. */
  updateLine(cartId: string, lineId: string, quantity: number): Promise<Cart>
}

/** Option names treated as the colour option ("Colour" or "Color"). */
export const COLOUR_OPTION = /^colou?r$/i
