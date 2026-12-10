/// <reference types="node" />
import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: process.env.NODE_ENV === 'development' },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        {
          name: 'description',
          content:
            'Journals, planners and diaries made to be kept. Meet Rupee Ritual, our money diary, by Paper Museum.',
        },
      ],
      link: [
        // Paper Museum emblem. SVG for modern browsers, .ico fallback, PNG for iOS home screen.
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32 48x48' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          // Poppins for all text and headings, Caveat for handwritten accents,
          // Fraunces only for the Paper Museum logo.
          href: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,300..900,0..100,0..1;1,9..144,300..900,0..100,0..1&family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,500&family=Caveat:wght@400;600&display=swap',
        },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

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
    // Server only. Which store backend to use: mock (sample data) or shopify.
    // See server/commerce/factory.ts.
    commerceProvider: process.env.COMMERCE_PROVIDER ?? 'mock',
    // Shopify (used when commerceProvider is "shopify").
    shopifyStoreDomain: process.env.SHOPIFY_STORE_DOMAIN ?? '',
    shopifyStorefrontToken: process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN ?? '',
    shopifyApiVersion: process.env.SHOPIFY_API_VERSION ?? '2026-10',
    shopifyWebhookSecret: process.env.SHOPIFY_WEBHOOK_SECRET ?? '',
    public: {
      featuredHandle: process.env.NUXT_PUBLIC_FEATURED_HANDLE ?? 'rupee-ritual',
      deliveryState: process.env.NUXT_PUBLIC_DELIVERY_STATE ?? 'Maharashtra',
      deliveryPinPrefixes: process.env.NUXT_PUBLIC_DELIVERY_PIN_PREFIXES ?? '',
    },
  },
})
