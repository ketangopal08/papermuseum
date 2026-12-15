<script setup lang="ts">
const site = useSite()
const shopHref = computed(() => `/products/${site.featuredHandle}`)

const heading = 'mb-3 text-[15px] font-semibold text-ink'
const link = 'text-[13px] text-body transition hover:text-ink'
const bigLink = 'text-[15px] font-semibold text-ink transition hover:text-bottle'

// Stay in touch
const email = ref('')
const status = ref<'idle' | 'sending' | 'done' | 'error'>('idle')
const message = ref('')
async function subscribe() {
  status.value = 'sending'
  message.value = ''
  try {
    await $fetch('/api/newsletter', { method: 'POST', body: { email: email.value } })
    status.value = 'done'
    message.value = 'Thank you! You’re on the list.'
    email.value = ''
  } catch (e: unknown) {
    status.value = 'error'
    message.value = (e as { statusMessage?: string })?.statusMessage || 'Sorry, that didn’t work. Please try again.'
  }
}
</script>

<template>
  <footer class="mt-24 border-t border-[#e2dfd8] bg-[#ebe9e4]">
    <div class="mx-auto grid max-w-[1280px] grid-cols-2 gap-x-8 gap-y-12 px-5 pt-16 pb-10 sm:px-8 lg:grid-cols-[1.1fr_0.9fr_1fr_0.9fr_1.6fr]">
      <!-- Brand (unchanged) -->
      <div class="col-span-2 flex flex-col gap-4 lg:col-span-1">
        <SiteLogo size="lg" />
        <p class="font-hand text-[22px] leading-tight text-ink">Diaries for everyday rituals.</p>
        <div class="flex gap-1">
          <a :href="site.instagramUrl" target="_blank" rel="noreferrer" aria-label="Instagram" class="inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-black/5">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" /></svg>
          </a>
          <a v-if="site.whatsappUrl !== '#'" :href="site.whatsappUrl" aria-label="WhatsApp" class="inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-black/5">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8L4 20z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2L9 9.5z" /></svg>
          </a>
        </div>
      </div>

      <!-- Company -->
      <nav aria-label="Company" class="flex flex-col gap-2">
        <div :class="heading">Company</div>
        <NuxtLink to="/about" :class="link">About Us</NuxtLink>
        <NuxtLink :to="shopHref" :class="link">Shop Rupee Ritual</NuxtLink>
        <NuxtLink to="/wishlist" :class="link">Saved Diaries</NuxtLink>
        <p class="mt-3 text-xs text-muted">Made in India by Paper Museum</p>
      </nav>

      <!-- Customer care -->
      <nav aria-label="Customer care" class="flex flex-col gap-2">
        <div :class="heading">Customer Care</div>
        <NuxtLink to="/policies/shipping" :class="link">Shipping &amp; Delivery</NuxtLink>
        <NuxtLink to="/policies/refund" :class="link">Return Policy</NuxtLink>
        <NuxtLink to="/policies/refund" :class="link">Cancellations</NuxtLink>
        <NuxtLink v-if="site.salesOpen" to="/policies/terms" :class="link">Promotion Terms &amp; Conditions</NuxtLink>
      </nav>

      <!-- Contact -->
      <nav aria-label="Contact" class="col-span-2 flex flex-col gap-3.5 sm:col-span-1">
        <div class="text-[15px] font-semibold text-ink">Contact Us</div>
        <NuxtLink v-if="site.salesOpen" to="/policies/refund" :class="bigLink">Start A Return</NuxtLink>
        <NuxtLink to="/contact" :class="bigLink">Write To Us</NuxtLink>
        <a v-if="site.whatsappUrl !== '#'" :href="site.whatsappUrl" :class="bigLink">WhatsApp Us</a>
        <NuxtLink to="/cart" :class="bigLink">Your Cart</NuxtLink>
      </nav>

      <!-- Stay in touch: green with soft shapes, like the hero -->
      <div class="relative col-span-2 self-start overflow-hidden rounded-box bg-bottle text-white lg:col-span-1">
        <div aria-hidden="true" class="blob -top-[70px] -right-[60px] h-[170px] w-[200px] rotate-[18deg] rounded-[62%_38%_55%_45%/48%_60%_40%_52%] bg-bottle-dark" />
        <div aria-hidden="true" class="blob -top-[40px] -right-[20px] h-[90px] w-[110px] rounded-[55%_45%_60%_40%/50%_58%_42%_50%] bg-bottle-light" />
        <div aria-hidden="true" class="blob -bottom-[80px] -left-[70px] h-[170px] w-[210px] -rotate-[20deg] rounded-[40%_60%_45%_55%/55%_42%_58%_45%] bg-bottle-dark" />

        <div class="relative px-6 py-6">
          <h2 class="text-xl font-semibold">Stay In <span class="font-hand text-[1.3em] font-semibold text-cream">Touch.</span></h2>
          <form class="mt-3" novalidate @submit.prevent="subscribe">
            <label for="footer-email" class="sr-only">Email address</label>
            <div class="flex items-center border-b border-white/50 focus-within:border-white">
              <input
                id="footer-email"
                v-model="email"
                type="email"
                required
                autocomplete="email"
                placeholder="Email Address"
                class="h-10 min-w-0 flex-1 bg-transparent text-[14px] text-white outline-none placeholder:text-white/60"
              />
              <button type="submit" aria-label="Subscribe" :disabled="status === 'sending'" class="inline-flex h-10 w-8 items-center justify-center transition hover:translate-x-0.5 disabled:opacity-40">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
              </button>
            </div>
            <p v-if="message" role="status" class="mt-2 text-[13px]" :class="status === 'error' ? 'text-[#ffc2b5]' : 'text-cream'">{{ message }}</p>
          </form>
          <p class="mt-3 text-[11px] leading-relaxed text-mint/90">
            *By sharing your email you agree to receive occasional emails from Paper Museum about new diaries and offers. Unsubscribe any time.
            See our <NuxtLink to="/policies/privacy" class="text-white underline">Privacy Policy</NuxtLink> and
            <NuxtLink to="/policies/terms" class="text-white underline">Terms of Use</NuxtLink>.
          </p>
        </div>
      </div>

      <!-- Location -->
      <div class="col-span-2 lg:col-span-4 lg:col-start-1">
        <div :class="heading" class="!mb-3">Location</div>
        <div class="flex items-center gap-2 text-[14px]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" /></svg>
          <span class="font-semibold tracking-wide">INDIA</span>
          <span class="text-muted">· Delivering across {{ site.deliveryState }}</span>
        </div>
        <address v-if="!site.address.startsWith('[')" class="mt-2 pl-[26px] text-[13px] text-muted not-italic">{{ site.address }}</address>
      </div>
    </div>

    <div class="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-[#dedad2] px-5 pt-5 pb-8 text-[13px] text-muted sm:px-8">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span>© 2026 Paper Museum. All rights reserved.</span>
        <NuxtLink to="/policies/terms" class="transition hover:text-ink">Terms &amp; Conditions</NuxtLink>
        <span aria-hidden="true">•</span>
        <NuxtLink to="/policies/privacy" class="transition hover:text-ink">Privacy Policy</NuxtLink>
        <span aria-hidden="true">•</span>
        <NuxtLink to="/policies/shipping" class="transition hover:text-ink">Shipping Policy</NuxtLink>
      </div>
    </div>
  </footer>
</template>
