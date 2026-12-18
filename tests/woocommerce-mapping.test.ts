// Checks how WooCommerce Store API data is turned into the site's Product and Cart.
// No network: fixtures follow the Store API's response shapes.
// Run: npx jiti tests/woocommerce-mapping.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SWATCHES, toCart, toMoney, toProduct, type RawCart, type RawProduct } from '../server/commerce/woocommerce'

SWATCHES.sage = '#9CAF88' // test colour; the real list is filled in once colours are final

const INR = { currency_code: 'INR', currency_minor_unit: 2 }
const prices = (minor: string) => ({ price: minor, regular_price: minor, sale_price: minor, ...INR })
const image = {
  id: 9,
  src: 'https://admin.papermuseum.in/wp-content/uploads/rr.jpg',
  thumbnail: 'https://admin.papermuseum.in/wp-content/uploads/rr-300x450.jpg',
  srcset: 'https://admin.papermuseum.in/wp-content/uploads/rr-300x450.jpg 300w, https://admin.papermuseum.in/wp-content/uploads/rr.jpg 800w',
  alt: 'Rupee Ritual cover',
  name: 'rr',
}

const base: RawProduct = {
  id: 11,
  name: 'Rupee Ritual &amp; Co',
  slug: 'rupee-ritual',
  type: 'simple',
  description: '<p>A money journal for the year&#8217;s rupees.</p>',
  short_description: '<p>Money diary</p>',
  prices: prices('79900'),
  images: [image],
  is_purchasable: true,
  is_in_stock: true,
  attributes: [
    { id: 0, name: 'Exhibit No.', has_variations: false, terms: [{ id: 0, name: '01', slug: '01' }] },
    { id: 0, name: 'size', has_variations: false, terms: [{ id: 0, name: 'A5', slug: 'a5' }] },
    { id: 0, name: 'Pages', has_variations: false, terms: [{ id: 0, name: '192', slug: '192' }] },
    { id: 0, name: 'Paper', has_variations: false, terms: [{ id: 0, name: '100 gsm', slug: '100-gsm' }] },
    { id: 0, name: 'Binding', has_variations: false, terms: [{ id: 0, name: 'Lay-flat', slug: 'lay-flat' }] },
  ],
  variations: [],
}

test('toMoney converts minor units', () => {
  assert.deepEqual(toMoney('79900', INR), { amount: '799.00', currencyCode: 'INR' })
  assert.deepEqual(toMoney('5', { currency_code: 'JPY', currency_minor_unit: 0 }), { amount: '5', currencyCode: 'JPY' })
})

test('simple product → one variant, attributes, plain text', () => {
  const p = toProduct(base, [])
  assert.equal(p.id, '11')
  assert.equal(p.handle, 'rupee-ritual')
  assert.equal(p.title, 'Rupee Ritual & Co')
  assert.equal(p.description, 'A money journal for the year’s rupees.')
  assert.equal(p.tagline, 'Money diary')
  assert.equal(p.exhibitNumber, '01')
  assert.deepEqual(p.specs, { size: 'A5', pages: '192', paperGsm: '100 gsm', binding: 'Lay-flat' })
  assert.deepEqual(p.seo, { title: null, description: null })
  assert.equal(p.variants.length, 1)
  const v = p.variants[0]!
  assert.equal(v.id, '11')
  assert.equal(v.availableForSale, true)
  assert.deepEqual(v.price, { amount: '799.00', currencyCode: 'INR' })
  assert.deepEqual(v.image, { url: image.src, altText: 'Rupee Ritual cover', width: 800, height: 1200 })
})

test('no images, no short description, missing attributes → nulls', () => {
  const p = toProduct({ ...base, images: [], short_description: '', attributes: [] }, [])
  assert.equal(p.variants[0]!.image, null)
  assert.equal(p.tagline, null)
  assert.equal(p.exhibitNumber, null)
  assert.deepEqual(p.specs, { size: null, pages: null, paperGsm: null, binding: null })
})

test('variable product → one variant per variation, colour + swatch', () => {
  const parent: RawProduct = {
    ...base,
    type: 'variable',
    attributes: [
      ...base.attributes,
      {
        id: 3,
        name: 'Colour',
        taxonomy: 'pa_colour',
        has_variations: true,
        terms: [
          { id: 1, name: 'Sage', slug: 'sage' },
          { id: 2, name: 'Midnight Plum', slug: 'midnight-plum' },
        ],
      },
    ],
    variations: [
      { id: 21, attributes: [{ name: 'Colour', value: 'sage' }] },
      { id: 22, attributes: [{ name: 'Colour', value: 'midnight-plum' }] },
    ],
  }
  const sage: RawProduct = { ...base, id: 21, type: 'variation', images: [], attributes: [], prices: prices('79900') }
  const plum: RawProduct = { ...base, id: 22, type: 'variation', is_in_stock: false, is_purchasable: true, images: [], attributes: [] }
  const p = toProduct(parent, [sage, plum])
  assert.equal(p.variants.length, 2)
  assert.equal(p.variants[0]!.id, '21')
  assert.equal(p.variants[0]!.colour, 'Sage')
  assert.equal(p.variants[0]!.title, 'Sage')
  assert.match(p.variants[0]!.swatch, /^#[0-9A-F]{6}$/i)
  assert.equal(p.variants[0]!.image?.url, image.src, 'falls back to the parent photo')
  assert.equal(p.variants[1]!.colour, 'Midnight Plum')
  assert.equal(p.variants[1]!.swatch, '#D6D2C9', 'unknown colour → grey')
  assert.equal(p.variants[1]!.availableForSale, false)
})

test('variable product whose variation could not be loaded skips it', () => {
  const parent: RawProduct = {
    ...base,
    type: 'variable',
    variations: [
      { id: 21, attributes: [{ name: 'Colour', value: 'sage' }] },
      { id: 22, attributes: [{ name: 'Colour', value: 'plum' }] },
    ],
  }
  const p = toProduct(parent, [{ ...base, id: 21, type: 'variation', attributes: [] }])
  assert.deepEqual(
    p.variants.map((v) => v.id),
    ['21'],
  )
})

test('cart → lines, totals, token as id', () => {
  const cart: RawCart = {
    items: [
      {
        key: 'abc123',
        id: 21,
        quantity: 2,
        name: 'Rupee Ritual',
        permalink: 'https://admin.papermuseum.in/product/rupee-ritual/?attribute_pa_colour=sage',
        images: [image],
        variation: [{ attribute: 'Colour', value: 'Sage' }],
        prices: prices('79900'),
        totals: { line_subtotal: '159800', line_total: '159800', ...INR },
      },
    ],
    items_count: 2,
    totals: { total_items: '159800', total_price: '159800', ...INR },
  }
  const c = toCart(cart, 'tok')
  assert.equal(c.id, 'tok')
  assert.equal(c.checkoutUrl, null)
  assert.equal(c.totalQuantity, 2)
  assert.deepEqual(c.subtotal, { amount: '1598.00', currencyCode: 'INR' })
  const l = c.lines[0]!
  assert.equal(l.id, 'abc123')
  assert.equal(l.variantId, '21')
  assert.equal(l.productHandle, 'rupee-ritual')
  assert.equal(l.colour, 'Sage')
  assert.deepEqual(l.unitPrice, { amount: '799.00', currencyCode: 'INR' })
  assert.deepEqual(l.lineTotal, { amount: '1598.00', currencyCode: 'INR' })
})

test('empty cart', () => {
  const c = toCart({ items: [], items_count: 0, totals: { total_items: '0', total_price: '0', ...INR } }, 't')
  assert.equal(c.lines.length, 0)
  assert.deepEqual(c.subtotal, { amount: '0.00', currencyCode: 'INR' })
})
