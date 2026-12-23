// /sitemap.xml: every public page, with products read from the store backend so new
// products are listed automatically (refreshed with the product cache).
// Every page Google may index. Contact and Terms are left out: they stay noindex
// while their details have [PLACEHOLDERS]. Add them here once those are filled in.
//
// lastmod tells Google when a page's text last changed. Update the date when you
// change a page's words or photos (not for small layout tweaks), or Google learns
// to ignore it. Format: YYYY-MM-DD.
const STATIC_PAGES: { path: string; lastmod: string }[] = [
  { path: '/', lastmod: '2026-12-23' },
  { path: '/about', lastmod: '2026-12-23' },
  { path: '/bulk-orders', lastmod: '2026-12-23' },
  { path: '/policies/shipping', lastmod: '2026-12-23' },
  { path: '/policies/refund', lastmod: '2026-12-23' },
  { path: '/policies/exchange', lastmod: '2026-12-23' },
  { path: '/policies/payment', lastmod: '2026-12-23' },
  { path: '/policies/privacy', lastmod: '2026-12-23' },
]

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export default defineEventHandler(async (event) => {
  const base = siteUrl()
  // Product pages are listed only once sales are open (they are noindex before that).
  const products = salesOpen() ? await getProducts().catch(() => []) : []

  const urls = [
    ...STATIC_PAGES.map(({ path, lastmod }) => ({ loc: `${base}${path}`, lastmod, images: [] as string[] })),
    ...products.map((p) => ({
      loc: `${base}/products/${p.handle}`,
      lastmod: null as string | null, // the store backend doesn't give a reliable date yet
      images: [...new Set(p.variants.map((v) => v.image?.url).filter((u): u is string => Boolean(u)))].map((u) =>
        /^https?:\/\//.test(u) ? u : `${base}${u}`,
      ),
    })),
  ]

  const body = urls
    .map(
      (u) =>
        `  <url>\n    <loc>${esc(u.loc)}</loc>\n${u.lastmod ? `    <lastmod>${u.lastmod}</lastmod>\n` : ''}${u.images.map((i) => `    <image:image><image:loc>${esc(i)}</image:loc></image:image>\n`).join('')}  </url>`,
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
