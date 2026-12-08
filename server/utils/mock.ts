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
          url: '/images/diary-journal-in-hand.jpg',
          altText: 'Rupee Ritual diary held in hand, green cloth cover with gold lettering and gilded pages',
          width: 736,
          height: 1104,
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
          url: '/images/diary-linen.jpg',
          altText: 'Rupee Ritual diary, linen cloth cover with gold lettering',
          width: 735,
          height: 916,
        },
      },
      {
        id: 'mock-variant-colour-3',
        title: 'Brown',
        colour: 'Brown',
        swatch: '#5C3B26',
        availableForSale: false,
        price: { amount: '899', currencyCode: 'INR' },
        image: {
          url: '/images/diary-brown.jpg',
          altText: 'Rupee Ritual diary, brown cloth cover with gold lettering',
          width: 735,
          height: 916,
        },
      },
    ],
  },
]
