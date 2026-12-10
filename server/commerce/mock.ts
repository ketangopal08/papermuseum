import type { Cart, CartLine, Money, Product } from '#shared/types/shop'
import { MAX_LINE_QTY, type CommerceProvider } from './types'

/**
 * Sample data used until a real store is connected.
 * Every variant is priced at ₹899; the NEWYEAR27 code takes it to ₹699 at checkout.
 */
export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'mock-product-rupee-ritual',
    handle: 'rupee-ritual',
    title: 'Rupee Ritual',
    description:
      'A calm, beautifully made diary for your money. Track what you earn, spend and save, one month at a time, and keep it for years.',
    exhibitNumber: '01',
    tagline: 'Money diary',
    specs: { size: null, pages: null, paperGsm: null, binding: null },
    variants: [
      {
        id: 'mock-variant-bottle-green',
        title: 'Bottle green',
        colour: 'Bottle green',
        swatch: '#1A3A2E',
        availableForSale: true,
        price: { amount: '899', currencyCode: 'INR' },
        image: {
          url: '/images/diary-journal-in-hand.jpg',
          altText: 'Rupee Ritual diary held in hand, green cloth cover with gold lettering and gilded pages',
          width: 736,
          height: 1104,
        },
      },
      {
        id: 'mock-variant-cream',
        title: 'Cream',
        colour: 'Cream',
        swatch: '#DCCFB4',
        availableForSale: true,
        price: { amount: '899', currencyCode: 'INR' },
        image: {
          url: '/images/diary-linen.jpg',
          altText: 'Rupee Ritual diary, linen cloth cover with gold lettering',
          width: 735,
          height: 916,
        },
      },
      {
        id: 'mock-variant-colour-3',
        title: 'Brown',
        colour: 'Brown',
        swatch: '#5C3B26',
        availableForSale: false,
        price: { amount: '899', currencyCode: 'INR' },
        image: {
          url: '/images/diary-brown.jpg',
          altText: 'Rupee Ritual diary, brown cloth cover with gold lettering',
          width: 735,
          height: 916,
        },
      },
    ],
  },
]

/* ------------------------------------------------------------------- Cart */

/**
 * The sample cart keeps no server state: the cart id *is* the cart, a JSON list
 * of { variantId, quantity }, stored in the visitor's cookie like a real cart id.
 * Lines use the variant id as their line id.
 */
type MockState = { variantId: string; quantity: number }[]

function decode(cartId: string | null): MockState {
  try {
    const parsed = JSON.parse(cartId ?? '[]')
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

function toCart(state: MockState): Cart {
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
    id: JSON.stringify(state),
    checkoutUrl: null,
    totalQuantity: lines.reduce((n, l) => n + l.quantity, 0),
    subtotal: sumMoney(lines.map((l) => l.lineTotal)),
    lines,
  }
}

/* ---------------------------------------------------------------- Provider */

/** Sample data, no backend needed. Checkout shows a preview note. */
export class MockProvider implements CommerceProvider {
  readonly name = 'mock'

  async getProducts(): Promise<Product[]> {
    return MOCK_PRODUCTS
  }

  async getProduct(handle: string): Promise<Product | null> {
    return MOCK_PRODUCTS.find((p) => p.handle === handle) ?? null
  }

  async getCart(cartId: string): Promise<Cart | null> {
    return toCart(decode(cartId))
  }

  async addLine(cartId: string | null, variantId: string, quantity: number): Promise<Cart> {
    const state = decode(cartId)
    const line = state.find((l) => l.variantId === variantId)
    if (line) line.quantity = Math.min(MAX_LINE_QTY, line.quantity + quantity)
    else state.push({ variantId, quantity })
    return toCart(state)
  }

  async updateLine(cartId: string, lineId: string, quantity: number): Promise<Cart> {
    const state = decode(cartId)
      .map((l) => (l.variantId === lineId ? { ...l, quantity } : l))
      .filter((l) => l.quantity > 0)
    return toCart(state)
  }
}
