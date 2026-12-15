// Only the real domain (NUXT_PUBLIC_SITE_URL) may appear in Google.
// papermuseum.vercel.app, preview deployments and localhost get a noindex
// header on every response, so they are never indexed as duplicates.
export default defineEventHandler((event) => {
  const configured = String(useRuntimeConfig().public.siteUrl || '')
  let canonicalHost = ''
  try {
    canonicalHost = configured ? new URL(configured).host : ''
  } catch {
    canonicalHost = ''
  }
  if (!canonicalHost || getRequestHost(event, { xForwardedHost: true }) !== canonicalHost) {
    setResponseHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
  }
})
