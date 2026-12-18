/** Shared formatting for the account pages. Times are shown in India time. */

const valid = (iso: string | null | undefined) => !!iso && !Number.isNaN(new Date(iso).getTime())

export const formatDate = (iso: string | null | undefined) =>
  valid(iso) ? new Date(iso!).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '—'

export const formatDateTime = (iso: string | null | undefined) =>
  valid(iso)
    ? new Date(iso!).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })
    : '—'

/** Colour of the status pill. */
export function statusTone(status: string): string {
  if (status === 'completed') return 'bg-mint text-bottle-dark'
  if (status === 'processing') return 'bg-cream text-ink'
  if (status === 'cancelled' || status === 'refunded' || status === 'failed') return 'bg-red-50 text-red-800'
  return 'bg-paper text-ink'
}
