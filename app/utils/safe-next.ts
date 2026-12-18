/** A redirect target after login: only a path on this site, else /account. */
export function safeNext(next: unknown): string {
  if (typeof next !== 'string') return '/account'
  if (!next.startsWith('/') || next.includes('//') || next.includes('\\')) return '/account'
  return next
}
