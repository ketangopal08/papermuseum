# Accounts (email + password, My orders): implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Customers log in with email + password (the first password and resets go through a one-time emailed link)
and see **My orders**. Everything is hidden until launch.

**Architecture:**
- Pure logic (crypto, rules, the account service) sits apart from I/O (`AccountStore` for WooCommerce or the mock, the
  `Mailer`, and the HTTP routes), so it can be unit-tested with a fake store, clock and mailer.
- No storage beyond WooCommerce customer meta and HMAC-signed tokens and cookies.

**Tech Stack:** Nuxt 4 / Nitro, TypeScript, node:crypto (scrypt, HMAC), nodemailer, WooCommerce REST API v3.
Unit tests use `node:test` and run with `npx jiti`, like `tests/woocommerce-mapping.test.ts`.

**Spec:** docs/superpowers/specs/2026-12-17-accounts-email-code-design.md

## Global Constraints

- **Hidden until launch:** with `salesOpen` false, the account pages throw 404, `/api/account/*` returns 403, and the header shows no account icon.
- **SEO stays as it is:** account pages use `noindex: true`, robots.txt has `Disallow: /account`, and account pages are never in the sitemap. `bash tests/run-seo-tests.sh` must pass in both modes.
- **Secrets are server-only:** the WooCommerce key and secret, the SMTP settings and `ACCOUNT_SECRET` go in runtimeConfig, never in `public`. Never log a token, password or hash.
- **Owner rules:** no commit or push without the owner's explicit OK. Each "Commit" step below means: ask, then commit if they say yes. Never push.
- **Limits (from the spec):**

  | What | Value |
  |---|---|
  | Link lifetime | 1 h |
  | Session lifetime | 30 days |
  | Password pause | 10 failures → 15 min (blocks password login only) |
  | Email sends | 60 s apart, at most 5 per hour, per existing customer |
  | Password | ≥ 8 characters, not the email, not on the common-password list |

- **Meta keys:**
  - `pm_pw`: the password hash only. Written only by set-password.
  - `pm_limits`: JSON `{ failures, lockedUntil, sentAt }`.
- **Link format:** `${siteUrl}/account/set-password#token=…`. The token is after `#`, never in the query.
- **Copy:** the API's login error is always "Email or password is wrong".

## Review Focus

- **Email in a different case or with spaces** (`Priya@Gmail.com `) → same account as `priya@gmail.com` (Task 3 test).
- **`?next=` pointing off-site** (`//evil.com`, `https://evil.com`, `/\evil.com`) → go to `/account` instead (Task 5 test).
- **Set-password or login for a staff email**, even with a validly signed token → refused, and the staff record is left untouched (Task 3 test).
- **Session cookie for a customer who was deleted or whose password changed** → 401 and the cookie is cleared (Task 5 test).
- **Billing-email match in a different case**, and an order found by both customer id and email → shown once (Task 2 test).

---

### Task 0: Commit the WooCommerce products+cart work (prerequisite)

- [ ] Ask the owner for OK. Then commit the files restored from the stash: `server/commerce/woocommerce.ts`,
  `factory.ts`, `nuxt.config.ts`, `server/api/revalidate.post.ts`, `.env.example`, `tests/woocommerce-mapping.test.ts`,
  and the 2026-12-15 spec and plan. **Leave `CONTENT-PLAN.md` uncommitted.** Run typecheck and the SEO tests first.

### Task 1: Crypto and password rules

**Files:**
- Create: `server/accounts/crypto.ts`
- Create: `server/accounts/common-passwords.ts`. Export a `Set<string>` of the ~500 most common passwords,
  lower-cased, including Indian ones like `india@123` and `password@123`. Take the list from a public source and say
  which one in a comment.
- Test: `tests/accounts-crypto.test.ts`

**Interfaces:**
- Produces:
  - `hashPassword(pw: string): Promise<string>` returns the format `scrypt$N$r$p$salt$hash`.
  - `verifyPassword(pw: string, stored: string): Promise<boolean>` compares in constant time.
  - `passwordVersion(hash: string | null): string` returns `'none'`, or the first 16 hex characters of sha256(hash).
  - `signToken(purpose: 'link' | 'session', payload: object, secret: string): string` returns `base64url(json).base64url(hmac)`, with the purpose inside the HMAC input.
  - `verifyToken<T>(purpose, token, secret, now: number): T | null` returns null on a bad signature, the wrong purpose, a malformed token, or `exp` ≤ now.
  - `passwordProblem(pw: string, email: string): string | null` returns null if the password is fine, otherwise the user-facing reason.

- [ ] Tests:
  - A hash verifies with the right password, fails with a wrong one, and two hashes of the same password differ.
  - `verifyToken` returns the payload when the token is valid.
  - It returns null when: one character is changed, it's checked with `'session'` instead of `'link'`, `exp` has passed, the secret is different, or the input is `'garbage'`.
  - `passwordProblem`:
    - `'short1'` gives a reason
    - `'priya@gmail.com'` with email `priya@gmail.com` gives a reason
    - `'India@123'` (case-insensitive) gives a reason
    - `'Diary-ritual-27'` gives null
  - `passwordVersion(null) === 'none'`, and it changes when the hash changes.
- [ ] Run `npx jiti tests/accounts-crypto.test.ts` and expect FAIL. Implement it, then expect PASS.
- [ ] Commit (ask the owner first).

### Task 2: Store interface, order mapping, mock and WooCommerce stores, config

**Files:**
- Create: `server/accounts/types.ts`, `server/accounts/orders.ts`, `server/accounts/mock.ts`, `server/accounts/woocommerce.ts`, `server/accounts/factory.ts`
- Modify: `shared/types/shop.ts` (add `AccountOrder`), `nuxt.config.ts` and `.env.example` (add `woocommerceConsumerKey`, `woocommerceConsumerSecret`, `smtpHost`, `smtpPort`, `smtpUser`, `smtpPass`, `accountSecret`)
- Test: `tests/accounts-orders.test.ts`

**Interfaces:**
- Produces:
  - `AccountUser { id: string; email: string; role: 'customer' | 'staff'; firstName: string; passwordHash: string | null; limits: PmLimits }`
  - `PmLimits { failures: number; lockedUntil: number; sentAt: number[] }`, defaulting to `{0, 0, []}`
  - `AccountStore`, exactly as in the spec: `findByEmail`, `getById`, `createCustomer`, `savePasswordHash`, `saveLimits`, `getOrders`
  - `getAccounts(): AccountStore` in `factory.ts` (`woocommerce` when `COMMERCE_PROVIDER=woocommerce`, otherwise mock)
  - In `orders.ts`:
    - `statusLabel(status: string): string`
    - `toAccountOrder(raw: WooOrder): AccountOrder` (prices in WooCommerce REST are decimal strings, e.g. `"799.00"`)
    - `mergeOrders(byCustomer: WooOrder[], bySearch: WooOrder[], email: string): WooOrder[]`
  - `AccountOrder`: as in the spec.

- [ ] Tests:
  - `statusLabel`: `'processing'` gives `'Being packed'`, `'completed'` gives `'Delivered'`, and `'dispatched'` gives `'Dispatched'`.
  - `mergeOrders`:
    - keeps a search hit whose `billing.email` is `PRIYA@gmail.com` when the email is `priya@gmail.com`
    - drops a search hit for `notpriya@gmail.com`
    - an order in both lists appears once
    - the result is sorted by `date_created` newest first and capped at 20
  - `toAccountOrder`: maps `number`, `total` → `{amount:'799.00', currencyCode:'INR'}`, the line items, and an `image` of null when there is none.
- [ ] Run, expect FAIL. Implement. Expect PASS.
- [ ] Implement `WooAccountStore`:
  - Basic auth, falling back to query-string auth if the API answers 401 with a valid key.
  - `role: 'staff'` for any WordPress role other than `customer`.
  - `createCustomer` POSTs a random 32-byte password.
  - Meta is read from and written to `pm_pw` and `pm_limits`.
- [ ] Implement `MockAccountStore`, in memory and seeded with 2 sample orders for any email.
- [ ] `npm run typecheck` passes.
- [ ] Commit (ask the owner first).

### Task 3: Account service (all the rules)

**Files:** Create `server/accounts/service.ts`. Test: `tests/accounts-service.test.ts`, using a fake store (in memory), a fake mailer (records sends) and a fake clock.

**Interfaces:**
- Consumes: Tasks 1 and 2.
- Produces: `createAccountService(deps: { store: AccountStore; mailer: Mailer; secret: string; siteUrl: string; now: () => number })`. It returns:
  - `start(email): Promise<{ next: 'password' | 'check-email' }>`
  - `sendLink(email): Promise<void>`
  - `login(email, password): Promise<{ ok: true; session: string } | { ok: false; reason: 'wrong' | 'paused' }>`
  - `setPassword(token, password): Promise<{ ok: true; session: string } | { ok: false; reason: 'expired' | 'weak'; message?: string }>`
  - `readSession(cookie): Promise<AccountUser | null>`
- Mailer interface: `Mailer { send(to: string, kind: 'create' | 'reset', link: string): Promise<void> }`

- [ ] Tests:
  - **start:**
    - an unknown email gives `check-email` and 1 `create` mail, with a link that starts with `${siteUrl}/account/set-password#token=`
    - a customer with a password gives `password` and no mail
    - a customer without a password gives `check-email` and a `create` mail
    - a staff email gives `check-email` and **no mail**
    - `' Priya@Gmail.com '` gives the same result as `'priya@gmail.com'`
  - **Send limits:**
    - a second `sendLink` within 60 s sends no mail
    - a 6th within an hour sends no mail
    - an unknown email isn't limited (accepted risk)
  - **setPassword:**
    - a valid token for a new email creates the customer, saves the hash and returns a session
    - the same token used again gives `expired`, because `pv` changed
    - a token after 1 h gives `expired`
    - a weak password gives `weak` with a message, and the token still works afterwards
    - a token for an email that is now staff gives `expired`, and nothing is written
  - **login:**
    - the right password returns a session
    - a wrong one gives `wrong`, and `failures` goes up
    - after 10 failures the right password gives `paused` until 15 minutes pass
    - a `sendLink` → `setPassword` while paused still works and resets `failures`
  - **readSession:**
    - a valid session returns the user
    - after the password changes (new `pv`) it returns null
    - after the customer is deleted from the fake store it returns null
    - after 30 days it returns null
- [ ] Run, expect FAIL. Implement. Expect PASS.
- [ ] Commit (ask the owner first).

### Task 4: Mailer

**Files:** Create `server/accounts/mailer.ts`. Modify `package.json` (`nodemailer`, `@types/nodemailer`).

- [ ] `createMailer(config): Mailer`:
  - Sends with nodemailer (`secure: port === 465`).
  - From is `Paper Museum <${smtpUser}>`.
  - Subjects are `Create your Paper Museum password` / `Reset your Paper Museum password`.
  - Each email has a text part and an HTML part, with `${siteUrl}/logo-512.png`, one button, "works for 1 hour", and "didn't ask for this? You can ignore it".
  - When `smtpHost` is empty: `console.info('[account] link for', to, link)`. Dev only: refuse this fallback when `import.meta.dev` is false.
- [ ] Check by hand with the full flow in Task 6 (no unit test: it's a thin wrapper).

### Task 5: Session cookie, API routes, gating

**Files:**
- Create: `server/utils/account.ts`
- Create the routes: `server/api/account/start.post.ts`, `send-link.post.ts`, `login.post.ts`, `set-password.post.ts`, `me.get.ts`, `orders.get.ts`, `logout.post.ts`
- Create: `app/utils/safe-next.ts`. Test: `tests/accounts-next.test.ts`

**Interfaces:**
- Produces:
  - `useAccountService()`, built once from runtimeConfig.
  - `requireUser(event): Promise<AccountUser>`: 401, and clears the cookie, when there's no valid session.
  - `setSessionCookie(event, value)` / `clearSessionCookie(event)`: cookie `pm_session`, with the same options as `pm_cart` in `server/utils/cart.ts` and `maxAge` of 30 days.
  - `safeNext(next: unknown): string` returns the path when it starts with a single `/` and contains no `//` or `\`, otherwise `'/account'`.

- [ ] Tests for `safeNext`: `'/account'` stays `'/account'`. Each of these gives `'/account'`: `'//evil.com'`, `'https://evil.com'`, `'/\\evil.com'`, `undefined`, `'account'`.
- [ ] Run, expect FAIL. Implement. Expect PASS.
- [ ] Routes:
  - Each one starts with `if (!salesOpen()) throw createError({ statusCode: 403 })`.
  - A non-empty honeypot `website` → answer as normal and do nothing.
  - Error bodies:
    - login: `{ ok: false }` with 400 "Email or password is wrong", or 429 "Too many tries. Wait 15 minutes, or email yourself a link."
    - set-password: 400 with the weak-password message, or "This link has expired".
- [ ] By hand, with `NUXT_PUBLIC_SALES_OPEN=false`: every `/api/account/*` returns 403.

### Task 6: Pages, header, robots, SEO tests, end-to-end

**Files:**
- Create: `app/pages/account/login.vue`, `app/pages/account/set-password.vue`, `app/pages/account/index.vue`
- Modify:
  - `app/components/SiteHeader.vue`: `IconUser` link to `/account`, before the wishlist icon, only when `site.salesOpen`
  - `server/routes/robots.txt.ts`: `Disallow: /account`
  - `tests/seo.test.mjs`

- [ ] **SEO test changes first:**
  - Add `/account`, `/account/login` and `/account/set-password` to `ALWAYS_NOINDEX`, but in coming-soon mode assert they return 404.
  - The robots test also requires `Disallow: /account`.
- [ ] Run `bash tests/run-seo-tests.sh` and expect FAIL.
- [ ] **Pages:**
  - Each page calls `usePageSeo({ …, noindex: true })`, and throws `createError({ statusCode: 404, fatal: true })` when `!site.salesOpen`.
  - **login:**
    - the email step, then either the password step (with "Forgot password? Email me a link") or "check your email" (Resend disabled for 60 s, and "Use another email")
    - on success it navigates to `safeNext(route.query.next)`
  - **set-password:**
    - reads the token from `location.hash`, then removes it with `history.replaceState`
    - a password field and a confirm field
    - when the link has expired, a "Send a new link" form (email)
  - **index:**
    - `GET /api/account/orders`; on a 401 it goes to `/account/login?next=/account`
    - each order shows its number, date (`en-IN`), statusLabel, items and total (use `app/utils/format.ts`)
    - an empty state: "No orders yet"
    - a Log out button
  - All three use the existing site style.
- [ ] `bash tests/run-seo-tests.sh` passes (both modes), and `npm run typecheck` passes.
- [ ] **Mock run by hand** (`NUXT_PUBLIC_SALES_OPEN=true npm run dev`). Walk through every item in the spec's
  Verification list: new email, link from the server log, set password, My orders, log out, log in, forgot password
  (the old password stops working), the reused link is refused, and `?next=`.
- [ ] **WooCommerce run by hand**, once the owner has put the Shop Manager key and the SMTP password in `.env`:
  - the email reaches Gmail's inbox, not spam
  - the customer appears in wp-admin
  - an order the owner creates by hand shows in My orders
  - the `pm_pw` and `pm_limits` meta round-trip
- [ ] Commit (ask the owner first).

### Task 7: Launch checklist and privacy wording

- [ ] **README-before-launch.md**, add a section "Accounts" with:
  - the Shop Manager key
  - New account email off
  - the Vercel Firewall rule or watching Hostinger's sending limit
  - the DKIM check
  - deleting test customers and orders
- [ ] Draft a privacy-policy paragraph (keeping email, password stored scrambled, orders) and show it to the owner. **Don't edit `policies.ts` until they approve.**
- [ ] Commit (ask the owner first).
