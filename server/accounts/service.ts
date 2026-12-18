// Customer account rules: email-link password setup, login, pause, sessions.
// Pure module (no Nuxt globals). All times are epoch milliseconds from deps.now().
import { hashPassword, passwordProblem, passwordVersion, signToken, verifyPassword, verifyToken } from './crypto'
import type { AccountStore, AccountUser, PmLimits } from './types'

export interface Mailer {
  send(to: string, kind: 'create' | 'reset', link: string): Promise<void>
}

export interface AccountServiceDeps {
  store: AccountStore
  mailer: Mailer
  secret: string
  siteUrl: string
  now: () => number
}

const MIN = 60_000
const HOUR = 60 * MIN
const LINK_TTL = HOUR
const SESSION_TTL = 30 * 24 * HOUR
const MAX_FAILURES = 10
const PAUSE = 15 * MIN
const SEND_GAP = MIN
const SENDS_PER_HOUR = 5

interface LinkPayload { email: string; exp: number; pv: string }
interface SessionPayload { cid: string; email: string; pv: string; exp: number }

const normalise = (email: string) => String(email ?? '').trim().toLowerCase()

export function createAccountService(deps: AccountServiceDeps) {
  const { store, mailer, secret, now } = deps
  const siteUrl = deps.siteUrl.replace(/\/+$/, '')

  // Lets a login for a missing account cost about as much as a real one.
  let dummyHash: Promise<string> | null = null

  const makeSession = (user: AccountUser, hash: string) =>
    signToken('session', {
      cid: user.id, email: user.email, pv: passwordVersion(hash), exp: now() + SESSION_TTL,
    } satisfies SessionPayload, secret)

  async function mail(email: string, user: AccountUser | null) {
    const pv = passwordVersion(user?.passwordHash ?? null)
    const token = signToken('link', { email, exp: now() + LINK_TTL, pv } satisfies LinkPayload, secret)
    await mailer.send(email, user?.passwordHash ? 'reset' : 'create', `${siteUrl}/account/set-password#token=${token}`)
  }

  // Sends if allowed. Never reveals limits to the caller.
  async function send(email: string, user: AccountUser | null) {
    if (!user) return mail(email, null)
    if (user.role === 'staff') return
    const t = now()
    const recent = user.limits.sentAt.filter((s) => s > t - HOUR)
    const last = recent.length ? Math.max(...recent) : 0
    if (recent.length >= SENDS_PER_HOUR || (last && t - last < SEND_GAP)) return
    await store.saveLimits(user.id, { ...user.limits, sentAt: [...recent, t] })
    await mail(email, user)
  }

  async function start(raw: string): Promise<{ next: 'password' | 'check-email' }> {
    const email = normalise(raw)
    if (!email.includes('@')) return { next: 'check-email' }
    const user = await store.findByEmail(email)
    if (user?.role === 'customer' && user.passwordHash) return { next: 'password' }
    await send(email, user)
    return { next: 'check-email' }
  }

  async function sendLink(raw: string): Promise<void> {
    const email = normalise(raw)
    if (!email.includes('@')) return
    await send(email, await store.findByEmail(email))
  }

  async function login(raw: string, password: string): Promise<{ ok: true; session: string } | { ok: false; reason: 'wrong' | 'paused' }> {
    const email = normalise(raw)
    const user = await store.findByEmail(email)
    if (!user || user.role !== 'customer' || !user.passwordHash) {
      dummyHash ??= hashPassword('not-a-real-password')
      await verifyPassword(String(password ?? ''), await dummyHash)
      return { ok: false, reason: 'wrong' }
    }
    const t = now()
    if (user.limits.lockedUntil > t) return { ok: false, reason: 'paused' }
    // A finished pause starts the count again.
    const failures = user.limits.lockedUntil ? 0 : user.limits.failures
    if (await verifyPassword(String(password ?? ''), user.passwordHash)) {
      if (user.limits.failures || user.limits.lockedUntil) {
        await store.saveLimits(user.id, { ...user.limits, failures: 0, lockedUntil: 0 })
      }
      return { ok: true, session: makeSession(user, user.passwordHash) }
    }
    const n = failures + 1
    const limits: PmLimits = { ...user.limits, failures: n, lockedUntil: n >= MAX_FAILURES ? t + PAUSE : 0 }
    await store.saveLimits(user.id, limits)
    return { ok: false, reason: 'wrong' }
  }

  async function setPassword(token: string, password: string): Promise<{ ok: true; session: string } | { ok: false; reason: 'expired' | 'weak'; message?: string }> {
    const expired = { ok: false, reason: 'expired' } as const
    const p = verifyToken<LinkPayload>('link', token, secret, now())
    if (!p || typeof p.email !== 'string' || typeof p.pv !== 'string') return expired
    const email = normalise(p.email)
    const existing = await store.findByEmail(email)
    if (existing?.role === 'staff') return expired
    if (passwordVersion(existing?.passwordHash ?? null) !== p.pv) return expired
    const pw = String(password ?? '')
    const problem = passwordProblem(pw, email)
    if (problem) return { ok: false, reason: 'weak', message: problem }
    const user = existing ?? (await store.createCustomer(email))
    const hash = await hashPassword(pw)
    await store.savePasswordHash(user.id, hash)
    await store.saveLimits(user.id, { ...user.limits, failures: 0, lockedUntil: 0 })
    return { ok: true, session: makeSession(user, hash) }
  }

  // Store errors are not caught on purpose: callers answer 500, not "logged out".
  async function readSession(cookie: string | undefined | null): Promise<AccountUser | null> {
    if (!cookie) return null
    const p = verifyToken<SessionPayload>('session', cookie, secret, now())
    if (!p || typeof p.cid !== 'string') return null
    const user = await store.getById(p.cid)
    if (!user || user.role !== 'customer') return null
    if (p.pv !== passwordVersion(user.passwordHash)) return null
    return user
  }

  return { start, sendLink, login, setPassword, readSession }
}
