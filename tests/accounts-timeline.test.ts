import { test } from 'node:test'
import assert from 'node:assert/strict'
import { orderTimeline } from '../app/utils/order-timeline'
import { addressLines } from '../app/utils/address'
import { mergeOrders, toAccountOrder, toAddress, type WooOrder } from '../server/accounts/orders'

const base = { date: '2026-12-10T09:30:00Z', paidAt: null, completedAt: null, updatedAt: null }
const states = (s: ReturnType<typeof orderTimeline>) => s.map((x) => `${x.label}:${x.state}`)

test('processing: placed done, being packed current with payment date, delivered to do', () => {
  const t = orderTimeline({ ...base, status: 'processing', paidAt: '2026-12-10T09:32:00Z' })
  assert.deepEqual(states(t), ['Placed:done', 'Being packed:current', 'Delivered:todo'])
  assert.equal(t[1].at, '2026-12-10T09:32:00Z')
})

test('processing without a payment date (cash on delivery): no "Payment received" note', () => {
  const t = orderTimeline({ ...base, status: 'processing' })
  assert.equal(t[1].note, undefined)
  assert.equal(t[1].at, null)
})

test('mergeOrders hides checkout drafts and trashed orders', () => {
  const mk = (id: number, status: string) => ({ id, status, date_created_gmt: `2026-12-1${id}T00:00:00`, billing: { email: 'a@b.in' } }) as WooOrder
  assert.deepEqual(mergeOrders([mk(1, 'checkout-draft'), mk(2, 'processing')], [mk(3, 'trash')], 'a@b.in').map((o) => o.id), [2])
})

test('toAccountOrder never treats store-local time as UTC', () => {
  const o = toAccountOrder({ id: 1, number: '1', status: 'pending', date_created: '2026-12-10 15:00:00', date_created_gmt: '', total: '1', currency: 'INR', billing: { email: 'a@b.in' }, line_items: [] })
  assert.equal(o.date, '')
})

test('completed: all three done, delivered dated by completion', () => {
  const t = orderTimeline({ ...base, status: 'completed', paidAt: 'p', completedAt: 'c' })
  assert.deepEqual(states(t), ['Placed:done', 'Being packed:done', 'Delivered:done'])
  assert.equal(t[2].at, 'c')
})

test('cancelled, refunded, failed: placed then a stopped step dated by last change', () => {
  for (const [status, label] of [['cancelled', 'Cancelled'], ['refunded', 'Refunded'], ['failed', 'Payment failed']]) {
    const t = orderTimeline({ ...base, status, updatedAt: 'u' })
    assert.deepEqual(states(t), ['Placed:done', `${label}:stopped`])
    assert.equal(t[1].at, 'u')
  }
})

test('pending and unknown statuses: placed is current, nothing else reached', () => {
  const t = orderTimeline({ ...base, status: 'pending' })
  assert.deepEqual(states(t), ['Placed:current', 'Being packed:todo', 'Delivered:todo'])
  assert.equal(t[0].note, 'Waiting for payment')
  assert.deepEqual(states(orderTimeline({ ...base, status: 'checkout-draft' })), ['Placed:current', 'Being packed:todo', 'Delivered:todo'])
})

test('toAccountOrder maps dates as UTC and addresses; empty Woo address becomes null', () => {
  const raw: WooOrder = {
    id: 7, number: '7', status: 'processing', date_created: '2026-12-10 15:00:00', date_created_gmt: '2026-12-10T09:30:00',
    date_paid_gmt: '2026-12-10T09:32:00', date_completed_gmt: null, date_modified_gmt: '2026-12-10T09:32:00',
    total: '799.00', currency: 'INR',
    billing: { email: 'a@b.in', first_name: 'Asha', last_name: 'K', address_1: '12 Lotus', city: 'Pune', state: 'MH', postcode: '411016', country: 'IN', phone: '98765' },
    shipping: { first_name: '', address_1: '' },
    line_items: [],
  }
  const o = toAccountOrder(raw)
  assert.equal(o.paidAt, '2026-12-10T09:32:00Z')
  assert.equal(o.completedAt, null)
  assert.equal(o.billing?.name, 'Asha K')
  assert.equal(o.shipping, null)
  assert.equal(toAddress({ first_name: 'X' }), null)
})

test('addressLines: Indian state and country names, empty parts dropped', () => {
  assert.deepEqual(
    addressLines({ name: 'A', line1: '12 Lotus', line2: '', city: 'Pune', state: 'MH', postcode: '411016', country: 'IN', phone: '' }),
    ['12 Lotus', 'Pune 411016', 'Maharashtra, India'],
  )
})
