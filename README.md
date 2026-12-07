# Paper Museum — storefront

Custom **Nuxt 4 + Tailwind CSS** frontend for **papermuseum.in**, with Shopify as
the backend (products, stock, orders, checkout). Built from the Paper Museum design.

## Run it

```bash
npm install
cp .env.example .env    # optional: leave Shopify values empty for sample data
npm run dev             # http://localhost:3000
```

Without Shopify credentials the site runs on **sample data**
(`server/utils/mock.ts`): Rupee Ritual in bottle green, cream and a third colour,
with no prices yet. The cart works (kept in a cookie); Checkout shows a preview note.

## Pages

| Route | What it is |
| --- | --- |
| `/` | Hero, New Arrivals (the three colours), features, quotes, banner |
| `/products/[handle]` | Product page: colour picker, quantity, add to cart / buy now, pincode check, description, specs, policies |
| `/cart` | Cart with quantity +/−, remove, subtotal, Checkout |
| `/policies/shipping` · `refund` · `privacy` · `terms` | Policy pages (draft text in `app/utils/policies.ts`) |
| `/about`, `/contact` | Brand story and contact details |

**Shipping, payment and the order confirmation run on Shopify's checkout**
(Checkout sends the customer to the cart's `checkoutUrl`). Shopify only lets you
restyle its checkout, so match it to the design in *Settings → Checkout →
Customize* (logo, bottle green `#11603A`, fonts).

## Server API (Nitro)

| Endpoint | Does |
| --- | --- |
| `GET /api/products` · `GET /api/products/:handle` | Products from Shopify (cached 1 hour) |
| `GET /api/cart` | The visitor's cart (cart id kept in the `pm_cart` cookie) |
| `POST /api/cart/add` `{ variantId, quantity }` | Add to cart (creates the Shopify cart if needed) |
| `POST /api/cart/update` `{ lineId, quantity }` | Change quantity; `0` removes the line |
| `POST /api/revalidate` | Shopify webhook: clears the product cache |

## Connect Shopify

1. In Shopify, install the **Headless** sales channel and create a storefront.
   Put the store domain and the **public Storefront API token** in `.env`
   (in production set `NUXT_SHOPIFY_STORE_DOMAIN`, `NUXT_SHOPIFY_STOREFRONT_TOKEN`,
   `NUXT_SHOPIFY_WEBHOOK_SECRET`, or the names in `.env.example` at build time).
2. Create the product **Rupee Ritual** with handle `rupee-ritual` and an option
   named **Colour** (Bottle green, Cream, …). Give each variant its own image and price.
3. Add these metafield definitions (Settings → Custom data) and give the
   Storefront API access to each:

   | Owner | Namespace.key | Example |
   | --- | --- | --- |
   | Product | `custom.exhibit_number` | `01` |
   | Product | `custom.tagline` | `Money diary` |
   | Product | `custom.size` | `A5 (148 × 210 mm)` |
   | Product | `custom.pages` | `192` |
   | Product | `custom.paper_gsm` | `100` |
   | Product | `custom.binding` | `Sewn, lay-flat` |
   | Variant | `custom.swatch_hex` | `#1A3A2E` |

4. Payments: add **Razorpay** (UPI, cards, net banking) under Settings → Payments.
5. Shipping: limit the shipping zone to your state, and set the matching
   `NUXT_PUBLIC_DELIVERY_STATE` and `NUXT_PUBLIC_DELIVERY_PIN_PREFIXES`.
6. Webhooks: under Settings → Notifications → Webhooks, send `products/create`,
   `products/update`, `products/delete` to `https://<your-domain>/api/revalidate`
   and put the signing secret in `SHOPIFY_WEBHOOK_SECRET`.

## Before launch

Search the code for `[` placeholders: prices, sizes, delivery days, return days,
city, email, phone, the "What's inside" text and your story on `/about`. Most store
details live in `app/composables/useSite.ts` and `app/utils/policies.ts`.

## Code map

```
app/pages/            routes: index, products/[handle], cart, policies/[slug], about, contact
app/components/       SiteHeader, SiteFooter, SiteLogo, DiaryCover, ProductBuyBox, DeliveryCheck, icons
app/composables/      useCart (cart state + actions), useSite (store details)
app/utils/            formatMoney, policy text
app/assets/css/       Tailwind theme (colours, fonts)
server/api/           products, cart, revalidate endpoints
server/utils/         Shopify Storefront client, cart, sample data
shared/types/         types used by both app and server
public/images/        Rupee Ritual cover images
```
