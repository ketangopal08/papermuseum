# WooCommerce provider: products and cart (step 1)

Date: 2026-12-15 · Status: awaiting owner approval

## Why

Shopify was too costly for a brand still testing whether Rupee Ritual sells. WooCommerce now runs on Hostinger at
https://admin.papermuseum.in (plugin active, no products yet). The Nuxt site stays the storefront. This step makes it
read products and keep carts in WooCommerce instead of the sample data.

## Goals

- `COMMERCE_PROVIDER=woocommerce` serves products and the cart from admin.papermuseum.in.
- Pages, components, API routes and `shared/types/shop.ts` stay unchanged.
- Product edits in wp-admin show on the site right away (webhook clears the cache), otherwise within the hour.

## Non-goals (later steps)

- Checkout, Razorpay, order creation, auto-created customer accounts (step 2; `cart.checkoutUrl` stays `null` until then).
- Login / My Account / wishlist sync.
- Changing coming-soon behaviour: `server/utils/catalog.ts` keeps stripping prices, specs and photos while `salesOpen` is false.

## Anti-goals

- Admin API keys (`ck_`/`cs_`) on Vercel for this step.
- Deleting or breaking the Shopify or mock providers. Switching back must stay a one-line env change.
- WordPress becoming indexable. "Discourage search engines" stays on.

## Approaches

- **A. Store API (`/wp-json/wc/store/v1`), picked by the owner.** Public and keyless. WooCommerce holds the cart. Checkout
  later uses the same API. Product extras have to be entered as attributes.
- **B. Admin REST API (`/wc/v3`) with secret keys.** Can read custom fields, but has no cart: we'd need our own
  database, and an admin-level key would sit on Vercel. Rejected.

## Design

New file `server/commerce/woocommerce.ts`: `WooCommerceProvider implements CommerceProvider`, name `woocommerce`.

**Products**
- `getProducts()` → `GET /products?per_page=20&orderby=date&order=desc`. `getProduct(handle)` → `GET /products?slug=<handle>`.
- Handle = product slug (`rupee-ritual`).
- Simple product: one variant whose id is the product id. Variable product: one variant per variation, fetched with
  `GET /products/<variationId>` for its price, stock and image.
- Price: the Store API gives minor units (`"79900"`, `currency_minor_unit: 2`), converted to `{ amount: "799.00", currencyCode: "INR" }`.
- Description: HTML stripped to plain text, as Shopify's `description` was.
- Extras come from product **attributes** (matched by name, case-insensitive):

  | Site field       | WooCommerce attribute | Example        |
  |------------------|-----------------------|----------------|
  | `exhibitNumber`  | Exhibit No.           | 01             |
  | `specs.size`     | Size                  | A5             |
  | `specs.pages`    | Pages                 | 192            |
  | `specs.paperGsm` | Paper                 | 100 gsm        |
  | `specs.binding`  | Binding               | Lay-flat       |
  | variant `colour` | Colour (used for variations) | Sage    |

- `tagline` = the product's **Short description** (plain text).
- `seo` = `{ title: null, description: null }` (site defaults), until an SEO plugin is chosen.
- Colour swatch hex: the Store API doesn't expose it. *My call:* a small colour-name → hex map in
  `server/commerce/woocommerce.ts`, with the current grey `#D6D2C9` as the fallback.
- Image width/height: the Store API doesn't give them. *Builder's call:* take the width from `srcset` and assume the
  cover's known aspect ratio, or fall back to fixed values. `DiaryCover.vue` uses them only for layout.

**Cart**
- Cart id = WooCommerce's `Cart-Token` (response header), stored in the existing `pm_cart` cookie by `server/utils/cart.ts` (unchanged).
- New cart: `GET /cart` with no token, then read `Cart-Token`. Every later call sends `Cart-Token`, so no nonce is needed.
- `addLine` → `POST /cart/add-item {id, quantity}`. If the token has expired, start a new cart, as the Shopify provider does.
- `updateLine` → `POST /cart/update-item {key, quantity}`; quantity 0 → `POST /cart/remove-item {key}`. Line id = item `key`.
- `getCart` → `GET /cart`; returns `null` on 401/403/404 (expired token).
- Line colour comes from the item's `variation` attributes; totals come from `totals` (minor units).

**Changes to existing files (need the owner's OK, covered by approving this doc)**
- `server/commerce/factory.ts`: register `woocommerce`.
- `nuxt.config.ts` runtimeConfig: `woocommerceUrl` (`WOOCOMMERCE_URL`, default `https://admin.papermuseum.in`) and
  `woocommerceWebhookSecret` (`WOOCOMMERCE_WEBHOOK_SECRET`).
- `.env.example`: those two variables; add `woocommerce` to the `COMMERCE_PROVIDER` comment.
- `server/api/revalidate.post.ts`: also accept WooCommerce webhooks (`X-WC-Webhook-Signature`, base64 HMAC-SHA256 of
  the body). Answer WooCommerce's unsigned "ping" on webhook creation with 200. Shopify verification stays.

## Owner to-do in wp-admin (before testing with real data)

1. Settings → General → Timezone: Kolkata. WooCommerce → Settings: currency INR, store country India.
2. Add Rupee Ritual with slug `rupee-ritual`, price ₹799, short description = tagline, attributes from the table above
   (one "Colour" attribute used for variations, if there are colours).
3. Later: WooCommerce → Settings → Advanced → Webhooks: "Product updated/created/deleted" →
   `https://papermuseum.in/api/revalidate`, with a secret that goes into Vercel as `WOOCOMMERCE_WEBHOOK_SECRET`.

## Verification

- `npm run typecheck` passes.
- Locally with `COMMERCE_PROVIDER=woocommerce`: the home and product pages render in both `NUXT_PUBLIC_SALES_OPEN`
  modes. With it `true`, add, change and remove work and the cart survives a reload.
- `bash tests/run-seo-tests.sh` passes.
- Production keeps `COMMERCE_PROVIDER=mock` until the owner decides to switch.

## Risks

- Hostinger's LiteSpeed cache could cache `/wp-json` responses. Check that cart responses aren't shared between visitors.
- WooCommerce cart tokens expire (about 48h by default). An expired cart is treated like a new one.
