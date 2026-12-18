// Checks how WooCommerce orders become "My orders" entries. No network.
// Run: npx jiti tests/accounts-orders.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mergeOrders, statusLabel, toAccountOrder, type WooOrder } from '../server/accounts/orders'

const order = (id: number, email: string, day: number, extra: Partial<WooOrder> = {}): WooOrder => ({
  id,
  number: String(id),
  status: 'processing',
  date_created: `2026-11-${String(day).padStart(2, '0')}T10:00:00`,
  date_created_gmt: `2026-11-${String(day).padStart(2, '0')}T04:30:00`,
  total: '799.00',
  currency: 'INR',
  billing: { email },
  line_items: [],
  ...extra,
})

test('statusLabel', () => {
  assert.equal(statusLabel('processing'), 'Being packed')
  assert.equal(statusLabel('completed'), 'Delivered')
  assert.equal(statusLabel('dispatched'), 'Dispatched')
  assert.equal(statusLabel('pending'), 'Awaiting payment')
})

test('mergeOrders matches email case-insensitively and drops other emails', () => {
  const r = mergeOrders([], [order(1, 'PRIYA@gmail.com', 1), order(2, 'notpriya@gmail.com', 2)], 'priya@gmail.com')
  assert.deepEqual(r.map((o) => o.id), [1])
})

test('mergeOrders de-duplicates, sorts newest first and caps at 20', () => {
  const a = Array.from({ length: 15 }, (_, i) => order(i + 1, 'priya@gmail.com', i + 1))
  const b = [order(15, 'priya@gmail.com', 15), ...Array.from({ length: 12 }, (_, i) => order(100 + i, 'priya@gmail.com', 16 + i))]
  const r = mergeOrders(a, b, 'priya@gmail.com')
  assert.equal(r.length, 20)
  assert.equal(r.filter((o) => o.id === 15).length, 1)
  assert.equal(r[0]!.id, 111)
  for (let i = 1; i < r.length; i++) assert.ok(r[i - 1]!.date_created_gmt >= r[i]!.date_created_gmt)
})

test('toAccountOrder maps fields and null image', () => {
  const o = toAccountOrder(order(7, 'a@b.in', 3, {
    line_items: [
      { name: 'Rupee Ritual', quantity: 2, total: '1598.00', image: { src: 'https://x/y.jpg' } },
      { name: 'Pen', quantity: 1, total: '50.00' },
    ],
  }))
  assert.equal(o.id, '7')
  assert.equal(o.number, '7')
  assert.equal(o.date, '2026-11-03T04:30:00Z')
  assert.deepEqual(o.total, { amount: '799.00', currencyCode: 'INR' })
  assert.equal(o.statusLabel, 'Being packed')
  assert.deepEqual(o.items[0]!.total, { amount: '1598.00', currencyCode: 'INR' })
  assert.equal(o.items[0]!.image!.url, 'https://x/y.jpg')
  assert.equal(o.items[1]!.image, null)
  assert.equal(o.items[1]!.quantity, 1)
})
