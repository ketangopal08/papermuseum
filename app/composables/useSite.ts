/**
 * Store details shown across the site. Replace the [BRACKETED] values
 * (or set the NUXT_PUBLIC_ variables in .env) before launch.
 */
export function useSite() {
  const pub = useRuntimeConfig().public
  return {
    name: 'Paper Museum',
    deliveryState: pub.deliveryState || '[YOUR STATE]',
    /** First digits of the pincodes you deliver to. */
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
    city: '[YOUR CITY]',
    email: '[EMAIL]',
    phone: '[PHONE]',
    instagram: 'papermuseum.in',
    instagramUrl: 'https://instagram.com/papermuseum.in',
    whatsappUrl: '#',
  }
}

export type Site = ReturnType<typeof useSite>
