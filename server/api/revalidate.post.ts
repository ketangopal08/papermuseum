import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Shopify webhook endpoint. Point the products/create, products/update and
 * products/delete webhooks at https://<your-domain>/api/revalidate so the
 * site shows product changes right away instead of within the hour.
 */
export default defineEventHandler(async (event) => {
  const secret = useRuntimeConfig().shopifyWebhookSecret
  if (!secret) throw createError({ statusCode: 500, statusMessage: 'Webhook secret not configured' })

  const body = (await readRawBody(event, 'utf8')) ?? ''
  const signature = getHeader(event, 'x-shopify-hmac-sha256') ?? ''
  const expected = createHmac('sha256', secret).update(body, 'utf8').digest('base64')

  const a = Buffer.from(signature)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid signature' })
  }

  // Cached product data lives under cache:<group>:<name>:… (see server/utils/catalog.ts).
  const storage = useStorage('cache')
  const prefix = `${PRODUCT_CACHE.group}:${PRODUCT_CACHE.name}`
  const keys = await storage.getKeys(prefix)
  await Promise.all(keys.map((k) => storage.removeItem(k)))

  return { revalidated: keys.length }
})
