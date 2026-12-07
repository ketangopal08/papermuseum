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
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          // Fraunces (soft, like the logo) for headings, Inter for text.
          href: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,300..900,0..100,0..1;1,9..144,300..900,0..100,0..1&family=Inter:wght@400;500;600&display=swap',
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
    // Server only. Leave empty to run on sample data.
    shopifyStoreDomain: process.env.SHOPIFY_STORE_DOMAIN ?? '',
    shopifyStorefrontToken: process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN ?? '',
    shopifyApiVersion: process.env.SHOPIFY_API_VERSION ?? '2026-10',
    shopifyWebhookSecret: process.env.SHOPIFY_WEBHOOK_SECRET ?? '',
    public: {
      featuredHandle: process.env.NUXT_PUBLIC_FEATURED_HANDLE ?? 'rupee-ritual',
      deliveryState: process.env.NUXT_PUBLIC_DELIVERY_STATE ?? '[YOUR STATE]',
      deliveryPinPrefixes: process.env.NUXT_PUBLIC_DELIVERY_PIN_PREFIXES ?? '',
    },
  },
})
