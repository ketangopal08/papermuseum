import type { H3Event } from 'h3'
import { getAccounts } from '../accounts/factory'
import { createMailer } from '../accounts/mailer'
import { createAccountService } from '../accounts/service'
import type { AccountUser } from '../accounts/types'

/** Customer accounts over HTTP: the service, the session cookie and the shared route guards. */

const SESSION_COOKIE = 'pm_session'
const MIN_ANSWER_MS = 1500
const DEV_SECRET = 'dev-only-account-secret-do-not-use-in-production'

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: !import.meta.dev,
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
}

let service: ReturnType<typeof createAccountService> | null = null
let warnedDevSecret = false

export function useAccountService() {
  if (service) return service
  const config = useRuntimeConfig()
  let secret = String(config.accountSecret || '')
  if (!secret) {
    if (!import.meta.dev) throw createError({ statusCode: 500, statusMessage: 'Something went wrong' })
    if (!warnedDevSecret) {
      warnedDevSecret = true
      console.warn('[accounts] ACCOUNT_SECRET is not set: using a dev-only secret. Never do this in production.')
    }
    secret = DEV_SECRET
  }
  service = createAccountService({
    store: getAccounts(),
    mailer: createMailer({
      smtpHost: config.smtpHost,
      smtpPort: config.smtpPort,
      smtpUser: config.smtpUser,
      smtpPass: config.smtpPass,
      siteUrl: siteUrl(),
      isDev: import.meta.dev,
    }),
    secret,
    siteUrl: siteUrl(),
    now: Date.now,
  })
  return service
}

export const setSessionCookie = (event: H3Event, value: string) => setCookie(event, SESSION_COOKIE, value, cookieOptions)
export const clearSessionCookie = (event: H3Event) => deleteCookie(event, SESSION_COOKIE, { ...cookieOptions, maxAge: undefined })

/** Every /api/account/* route starts here. */
export function requireSalesOpen() {
  if (!salesOpen()) throw createError({ statusCode: 403, statusMessage: 'Coming soon' })
}

/** Trimmed, lowercased email, or null when it cannot be a real address. */
export function cleanEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const email = value.trim().toLowerCase()
  if (!email || email.length > 254) return null
  if (/[\s,;<>"'`]/.test(email)) return null
  const parts = email.split('@')
  if (parts.length !== 2 || !parts[0] || !parts[1] || !parts[1].includes('.')) return null
  return email
}

/** Every POST account route: JSON only, and never from another site (blocks cross-site form posts). */
export function guardPost(event: H3Event) {
  const type = String(getRequestHeader(event, 'content-type') || '').split(';')[0]!.trim().toLowerCase()
  if (type !== 'application/json') throw createError({ statusCode: 415, statusMessage: 'Unsupported request' })
  const crossSite = () => createError({ statusCode: 403, statusMessage: 'Not allowed' })
  if (getRequestHeader(event, 'sec-fetch-site') === 'cross-site') throw crossSite()
  const origin = getRequestHeader(event, 'origin')
  if (origin !== undefined) {
    let host = ''
    try {
      host = new URL(origin).host
    } catch {
      throw crossSite()
    }
    if (host !== getRequestHost(event, { xForwardedHost: true })) throw crossSite()
  }
}

export async function readJsonBody(event: H3Event): Promise<Record<string, unknown>> {
  const body = await readBody(event).catch(() => null)
  return body && typeof body === 'object' ? (body as Record<string, unknown>) : {}
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Runs `work`, then waits so the answer never arrives sooner than MIN_ANSWER_MS after `startedAt`. */
export async function paddedAnswer<T>(startedAt: number, work: () => Promise<T>): Promise<T> {
  let result: T | undefined
  let failed = false
  let error: unknown
  try {
    result = await work()
  } catch (e) {
    failed = true
    error = e
  }
  const wait = MIN_ANSWER_MS - (Date.now() - startedAt)
  if (wait > 0) await sleep(wait)
  if (failed && isError(error) && error.statusCode < 500) throw error
  if (failed) throw createError({ statusCode: 500, statusMessage: 'Something went wrong' })
  return result as T
}

export async function requireUser(event: H3Event): Promise<AccountUser> {
  const cookie = getCookie(event, SESSION_COOKIE)
  const accounts = useAccountService()
  let user: AccountUser | null
  try {
    user = await accounts.readSession(cookie)
  } catch {
    throw createError({ statusCode: 503, statusMessage: 'Please try again in a moment' })
  }
  if (!user) {
    clearSessionCookie(event)
    throw createError({ statusCode: 401, statusMessage: 'Please sign in' })
  }
  return user
}
