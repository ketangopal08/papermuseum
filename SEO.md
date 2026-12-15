# SEO setup

## How it works

| What | Where |
| --- | --- |
| Title, description, canonical URL, Open Graph and Twitter tags for every page | `usePageSeo()` in `app/composables/useSeo.ts`, called at the top of each page |
| Brand details for Google (Organization and WebSite structured data, including "PaperMuseum" and other spellings) | `app/app.vue`, using names from `app/composables/useSite.ts` |
| Product structured data (price, stock, free delivery, returns) and breadcrumbs | `app/pages/products/[handle].vue` |
| `/sitemap.xml` (products are read from Shopify automatically) | `server/routes/sitemap.xml.ts` |
| `/robots.txt` (cart, wishlist and API are kept out of search) | `server/routes/robots.txt.ts` |
| Favicon, app icons, logo and the social share image | `public/` and `public/images/og-paper-museum.jpg` |

Product SEO can be edited in Shopify without code: **Products → (product) → Search engine listing**.
If you leave those fields empty, the site uses the product title, tagline and description instead.

New pages: call `usePageSeo({ title, description, path })` and add the path to `STATIC_PAGES` in the sitemap.

## Before launch

1. Set `NUXT_PUBLIC_SITE_URL` to the real domain (https, no trailing slash).
2. Fill every `[BRACKETED]` value in `useSite.ts`, `policies.ts` and the product "What's inside" text.
   Once the delivery and return days are numbers, they are added to the product data for Google automatically.
3. Add Shopify product metafields: size, pages, paper GSM, binding, tagline.
4. Write the About page story (real words about who you are help both people and Google).

## After launch

1. **Google Search Console**: add the domain, verify it (or set `NUXT_PUBLIC_GOOGLE_SITE_VERIFICATION`), submit `https://<domain>/sitemap.xml`, and request indexing for the home and product pages.
2. **Bing Webmaster Tools**: import from Search Console.
3. **Google Merchant Center**: connect the Shopify "Google & YouTube" app, so products can show in free Shopping listings.
4. **Google Business Profile**: create one for Paper Museum (helps brand searches and local results).
5. Link the website from Instagram (@papermuseum.in) and from any marketplace listings.
6. Test pages at https://search.google.com/test/rich-results and https://pagespeed.web.dev.
