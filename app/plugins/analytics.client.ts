// Loads Google Analytics 4 only when a Measurement ID is set
// (NUXT_PUBLIC_SCRIPTS_GOOGLE_ANALYTICS_ID, Vercel Production only), so
// localhost and preview deploys never send visits. Page changes inside the
// site are counted by GA's "browser history events" (enhanced measurement).
export default defineNuxtPlugin(() => {
  const id = useRuntimeConfig().public.scripts?.googleAnalytics?.id
  if (!id) return
  useScriptGoogleAnalytics({ id })
})
