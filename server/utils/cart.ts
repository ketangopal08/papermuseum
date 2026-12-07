import type { H3Event } from 'h3'
import type { Cart, CartLine, Money, ShopImage } from '#shared/types/shop'
import { MOCK_PRODUCTS } from './mock'
import { COLOUR_OPTION, IMAGE_FIELDS, MONEY_FIELDS, shopifyConnected, shopifyFetch } from './shopify'

const CART_COOKIE = 'pm_cart'
const MAX_QTY = 20

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: !import.meta.dev,
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
}

/* ---------------------------------------------------------------- Shopify */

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

/* ------------------------------------------------------------------- Mock */

type MockState = { variantId: string; quantity: number }[]

function readMock(raw: string | undefined): MockState {
  try {
    const parsed = JSON.parse(raw ?? '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const times = (m: Money, n: number): Money => ({ amount: String(Number(m.amount) * n), currencyCode: m.currencyCode })

function sumMoney(items: (Money | null)[]): Money | null {
  if (!items.length || items.some((m) => !m)) return null
  const total = items.reduce((n, m) => n + Number(m!.amount), 0)
  return { amount: String(total), currencyCode: items[0]!.currencyCode }
}

function mockCart(state: MockState): Cart {
  const lines: CartLine[] = []
  for (const { variantId, quantity } of state) {
    for (const p of MOCK_PRODUCTS) {
      const v = p.variants.find((x) => x.id === variantId)
      if (v) {
        lines.push({
          id: v.id,
          quantity,
          variantId: v.id,
          productTitle: p.title,
          productHandle: p.handle,
          colour: v.colour,
          image: v.image,
          unitPrice: v.price,
          lineTotal: v.price ? times(v.price, quantity) : null,
        })
      }
    }
  }
  return {
    id: 'mock-cart',
    checkoutUrl: null,
    totalQuantity: lines.reduce((n, l) => n + l.quantity, 0),
    subtotal: sumMoney(lines.map((l) => l.lineTotal)),
    lines,
  }
}

/* ----------------------------------------------------------------- Public */

export const clampQty = (n: unknown) => {
  const q = Math.floor(Number(n))
  return Number.isFinite(q) ? Math.min(MAX_QTY, Math.max(0, q)) : 1
}

export async function readCart(event: H3Event): Promise<Cart | null> {
  const value = getCookie(event, CART_COOKIE)
  if (!value) return null
  if (!shopifyConnected()) return mockCart(readMock(value))

  const data = await shopifyFetch<{ cart: RawCart | null }>(GET_CART, { id: value })
  return data.cart ? toCart(data.cart) : null
}

export async function addLine(event: H3Event, variantId: string, quantity: number): Promise<Cart> {
  const value = getCookie(event, CART_COOKIE)

  if (!shopifyConnected()) {
    const state = readMock(value)
    const line = state.find((l) => l.variantId === variantId)
    if (line) line.quantity = Math.min(MAX_QTY, line.quantity + quantity)
    else state.push({ variantId, quantity })
    setCookie(event, CART_COOKIE, JSON.stringify(state), cookieOptions)
    return mockCart(state)
  }

  const lines = [{ merchandiseId: variantId, quantity }]
  if (value) {
    try {
      const data = await shopifyFetch<{ cartLinesAdd: CartPayload }>(ADD_LINES, { cartId: value, lines })
      return unwrap(data.cartLinesAdd)
    } catch {
      // The saved cart may have expired or been checked out: start a new one below.
    }
  }
  const data = await shopifyFetch<{ cartCreate: CartPayload }>(CREATE_CART, { lines })
  const cart = unwrap(data.cartCreate)
  setCookie(event, CART_COOKIE, cart.id, cookieOptions)
  return cart
}

export async function setLineQuantity(event: H3Event, lineId: string, quantity: number): Promise<Cart | null> {
  const value = getCookie(event, CART_COOKIE)
  if (!value) return null

  if (!shopifyConnected()) {
    const state = readMock(value)
      .map((l) => (l.variantId === lineId ? { ...l, quantity } : l))
      .filter((l) => l.quantity > 0)
    setCookie(event, CART_COOKIE, JSON.stringify(state), cookieOptions)
    return mockCart(state)
  }

  if (quantity <= 0) {
    const data = await shopifyFetch<{ cartLinesRemove: CartPayload }>(REMOVE_LINES, {
      cartId: value,
      lineIds: [lineId],
    })
    return unwrap(data.cartLinesRemove)
  }
  const data = await shopifyFetch<{ cartLinesUpdate: CartPayload }>(UPDATE_LINES, {
    cartId: value,
    lines: [{ id: lineId, quantity }],
  })
  return unwrap(data.cartLinesUpdate)
}
