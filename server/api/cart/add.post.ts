export default defineEventHandler(async (event) => {
  if (!salesOpen()) throw createError({ statusCode: 403, statusMessage: 'Coming soon: orders are not open yet' })
  const body = await readBody<{ variantId?: string; quantity?: number }>(event)
  if (!body?.variantId) throw createError({ statusCode: 400, statusMessage: 'variantId is required' })
  return addLine(event, body.variantId, Math.max(1, clampQty(body.quantity ?? 1)))
})
