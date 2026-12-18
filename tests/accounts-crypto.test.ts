// Checks password hashing, signed tokens and password rules for customer accounts.
// Run: npx jiti tests/accounts-crypto.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { hashPassword, passwordProblem, passwordVersion, signToken, verifyPassword, verifyToken } from '../server/accounts/crypto'

const SECRET = 'test-secret-aaaaaaaaaaaaaaaaaaaaaaaa'
const NOW = 1_800_000_000

test('hash verifies right password, rejects wrong, and is salted', async () => {
  const h = await hashPassword('Diary-ritual-27')
  assert.match(h, /^scrypt\$16384\$8\$1\$[^$]+\$[^$]+$/)
  assert.equal(await verifyPassword('Diary-ritual-27', h), true)
  assert.equal(await verifyPassword('Diary-ritual-28', h), false)
  assert.notEqual(h, await hashPassword('Diary-ritual-27'))
  assert.equal(await verifyPassword('x', 'garbage'), false)
})

test('verifyToken returns payload when valid', () => {
  const t = signToken('link', { email: 'a@b.in', exp: NOW + 60 }, SECRET)
  assert.match(t, /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/)
  assert.deepEqual(verifyToken('link', t, SECRET, NOW), { email: 'a@b.in', exp: NOW + 60 })
})

test('verifyToken returns null for bad tokens', () => {
  const t = signToken('link', { email: 'a@b.in', exp: NOW + 60 }, SECRET)
  // Change a character in the middle of the signature (the final base64 char carries unused bits).
  const i = t.length - 10
  const tampered = t.slice(0, i) + (t[i] === 'A' ? 'B' : 'A') + t.slice(i + 1)
  assert.equal(verifyToken('link', tampered, SECRET, NOW), null)
  assert.equal(verifyToken('session', t, SECRET, NOW), null)
  assert.equal(verifyToken('link', t, SECRET, NOW + 60), null)
  assert.equal(verifyToken('link', t, SECRET, NOW + 61), null)
  assert.equal(verifyToken('link', t, 'other-secret', NOW), null)
  assert.equal(verifyToken('link', 'garbage', SECRET, NOW), null)
})

test('passwordProblem', () => {
  assert.ok(passwordProblem('short1', 'x@y.in'))
  assert.ok(passwordProblem('priya@gmail.com', 'priya@gmail.com'))
  assert.ok(passwordProblem('India@123', 'x@y.in'))
  assert.equal(passwordProblem('Diary-ritual-27', 'x@y.in'), null)
})

test('passwordVersion', async () => {
  assert.equal(passwordVersion(null), 'none')
  const a = passwordVersion(await hashPassword('Diary-ritual-27'))
  assert.match(a, /^[0-9a-f]{16}$/)
  assert.notEqual(a, passwordVersion(await hashPassword('Diary-ritual-28')))
})
