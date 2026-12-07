export default defineEventHandler(async (event) => {
  const body = await readBody<{ lineId?: string; quantity?: number }>(event)
  if (!body?.lineId) throw createError({ statusCode: 400, statusMessage: 'lineId is required' })
  return setLineQuantity(event, body.lineId, clampQty(body.quantity))
})
