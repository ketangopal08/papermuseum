export default defineEventHandler(async (event) => {
  const startedAt = Date.now()
  requireSalesOpen()
  const normal = { next: 'check-email' as const }
  return paddedAnswer(startedAt, async () => {
    guardPost(event)
    const body = await readJsonBody(event)
    const email = cleanEmail(body.email)
    if (!email || (typeof body.website === 'string' && body.website)) return normal
    return useAccountService().start(email)
  })
})
