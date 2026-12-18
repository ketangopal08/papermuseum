import { randomBytes } from 'node:crypto'
import type { AccountAddress, AccountDetails, AccountOrder } from '../../shared/types/shop'

const SAMPLE_ADDRESS: AccountAddress = {
  name: 'Asha Kulkarni',
  line1: '12, Lotus Apartments, Senapati Bapat Road',
  line2: 'Near Model Colony',
  city: 'Pune',
  state: 'MH',
  postcode: '411016',
  country: 'IN',
  phone: '+91 98765 43210',
}
import { defaultLimits, type AccountStore, type AccountUser, type PmLimits } from './types'

/** In-memory accounts for local development. Resets when the server restarts. */
export class MockAccountStore implements AccountStore {
  readonly name = 'mock'
  private users = new Map<string, AccountUser>()

  async findByEmail(email: string) {
    const e = email.trim().toLowerCase()
    return this.clone([...this.users.values()].find((u) => u.email === e) ?? null)
  }

  async getById(id: string) {
    return this.clone(this.users.get(id) ?? null)
  }

  async createCustomer(email: string) {
    const e = email.trim().toLowerCase()
    const user: AccountUser = {
      id: randomBytes(6).toString('hex'),
      email: e,
      role: 'customer',
      firstName: '',
      passwordHash: null,
      limits: defaultLimits(),
    }
    this.users.set(user.id, user)
    return this.clone(user)!
  }

  async savePasswordHash(id: string, hash: string) {
    const u = this.users.get(id)
    if (u) u.passwordHash = hash
  }

  async saveLimits(id: string, limits: PmLimits) {
    const u = this.users.get(id)
    if (u) u.limits = { ...limits, sentAt: [...limits.sentAt] }
  }

  async getOrders(_user: AccountUser): Promise<AccountOrder[]> {
    const inr = (amount: string) => ({ amount, currencyCode: 'INR' })
    return [
      {
        id: '1002', number: '1002', date: '2026-12-10T09:30:00Z', status: 'processing', statusLabel: 'Being packed',
        total: inr('799.00'),
        items: [{ name: 'Rupee Ritual', quantity: 1, total: inr('799.00'), image: null }],
        paidAt: '2026-12-10T09:32:00Z', completedAt: null, updatedAt: '2026-12-10T09:32:00Z',
        shipping: SAMPLE_ADDRESS, billing: SAMPLE_ADDRESS,
      },
      {
        id: '1001', number: '1001', date: '2026-11-20T14:05:00Z', status: 'completed', statusLabel: 'Delivered',
        total: inr('1598.00'),
        items: [{ name: 'Rupee Ritual', quantity: 2, total: inr('1598.00'), image: null }],
        paidAt: '2026-11-20T14:06:00Z', completedAt: '2026-11-24T11:00:00Z', updatedAt: '2026-11-24T11:00:00Z',
        shipping: SAMPLE_ADDRESS, billing: SAMPLE_ADDRESS,
      },
      {
        id: '1000', number: '1000', date: '2026-11-02T06:15:00Z', status: 'cancelled', statusLabel: 'Cancelled',
        total: inr('799.00'),
        items: [{ name: 'Rupee Ritual', quantity: 1, total: inr('799.00'), image: null }],
        paidAt: null, completedAt: null, updatedAt: '2026-11-02T08:00:00Z',
        shipping: SAMPLE_ADDRESS, billing: SAMPLE_ADDRESS,
      },
    ]
  }

  async getDetails(user: AccountUser): Promise<AccountDetails> {
    return { name: SAMPLE_ADDRESS.name, email: user.email, phone: SAMPLE_ADDRESS.phone, shipping: SAMPLE_ADDRESS, billing: SAMPLE_ADDRESS }
  }

  private clone(u: AccountUser | null): AccountUser | null {
    return u ? { ...u, limits: { ...u.limits, sentAt: [...u.limits.sentAt] } } : null
  }
}
