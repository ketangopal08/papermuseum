export default defineEventHandler((event) => {
  requireSalesOpen()
  guardPost(event)
  clearSessionCookie(event)
  return { ok: true }
})
