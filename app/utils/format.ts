import type { Money } from '#shared/types/shop'

/** "₹499" for a price, or "₹ —" while prices are not set yet. */
export function formatMoney(money: Money | null | undefined): string {
  if (!money) return '₹ —'
  const value = Number(money.amount)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: money.currencyCode || 'INR',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value)
}

/** Descriptive image alt text, e.g. "Rupee Ritual money diary in Bottle green". */
export function productAlt(product: { title: string; tagline?: string | null }, colour?: string | null): string {
  const kind = (product.tagline || 'diary').toLowerCase()
  return `${product.title} ${kind}${colour ? ` in ${colour}` : ''}`
}

/** Shortens text to fit a search result snippet, cutting at a word boundary. */
export function clip(text: string, max = 155): string {
  const t = text.replace(/\s+/g, ' ').trim()
  return t.length > max ? `${t.slice(0, max - 1).replace(/\s+\S*$/, '')}…` : t
}
