import { test } from 'node:test'
import assert from 'node:assert/strict'
import { WooAccountStore } from '../server/accounts/woocommerce'

const g = globalThis as any
g.createError = (o: any) => Object.assign(new Error(o.statusMessage), o)
const store = () => new WooAccountStore({ url: 'https://wp.test', key: 'k', secret: 's' })

test('getById returns null only when WooCommerce says 404', async () => {
  g.$fetch = async () => { throw Object.assign(new Error('x'), { statusCode: 404 }) }
  assert.equal(await store().getById('5'), null)
})

test('getById rethrows on an outage instead of returning null', async () => {
  g.$fetch = async () => { throw Object.assign(new Error('x'), { statusCode: 503 }) }
  await assert.rejects(() => store().getById('5'), (e: any) => e.statusCode === 502)
})
