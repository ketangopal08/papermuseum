import type { AccountOrder } from '#shared/types/shop'

export interface TimelineStep {
  label: string
  /** ISO date, or null when unknown or not reached yet. */
  at: string | null
  state: 'done' | 'current' | 'todo' | 'stopped'
  note?: string
}

const STOPPED: Record<string, string> = { cancelled: 'Cancelled', refunded: 'Refunded', failed: 'Payment failed' }

/**
 * Placed → Being packed → Delivered, from the WooCommerce status.
 * processing = paid and being packed; completed = delivered (you mark it Completed in wp-admin).
 */
export function orderTimeline(order: Pick<AccountOrder, 'status' | 'date' | 'paidAt' | 'completedAt' | 'updatedAt'>): TimelineStep[] {
  const placed: TimelineStep = { label: 'Placed', at: order.date || null, state: 'done' }

  const stopped = STOPPED[order.status]
  if (stopped) return [placed, { label: stopped, at: order.updatedAt, state: 'stopped' }]

  switch (order.status) {
    case 'completed':
      return [
        placed,
        { label: 'Being packed', at: order.paidAt, state: 'done', note: order.paidAt ? 'Payment received' : undefined },
        { label: 'Delivered', at: order.completedAt, state: 'done' },
      ]
    case 'processing':
      return [
        placed,
        { label: 'Being packed', at: order.paidAt, state: 'current', note: order.paidAt ? 'Payment received' : undefined },
        { label: 'Delivered', at: null, state: 'todo' },
      ]
    default: {
      // pending, on-hold, or anything new: placed, waiting for the next step.
      const note = order.status === 'pending' ? 'Waiting for payment' : order.status === 'on-hold' ? 'On hold' : undefined
      return [
        { ...placed, state: 'current', note },
        { label: 'Being packed', at: null, state: 'todo' },
        { label: 'Delivered', at: null, state: 'todo' },
      ]
    }
  }
}
