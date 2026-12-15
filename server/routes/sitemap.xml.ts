// /sitemap.xml: every public page, with products read from Shopify so new
// products are listed automatically (refreshed with the product cache).
// Pages worth finding in Google. Contact and policy pages are still crawled
// through the footer links, but are not listed here: they hold little search
// value and stay noindex while their text has [PLACEHOLDERS].
const STATIC_PAGES = ['/', '/about']

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export default defineEventHandler(async (event) => {
  const base = siteUrl()
  // Product pages are listed only once sales are open (they are noindex before that).
  const products = salesOpen() ? await getProducts().catch(() => []) : []

  const urls = [
    ...STATIC_PAGES.map((path) => ({ loc: `${base}${path === '/' ? '/' : path}`, images: [] as string[] })),
    ...products.map((p) => ({
      loc: `${base}/products/${p.handle}`,
      images: [...new Set(p.variants.map((v) => v.image?.url).filter((u): u is string => Boolean(u)))].map((u) =>
        /^https?:\/\//.test(u) ? u : `${base}${u}`,
      ),
    })),
  ]

  const body = urls
    .map(
      (u) =>
        `  <url>\n    <loc>${esc(u.loc)}</loc>\n${u.images.map((i) => `    <image:image><image:loc>${esc(i)}</image:loc></image:image>\n`).join('')}  </url>`,
    )
    .join('\n')

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=3600')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${body}
</urlset>
`
})
