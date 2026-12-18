// Types shared by the app (pages, components) and the server (store backends in server/commerce).

export interface Money {
  amount: string
  currencyCode: string
}

export interface ShopImage {
  url: string
  altText: string | null
  width: number
  height: number
}

export interface Variant {
  id: string
  title: string
  /** Value of the "Colour"/"Color" option, or the variant title. */
  colour: string
  /** Hex for the colour dot (variant metafield custom.swatch_hex). */
  swatch: string
  availableForSale: boolean
  price: Money | null
  image: ShopImage | null
}

export interface ProductSpecs {
  size: string | null
  pages: string | null
  paperGsm: string | null
  binding: string | null
}

export interface Product {
  id: string
  handle: string
  title: string
  description: string
  /** Product metafield custom.exhibit_number, e.g. "01". */
  exhibitNumber: string | null
  /** Product metafield custom.tagline, e.g. "Money diary". */
  tagline: string | null
  specs: ProductSpecs
  /** SEO title and description from the store backend (empty means: use our defaults). */
  seo: { title: string | null; description: string | null }
  variants: Variant[]
}

export interface CartLine {
  id: string
  quantity: number
  variantId: string
  productTitle: string
  productHandle: string
  colour: string
  image: ShopImage | null
  unitPrice: Money | null
  lineTotal: Money | null
}

export interface Cart {
  id: string
  /** The store's hosted checkout (Shopify). Null while running on sample data. */
  checkoutUrl: string | null
  totalQuantity: number
  subtotal: Money | null
  lines: CartLine[]
}

export interface AccountOrderItem {
  name: string
  quantity: number
  total: Money
  image: ShopImage | null
}

/** A postal address as shown in the account area. Empty fields are ''. */
export interface AccountAddress {
  name: string
  line1: string
  line2: string
  city: string
  /** WooCommerce state code, e.g. "MH". */
  state: string
  postcode: string
  /** ISO country code, e.g. "IN". */
  country: string
  phone: string
}

/** One order shown on the "My orders" page. */
export interface AccountOrder {
  id: string
  number: string
  /** ISO 8601, UTC. */
  date: string
  status: string
  statusLabel: string
  total: Money
  items: AccountOrderItem[]
  /** ISO 8601, UTC, or null when it has not happened. */
  paidAt: string | null
  completedAt: string | null
  /** Last change to the order (used for the date of a cancel or refund). */
  updatedAt: string | null
  shipping: AccountAddress | null
  billing: AccountAddress | null
}

/** The customer's own details on the "My details" page. Read-only. */
export interface AccountDetails {
  name: string
  email: string
  phone: string
  shipping: AccountAddress | null
  billing: AccountAddress | null
}
