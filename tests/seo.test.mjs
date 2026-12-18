// SEO + link checks for Paper Museum. No dependencies: Node's built-in test runner.
//
// Runs against a running build of the site. Use the runner, which builds once and
// tests both modes (coming soon, and launched):
//   bash tests/run-seo-tests.sh
//
// Or by hand against a server you started yourself:
//   BASE_URL=http://localhost:4310 EXPECT_SALES_OPEN=false node --test tests/
//
// The server must have NUXT_PUBLIC_SITE_URL=https://papermuseum.in. Requests are
// sent with X-Forwarded-Host: papermuseum.in so the server answers as the real domain.

import { test, before } from 'node:test'
import assert from 'node:assert/strict'

const BASE = (process.env.BASE_URL || 'http://localhost:4310').replace(/\/$/, '')
const SITE = 'https://papermuseum.in'
const SITE_HOST = new URL(SITE).host
const SALES_OPEN = process.env.EXPECT_SALES_OPEN === 'true'
const PRODUCT = '/products/rupee-ritual'

// Pages crawled first; every internal link found on them is crawled too.
const START_PAGES = ['/', '/about', '/contact', PRODUCT, '/wishlist', '/cart', '/policies/shipping', '/policies/refund', '/policies/privacy', '/policies/terms']
// Pages that must never be in Google, whatever the mode.
const ALWAYS_NOINDEX = ['/cart', '/wishlist']
// Account pages: 404 while sales are closed; noindex once launched. Never in the sitemap.
const ACCOUNT_PAGES = ['/account', '/account/login', '/account/set-password', '/account/details', '/account/orders/1002']

async function get(path, { host = SITE_HOST, method = 'GET', body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    redirect: 'manual',
    headers: { 'x-forwarded-host': host, accept: 'text/html,application/xhtml+xml,*/*;q=0.8', ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  return { status: res.status, headers: res.headers, text: await res.text() }
}

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'))?.[1]
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')

function parse(html) {
  const head = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? ''
  const meta = (key) => {
    for (const tag of head.match(/<meta\b[^>]*>/gi) ?? []) {
      if (attr(tag, 'name') === key || attr(tag, 'property') === key) return decode(attr(tag, 'content') ?? '')
    }
    return undefined
  }
  const body = html.replace(/<head[^>]*>[\s\S]*?<\/head>/i, '')
  const visible = decode(
    body
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]+>/g, ' '),
  ).replace(/\s+/g, ' ')
  const jsonLd = []
  const jsonLdErrors = []
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      jsonLd.push(JSON.parse(m[1]))
    } catch {
      jsonLdErrors.push(m[1].trim() === '' ? 'empty <script type="application/ld+json"> block' : `invalid JSON: ${m[1].slice(0, 60)}`)
    }
  }
  const types = jsonLd.flatMap((d) => (d['@graph'] ?? [d]).map((n) => n['@type'])).flat()
  return {
    title: decode(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '').trim(),
    description: meta('description'),
    robots: meta('robots') ?? '',
    ogUrl: meta('og:url'),
    ogImage: meta('og:image'),
    canonical: (head.match(/<link\b[^>]*rel="canonical"[^>]*>/i) ?? [''])[0].match(/href="([^"]*)"/)?.[1],
    h1Count: (body.match(/<h1\b/gi) ?? []).length,
    imgs: body.match(/<img\b[^>]*>/gi) ?? [],
    links: [...body.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<a\b[^>]*>/gi)].map((m) => decode(attr(m[0], 'href') ?? '')),
    visible,
    jsonLd,
    jsonLdErrors,
    types,
  }
}

// Crawl once, shared by all tests.
const pages = new Map() // path -> { status, headers, parsed }
const linkSources = new Map() // href -> first page it was found on
let sitemapUrls = []
let sitemapEntries = [] // { loc, lastmod }

before(async () => {
  const queue = [...START_PAGES]
  while (queue.length) {
    const path = queue.shift()
    if (pages.has(path)) continue
    const res = await get(path)
    const parsed = res.status === 200 ? parse(res.text) : null
    pages.set(path, { ...res, parsed })
    for (const href of parsed?.links ?? []) {
      if (!linkSources.has(href)) linkSources.set(href, path)
      if (href.startsWith('/')) {
        const clean = href.split('#')[0].split('?')[0] || '/'
        if (!pages.has(clean) && !queue.includes(clean)) queue.push(clean)
      }
    }
  }
  const sm = await get('/sitemap.xml')
  sitemapUrls = [...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
  sitemapEntries = [...sm.text.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
    loc: m[1].match(/<loc>([^<]+)<\/loc>/)?.[1].trim(),
    lastmod: m[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1].trim(),
  }))
})

const isIndexable = (p) => !/noindex/i.test(p.parsed?.robots ?? 'noindex') && !/noindex/i.test(p.headers.get('x-robots-tag') ?? '')
const indexablePages = () => [...pages].filter(([, p]) => p.status === 200 && isIndexable(p))

// ---------- Links ----------

test('every internal link opens a page (no 404s, no redirects)', () => {
  const broken = [...pages].filter(([, p]) => p.status !== 200).map(([path, p]) => `${path} -> ${p.status}`)
  assert.deepEqual(broken, [], `broken internal links:\n${broken.join('\n')}`)
})

test('no dummy links (#, empty, javascript:, http:)', () => {
  const bad = [...linkSources].filter(([href]) => href === '' || href === '#' || /^javascript:/i.test(href) || /^http:\/\//i.test(href))
  assert.deepEqual(bad.map(([h, p]) => `"${h}" on ${p}`), [])
})

test('external links are https and point at our own accounts', () => {
  const external = [...linkSources.keys()].filter((h) => /^https?:\/\//.test(h))
  for (const href of external) assert.match(href, /^https:\/\/(www\.)?(instagram\.com\/papermuseum\.in|youtube\.com\/@papermuseum\.studio|wa\.me\/|papermuseum\.in)/, `unexpected external link ${href}`)
})

test('a missing page returns a real 404 and is noindex', async () => {
  const res = await get('/this-page-does-not-exist')
  assert.equal(res.status, 404)
  assert.match(parse(res.text).robots, /noindex/)
})

// ---------- Tags on every page ----------

test('every page has exactly one <h1> and every image has alt text', () => {
  for (const [path, p] of pages) {
    if (p.status !== 200) continue
    assert.equal(p.parsed.h1Count, 1, `${path} has ${p.parsed.h1Count} <h1>`)
    for (const img of p.parsed.imgs) assert.ok(attr(img, 'alt') !== undefined, `${path}: image without alt: ${img.slice(0, 120)}`)
  }
})

test('indexable pages: title <= 60 chars, description 50-155 chars, both unique', () => {
  const titles = new Map()
  const descriptions = new Map()
  for (const [path, p] of indexablePages()) {
    const { title, description } = p.parsed
    assert.ok(title.length > 0 && title.length <= 60, `${path}: title is ${title.length} chars: "${title}"`)
    assert.ok(description && description.length >= 50 && description.length <= 155, `${path}: description is ${description?.length} chars`)
    assert.ok(!titles.has(title), `${path} has the same title as ${titles.get(title)}`)
    assert.ok(!descriptions.has(description), `${path} has the same description as ${descriptions.get(description)}`)
    titles.set(title, path)
    descriptions.set(description, path)
  }
})

test('every page: canonical and og:url point at https://papermuseum.in + its own path', () => {
  for (const [path, p] of pages) {
    if (p.status !== 200) continue
    const expected = SITE + (path === '/' ? '/' : path)
    const canon = p.parsed.canonical?.replace(/\/$/, '') ?? ''
    assert.equal(canon, expected.replace(/\/$/, ''), `${path}: canonical is ${p.parsed.canonical}`)
    if (p.parsed.ogUrl) assert.equal(p.parsed.ogUrl.replace(/\/$/, ''), expected.replace(/\/$/, ''), `${path}: og:url`)
  }
})

test('share image (og:image) is on papermuseum.in and exists', async () => {
  const images = new Set([...pages.values()].map((p) => p.parsed?.ogImage).filter(Boolean))
  assert.ok(images.size > 0, 'no og:image found')
  for (const url of images) {
    assert.ok(url.startsWith(SITE + '/'), `og:image not on ${SITE}: ${url}`)
    const res = await fetch(BASE + url.slice(SITE.length), { method: 'HEAD' })
    assert.equal(res.status, 200, `og:image missing: ${url}`)
  }
})

test('structured data (JSON-LD) on every page is valid: no empty or broken blocks', () => {
  const bad = [...pages].filter(([, p]) => p.parsed?.jsonLdErrors.length).map(([path, p]) => `${path}: ${p.parsed.jsonLdErrors.join(', ')}`)
  assert.deepEqual(bad, [], `Google Search Console reports these as "Unparsable structured data":\n${bad.join('\n')}`)
})

test('structured data: Organization + WebSite on the home page', () => {
  const home = pages.get('/').parsed
  assert.ok(home.types.includes('Organization'), 'no Organization on home')
  assert.ok(home.types.includes('WebSite'), 'no WebSite on home')
})

test('no [PLACEHOLDER] text visible on any page', () => {
  for (const [path, p] of pages) {
    if (p.status !== 200) continue
    const hit = p.parsed.visible.match(/\[[A-Z][^\]]{0,40}\]/)
    assert.equal(hit, null, `${path} shows placeholder ${hit?.[0]}`)
  }
})

// ---------- robots.txt, sitemap, duplicates ----------

test('robots.txt allows the site, blocks cart/wishlist/account/api, and names the sitemap', async () => {
  const res = await get('/robots.txt')
  assert.equal(res.status, 200)
  for (const path of ['/cart', '/wishlist', '/account', '/api/']) assert.match(res.text, new RegExp(`Disallow: ${path.replace('/', '\\/')}`), `robots.txt does not block ${path}`)
  assert.match(res.text, /Sitemap: https:\/\/papermuseum\.in\/sitemap\.xml/)
  assert.doesNotMatch(res.text, /Disallow: \/\s*$/m, 'robots.txt blocks the whole site')
})

test('sitemap: every URL is on papermuseum.in, opens, and is indexable', () => {
  assert.ok(sitemapUrls.length > 0, 'sitemap is empty')
  for (const url of sitemapUrls) {
    assert.ok(url.startsWith(SITE), `sitemap URL not on ${SITE}: ${url}`)
    const path = url.slice(SITE.length) || '/'
    const p = pages.get(path)
    assert.ok(p, `${path} is in the sitemap but no page links to it`)
    assert.equal(p.status, 200, `${path} in sitemap returns ${p.status}`)
    assert.ok(isIndexable(p), `${path} is in the sitemap but is noindex`)
  }
})

test('every indexable page is in the sitemap; noindex pages are not', () => {
  const inSitemap = new Set(sitemapUrls.map((u) => u.slice(SITE.length) || '/'))
  for (const [path] of indexablePages()) assert.ok(inSitemap.has(path), `${path} is indexable but missing from the sitemap`)
  for (const path of ALWAYS_NOINDEX) {
    assert.ok(!inSitemap.has(path), `${path} must not be in the sitemap`)
    assert.ok(!isIndexable(pages.get(path)), `${path} must be noindex`)
  }
})

test('sitemap: every page (not products) has a real "last updated" date', () => {
  const today = new Date().toISOString().slice(0, 10)
  for (const { loc, lastmod } of sitemapEntries) {
    if (loc.includes('/products/')) continue // no reliable date from the store yet
    assert.match(lastmod ?? '', /^\d{4}-\d{2}-\d{2}$/, `${loc} has no <lastmod> date`)
    assert.ok(lastmod <= today, `${loc} has a <lastmod> in the future: ${lastmod}`)
  }
})

test('an address ending in / redirects (301) to the one without it', async () => {
  for (const [from, to] of [['/about/', '/about'], ['/about/?ref=ig', '/about?ref=ig'], ['/policies/shipping/', '/policies/shipping']]) {
    const res = await get(from)
    assert.equal(res.status, 301, `${from} answers ${res.status}, expected 301`)
    assert.equal(res.headers.get('location'), to, `${from} redirects to ${res.headers.get('location')}`)
  }
  assert.equal((await get('/')).status, 200, 'the home page itself must not redirect')
})

test('other addresses (vercel.app, previews) are noindex; papermuseum.in is not', async () => {
  const other = await get('/', { host: 'papermuseum.vercel.app' })
  assert.match(other.headers.get('x-robots-tag') ?? '', /noindex/)
  const real = await get('/')
  assert.doesNotMatch(real.headers.get('x-robots-tag') ?? '', /noindex/)
  assert.match(pages.get('/').parsed.robots, /^index/)
  assert.match(pages.get('/about').parsed.robots, /^index/)
})

test('account pages are never in the sitemap', () => {
  for (const path of ACCOUNT_PAGES) assert.ok(!sitemapUrls.includes(SITE + path), `${path} must not be in the sitemap`)
})

// ---------- Mode: coming soon vs launched ----------

if (!SALES_OPEN) {
  test('coming soon: account pages answer 404 and the site links to none of them', async () => {
    for (const path of ACCOUNT_PAGES) {
      const res = await get(path)
      assert.equal(res.status, 404, `${path} answers ${res.status}, expected 404`)
      assert.match(parse(res.text).robots, /noindex/, `${path} 404 must be noindex`)
    }
    for (const href of linkSources.keys()) assert.ok(!href.startsWith('/account'), `link to ${href} found while sales are closed`)
  })

  test('coming soon: no price anywhere (pages, page data, API)', async () => {
    for (const [path, p] of pages) assert.doesNotMatch(p.text ?? '', /₹\s?\d/, `${path} contains a ₹ price`)
    const api = JSON.parse((await get(`/api/products/rupee-ritual`)).text)
    for (const v of api.variants) {
      assert.equal(v.price, null, 'API returns a price')
      assert.equal(v.image, null, 'API returns a product photo')
    }
    assert.ok(Object.values(api.specs ?? {}).every((s) => s === null), 'API returns specs')
  })

  test('coming soon: product page is noindex, has no Product data, and is not in the sitemap', () => {
    const p = pages.get(PRODUCT)
    assert.ok(!isIndexable(p), 'product page is indexable')
    assert.ok(!p.parsed.types.includes('Product'), 'Product structured data present')
    assert.ok(!sitemapUrls.some((u) => u.includes('/products/')), 'product URL in sitemap')
  })

  test('coming soon: colours are not shown', () => {
    for (const [path, p] of pages) {
      if (p.status !== 200) continue
      assert.doesNotMatch(p.parsed.visible, /Bottle green|Cream|Colour:/i, `${path} still shows colour options`)
    }
  })

  test('coming soon: adding to cart is refused', async () => {
    const res = await get('/api/cart/add', { method: 'POST', body: { variantId: 'x', quantity: 1 } })
    assert.equal(res.status, 403)
  })
} else {
  test('launched: account pages open, are noindex, and have one <h1>', async () => {
    for (const path of ACCOUNT_PAGES) {
      const res = await get(path)
      assert.equal(res.status, 200, `${path} answers ${res.status}`)
      const p = parse(res.text)
      assert.match(p.robots, /noindex/, `${path} must be noindex`)
      assert.equal(p.h1Count, 1, `${path} has ${p.h1Count} <h1>`)
      assert.ok(p.title.length > 0 && p.title.length <= 60, `${path} title length`)
    }
  })

  test('launched: product page is indexable, in the sitemap, with Product + Breadcrumb data', () => {
    const p = pages.get(PRODUCT)
    assert.ok(isIndexable(p), 'product page is noindex after launch')
    assert.ok(sitemapUrls.includes(SITE + PRODUCT), 'product missing from sitemap after launch')
    assert.ok(p.parsed.types.includes('Product'), 'no Product structured data')
    assert.ok(p.parsed.types.includes('BreadcrumbList'), 'no BreadcrumbList')
  })

  test('launched: Product data has a rupee price and stock status', () => {
    const nodes = pages.get(PRODUCT).parsed.jsonLd.flatMap((d) => d['@graph'] ?? [d])
    const product = nodes.find((n) => n['@type'] === 'Product')
    const offers = [product.offers].flat().flatMap((o) => o.offers ?? [o])
    assert.ok(offers.length > 0, 'no offers')
    for (const o of offers) {
      assert.equal(o.priceCurrency, 'INR')
      assert.ok(Number(o.price ?? o.lowPrice) > 0, 'offer without price')
    }
    assert.ok(offers.some((o) => /schema\.org\/(InStock|OutOfStock|PreOrder)/.test(o.availability ?? '')), 'no availability')
  })

  test('launched: free shipping is promised only in Maharashtra (Google data + home description)', () => {
    const nodes = pages.get(PRODUCT).parsed.jsonLd.flatMap((d) => d['@graph'] ?? [d])
    const product = nodes.find((n) => n['@type'] === 'Product')
    const offers = [product.offers].flat().flatMap((o) => o.offers ?? [o])
    for (const o of offers) {
      for (const s of [o.shippingDetails].flat().filter(Boolean)) {
        assert.equal(s.shippingDestination?.addressRegion, 'MH', 'shipping destination is not limited to Maharashtra')
      }
    }
    assert.doesNotMatch(pages.get('/').parsed.description, /across India/i)
  })

  test('launched: price shows on the product page', () => {
    assert.match(pages.get(PRODUCT).text, /₹\s?\d/)
  })
}
