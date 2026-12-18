# WooCommerce products and cart: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `COMMERCE_PROVIDER=woocommerce` serves products and the cart from admin.papermuseum.in through the WooCommerce Store API.

**Architecture:** A new `WooCommerceProvider` implements the existing `CommerceProvider` interface. The pure mapping functions
(Store API JSON → `Product` / `Cart`) are exported and tested on their own with fixtures. HTTP calls use `$fetch.raw`
so the code can read the `Cart-Token` header.

**Tech Stack:** Nuxt 4 / Nitro, TypeScript. The project has no test runner, so the fixture tests run with the bundled `jiti`.

**Spec:** docs/superpowers/specs/2026-12-15-woocommerce-catalogue-cart-design.md

## Global Constraints

- Don't delete or alter the Shopify or mock providers. Shared types (`shared/types/shop.ts`) stay unchanged.
- Store API base: `${WOOCOMMERCE_URL}/wp-json/wc/store/v1`, default URL `https://admin.papermuseum.in`.
- Prices are in minor units: amount = value / 10^`currency_minor_unit`, formatted with that many decimals.
- `checkoutUrl` is `null` in this step.
- No commit, push or deploy without the owner's explicit OK.

## Review Focus

- Expired or invalid cart token on `getCart` → `null`, not a 500. On `addLine` → a fresh cart.
- Product with no images → variant `image: null`, no crash.
- Attribute names differing in case or punctuation ("exhibit no", "Exhibit No.") → still matched.
- HTML entities in names and descriptions (`&amp;`, `&#8377;`) → decoded plain text.
- A variable product whose variation fetch fails → that variant is skipped, the product still renders.

---

### Task 1: Mapping functions + fixture tests

**Files:** Create `server/commerce/woocommerce.ts` (mapping part). Test: `tests/woocommerce-mapping.test.ts` (run with `npx jiti`).

**Produces:** `toMoney(minor: string, totals: {currency_code, currency_minor_unit}) => Money`, `plainText(html: string) => string`,
`attr(p: RawProduct, ...names: string[]) => string | null`, `toProduct(p: RawProduct, variations: RawProduct[]) => Product`,
`toCart(c: RawCart, token: string) => Cart`, `SWATCHES: Record<string, string>`.

- [ ] Write the fixture tests: `toMoney("79900", INR/2)` → `{amount:"799.00",currencyCode:"INR"}`. A simple product → 1 variant, id = product id.
  A variable product with 2 variations → 2 variants with colour from the `Colour` attribute and swatch from `SWATCHES` (unknown → `#D6D2C9`).
  `Exhibit No.`/`exhibit no` → `exhibitNumber`. Short description → tagline. Entities decoded. No images → `image: null`.
  Cart → lines with `key` as id, `totalQuantity` = `items_count`, subtotal from `total_items`.
- [ ] Run them, expect a FAIL (module missing). Implement. Run them, expect a PASS.

### Task 2: Provider HTTP + factory + config

**Files:** `server/commerce/woocommerce.ts` (class), modify `server/commerce/factory.ts`, `nuxt.config.ts`, `.env.example`.

- [ ] `WooCommerceProvider({ url })`: `getProducts`, `getProduct`, `getCart` (401/403/404 → null), `addLine`
  (no/expired token → `GET /cart` for a new token, then `POST /cart/add-item`), `updateLine` (0 → `remove-item`).
- [ ] Register `woocommerce` in the factory. Add `woocommerceUrl` / `woocommerceWebhookSecret` to runtimeConfig and `.env.example`.
- [ ] `npm run typecheck` passes. A dev server with `COMMERCE_PROVIDER=woocommerce`: `/api/products` → `[]`, `/` renders 200.

### Task 3: WooCommerce webhook on /api/revalidate

**Files:** Modify `server/api/revalidate.post.ts`.

- [ ] If an `x-wc-webhook-signature` header is present, verify base64 HMAC-SHA256 with `woocommerceWebhookSecret`.
  A request with `x-wc-webhook-topic` missing and body `webhook_id=…` (WooCommerce's ping) → 200 `{ ok: true }`. The Shopify path stays as is.
- [ ] Check with curl against the dev server: valid signature → 200, wrong signature → 401.

### Task 4: Full checks

- [ ] `npm run typecheck`, `bash tests/run-seo-tests.sh` pass. Hand back to the owner, no commit.
