# SEO setup

## How it works

| What | Where |
| --- | --- |
| Title, description, canonical URL, Open Graph and Twitter tags for every page | `usePageSeo()` in `app/composables/useSeo.ts`, called at the top of each page |
| Brand details for Google (Organization and WebSite structured data, including "PaperMuseum" and other spellings, Instagram and YouTube) | `app/app.vue`, using names and links from `app/composables/useSite.ts` |
| Product structured data (price, stock, free delivery, returns) and breadcrumbs | `app/pages/products/[handle].vue` |
| `/sitemap.xml`: pages with a "last updated" date, plus products from the store backend once sales are open | `server/routes/sitemap.xml.ts` |
| `/robots.txt` (cart, wishlist and API are kept out of search) | `server/routes/robots.txt.ts` |
| One address per page: `/about/` redirects (301) to `/about` | `server/middleware/trailing-slash.ts` |
| Any address other than papermuseum.in (vercel.app, previews) gets `noindex` | `server/middleware/noindex-other-hosts.ts` |
| Favicon, app icons, logo and the social share image | `public/` and `public/images/og-paper-museum.jpg` |

Products come from the store backend (`COMMERCE_PROVIDER`: sample data today, WooCommerce at admin.papermuseum.in next).
The site builds each product's title and description from its name, tagline and description in the store.

## Adding or changing a page

- **New page:** call `usePageSeo({ title, description, path })` at the top of the page, and add it to `STATIC_PAGES`
  in `server/routes/sitemap.xml.ts` with today's date as `lastmod`.
- **Changed the words or photos on a page:** update its `lastmod` date in the same list. Skip small layout tweaks.
  Google only trusts these dates if they're honest.
- **Never change a page's address** once Google has it. If you must, add a 301 redirect from the old one.
- Run `bash tests/run-seo-tests.sh` before pushing.

## WordPress (admin.papermuseum.in)

WordPress is the shop's back office only, and must stay out of Google:

- Settings → Reading → **"Discourage search engines from indexing this site"** stays ticked.
- Hostinger's CDN keeps copies of WordPress pages. After changing that setting (or any WordPress page), click
  hPanel → Performance → CDN → **Flush cache**, or the old copy is served for days.

## Before launch

1. `NUXT_PUBLIC_SITE_URL` is set to `https://papermuseum.in` in Vercel (done).
2. Fill every `[BRACKETED]` value in `useSite.ts`, `policies.ts` and the product "What's inside" text.
   Once the delivery and return days are numbers, they are added to the product data for Google automatically.
3. In WooCommerce, give Rupee Ritual its short description (the tagline) and the attributes Exhibit No., Size, Pages,
   Paper and Binding.
4. Write the About page story (real words about who you are help both people and Google).

## Google and other accounts

Now (coming-soon mode):

1. **Google Search Console:** papermuseum.in as a **Domain** property (the TXT record is in Hostinger DNS).
   Submit `https://papermuseum.in/sitemap.xml` and request indexing for `/` and `/about`.
2. **Google Analytics:** GA → Admin → Search Console links → connect Search Console.
3. **Bing Webmaster Tools:** import from Search Console.
4. **Google Business Profile:** create one for Paper Museum (helps brand searches).
5. Link papermuseum.in from the Instagram bio and the YouTube channel description.

At launch:

1. Search Console → URL Inspection → `https://papermuseum.in/products/rupee-ritual` → **Request indexing**, and resubmit the sitemap.
2. **Google Merchant Center** (free Shopping listings): add papermuseum.in and let Merchant Center **read products from
   the website**. It uses the Product data already on the product page. Don't use the WooCommerce Google plugin: it
   would send admin.papermuseum.in links, which aren't the shop visitors use.
3. Test the product page at https://search.google.com/test/rich-results and the site at https://pagespeed.web.dev.
