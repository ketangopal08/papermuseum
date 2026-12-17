<script setup lang="ts">
// Load the visitor's cart once, during server rendering (cookie is forwarded).
const { loaded, load } = useCart()
const site = useSite()
const abs = useAbsoluteUrl()

useHead({
  titleTemplate: (title) => (title ? `${title} | ${site.name}` : `${site.name} — Stationery Journals & Money Diaries, India`),
})

// Who we are, for Google's knowledge panel and the site name shown in results.
// "PaperMuseum" and other spellings are listed so searches for them find the brand.
const filled = (v: string) => Boolean(v) && !v.startsWith('[') && v !== '#'
useJsonLd('organization', {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${site.url}/#organization`,
  name: site.name,
  alternateName: site.alternateNames,
  url: `${site.url}/`,
  logo: { '@type': 'ImageObject', url: abs('/logo-512.png'), width: 512, height: 512 },
  image: abs(DEFAULT_SOCIAL_IMAGE),
  description: `${site.name} is an Indian stationery brand making journals, diaries and planners made to be kept.`,
  sameAs: [site.instagramUrl, site.youtubeUrl].filter(filled),
  ...(filled(site.email) ? { email: site.email } : {}),
  ...(filled(site.email) || filled(site.phone)
    ? {
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          areaServed: 'IN',
          availableLanguage: ['en'],
          ...(filled(site.email) ? { email: site.email } : {}),
          ...(filled(site.phone) ? { telephone: site.phone } : {}),
        },
      }
    : {}),
})
useJsonLd('website', {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${site.url}/#website`,
  name: site.name,
  alternateName: site.alternateNames,
  url: `${site.url}/`,
  inLanguage: 'en-IN',
  publisher: { '@id': `${site.url}/#organization` },
})

if (!loaded.value) await load().catch(() => {})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
