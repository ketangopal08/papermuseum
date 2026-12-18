# Customer accounts: email + password login, My orders

Date: 2026-12-17 · Status: draft for owner approval

## Why

Customers want to see their past orders. The owner wants it simple: shoppers buy without logging in, and an account
exists for their email automatically. When they come back they log in with email + password. Built now, in the
coming-soon period, hidden until launch. Checkout with Razorpay comes after this (no Razorpay account yet).

## Goals

- One **"Login or create account"** screen behind the profile icon: the customer types their email, and the site works out the rest.
- **Has a password:** enter it, and they're logged in for 30 days.
- **No password yet** (bought before, or brand new): we email a one-time **"Create your password"** link from
  shop@papermuseum.in. They open it, choose a password on papermuseum.in, and they're logged in. The account is created then if needed.
- **Forgot password:** same email link.
- **My orders** (`/account`) shows every order placed with their email: number, date, status, items, total.
- Log out.

## Non-goals (later)

- Checkout / Razorpay (next step; it will create the account by email and attach the order).
- Saved addresses, wishlist sync, order detail pages, invoices, returns from the account.
- Login with a code, WhatsApp or SMS. Google login.
- The order email: it stays a plain "thanks for shopping with us", with no password link (owner's wish).

## Anti-goals

- **Any change to SEO.** Account pages are never indexed and never in the sitemap. Home and About don't change.
- **Visible before launch.** While `NUXT_PUBLIC_SALES_OPEN` is false, nothing about accounts shows on the live site.
- **Account takeover:** nobody can set or reset a password for an email they can't open.
- **Paid services or new databases.** Everything lives in WooCommerce and in signed links/cookies.
- **Breaking Shopify-swappability.** Account storage sits behind an interface, like the store backend.
- **Leaking secrets** (WooCommerce key, SMTP password, signing secret) to the browser, the repo or the chat.

## Constraints

- Hosting is Vercel (serverless): nothing survives between requests except what's in WooCommerce or a cookie.
- Owner rules: ask before changing existing code (approving this doc covers the edits listed below), and never commit or push without an OK.
- Builds on the WooCommerce work from 2026-12-15 (`server/commerce/woocommerce.ts`), restored but not committed yet.

## Approaches considered

- **Email code every login** (6 digits): rejected. Short codes can be guessed, and counting wrong tries reliably
  needed an extra database or a custom WordPress plugin.
- **Password chosen at checkout or sign-up with no email check:** rejected. A stranger could claim someone else's
  email and later see that person's orders, address and phone.
- **Chosen: email + password, and the first password (or a reset) is set through a one-time emailed link.** The link
  holds a long random signature, so it can't be guessed and needs no attempt counting or storage. This is the owner's
  flow plus the email check.

How the password is checked:
- **Chosen (my call): our server keeps its own password hash (scrypt) on the WooCommerce customer record.** No
  WordPress plugins and no wp-config changes.
- Not chosen: WordPress checks the password through a JWT plugin. That needs plugin setup and wp-config/.htaccess
  edits. Also, every login would arrive from Vercel's servers, so WordPress's "limit login attempts" would lock out
  everyone at once.

## Design

### Flow

1. `/account/login`, step 1: email → **Continue**. Hidden honeypot field against simple bots.
2. Server (`POST /api/account/start`): normalise the email (trim, lower case). Look it up (`role=all`).
   - **Staff email** (any WordPress role other than `customer`): send nothing, answer `{ next: 'check-email' }`.
     The shop never logs in as, or changes, a staff account.
   - **Customer with a password:** `{ next: 'password' }`.
   - **Otherwise** (customer without a password, or no customer yet): email the create-password link, answer `{ next: 'check-email' }`.
   - This tells a visitor whether an email has set a password. It never says whether the email has bought anything. Accepted.
3. Step 2a, **password:** `POST /api/account/login { email, password }` → session cookie → `/account` (or `?next=`,
   site paths only). The step has a **"Forgot password? Email me a link"** button (`POST /api/account/send-link`).
4. Step 2b, **check your email:** "We've sent a link to p…@gmail.com. It works for 1 hour." Plus **Resend**
   (disabled for 60 s in the page) and **Use another email**.
5. `/account/set-password?token=…`: password + confirm (min 8 characters) → `POST /api/account/set-password` →
   creates the WooCommerce customer if it doesn't exist, saves the hash, logs them in, goes to `/account`.
   An expired or used link shows "This link has expired" plus a button to send a new one.

### The create-password link (no storage)

- Token = `base64url(JSON{ email, exp, pv })` + `.` + `HMAC-SHA256(ACCOUNT_SECRET)`. `exp` = now + 1 hour.
- `pv` = **password version**: a short hash of the customer's current stored password hash, or `"none"`.
- Valid only if the signature matches, it hasn't expired, and `pv` still matches the account. Setting a password changes
  `pv`, so **each link works once**, and an older link dies once a newer one has been used.
- URL: `${siteUrl}/account/set-password#token=…`. *My call:* the token goes **after `#`**, so it is never sent to the
  server, never in access logs, and not recorded by Google Analytics (GA4 leaves out the `#` part).

### Passwords

- Node `crypto.scrypt`, 16-byte random salt, stored as `scrypt$N$r$p$salt$hash` (base64). Compared in constant time.
- **Two separate meta keys** (*my call*, so a counter update can never write an old password back):
  - `pm_pw`: the password hash only. Written only by set-password.
  - `pm_limits`: JSON `{ failures, lockedUntil, sentAt[] }`. Written by logins and sends, and it never contains the hash.

  *Builder:* check that both keys survive a round trip through the WooCommerce REST API. If not, pick other names.
- **Password rules** (*my call*): at least 8 characters, not the email itself, and not in a bundled list of the most
  common passwords (e.g. `12345678`, `password1`, `india@123`).
- **Wrong passwords:** 10 failures → password login paused for 15 minutes, with the message "Too many tries. Wait 15
  minutes, or email yourself a link." The count can be off when many tries arrive at once. That's accepted: the common-
  password list rules out easy guesses, and scrypt makes each try slow.
- *My call:* a pause only blocks **password** login. The emailed link always works, so a stranger who keeps tripping the
  pause can't lock the real customer out.
- WooCommerce's own WordPress password for the customer is a random one nobody knows. Customers don't use admin.papermuseum.in.

### Session

- Cookie `pm_session` = `base64url(JSON{ cid, email, pv, exp })` + `.` + HMAC. httpOnly, Secure (not in dev), SameSite=Lax, 30 days.
- Each request that needs the account re-reads the customer and checks `pv`, so **changing the password logs out
  every other device**.
- Log out deletes the cookie.

### Storage interface (keeps Shopify swappable)

`server/accounts/types.ts`:

```ts
interface AccountStore {
  readonly name: string
  /** null when no WordPress user has this email. role: 'customer' or 'staff'. */
  findByEmail(email: string): Promise<AccountUser | null>     // { id, email, role, firstName, passwordHash: string | null, limits: PmLimits }
  getById(id: string): Promise<AccountUser | null>
  createCustomer(email: string): Promise<AccountUser>
  savePasswordHash(id: string, hash: string): Promise<void>   // pm_pw only
  saveLimits(id: string, limits: PmLimits): Promise<void>     // pm_limits only
  getOrders(user: AccountUser): Promise<AccountOrder[]>       // newest first, max 20
}
```

- `server/accounts/woocommerce.ts`: WooCommerce REST API v3 with consumer key/secret (Basic auth over HTTPS).
  *My call:* if Hostinger strips the `Authorization` header (the API answers 401 with a valid key), fall back to
  WooCommerce's supported `?consumer_key=&consumer_secret=` over HTTPS. Those then show up in Hostinger's own access
  logs, which only the owner can see. No `.htaccess` change.
  - Lookup: `GET /customers?email=&role=all`. Create: `POST /customers` with a random strong password.
  - Orders: `GET /orders?customer=<id>` plus `GET /orders?search=<email>` filtered to exact billing-email matches,
    merged, de-duplicated by id, newest first, max 20. This includes guest orders and orders the owner enters by hand
    (WhatsApp/Instagram). That's safe because owning the email has been proved.
- `server/accounts/mock.ts`: in memory with sample orders, for local development without keys.
- `server/accounts/factory.ts`: `getAccounts()`. `COMMERCE_PROVIDER=woocommerce` → WooCommerce, otherwise mock.

`AccountOrder` (added to `shared/types/shop.ts`):
`{ id, number, date (ISO), status, statusLabel, total: Money, items: { name, quantity, total: Money, image: ShopImage | null }[] }`.
Status labels: pending → "Awaiting payment", processing → "Being packed", on-hold → "On hold", completed → "Delivered",
cancelled → "Cancelled", refunded → "Refunded", failed → "Payment failed". Any other status is shown capitalised.

### Email

- New dependency **nodemailer** through `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS`
  (Hostinger: `smtp.hostinger.com`, 465, SSL, `shop@papermuseum.in`). From "Paper Museum <shop@papermuseum.in>".
- Subject: "Create your Paper Museum password" (no password yet) or "Reset your Paper Museum password" (has one).
  Plain text + simple HTML with the brand mark as PNG (`/logo-512.png`; email apps don't show SVG), one button,
  "works for 1 hour", and "didn't ask for this? You can ignore it".
- In development without SMTP settings, the link is printed to the server log.
- **Repeat sends:** for an existing customer, at most one email per 60 s and 5 per hour (timestamps kept in `pm_auth`).
  Brand-new emails have no record to count on. *Risk accepted until launch:* a bot could make us email a stranger
  repeatedly. Mitigations: honeypot now, a Vercel Firewall rate-limit rule on `/api/account/*` if the plan allows it.

### Pages and API

| Path | What |
|---|---|
| `app/pages/account/login.vue` | Email → password **or** "check your email" |
| `app/pages/account/set-password.vue` | Create or reset password from the link |
| `app/pages/account/index.vue` | My orders + log out. Not logged in → `/account/login?next=/account` |
| `POST /api/account/start` | `{ email, website }` → `{ next: 'password' \| 'check-email' }` |
| `POST /api/account/send-link` | `{ email, website }` → `{ ok: true }` (always) |
| `POST /api/account/login` | `{ email, password }` → cookie + `{ ok: true }`, or 400 "Email or password is wrong" / 429 locked |
| `POST /api/account/set-password` | `{ token, password }` → cookie + `{ ok: true }`, or 400 "link expired" |
| `GET /api/account/me` | `{ email, firstName }` or 401 |
| `GET /api/account/orders` | `AccountOrder[]` or 401 |
| `POST /api/account/logout` | clears cookie |

- **Hidden until launch:** while `salesOpen` is false, the account pages return 404 and the API returns 403, like the
  cart. The header shows the existing `IconUser` linking to `/account` only when `salesOpen` is true.
- Pages use the existing site look (Tailwind classes and components already in use).

### SEO safety

- All account pages: `usePageSeo` with `robots: noindex`. Never in `STATIC_PAGES`.
- `robots.txt`: add `Disallow: /account`.
- `tests/seo.test.mjs`: add `/account`, `/account/login` and `/account/set-password` to `ALWAYS_NOINDEX`, and check
  robots.txt blocks `/account`. In coming-soon mode they answer 404.

### WooCommerce settings (owner)

- Users → Add New: a **Shop Manager** user named e.g. `storefront-api` (*my call*: the key can't change WordPress
  settings, plugins or admin users). Then WooCommerce → Settings → Advanced → REST API → **Add key**, Read/Write, for
  that user. The key and secret go
  into your own `.env` and Vercel. Never into chat or the repo.
- WooCommerce → Settings → Emails → **New account: off.** Otherwise customers would get WordPress's own "set your
  password" email, which doesn't work with our site.

### Email deliverability (checked 2026-12-17)

shop@papermuseum.in exists. papermuseum.in's DNS is at Hostinger (nameservers `*.dns-parking.com`). MX and SPF point
to Hostinger mail, and DMARC is `p=none`. Whether DKIM is set up is unknown: the Gmail inbox test settles it. If the
email lands in spam, turn on DKIM in hPanel → Emails → DNS settings.

### Launch blockers (add to README-before-launch.md)

The API is closed (403) until launch, so there's no abuse risk before then. The risk starts on launch day:
- Add a **Vercel Firewall rate-limit rule** on `/api/account/*` if the plan allows one. If it doesn't, check
  Hostinger's daily sending limit for shop@ and watch it in the first weeks.
- Delete the test customers and test orders made while building, so My orders starts clean.

### Configuration

New server-only settings (nuxt.config runtimeConfig + `.env.example`): `WOOCOMMERCE_CONSUMER_KEY`,
`WOOCOMMERCE_CONSUMER_SECRET`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `ACCOUNT_SECRET` (long random
string used to sign links and cookies; changing it logs everyone out).

### Changes to existing files (approving this doc approves them)

- `nuxt.config.ts`, `.env.example`: the settings above.
- `shared/types/shop.ts`: `AccountOrder`.
- `server/routes/robots.txt.ts`: `Disallow: /account`.
- `app/components/SiteHeader.vue`: account icon, only when `salesOpen`.
- `tests/seo.test.mjs`: the checks above.
- `package.json`: `nodemailer` (+ `@types/nodemailer`).
- Privacy policy (`app/utils/policies.ts`): a short paragraph about keeping email, password (scrambled) and orders for
  the account. *The wording goes to the owner before launch.*

## Verification

- Unit tests (`npx jiti`, like the WooCommerce tests) for:
  - link signing: expiry, tampering, single use through `pv`
  - scrypt hash and verify
  - lockout after 10 failures, and send limits
  - session sign and verify, with a `pv` change logging the session out
  - order merge and de-duplication, and status labels
  - the staff email path
- Local with the mock store and `NUXT_PUBLIC_SALES_OPEN=true`:
  - new email → link in the server log → set password → My orders (sample)
  - log out → log in with the password
  - forgot password → old password stops working
  - an old link is refused after use
  - `?next=` only accepts site paths
- Local with WooCommerce and real SMTP, once the owner has put the key and SMTP password in `.env`:
  - the link email reaches a Gmail inbox, not spam
  - the customer appears in WooCommerce
  - an order the owner adds by hand in wp-admin with that email shows in My orders
- `npm run typecheck` and `bash tests/run-seo-tests.sh` pass in both modes. In coming-soon mode, `/account*` returns 404.

## Left to the builder

- Exact page layout and wording, within the existing site style.
- Splitting files beyond the ones named, and helper names.
