import type { AccountDetails, AccountOrder } from '../../shared/types/shop'

/** Brute-force and email-send bookkeeping, stored in the pm_limits meta field. */
export interface PmLimits {
  failures: number
  /** Epoch ms until which login is blocked; 0 when not locked. */
  lockedUntil: number
  /** Epoch ms of recent emails sent. */
  sentAt: number[]
}

export const defaultLimits = (): PmLimits => ({ failures: 0, lockedUntil: 0, sentAt: [] })

export interface AccountUser {
  id: string
  email: string
  role: 'customer' | 'staff'
  firstName: string
  passwordHash: string | null
  limits: PmLimits
}

export interface AccountStore {
  readonly name: string
  /** null when no WordPress user has this email. */
  findByEmail(email: string): Promise<AccountUser | null>
  getById(id: string): Promise<AccountUser | null>
  createCustomer(email: string): Promise<AccountUser>
  /** Writes pm_pw only. */
  savePasswordHash(id: string, hash: string): Promise<void>
  /** Writes pm_limits only. */
  saveLimits(id: string, limits: PmLimits): Promise<void>
  /** Newest first, max 20. */
  getOrders(user: AccountUser): Promise<AccountOrder[]>
  /** Name, phone and addresses: from the customer record, else from their latest order. */
  getDetails(user: AccountUser): Promise<AccountDetails>
}
