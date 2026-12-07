export default defineEventHandler(async (event) => {
  return (await readCart(event).catch(() => null)) ?? null
})
