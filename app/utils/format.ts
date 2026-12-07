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
