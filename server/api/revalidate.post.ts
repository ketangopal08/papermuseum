import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Store webhook endpoint: clears the product cache so the site shows product
 * changes right away instead of within the hour.
 *
 * - WooCommerce: Settings → Advanced → Webhooks, topics Product created/updated/deleted,
 *   delivery URL https://<your-domain>/api/revalidate, secret = WOOCOMMERCE_WEBHOOK_SECRET.
 * - Shopify: products/create, products/update and products/delete webhooks to the
 *   same URL, signed with SHOPIFY_WEBHOOK_SECRET.
 *
 * Both sign the raw body with HMAC-SHA256 (base64).
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = (await readRawBody(event, 'utf8')) ?? ''

  const isWoo = Boolean(getHeader(event, 'x-wc-webhook-source') || getHeader(event, 'x-wc-webhook-signature'))
  // WooCommerce pings the URL once when the webhook is saved ("webhook_id=12"), unsigned. Say yes, change nothing.
  if (!getHeader(event, 'x-wc-webhook-signature') && /^webhook_id=\d+$/.test(body.trim())) return { ok: true }

  const secret = isWoo ? config.woocommerceWebhookSecret : config.shopifyWebhookSecret
  if (!secret) throw createError({ statusCode: 500, statusMessage: 'Webhook secret not configured' })

  const signature = getHeader(event, isWoo ? 'x-wc-webhook-signature' : 'x-shopify-hmac-sha256') ?? ''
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
