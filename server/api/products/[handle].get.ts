export default defineEventHandler(async (event) => {
  const handle = getRouterParam(event, 'handle') ?? ''
  const product = await getProduct(handle)
  if (!product) throw createError({ statusCode: 404, statusMessage: 'Product not found' })
  return product
})
