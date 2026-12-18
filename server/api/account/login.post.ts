export default defineEventHandler(async (event) => {
  requireSalesOpen()
  guardPost(event)
  const body = await readJsonBody(event)
  const email = cleanEmail(body.email)
  const password = body.password
  if (!email || typeof password !== 'string' || password.length > 128) {
    throw createError({ statusCode: 400, statusMessage: 'Email or password is wrong', data: { ok: false } })
  }
  const accounts = useAccountService()
  const result = await accounts.login(email, password).catch(() => {
    throw createError({ statusCode: 503, statusMessage: 'Please try again in a moment' })
  })
  if (!result.ok) {
    if (result.reason === 'paused') {
      throw createError({ statusCode: 429, statusMessage: 'Too many tries. Wait 15 minutes, or email yourself a link.', data: { ok: false } })
    }
    throw createError({ statusCode: 400, statusMessage: 'Email or password is wrong', data: { ok: false } })
  }
  setSessionCookie(event, result.session)
  return { ok: true }
})
