import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createAccountService, type Mailer } from '../server/accounts/service'
import { MockAccountStore } from '../server/accounts/mock'
import { hashPassword, passwordVersion, signToken } from '../server/accounts/crypto'

const SECRET = 'test-secret'
const SITE = 'https://shop.test'
const GOOD = 'a-long-unusual-passphrase-42'

class FakeStore extends MockAccountStore {
  writes = 0
  deleted = new Set<string>()
  failReads = false
  async findByEmail(e: string) { if (this.failReads) throw new Error('down'); return super.findByEmail(e) }
  async getById(id: string) { if (this.failReads) throw new Error('down'); return this.deleted.has(id) ? null : super.getById(id) }
  async createCustomer(e: string) { this.writes++; return super.createCustomer(e) }
  async savePasswordHash(id: string, h: string) { this.writes++; return super.savePasswordHash(id, h) }
  async saveLimits(id: string, l: any) { this.writes++; return super.saveLimits(id, l) }
  setStaff(id: string) { (this as any).users.get(id).role = 'staff' }
}

function setup() {
  const store = new FakeStore()
  const sent: { to: string; kind: string; link: string }[] = []
  const mailer: Mailer = { async send(to, kind, link) { sent.push({ to, kind, link }) } }
  const clock = { t: 1_800_000_000_000 }
  const svc = createAccountService({ store, mailer, secret: SECRET, siteUrl: SITE, now: () => clock.t })
  const tokenOf = (i = sent.length - 1) => sent[i]!.link.split('#token=')[1]!
  return { store, sent, clock, svc, tokenOf }
}

async function withPassword(s: ReturnType<typeof setup>, email = 'priya@gmail.com') {
  const u = await s.store.createCustomer(email)
  await s.store.savePasswordHash(u.id, await hashPassword(GOOD))
  s.store.writes = 0
  return u
}

test('start: unknown email -> check-email + create mail with link', async () => {
  const s = setup()
  assert.deepEqual(await s.svc.start('new@x.com'), { next: 'check-email' })
  assert.equal(s.sent.length, 1)
  assert.equal(s.sent[0]!.kind, 'create')
  assert.ok(s.sent[0]!.link.startsWith(`${SITE}/account/set-password#token=`))
})

test('start: customer with password -> password, no mail', async () => {
  const s = setup(); await withPassword(s)
  assert.deepEqual(await s.svc.start('priya@gmail.com'), { next: 'password' })
  assert.equal(s.sent.length, 0)
})

test('start: customer without password -> check-email + create', async () => {
  const s = setup(); await s.store.createCustomer('p@x.com')
  assert.deepEqual(await s.svc.start('p@x.com'), { next: 'check-email' })
  assert.equal(s.sent[0]!.kind, 'create')
})

test('start: staff -> check-email, no mail', async () => {
  const s = setup(); const u = await s.store.createCustomer('boss@x.com'); s.store.setStaff(u.id)
  assert.deepEqual(await s.svc.start('boss@x.com'), { next: 'check-email' })
  assert.equal(s.sent.length, 0)
})

test('start: email is normalised', async () => {
  const s = setup(); await withPassword(s)
  assert.deepEqual(await s.svc.start(' Priya@Gmail.com '), { next: 'password' })
})

test('sendLink: existing password -> reset kind', async () => {
  const s = setup(); await withPassword(s)
  await s.svc.sendLink('priya@gmail.com')
  assert.equal(s.sent[0]!.kind, 'reset')
})

test('send limits: 60 s gap and 5 per hour', async () => {
  const s = setup(); await s.store.createCustomer('p@x.com')
  await s.svc.sendLink('p@x.com'); await s.svc.sendLink('p@x.com')
  assert.equal(s.sent.length, 1)
  for (let i = 0; i < 4; i++) { s.clock.t += 61_000; await s.svc.sendLink('p@x.com') }
  assert.equal(s.sent.length, 5)
  s.clock.t += 61_000; await s.svc.sendLink('p@x.com')
  assert.equal(s.sent.length, 5)
  s.clock.t += 3_600_000; await s.svc.sendLink('p@x.com')
  assert.equal(s.sent.length, 6)
})

test('send limits: unknown email not limited', async () => {
  const s = setup()
  await s.svc.sendLink('n@x.com'); await s.svc.sendLink('n@x.com')
  assert.equal(s.sent.length, 2)
})

test('setPassword: creates customer, saves hash, returns session', async () => {
  const s = setup(); await s.svc.start('new@x.com')
  const r = await s.svc.setPassword(s.tokenOf(), GOOD)
  assert.equal(r.ok, true)
  const u = await s.store.findByEmail('new@x.com')
  assert.ok(u?.passwordHash)
  if (r.ok) assert.equal((await s.svc.readSession(r.session))?.email, 'new@x.com')
})

test('setPassword: token reuse -> expired', async () => {
  const s = setup(); await s.svc.start('new@x.com')
  const t = s.tokenOf()
  assert.equal((await s.svc.setPassword(t, GOOD)).ok, true)
  assert.deepEqual(await s.svc.setPassword(t, GOOD + 'x'), { ok: false, reason: 'expired' })
})

test('setPassword: after 1 h -> expired; garbage -> expired', async () => {
  const s = setup(); await s.svc.start('new@x.com')
  const t = s.tokenOf()
  s.clock.t += 3_600_001
  assert.deepEqual(await s.svc.setPassword(t, GOOD), { ok: false, reason: 'expired' })
  assert.deepEqual(await s.svc.setPassword('junk', GOOD), { ok: false, reason: 'expired' })
})

test('setPassword: weak -> message, token still works, no writes', async () => {
  const s = setup(); await s.svc.start('new@x.com')
  const t = s.tokenOf()
  const r = await s.svc.setPassword(t, 'short')
  assert.equal(r.ok, false)
  assert.equal((r as any).reason, 'weak')
  assert.ok((r as any).message)
  assert.equal(s.store.writes, 0)
  assert.equal((await s.svc.setPassword(t, GOOD)).ok, true)
})

test('setPassword: email now staff -> expired, no writes', async () => {
  const s = setup(); await s.svc.start('new@x.com')
  const t = s.tokenOf()
  const u = await s.store.createCustomer('new@x.com'); s.store.setStaff(u.id); s.store.writes = 0
  assert.deepEqual(await s.svc.setPassword(t, GOOD), { ok: false, reason: 'expired' })
  assert.equal(s.store.writes, 0)
})

test('setPassword: token signed with another purpose/secret rejected', async () => {
  const s = setup()
  const bad = signToken('link', { email: 'a@x.com', exp: s.clock.t + 1000, pv: 'none' }, 'other')
  assert.deepEqual(await s.svc.setPassword(bad, GOOD), { ok: false, reason: 'expired' })
  const ses = signToken('session', { email: 'a@x.com', exp: s.clock.t + 1000, pv: 'none' }, SECRET)
  assert.deepEqual(await s.svc.setPassword(ses, GOOD), { ok: false, reason: 'expired' })
})

test('login: right password -> session; unknown/no-password/staff -> wrong', async () => {
  const s = setup(); const u = await withPassword(s)
  const r = await s.svc.login(' Priya@gmail.com', GOOD)
  assert.equal(r.ok, true)
  assert.deepEqual(await s.svc.login('nobody@x.com', GOOD), { ok: false, reason: 'wrong' })
  await s.store.createCustomer('np@x.com')
  assert.deepEqual(await s.svc.login('np@x.com', GOOD), { ok: false, reason: 'wrong' })
  s.store.setStaff(u.id)
  assert.deepEqual(await s.svc.login('priya@gmail.com', GOOD), { ok: false, reason: 'wrong' })
})

test('login: wrong increments failures; success resets', async () => {
  const s = setup(); const u = await withPassword(s)
  assert.deepEqual(await s.svc.login('priya@gmail.com', 'nope-nope'), { ok: false, reason: 'wrong' })
  assert.equal((await s.store.getById(u.id))!.limits.failures, 1)
  assert.equal((await s.svc.login('priya@gmail.com', GOOD)).ok, true)
  assert.equal((await s.store.getById(u.id))!.limits.failures, 0)
})

test('login: pause after 10 failures for 15 min', async () => {
  const s = setup(); await withPassword(s)
  for (let i = 0; i < 10; i++) await s.svc.login('priya@gmail.com', 'nope-nope')
  assert.deepEqual(await s.svc.login('priya@gmail.com', GOOD), { ok: false, reason: 'paused' })
  s.clock.t += 14 * 60_000
  assert.deepEqual(await s.svc.login('priya@gmail.com', GOOD), { ok: false, reason: 'paused' })
  s.clock.t += 61_000
  assert.equal((await s.svc.login('priya@gmail.com', GOOD)).ok, true)
})

test('login: after pause ends a single wrong try does not re-pause', async () => {
  const s = setup(); await withPassword(s)
  for (let i = 0; i < 10; i++) await s.svc.login('priya@gmail.com', 'nope-nope')
  s.clock.t += 16 * 60_000
  assert.deepEqual(await s.svc.login('priya@gmail.com', 'nope-nope'), { ok: false, reason: 'wrong' })
  assert.equal((await s.svc.login('priya@gmail.com', GOOD)).ok, true)
})

test('paused: sendLink -> setPassword works and resets failures', async () => {
  const s = setup(); const u = await withPassword(s)
  for (let i = 0; i < 10; i++) await s.svc.login('priya@gmail.com', 'nope-nope')
  await s.svc.sendLink('priya@gmail.com')
  assert.equal(s.sent.length, 1)
  const r = await s.svc.setPassword(s.tokenOf(), GOOD + '-new')
  assert.equal(r.ok, true)
  const l = (await s.store.getById(u.id))!.limits
  assert.equal(l.failures, 0); assert.equal(l.lockedUntil, 0)
  assert.equal((await s.svc.login('priya@gmail.com', GOOD + '-new')).ok, true)
})

test('readSession: valid, password change, deleted, 30 days, staff, junk', async () => {
  const s = setup(); const u = await withPassword(s)
  const r = await s.svc.login('priya@gmail.com', GOOD)
  assert.ok(r.ok); const cookie = (r as any).session
  assert.equal((await s.svc.readSession(cookie))?.id, u.id)
  assert.equal(await s.svc.readSession('junk'), null)
  assert.equal(await s.svc.readSession(''), null)

  await s.store.savePasswordHash(u.id, await hashPassword('another-passphrase-77'))
  assert.equal(await s.svc.readSession(cookie), null)

  const s2 = setup(); const u2 = await withPassword(s2)
  const c2 = ((await s2.svc.login('priya@gmail.com', GOOD)) as any).session
  s2.store.deleted.add(u2.id)
  assert.equal(await s2.svc.readSession(c2), null)

  const s3 = setup(); await withPassword(s3)
  const c3 = ((await s3.svc.login('priya@gmail.com', GOOD)) as any).session
  s3.clock.t += 30 * 86_400_000 + 1
  assert.equal(await s3.svc.readSession(c3), null)

  const s4 = setup(); const u4 = await withPassword(s4)
  const c4 = ((await s4.svc.login('priya@gmail.com', GOOD)) as any).session
  s4.store.setStaff(u4.id)
  assert.equal(await s4.svc.readSession(c4), null)
})

test('readSession: store outage throws, is not null', async () => {
  const s = setup(); await withPassword(s)
  const c = ((await s.svc.login('priya@gmail.com', GOOD)) as any).session
  s.store.failReads = true
  await assert.rejects(() => s.svc.readSession(c))
})

test('passwordVersion sanity', () => assert.equal(passwordVersion(null), 'none'))
