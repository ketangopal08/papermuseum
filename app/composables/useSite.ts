/**
 * Store details shown across the site. Replace the [BRACKETED] values
 * (or set the NUXT_PUBLIC_ variables in .env) before launch.
 */
export function useSite() {
  const pub = useRuntimeConfig().public
  return {
    name: 'Paper Museum',
    /** Live address, no trailing slash. Set NUXT_PUBLIC_SITE_URL before launch. */
    url: String(pub.siteUrl || 'https://papermuseum.in').replace(/\/+$/, ''),
    /** Other ways people type the brand, so search engines treat them as the same name. */
    alternateNames: ['PaperMuseum', 'Paper Museum India', 'papermuseum.in'],
    tagline: 'Thoughtful stationery, made in India',
    /** False until launch: no prices, no cart, product pages not indexed. */
    salesOpen: Boolean(pub.salesOpen),
    deliveryState: pub.deliveryState || 'India',
    /** Google's code for the delivery state (ISO 3166-2, without "IN-"). Set to '' to deliver across all of India. */
    deliveryRegionCode: '',
    /** First digits of the pincodes you deliver to. Leave empty to accept every pincode in India. */
    pinPrefixes: String(pub.deliveryPinPrefixes || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    /** New Year offer announced in the top banner. Create the same code in Shopify. */
    promo: { code: 'NEWYEAR27', price: 699, was: 899 },
    featuredHandle: pub.featuredHandle || 'rupee-ritual',
    dispatchDays: '[X]',
    deliveryDays: '[X–Y]',
    returnDays: '[X]',
    refundDays: '[X]',
    city: 'Mumbai',
    // Registered address: fill in once it's final. While it's a [PLACEHOLDER] it's hidden everywhere.
    address: '[ADDRESS]',
    email: 'contact@papermuseum.in',
    phone: '[PHONE]',
    instagram: 'papermuseum.in',
    instagramUrl: 'https://www.instagram.com/papermuseum.in/',
    youtubeUrl: 'https://www.youtube.com/@papermuseum.studio',
    whatsappUrl: '#',
  }
}

export type Site = ReturnType<typeof useSite>
