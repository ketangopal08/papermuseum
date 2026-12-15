/** The live site address with no trailing slash (NUXT_PUBLIC_SITE_URL). */
export function siteUrl(): string {
  return String(useRuntimeConfig().public.siteUrl || 'https://papermuseum.in').replace(/\/+$/, '')
}
