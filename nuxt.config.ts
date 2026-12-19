/// <reference types="node" />
import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: process.env.NODE_ENV === 'development' },

  app: {
    head: {
      htmlAttrs: { lang: 'en-IN' },
      // Page-specific title, description, canonical and social tags come from
      // usePageSeo() in each page (app/composables/useSeo.ts).
      meta: [
        // theme-color (phone top bar) is set in app/layouts/default.vue: green on load, white after scrolling.
        { name: 'format-detection', content: 'telephone=no' },
        { property: 'og:site_name', content: 'Paper Museum' },
        { property: 'og:locale', content: 'en_IN' },
        { name: 'twitter:card', content: 'summary_large_image' },
        // Google Search Console → Settings → Ownership verification → HTML tag.
        ...(process.env.NUXT_PUBLIC_GOOGLE_SITE_VERIFICATION
          ? [{ name: 'google-site-verification', content: process.env.NUXT_PUBLIC_GOOGLE_SITE_VERIFICATION }]
          : []),
      ],
      link: [
        // Paper Museum emblem. SVG for modern browsers, .ico fallback, PNG for iOS home screen.
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32 48x48' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          // Poppins for all text and headings, Caveat for handwritten accents.
          // Only the weights the site uses, to keep the download small.
          href: 'https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Caveat:wght@400;600&display=swap',
        },
        {
          rel: 'stylesheet',
          // Fraunces is only used for the logo (extra bold, soft), so only
          // the letters of "Paper Museum" are downloaded.
          href: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT,WONK@9..144,800,100,0&text=PaperMuseum&display=swap',
        },
      ],
    },
  },

  // Private pages and the API stay out of search results.
  routeRules: {
    '/cart': { headers: { 'X-Robots-Tag': 'noindex, follow' } },
    '/wishlist': { headers: { 'X-Robots-Tag': 'noindex, follow' } },
    '/api/**': { headers: { 'X-Robots-Tag': 'noindex' } },
  },

  css: ['~/assets/css/main.css'],

  // Responsive WebP/AVIF images. On Vercel this uses Vercel's image optimiser;
  // locally it uses IPX. Remote product photos must come from a listed domain.
  modules: ['@nuxt/image', '@nuxt/scripts'],

  // Google Analytics 4. The ID comes from NUXT_PUBLIC_SCRIPTS_GOOGLE_ANALYTICS_ID,
  // set in Vercel for Production only. Empty ID = GA is never loaded
  // (localhost, previews). Loaded after the page is ready by app/plugins/analytics.client.ts.
  scripts: {
    registry: {
      googleAnalytics: { id: '' },
    },
  },
  image: {
    format: ['avif', 'webp'],
    quality: 75,
    domains: ['admin.papermuseum.in', 'cdn.shopify.com'],
  },

  vite: {
    plugins: [tailwindcss()],
  },

  typescript: {
    tsConfig: {
      compilerOptions: {
        types: ['node'],
      },
    },
  },

  runtimeConfig: {
    // Server only. Which store backend to use: mock (sample data), woocommerce or shopify.
    // See server/commerce/factory.ts.
    commerceProvider: process.env.COMMERCE_PROVIDER ?? 'mock',
    // Shopify (used when commerceProvider is "shopify").
    shopifyStoreDomain: process.env.SHOPIFY_STORE_DOMAIN ?? '',
    shopifyStorefrontToken: process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN ?? '',
    shopifyApiVersion: process.env.SHOPIFY_API_VERSION ?? '2026-10',
    shopifyWebhookSecret: process.env.SHOPIFY_WEBHOOK_SECRET ?? '',
    // WooCommerce (used when commerceProvider is "woocommerce").
    woocommerceUrl: process.env.WOOCOMMERCE_URL ?? 'https://admin.papermuseum.in',
    // WooCommerce → Settings → Advanced → Webhooks: the secret set on the product webhooks.
    woocommerceWebhookSecret: process.env.WOOCOMMERCE_WEBHOOK_SECRET ?? '',
    // WooCommerce → Settings → Advanced → REST API key (Read/Write). Used for customer accounts and orders.
    woocommerceConsumerKey: process.env.WOOCOMMERCE_CONSUMER_KEY ?? '',
    woocommerceConsumerSecret: process.env.WOOCOMMERCE_CONSUMER_SECRET ?? '',
    // Email for sign-in links (Hostinger mailbox). Server only.
    smtpHost: process.env.SMTP_HOST ?? '',
    smtpPort: Number(process.env.SMTP_PORT || 465),
    smtpUser: process.env.SMTP_USER ?? '',
    smtpPass: process.env.SMTP_PASS ?? '',
    // Long random string that signs account links and sessions.
    accountSecret: process.env.ACCOUNT_SECRET ?? '',
    public: {
      // Live address with https and no trailing slash, e.g. https://papermuseum.in
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL ?? '',
      // "true" once price and colours are final. Until then products show
      // "Coming soon" with no price, and product pages stay out of Google.
      salesOpen: process.env.NUXT_PUBLIC_SALES_OPEN === 'true',
      featuredHandle: process.env.NUXT_PUBLIC_FEATURED_HANDLE ?? 'rupee-ritual',
      deliveryState: process.env.NUXT_PUBLIC_DELIVERY_STATE ?? 'Maharashtra',
      deliveryPinPrefixes: process.env.NUXT_PUBLIC_DELIVERY_PIN_PREFIXES ?? '',
    },
  },
})
