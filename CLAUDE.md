# Paper Museum storefront

Nuxt 4 + Tailwind v4 storefront for **https://papermuseum.in**. It's an Indian stationery brand: every product is an "exhibit". The first one is Rupee Ritual (Exhibit No. 01), a money journal. See README.md for setup and SEO.md for the SEO plan.

## Rules for working in this repo

- **Never commit, merge, push or deploy without the owner's explicit OK.** `master` auto-deploys to the live site on Vercel.
- **Ask before changing existing code.** Propose the change, wait for a yes, then make it. New files the owner asked for are fine.
- **SEO is finished and live. Never change anything that affects SEO without the owner's explicit OK.** That includes titles, descriptions, canonicals, robots meta and `X-Robots-Tag`, `robots.txt`, the sitemap, redirects, URLs and slugs, structured data (JSON-LD), Open Graph tags, headings (`<h1>`), image alt text, page text Google indexes, `usePageSeo`/`useJsonLd`, `server/routes/sitemap.xml.ts`, `server/routes/robots.txt.ts`, `server/middleware/*` and `tests/seo.test.mjs`. Explain what would change and why, wait for a yes, then make it. If another task would touch any of these as a side effect, stop and ask first.
- **Brand mark:** wherever a logo is needed, use `public/favicon.svg` (the PM emblem). Never use a typed "PM" or "Paper Museum" as a logo.
- **No third-party images.** Only use photos and art the brand owns.

## Where things live

- `app/pages`, `app/components`: pages and UI. `app/composables/useSite.ts` holds brand details (email, phone, address, Instagram, promo, `salesOpen`).
- `app/composables/useSeo.ts`: `usePageSeo` (title, description, canonical, robots, Open Graph) and `useJsonLd` (structured data).
- `server/commerce/*`: the store backend behind a `CommerceProvider` interface. It's `mock` today. WooCommerce (on Hostinger at admin.papermuseum.in) is next, and Shopify stays swappable. `COMMERCE_PROVIDER` picks one.
- `server/utils/catalog.ts`: the one place products are read. Before launch it strips prices, specs and photos.
- `server/routes/sitemap.xml.ts`, `server/routes/robots.txt.ts`, `server/middleware/noindex-other-hosts.ts`: SEO plumbing.
- `app/utils/policies.ts`: policy text. `[PLACEHOLDERS]` are still to be filled in.

## Coming-soon mode (now) vs launched

`NUXT_PUBLIC_SALES_OPEN` (default `false`) controls this.

- **`false`:** no price, cart, specs, product photos, colours, Top Picks or trust badges. A "coming soon" envelope (`ComingSoonCard.vue`) shows instead. The product page is noindex and not in the sitemap. Cart add returns 403.
- **`true`:** all of the above comes back automatically.

Gate new pre-launch content with `site.salesOpen`. Don't delete it.

Anything holding a `[PLACEHOLDER]` (email, phone, address, policy days) is hidden from visitors and from Google until it's filled in.

## SEO rules

- The canonical domain is `https://papermuseum.in` (no www; www redirects with a 308). Vercel sets `NUXT_PUBLIC_SITE_URL` to it. Any other host gets `X-Robots-Tag: noindex`.
- Titles ≤ 60 characters and descriptions ≤ 155, unique per page, with one `<h1>` per page and alt text on every image.
- Don't change a URL once Google has indexed it. If one must change, add a 301 redirect.
- WordPress at admin.papermuseum.in has "Discourage search engines" switched on. Keep it that way.

## Commands

```bash
npm run dev                  # http://localhost:3000
npm run typecheck
bash tests/run-seo-tests.sh  # builds, then checks links + SEO in coming-soon AND launched mode
```

See README-before-launch.md for the launch checklist. Run `tests/run-seo-tests.sh` before asking to ship, and before switching `NUXT_PUBLIC_SALES_OPEN` to `true`. The launched-mode run lists everything that still has to be filled in before the announcement.
