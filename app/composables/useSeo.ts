/**
 * One place for every page's search and social tags.
 *
 *   usePageSeo({ title: 'About', description: '…', path: '/about' })
 *
 * Sets the title, meta description, canonical URL, Open Graph and Twitter
 * tags. Pages that should not appear in Google pass `noindex: true`.
 */
import { toValue, type MaybeRefOrGetter } from 'vue'

type Getter<T> = MaybeRefOrGetter<T>

export interface PageSeo {
  /** Page title; the brand is appended by the title template in app.vue. */
  title: Getter<string>
  /** Use instead of `title` for a title that should not get the brand suffix. */
  fullTitle?: boolean
  /** 140–160 characters, written for people reading search results. */
  description: Getter<string>
  /** Path of the canonical URL, e.g. "/about". Query strings are never included. */
  path: Getter<string>
  /** Absolute URL or a path under /public. Defaults to the shared social image. */
  image?: Getter<string | null | undefined>
  imageAlt?: Getter<string | null | undefined>
  type?: 'website' | 'product' | 'article'
  noindex?: boolean
}

export const DEFAULT_SOCIAL_IMAGE = '/images/og-paper-museum.jpg'

const read = <T,>(v: Getter<T>): T => toValue(v)

/** Turns "/images/x.jpg" into "https://papermuseum.in/images/x.jpg". */
export function useAbsoluteUrl() {
  const site = useSite()
  return (pathOrUrl: string) => (/^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${site.url}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`)
}

export function usePageSeo(opts: PageSeo) {
  const site = useSite()
  const abs = useAbsoluteUrl()

  const title = computed(() => read(opts.title))
  const fullTitle = computed(() => (opts.fullTitle ? title.value : `${title.value} | ${site.name}`))
  const description = computed(() => read(opts.description))
  const url = computed(() => {
    const p = read(opts.path)
    return p === '/' ? `${site.url}/` : abs(p.replace(/\/+$/, ''))
  })
  const image = computed(() => abs(read(opts.image ?? null) || DEFAULT_SOCIAL_IMAGE))
  const imageAlt = computed(() => read(opts.imageAlt ?? null) || `${site.name}: ${site.tagline}`)

  useHead({
    title: title,
    titleTemplate: opts.fullTitle ? '%s' : undefined,
    link: [{ rel: 'canonical', href: url }],
  })
  useSeoMeta({
    description,
    robots: opts.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1',
    ogType: opts.type === 'product' ? ('product' as 'website') : (opts.type ?? 'website'),
    ogTitle: fullTitle,
    ogDescription: description,
    ogUrl: url,
    ogImage: image,
    ogImageAlt: imageAlt,
    // Only the shared image has a known size; Shopify photos vary.
    ogImageWidth: () => (read(opts.image ?? null) ? undefined : 1200),
    ogImageHeight: () => (read(opts.image ?? null) ? undefined : 630),
    twitterTitle: fullTitle,
    twitterDescription: description,
    twitterImage: image,
    twitterImageAlt: imageAlt,
  })
}

/** Adds a JSON-LD block (structured data Google reads for rich results). */
export function useJsonLd(key: string, data: Getter<Record<string, unknown> | null>) {
  useHead({
    // No data (e.g. the product before launch): output no script at all. An empty
    // ld+json block shows up as "Unparsable structured data" in Search Console.
    script: computed(() => {
      const d = read(data)
      if (!d) return []
      return [
        {
          key: `ld-${key}`,
          type: 'application/ld+json',
          // Escape "<" so text from Shopify can never close the script tag.
          innerHTML: JSON.stringify(d).replace(/</g, '\\u003c'),
        },
      ]
    }),
  })
}
