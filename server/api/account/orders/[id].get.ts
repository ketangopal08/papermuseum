import type { AccountOrder } from '../../../../shared/types/shop'
import { getAccounts } from '../../../accounts/factory'

/** One of the signed-in customer's own orders. Looked up in their own list, so nobody can open someone else's. */
export default defineEventHandler(async (event) => {
  requireSalesOpen()
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id') ?? ''
  let orders: AccountOrder[]
  try {
    orders = await getAccounts().getOrders(user)
  } catch {
    throw createError({ statusCode: 503, statusMessage: 'Please try again in a moment' })
  }
  const order = orders.find((o) => o.id === id)
  if (!order) throw createError({ statusCode: 404, statusMessage: 'Order not found' })
  return order
})
