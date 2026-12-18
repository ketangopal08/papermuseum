import { test } from 'node:test'
import assert from 'node:assert/strict'
import { signToken, verifyToken } from '../server/accounts/crypto'
import { tokenFromHash } from '../app/utils/link-token'

const SECRET = 'test-secret'

test('a token from the emailed link verifies', () => {
  const now = 1_800_000_000_000
  const t = signToken('link', { uid: '1', exp: now + 60_000 }, SECRET)
  const link = `https://papermuseum.in/account/set-password#token=${t}`
  const got = tokenFromHash(new URL(link).hash)
  assert.ok(verifyToken('link', got, SECRET, now))
})

test('missing or odd hashes give an empty token', () => {
  assert.equal(tokenFromHash(''), '')
  assert.equal(tokenFromHash('#'), '')
  assert.equal(tokenFromHash('#foo'), '')
})

test('malformed percent input does not throw', () => {
  assert.doesNotThrow(() => tokenFromHash('#token=%E0%A4%A'))
})
