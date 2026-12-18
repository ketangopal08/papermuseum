// Checks that the post-login redirect can only be a path on this site.
// Run: npx jiti tests/accounts-next.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { safeNext } from '../app/utils/safe-next'

test('keeps a normal path', () => {
  assert.equal(safeNext('/account'), '/account')
  assert.equal(safeNext('/account?x=1'), '/account?x=1')
})

test('falls back for anything else', () => {
  for (const bad of ['//evil.com', 'https://evil.com', '/\\evil.com', undefined, 'account', 42, null, '/a//b']) {
    assert.equal(safeNext(bad), '/account', String(bad))
  }
})
