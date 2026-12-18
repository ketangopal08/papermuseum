import type { AccountAddress, AccountOrder } from '../../shared/types/shop'

/** A WooCommerce billing or shipping address. */
export interface WooAddress {
  first_name?: string
  last_name?: string
  address_1?: string
  address_2?: string
  city?: string
  state?: string
  postcode?: string
  country?: string
  phone?: string
  email?: string
}

/** The parts of a WooCommerce REST v3 order we read. */
export interface WooOrder {
  id: number
  number: string
  status: string
  /** Store-local time, no timezone. */
  date_created: string
  /** UTC, no timezone suffix. */
  date_created_gmt: string
  /** Decimal string, e.g. "799.00". */
  total: string
  currency: string
  /** UTC, no timezone suffix; null when it has not happened. */
  date_paid_gmt?: string | null
  date_completed_gmt?: string | null
  date_modified_gmt?: string | null
  billing: WooAddress & { email: string }
  shipping?: WooAddress
  line_items: { name: string; quantity: number; total: string; image?: { src?: string } | null }[]
}

const LABELS: Record<string, string> = {
  pending: 'Awaiting payment',
  processing: 'Being packed',
  'on-hold': 'On hold',
  completed: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
  failed: 'Payment failed',
}

export const MAX_ORDERS = 20

/** Never shown to customers: unfinished checkouts and deleted orders. */
const HIDDEN = new Set(['checkout-draft', 'trash', 'auto-draft'])

export function statusLabel(status: string): string {
  return LABELS[status] ?? status.charAt(0).toUpperCase() + status.slice(1)
}

const sortKey = (o: WooOrder) => o.date_created_gmt || o.date_created || ''

/** Merges both lists, keeps orders billed to this exact email, removes duplicates, newest first, max 20. */
export function mergeOrders(byCustomer: WooOrder[], bySearch: WooOrder[], email: string): WooOrder[] {
  const want = email.trim().toLowerCase()
  const seen = new Map<number, WooOrder>()
  for (const o of byCustomer) if (!HIDDEN.has(o.status)) seen.set(o.id, o)
  for (const o of bySearch) {
    if (!HIDDEN.has(o.status) && !seen.has(o.id) && (o.billing?.email ?? '').trim().toLowerCase() === want) seen.set(o.id, o)
  }
  return [...seen.values()].sort((a, b) => sortKey(b).localeCompare(sortKey(a))).slice(0, MAX_ORDERS)
}

const utc = (gmt: string | null | undefined) => (gmt ? `${gmt}Z` : null)

const clean = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

/** null when the address has no street line (Woo sends empty objects for missing addresses). */
export function toAddress(raw: WooAddress | null | undefined, fallbackPhone = ''): AccountAddress | null {
  if (!raw || !clean(raw.address_1)) return null
  return {
    name: [clean(raw.first_name), clean(raw.last_name)].filter(Boolean).join(' '),
    line1: clean(raw.address_1),
    line2: clean(raw.address_2),
    city: clean(raw.city),
    state: clean(raw.state),
    postcode: clean(raw.postcode),
    country: clean(raw.country),
    phone: clean(raw.phone) || fallbackPhone,
  }
}

export function toAccountOrder(raw: WooOrder): AccountOrder {
  const currencyCode = raw.currency || 'INR'
  // Only the GMT field is safe to mark as UTC; date_created is store-local time.
  const gmt = raw.date_created_gmt
  return {
    id: String(raw.id),
    number: String(raw.number ?? raw.id),
    date: gmt ? `${gmt}Z` : '',
    status: raw.status,
    statusLabel: statusLabel(raw.status),
    total: { amount: raw.total, currencyCode },
    items: (raw.line_items ?? []).map((l) => ({
      name: l.name,
      quantity: l.quantity,
      total: { amount: l.total, currencyCode },
      // Woo gives no size; a small square is enough for a thumbnail.
      image: l.image?.src ? { url: l.image.src, altText: l.name, width: 160, height: 160 } : null,
    })),
    paidAt: utc(raw.date_paid_gmt),
    completedAt: utc(raw.date_completed_gmt),
    updatedAt: utc(raw.date_modified_gmt),
    shipping: toAddress(raw.shipping, clean(raw.billing?.phone)),
    billing: toAddress(raw.billing),
  }
}
