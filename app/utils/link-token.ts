/** Reads the one-time token from a link hash like "#token=abc". Never throws; returns '' if there is none. */
export function tokenFromHash(hash: string): string {
  try {
    return new URLSearchParams(hash.replace(/^#/, '')).get('token') ?? ''
  } catch {
    return ''
  }
}
