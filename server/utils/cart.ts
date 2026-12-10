import type { H3Event } from 'h3'
import type { Cart } from '#shared/types/shop'
import { getCommerce } from '../commerce/factory'
import { MAX_LINE_QTY } from '../commerce/types'

/**
 * The visitor's cart. The store backend (see server/commerce) does the work;
 * this file only keeps the cart id in the visitor's cookie.
 */

const CART_COOKIE = 'pm_cart'

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: !import.meta.dev,
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
}

const remember = (event: H3Event, cart: Cart) => {
  setCookie(event, CART_COOKIE, cart.id, cookieOptions)
  return cart
}

export const clampQty = (n: unknown) => {
  const q = Math.floor(Number(n))
  return Number.isFinite(q) ? Math.min(MAX_LINE_QTY, Math.max(0, q)) : 1
}

export async function readCart(event: H3Event): Promise<Cart | null> {
  const cartId = getCookie(event, CART_COOKIE)
  return cartId ? getCommerce().getCart(cartId) : null
}

export async function addLine(event: H3Event, variantId: string, quantity: number): Promise<Cart> {
  const cartId = getCookie(event, CART_COOKIE) ?? null
  return remember(event, await getCommerce().addLine(cartId, variantId, quantity))
}

export async function setLineQuantity(event: H3Event, lineId: string, quantity: number): Promise<Cart | null> {
  const cartId = getCookie(event, CART_COOKIE)
  if (!cartId) return null
  return remember(event, await getCommerce().updateLine(cartId, lineId, quantity))
}
