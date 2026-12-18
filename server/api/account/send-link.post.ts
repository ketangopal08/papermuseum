export default defineEventHandler(async (event) => {
  const startedAt = Date.now()
  requireSalesOpen()
  return paddedAnswer(startedAt, async () => {
    guardPost(event)
    const body = await readJsonBody(event)
    const email = cleanEmail(body.email)
    if (email && !(typeof body.website === 'string' && body.website)) await useAccountService().sendLink(email)
    return { ok: true }
  })
})
