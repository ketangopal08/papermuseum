export default defineEventHandler(async (event) => {
  requireSalesOpen()
  guardPost(event)
  const body = await readJsonBody(event)
  const expired = () => createError({ statusCode: 400, statusMessage: 'This link has expired', data: { ok: false } })
  if (typeof body.token !== 'string' || typeof body.password !== 'string') throw expired()
  const result = await useAccountService().setPassword(body.token, body.password)
  if (!result.ok) {
    if (result.reason === 'weak') {
      throw createError({ statusCode: 400, statusMessage: result.message || 'Please choose a stronger password', data: { ok: false } })
    }
    throw expired()
  }
  setSessionCookie(event, result.session)
  return { ok: true }
})
