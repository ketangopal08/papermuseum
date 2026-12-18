import { randomBytes } from 'node:crypto'
import type { AccountDetails, AccountOrder } from '../../shared/types/shop'
import { mergeOrders, toAccountOrder, toAddress, type WooAddress, type WooOrder } from './orders'
import { defaultLimits, type AccountStore, type AccountUser, type PmLimits } from './types'

interface WooMeta { id?: number; key: string; value: unknown }
interface WooCustomer {
  id: number
  email: string
  first_name?: string
  last_name?: string
  role?: string
  meta_data?: WooMeta[]
  billing?: WooAddress
  shipping?: WooAddress
}

const PW_KEY = 'pm_pw'
const LIMITS_KEY = 'pm_limits'

/** Reads pm_limits defensively: anything unreadable becomes the default. */
export function parseLimits(value: unknown): PmLimits {
  try {
    const v = typeof value === 'string' ? JSON.parse(value) : value
    if (!v || typeof v !== 'object') return defaultLimits()
    const o = v as Record<string, unknown>
    return {
      failures: Number.isFinite(o.failures) ? Number(o.failures) : 0,
      lockedUntil: Number.isFinite(o.lockedUntil) ? Number(o.lockedUntil) : 0,
      sentAt: Array.isArray(o.sentAt) ? o.sentAt.filter((n): n is number => typeof n === 'number') : [],
    }
  } catch {
    return defaultLimits()
  }
}

/** Customer accounts kept in WordPress/WooCommerce users, via the REST API v3 with a consumer key. */
export class WooAccountStore implements AccountStore {
  readonly name = 'woocommerce'
  private base: string
  private key: string
  private secret: string
  /** Set once Basic auth is refused with a valid key (the host strips the Authorization header). */
  private useQueryAuth = false

  constructor(opts: { url: string; key: string; secret: string }) {
    this.base = `${opts.url.replace(/\/$/, '')}/wp-json/wc/v3`
    this.key = opts.key
    this.secret = opts.secret
  }

  private async request<T>(method: 'GET' | 'POST' | 'PUT', path: string, query: Record<string, string | number> = {}, body?: unknown): Promise<T> {
    if (!this.key || !this.secret) {
      throw createError({ statusCode: 500, statusMessage: 'WooCommerce keys are not configured' })
    }
    const send = (queryAuth: boolean) =>
      $fetch<T>(`${this.base}${path}`, {
        method,
        query: queryAuth ? { ...query, consumer_key: this.key, consumer_secret: this.secret } : query,
        headers: queryAuth ? {} : { Authorization: `Basic ${Buffer.from(`${this.key}:${this.secret}`).toString('base64')}` },
        body: body as Record<string, unknown> | undefined,
      })
    try {
      return await send(this.useQueryAuth)
    } catch (e) {
      const status = (e as { statusCode?: number; response?: { status?: number } }).statusCode
        ?? (e as { response?: { status?: number } }).response?.status
      if (status === 401 && !this.useQueryAuth) {
        try {
          const result = await send(true)
          this.useQueryAuth = true
          return result
        } catch { /* fall through to a generic error */ }
      }
      if (status === 404) throw createError({ statusCode: 404, statusMessage: 'Not found' })
      // Deliberately generic: never echo URLs or keys.
      throw createError({ statusCode: 502, statusMessage: 'Account service unavailable' })
    }
  }

  private toUser(c: WooCustomer): AccountUser {
    const meta = (k: string) => c.meta_data?.find((m) => m.key === k)?.value
    const pw = meta(PW_KEY)
    return {
      id: String(c.id),
      email: c.email.toLowerCase(),
      role: c.role === 'customer' ? 'customer' : 'staff',
      firstName: c.first_name ?? '',
      passwordHash: typeof pw === 'string' && pw ? pw : null,
      limits: parseLimits(meta(LIMITS_KEY)),
    }
  }

  async findByEmail(email: string) {
    const list = await this.request<WooCustomer[]>('GET', '/customers', { email: email.trim().toLowerCase(), role: 'all' })
    const hit = list.find((c) => c.email.toLowerCase() === email.trim().toLowerCase())
    return hit ? this.toUser(hit) : null
  }

  async getById(id: string) {
    try {
      return this.toUser(await this.request<WooCustomer>('GET', `/customers/${encodeURIComponent(id)}`))
    } catch (e) {
      // Only "no such customer" means null; an outage must not look like a deleted account.
      if ((e as { statusCode?: number }).statusCode === 404) return null
      throw e
    }
  }

  async createCustomer(email: string) {
    const c = await this.request<WooCustomer>('POST', '/customers', {}, {
      email: email.trim().toLowerCase(),
      password: randomBytes(32).toString('hex'),
    })
    return this.toUser(c)
  }

  async savePasswordHash(id: string, hash: string) {
    await this.request('PUT', `/customers/${encodeURIComponent(id)}`, {}, { meta_data: [{ key: PW_KEY, value: hash }] })
  }

  async saveLimits(id: string, limits: PmLimits) {
    await this.request('PUT', `/customers/${encodeURIComponent(id)}`, {}, { meta_data: [{ key: LIMITS_KEY, value: JSON.stringify(limits) }] })
  }

  private async rawOrders(user: AccountUser): Promise<WooOrder[]> {
    const [byCustomer, bySearch] = await Promise.all([
      this.request<WooOrder[]>('GET', '/orders', { customer: user.id, per_page: 20 }),
      this.request<WooOrder[]>('GET', '/orders', { search: user.email, per_page: 20 }),
    ])
    return mergeOrders(byCustomer, bySearch, user.email)
  }

  async getOrders(user: AccountUser): Promise<AccountOrder[]> {
    return (await this.rawOrders(user)).map(toAccountOrder)
  }

  async getDetails(user: AccountUser): Promise<AccountDetails> {
    const c = await this.request<WooCustomer>('GET', `/customers/${encodeURIComponent(user.id)}`)
    let billing = toAddress(c.billing)
    let shipping = toAddress(c.shipping, (c.billing?.phone ?? '').trim())
    let phone = (c.billing?.phone ?? '').trim()
    let name = [c.first_name, c.last_name].map((v) => (v ?? '').trim()).filter(Boolean).join(' ')
    // Guest orders placed before the account existed leave the customer record empty: use the latest order.
    if (!billing || !shipping || !phone || !name) {
      const latest = (await this.rawOrders(user))[0]
      if (latest) {
        billing ??= toAddress(latest.billing)
        shipping ??= toAddress(latest.shipping, (latest.billing?.phone ?? '').trim())
        phone ||= (latest.billing?.phone ?? '').trim()
        name ||= [latest.billing?.first_name, latest.billing?.last_name].map((v) => (v ?? '').trim()).filter(Boolean).join(' ')
      }
    }
    return { name, email: user.email, phone, shipping: shipping ?? billing, billing }
  }
}
