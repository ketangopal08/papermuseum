export default defineEventHandler(async (event) => {
  requireSalesOpen()
  const user = await requireUser(event)
  return { email: user.email, firstName: user.firstName }
})
