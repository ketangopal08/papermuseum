// Password hashing, signed tokens and password rules for customer accounts.
// Plain node:crypto only, so it can be imported outside Nuxt (tests, scripts).
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { COMMON_PASSWORDS } from './common-passwords'

const N = 16384
const R = 8
const P = 1
const KEYLEN = 64

function derive(pw: string, salt: Buffer, n: number, r: number, p: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(pw, salt, KEYLEN, { N: n, r, p, maxmem: 128 * n * r * 2 }, (err, key) => (err ? reject(err) : resolve(key)))
  })
}

function safeEqual(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16)
  const key = await derive(pw, salt, N, R, P)
  return `scrypt$${N}$${R}$${P}$${salt.toString('base64')}$${key.toString('base64')}`
}

export async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  const parts = stored.split('$')
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false
  const [n, r, p] = [Number(parts[1]), Number(parts[2]), Number(parts[3])]
  if (![n, r, p].every(Number.isInteger) || n < 2 || n > 1 << 20 || r < 1 || r > 32 || p < 1 || p > 16) return false
  try {
    const expected = Buffer.from(parts[5]!, 'base64')
    if (expected.length !== KEYLEN) return false
    const actual = await derive(pw, Buffer.from(parts[4]!, 'base64'), n, r, p)
    return safeEqual(actual, expected)
  } catch {
    return false
  }
}

// Changes whenever the password changes, so old login links/sessions stop working.
export function passwordVersion(hash: string | null): string {
  if (!hash) return 'none'
  return createHash('sha256').update(hash).digest('hex').slice(0, 16)
}

export type TokenPurpose = 'link' | 'session'

function mac(purpose: TokenPurpose, body: string, secret: string): Buffer {
  return createHmac('sha256', secret).update(`${purpose}.${body}`).digest()
}

export function signToken(purpose: TokenPurpose, payload: object, secret: string): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${body}.${mac(purpose, body, secret).toString('base64url')}`
}

export function verifyToken<T>(purpose: TokenPurpose, token: string, secret: string, now: number): T | null {
  if (typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null
  const [body, sig] = parts as [string, string]
  if (!safeEqual(Buffer.from(sig, 'base64url'), mac(purpose, body, secret))) return null
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))
    if (!payload || typeof payload !== 'object') return null
    if (typeof payload.exp !== 'number' || payload.exp <= now) return null
    return payload as T
  } catch {
    return null
  }
}

// Returns null if fine, else the reason to show the customer.
export function passwordProblem(pw: string, email: string): string | null {
  if (pw.length < 8) return 'Use at least 8 characters.'
  if (pw.length > 128) return 'Use 128 characters or fewer.'
  const lower = pw.toLowerCase()
  const e = email.trim().toLowerCase()
  if (e && (lower === e || lower === e.split('@')[0])) return 'Your password cannot be your email.'
  if (COMMON_PASSWORDS.has(lower)) return 'That password is too common. Try a longer phrase.'
  return null
}
