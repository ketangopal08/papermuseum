import type { Product } from '#shared/types/shop'

/**
 * Sample data used until the Shopify store is connected.
 * Every variant is priced at ₹899; the NEWYEAR27 code takes it to ₹699 at checkout.
 */
export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'mock-product-rupee-ritual',
    handle: 'rupee-ritual',
    title: 'Rupee Ritual',
    description:
      'A calm, beautifully made diary for your money. Track what you earn, spend and save, one month at a time, and keep it for years.',
    exhibitNumber: '01',
    tagline: 'Money diary',
    specs: { size: null, pages: null, paperGsm: null, binding: null },
    variants: [
      {
        id: 'mock-variant-bottle-green',
        title: 'Bottle green',
        colour: 'Bottle green',
        swatch: '#1A3A2E',
        availableForSale: true,
        price: { amount: '899', currencyCode: 'INR' },
        image: {
          url: '/images/rupee-ritual-bottle-green.jpg',
          altText: 'Rupee Ritual diary, bottle green cover',
          width: 720,
          height: 1023,
        },
      },
      {
        id: 'mock-variant-cream',
        title: 'Cream',
        colour: 'Cream',
        swatch: '#DCCFB4',
        availableForSale: true,
        price: { amount: '899', currencyCode: 'INR' },
        image: {
          url: '/images/rupee-ritual-cream.jpg',
          altText: 'Rupee Ritual diary, cream cover',
          width: 720,
          height: 1023,
        },
      },
      {
        id: 'mock-variant-colour-3',
        title: 'Colour 3',
        colour: 'Colour 3',
        swatch: '#FFFFFF',
        availableForSale: false,
        price: { amount: '899', currencyCode: 'INR' },
        image: null,
      },
    ],
  },
]
