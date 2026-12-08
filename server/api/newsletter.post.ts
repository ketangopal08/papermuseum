import { createHash } from 'node:crypto'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * "Stay In Touch" sign-ups from the footer. Each address is saved once in Nitro's
 * `data` storage (the .data/kv folder when running locally). On a host with a
 * read-only or temporary disk, point the `data` mount at a real store (Redis,
 * Vercel KV, …) in nuxt.config, or forward the address to your email tool here.
 */
export default defineEventHandler(async (event) => {
  const body = await readBody<{ email?: unknown }>(event).catch(() => null)
  const email = String(body?.email ?? '').trim().toLowerCase()
  if (email.length > 254 || !EMAIL.test(email)) {
    throw createError({ statusCode: 400, statusMessage: 'Please enter a valid email address.' })
  }

  const storage = useStorage('data')
  const key = `newsletter:${createHash('sha256').update(email).digest('hex').slice(0, 32)}`
  if (!(await storage.hasItem(key))) {
    await storage.setItem(key, { email, subscribedAt: new Date().toISOString() })
  }
  return { ok: true }
})
