import { getAccounts } from '../../accounts/factory'

export default defineEventHandler(async (event) => {
  requireSalesOpen()
  const user = await requireUser(event)
  try {
    return await getAccounts().getDetails(user)
  } catch {
    throw createError({ statusCode: 503, statusMessage: 'Please try again in a moment' })
  }
})
